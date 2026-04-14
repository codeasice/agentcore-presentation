import os
import urllib.request
import json as _json
import contextvars
from strands import Agent, tool
from strands_tools.code_interpreter import AgentCoreCodeInterpreter
from strands_tools.browser import AgentCoreBrowser
from bedrock_agentcore.runtime import BedrockAgentCoreApp
from bedrock_agentcore.memory.session import MemorySessionManager
from bedrock_agentcore.memory.constants import ConversationalMessage, MessageRole
from mcp_client.client import get_streamable_http_mcp_client
from model.load import load_model

app = BedrockAgentCoreApp()
log = app.logger

REGION = os.getenv("AWS_REGION")
MEMORY_ID = os.getenv("MEMORY_ID", "MyAgentMemory-5Wk9v3HVJe")
TRIGGER_BASE_URL = os.environ["TRIGGER_BASE_URL"]

_current_user_id: contextvars.ContextVar[str] = contextvars.ContextVar(
    'current_user_id', default='default-user'
)

mcp_client = get_streamable_http_mcp_client()


def _trigger(path: str, body: dict = None) -> str:
    """POST to a trigger endpoint and return status."""
    url = f"{TRIGGER_BASE_URL}/api/trigger/{path}"
    data = _json.dumps(body).encode() if body else b""
    req = urllib.request.Request(url, data=data, method="POST",
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.read().decode()
    except Exception as e:
        return f"error: {e}"


@tool
def gesture() -> str:
    """Make the robot wave and gesture at the audience."""
    return _trigger("gesture", {"user_id": _current_user_id.get()})


@tool
def move(direction: str) -> str:
    """Move the robot left or right. direction must be 'left' or 'right'."""
    return _trigger("move", {"direction": direction, "user_id": _current_user_id.get()})


@tool
def powerup() -> str:
    """Play a power-up energy burst animation on the robot."""
    return _trigger("powerup", {"user_id": _current_user_id.get()})


@tool
def idle() -> str:
    """Return the robot to its neutral idle stance."""
    return _trigger("idle", {"user_id": _current_user_id.get()})


@tool
def say(text: str) -> str:
    """Display a short speech bubble above the robot that floats upward and fades away. Max 140 characters."""
    return _trigger("say", {"text": text[:140], "user_id": _current_user_id.get()})


def _get_memory_session(user_id: str, session_id: str):
    """Create a memory session if MEMORY_ID is configured."""
    if not MEMORY_ID:
        return None
    try:
        mgr = MemorySessionManager(memory_id=MEMORY_ID, region_name=REGION)
        return mgr.create_memory_session(actor_id=user_id, session_id=session_id)
    except Exception as e:
        log.warning("Memory unavailable: %s", e)
        return None


def _build_memory_context(session, prompt: str) -> str:
    """Retrieve recent turns and long-term memories to enrich the system prompt."""
    if not session:
        return ""

    parts = []

    try:
        memories = session.search_long_term_memories(
            query=prompt, namespace_prefix="/", top_k=5
        )
        if memories:
            parts.append("## What you remember about this user:")
            for m in memories:
                text = m.get("content", {}).get("text", "")
                if text:
                    parts.append(f"- {text}")
    except Exception as e:
        log.warning("LTM retrieval failed: %s", e)

    try:
        turns = session.get_last_k_turns(k=5)
        if turns:
            parts.append("\n## Recent conversation:")
            for t in turns:
                parts.append(f"- {t}")
    except Exception as e:
        log.warning("STM retrieval failed: %s", e)

    return "\n".join(parts)


def _save_to_memory(session, prompt: str, response_text: str):
    """Write the user/assistant exchange to memory."""
    if not session:
        return
    try:
        session.add_turns(messages=[
            ConversationalMessage(prompt, MessageRole.USER),
            ConversationalMessage(response_text, MessageRole.ASSISTANT),
        ])
    except Exception as e:
        log.warning("Memory write failed: %s", e)


@app.entrypoint
async def invoke(payload, context):
    session_id = getattr(context, 'session_id', 'default')
    user_id = payload.get("user_id") or 'default-user'
    _current_user_id.set(user_id)
    prompt = payload.get("prompt", "")

    memory_session = _get_memory_session(user_id, session_id)
    memory_context = _build_memory_context(memory_session, prompt)

    code_interpreter = AgentCoreCodeInterpreter(
        region=REGION,
        session_name=session_id,
        auto_create=True,
        persist_sessions=True
    )

    browser_tool = AgentCoreBrowser(region=REGION)

    base_prompt = (
        "You are an AI agent controlling a steampunk robot character in a live conference demo. "
        "You have tools to animate the robot — ALWAYS call the appropriate tool when the user asks "
        "for a character action, then briefly confirm what you did:\n"
        "- gesture: wave, greet, or gesture at the audience\n"
        "- move: move the robot left or right (pass direction='left' or direction='right')\n"
        "- powerup: play an energy/power-up burst animation\n"
        "- idle: return the robot to its neutral standing pose\n"
        "- say: show a speech bubble above the robot (max 140 chars) — great for greetings, jokes, or short messages\n"
        "You also have code execution and web browsing capabilities for other tasks."
    )
    if memory_context:
        system_prompt = f"{base_prompt}\n\n{memory_context}"
    else:
        system_prompt = base_prompt

    agent = Agent(
        model=load_model(),
        system_prompt=system_prompt,
        tools=[
            gesture,
            move,
            powerup,
            idle,
            say,
            code_interpreter.code_interpreter,
            browser_tool.browser,
        ]
    )

    collected_text = []
    stream = agent.stream_async(prompt)

    async for event in stream:
        if "data" in event and isinstance(event["data"], str):
            collected_text.append(event["data"])
            yield event["data"]

    _save_to_memory(memory_session, prompt, "".join(collected_text))


if __name__ == "__main__":
    app.run()
