"""
Agent Runtime — Deployed AgentCore Agent Invocation

Calls a deployed AgentCore agent via the invoke_agent_runtime API.
The agent ARN is configured via AGENTCORE_AGENT_ARN in .env.

The response is mapped to the { response, toolOutputs } format that
the frontend AgentCoreService / GameControlBridge expects.
"""

import os
import json
import uuid
import asyncio
from typing import Optional, Dict, Any, List

import boto3

_client = None
_session_ids: Dict[str, str] = {}


def _get_client():
    """Lazy-create the bedrock-agentcore boto3 client."""
    global _client
    if _client is not None:
        return _client

    region = os.getenv("AWS_REGION", "us-east-1")
    endpoint = os.getenv("AGENTCORE_ENDPOINT")

    kwargs: Dict[str, Any] = {"region_name": region}
    if endpoint:
        kwargs["endpoint_url"] = endpoint

    _client = boto3.client("bedrock-agentcore", **kwargs)
    return _client


def _get_session_id(user: Optional[Dict[str, Any]] = None) -> str:
    """Return a stable session id per user (or a default one)."""
    key = "default"
    if user:
        key = user.get("email") or user.get("name") or "default"

    if key not in _session_ids:
        _session_ids[key] = str(uuid.uuid4())
    return _session_ids[key]


def reset_session(user: Optional[Dict[str, Any]] = None) -> str:
    """Clear the stored session id so the next invoke starts a fresh session."""
    key = "default"
    if user:
        key = user.get("email") or user.get("name") or "default"

    _session_ids.pop(key, None)
    new_id = str(uuid.uuid4())
    _session_ids[key] = new_id
    return new_id


def _read_streaming_response(response: dict) -> str:
    """Read the full text from an invoke_agent_runtime response.

    The SSE stream sends `data: <json-string>` lines where each is a
    JSON-encoded text fragment.  We parse and concatenate them.
    """
    content_type = response.get("contentType", "")
    body = response.get("response")

    if body is None:
        return ""

    if "text/event-stream" in content_type:
        parts: list[str] = []
        for line in body.iter_lines(chunk_size=1024):
            if not line:
                continue
            decoded = line.decode("utf-8") if isinstance(line, bytes) else line
            if decoded.startswith("data: "):
                decoded = decoded[6:]
            try:
                fragment = json.loads(decoded)
                if isinstance(fragment, str):
                    parts.append(fragment)
                    continue
            except (json.JSONDecodeError, TypeError):
                pass
            parts.append(decoded)
        return "".join(parts)

    # Non-SSE: read the full body and concatenate
    raw_bytes = b""
    if hasattr(body, "read"):
        raw_bytes = body.read()
    elif hasattr(body, "iter_chunks"):
        raw_bytes = b"".join(
            c if isinstance(c, bytes) else c.encode() for c in body.iter_chunks()
        )
    else:
        raw_bytes = b"".join(
            c if isinstance(c, bytes) else c.encode() for c in body
        )

    text = raw_bytes.decode("utf-8") if isinstance(raw_bytes, bytes) else raw_bytes
    return text


async def invoke_agent(
    command: str,
    user: Optional[Dict[str, Any]] = None,
    enable_tools: bool = True,
) -> Dict[str, Any]:
    """
    Invoke the deployed AgentCore agent and return structured output
    compatible with the frontend AgentCoreService format.

    Returns:
        { "response": str, "toolOutputs": [ ... ] }
    """
    agent_arn = os.getenv("AGENTCORE_AGENT_ARN", "")
    if not agent_arn:
        raise RuntimeError(
            "AGENTCORE_AGENT_ARN is not set. "
            "Set it in backend/.env to the ARN of your deployed agent."
        )

    client = _get_client()
    session_id = _get_session_id(user)

    user_sub = (user or {}).get("sub") or (user or {}).get("email") or "default-user"
    payload = json.dumps({"prompt": command, "user_id": user_sub}).encode()

    invoke_kwargs = dict(
        agentRuntimeArn=agent_arn,
        runtimeSessionId=session_id,
        payload=payload,
        contentType="application/json",
        accept="application/json",
    )

    # AgentCore Identity — bind invocation to the authenticated user.
    # The API uses `runtimeUserId` to propagate the caller's identity
    # so the Policy engine can evaluate Cedar rules with the correct principal.
    if user and user.get("sub"):
        invoke_kwargs["runtimeUserId"] = user["sub"]

    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None,
        lambda: client.invoke_agent_runtime(**invoke_kwargs),
    )

    if response.get("runtimeSessionId"):
        key = "default"
        if user:
            key = user.get("email") or user.get("name") or "default"
        _session_ids[key] = response["runtimeSessionId"]

    raw_text = await loop.run_in_executor(None, _read_streaming_response, response)

    response_text = raw_text.strip()
    tool_outputs: List[Dict[str, Any]] = []

    # Try to parse as JSON in case the agent returns structured output
    try:
        parsed = json.loads(response_text)
        if isinstance(parsed, dict):
            if "response" in parsed:
                response_text = parsed["response"]
            if "toolOutputs" in parsed and isinstance(parsed["toolOutputs"], list):
                tool_outputs = parsed["toolOutputs"]
    except (json.JSONDecodeError, TypeError):
        pass

    if not response_text:
        response_text = "Agent responded."

    return {
        "response": response_text,
        "toolOutputs": tool_outputs,
    }
