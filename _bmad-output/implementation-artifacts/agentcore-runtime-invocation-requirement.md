# AgentCore Runtime Invocation — Requirement

## Context

The demo backend needs to invoke a deployed AgentCore agent instead of running
a local Strands agent. The agent is already deployed to AgentCore Runtime and
has its own ARN.

## API Reference

**Service:** `bedrock-agentcore` (boto3 client)
**Operation:** `invoke_agent_runtime`
**Docs:** https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-invoke-agent.html
**Boto3:** https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-agentcore/client/invoke_agent_runtime.html

### Request

```python
import boto3, json

client = boto3.client('bedrock-agentcore', region_name='us-east-1')

response = client.invoke_agent_runtime(
    agentRuntimeArn='arn:aws:bedrock-agentcore:us-east-1:ACCOUNT:runtime/AGENT_ID',
    runtimeSessionId=session_id,       # optional, enables conversation memory
    payload=json.dumps({"prompt": command}).encode(),
    contentType='application/json',
    accept='application/json',
)
```

### Response

- **Streaming:** `text/event-stream` — iterate `response["response"].iter_lines()`
- **JSON:** `application/json` — read chunks from `response["response"]`
- Also returns `runtimeSessionId` for session continuity.

### IAM Permission

`bedrock-agentcore:InvokeAgentRuntime` on the agent ARN resource.

## Configuration

| Env var | Purpose | Example |
|---------|---------|---------|
| `AGENTCORE_AGENT_ARN` | ARN of the deployed agent | `arn:aws:bedrock-agentcore:us-east-1:392815428355:runtime/MyAgent_Agent-Rgwxg9Cbzm` |
| `AGENTCORE_MOCK` | `false` to enable live invocation | `false` |
| `AWS_REGION` | Region for boto3 client | `us-east-1` |

The `AGENTCORE_AGENT_ARN` replaces the previous `AGENT_MODEL_ID` (which was
only used for local Strands agent creation).

## Response Mapping

The deployed agent currently returns **natural language text** (not structured
tool calls). The backend must:

1. Collect the full streamed/chunked response text.
2. Return it as `{ "response": "<text>", "toolOutputs": [] }`.
3. (Future) Parse tool-call directives from the agent response and populate
   `toolOutputs` so the `GameControlBridge` can execute game actions.

## Future: Agent Selection

The `AGENTCORE_AGENT_ARN` should eventually be selectable at runtime (e.g. via
a UI dropdown or API parameter) to allow switching between different deployed
agents during the demo.
