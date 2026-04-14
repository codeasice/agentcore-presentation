# AgentCore Demo Feasibility Guide

> **Goal:** Identify the minimal effort to demo each of the 9 AgentCore components, whether they run locally, and expected costs.

**Universal prerequisites for all components:**

```bash
pip install bedrock-agentcore bedrock-agentcore-starter-toolkit
# Python 3.10+, AWS account with credentials configured
```

---

## 1. Runtime

**Demo difficulty: Easy | Local dev: Yes**

### Minimal Setup

```bash
agentcore create --name MyAgent --defaults
cd MyAgent
agentcore dev
```

```python
# main.py — the entire agent
from bedrock_agentcore.runtime import BedrockAgentCoreApp

app = BedrockAgentCoreApp()

@app.entrypoint
def invoke(payload):
    user_message = payload.get("prompt", "Hello")
    return {"result": f"You said: {user_message}"}

if __name__ == "__main__":
    app.run()
```

### Dependencies

- `bedrock-agentcore`, `bedrock-agentcore-starter-toolkit`
- AWS account only needed for `agentcore deploy` (not for local dev)

### Sample Output

```
$ agentcore dev
Starting development server with hot reloading Agent: MyAgent
Server will be available at: http://localhost:8080/invocations
INFO: Uvicorn running on http://0.0.0.0:8080 (Press CTRL+C to quit)
INFO: Application startup complete.
```

```
$ agentcore invoke '{"prompt": "Hello world!"}'
{"result": "You said: Hello world!"}
```

### Cost

- **Local dev:** $0 (runs on localhost with uvicorn)
- **Deployed:** ~$0.0895/vCPU-hour + $0.00945/GB-hour (only during active processing)
- **Ballpark:** A 1 vCPU / 2 GB agent running 1 min/day ≈ **$2.43/month**

---

## 2. Identity

**Demo difficulty: Hard | Local dev: No**

### Minimal Setup

**Step 1 — Create Cognito User Pool:**
```bash
aws cognito-idp create-user-pool \
  --pool-name agentcore-demo-pool \
  --policies PasswordPolicy='{MinimumLength=8}'

aws cognito-idp create-user-pool-client \
  --user-pool-id us-west-2_XXXXXXXXX \
  --client-name agentcore-client \
  --explicit-auth-flows ADMIN_NO_SRP_AUTH
```

**Step 2 — Agent code with identity decorator:**
```python
from bedrock_agentcore.identity.auth import requires_access_token
from bedrock_agentcore.runtime import BedrockAgentCoreApp

app = BedrockAgentCoreApp()

@requires_access_token(
    provider_name="google-provider",
    scopes=["https://www.googleapis.com/auth/drive.metadata.readonly"],
    auth_flow="USER_FEDERATION",
    on_auth_url=lambda url: print(f"Visit: {url}"),
)
async def access_google_drive(*, access_token: str):
    return {"status": "connected", "token_preview": access_token[:10] + "..."}

@app.entrypoint
async def invoke(payload):
    return await access_google_drive()
```

### Dependencies

- AWS Cognito (or Okta / Microsoft Entra ID)
- External identity provider configured with OAuth 2.0 / OIDC
- IAM roles for outbound auth, Gateway configured with JWT authorizer

### Sample Output

```
# User authenticates:
$ TOKEN=$(aws cognito-idp initiate-auth --auth-flow ADMIN_NO_SRP_AUTH \
    --user-pool-id us-west-2_XXX --client-id abc123 \
    --auth-parameters USERNAME=user@example.com,PASSWORD=Pass123)

# User calls agent with token:
$ curl -H "Authorization: Bearer $TOKEN" \
    https://gateway.bedrock-agentcore.us-west-2.amazonaws.com/invoke \
    -d '{"prompt": "Access my Google Drive"}'

{"status": "connected", "token_preview": "ya29.a0AfH..."}
```

### Cost

- **Cognito free tier:** 10,000 MAU/month (more than enough for demo)
- **After free tier:** $0.015/MAU (Essentials tier)
- **Demo cost:** Effectively **$0** if under 10K users

---

## 3. Policy (Guardrails)

**Demo difficulty: Medium | Local dev: No (enforcement is AWS-side)**

### Minimal Setup

```bash
# Create policy engine
aws bedrock-agentcore-control create-policy-engine \
  --policy-engine-name demo-policy-engine

# Add a Cedar policy
aws bedrock-agentcore-control create-policy \
  --policy-engine-arn arn:aws:bedrock-agentcore:us-west-2:123456789012:policy-engine/pe-abc123 \
  --policy-document file://policy.cedar
```

**policy.cedar:**
```cedar
// Allow refunds under $500 only
permit(
  principal is AgentCore::OAuthUser,
  action == AgentCore::Action::"RefundTool__process_refund",
  resource == AgentCore::Gateway::"arn:aws:bedrock-agentcore:us-west-2:123456789012:gateway/refund-gateway"
)
when {
  principal.hasTag("role") &&
  principal.getTag("role") == "manager" &&
  context.input.amount < 500
};
```

### Dependencies

- Gateway must be set up first (Policy attaches to Gateway)
- Cedar policy language (learning curve ~30 min)
- IAM permissions for policy engine operations

### Sample Output

**Allowed call:**
```json
{
  "result": {
    "tools": [{"name": "process_refund", "permitted": true}]
  }
}
```

**Blocked call:**
```json
{
  "error": {
    "code": -32000,
    "message": "Policy evaluation failed: DENY",
    "data": {
      "decision": "DENY",
      "reason": "user role is not manager",
      "principal": "user@example.com",
      "action": "RefundTool__process_refund"
    }
  }
}
```

### Cost

- **Policy evaluation:** Included free with AgentCore (no per-evaluation charge)
- **Gateway invocations:** $0.005 per 1,000 invocations
- **Demo cost:** Pennies

---

## 4. Observability

**Demo difficulty: Easy (automatic) | Local dev: No (requires CloudWatch)**

### Minimal Setup

For Runtime-hosted agents, observability is **automatic**. Zero code changes.

For non-Runtime agents, add env vars + auto-instrumentation:

```bash
export AGENT_OBSERVABILITY_ENABLED=true
export OTEL_PYTHON_DISTRO=aws_distro
export OTEL_PYTHON_CONFIGURATOR=aws_configurator
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-demo-agent"

pip install aws-opentelemetry-distro strands-agents
opentelemetry-instrument python agent.py
```

**One-time CloudWatch setup:**
```bash
aws xray update-trace-segment-destination --destination CloudWatchLogs
```

### Dependencies

- `aws-opentelemetry-distro` (ADOT)
- CloudWatch Transaction Search enabled (console toggle)
- ~10 min delay before spans appear

### Sample Output

**CloudWatch GenAI Observability Dashboard** shows:

```
Session: user-session-123
├── Trace 1 (Request-response cycle, 2.3s)
│   ├── Span: LLM Invocation (1.8s) — model: claude-3-sonnet
│   ├── Span: Tool Call: weather_lookup (0.3s) — status: success
│   └── Span: Response Generation (0.2s)
├── Trace 2 ...
```

Viewable at: `https://console.aws.amazon.com/cloudwatch/home#gen-ai-observability`

### Cost

- **Span ingestion:** $0.35/GB
- **Event logging:** $0.50/GB
- **Demo cost:** A few cents for light usage. Heavy production usage can add up ($3,500+ at 10TB/month)

---

## 5. Evaluations

**Demo difficulty: Medium | Local dev: No (depends on Observability)**

### Minimal Setup

**On-demand evaluation (simplest path):**
```python
from bedrock_agentcore_starter_toolkit import Evaluation

eval_client = Evaluation()

results = eval_client.run(
    agent_id="YOUR_AGENT_ID",
    session_id="YOUR_SESSION_ID",
    evaluators=["Builtin.Helpfulness", "Builtin.GoalSuccessRate"]
)

for result in results.get_successful_results():
    print(f"{result.evaluator_name}: {result.value:.2f} — {result.label}")
    print(f"  Explanation: {result.explanation[:100]}...")
```

**Online (continuous) evaluation:**
```bash
agentcore eval online create \
  --name demo-eval \
  --agent-id YOUR_AGENT_ID \
  --sampling-rate 1.0 \
  --evaluator "Builtin.GoalSuccessRate" \
  --evaluator "Builtin.Helpfulness"
```

### Dependencies

- Agent must be deployed on Runtime first
- Observability must be enabled (traces feed evaluations)
- Built-in evaluators available: Correctness, Faithfulness, Helpfulness, ResponseRelevance, Conciseness, GoalSuccessRate, ToolSelectionAccuracy, ToolParameterAccuracy, Harmfulness, Stereotyping

### Sample Output

```json
{
  "evaluatorId": "Builtin.Helpfulness",
  "value": 0.83,
  "label": "Very Helpful",
  "explanation": "The agent provided a comprehensive and actionable response that directly addressed the user's question with specific details...",
  "tokenUsage": {
    "inputTokens": 958,
    "outputTokens": 211,
    "totalTokens": 1169
  }
}
```

### Cost

- Billed per evaluation by input/output tokens processed (uses Bedrock model inference under the hood)
- Custom evaluators incur separate model inference costs
- **Demo cost:** A few cents per evaluation run

---

## 6. Memory

**Demo difficulty: Medium | Local dev: No (AWS-managed storage)**

### Minimal Setup

```python
from bedrock_agentcore.memory import MemoryClient
from bedrock_agentcore.memory.session import MemorySessionManager
from bedrock_agentcore.memory.constants import ConversationalMessage, MessageRole

# Create memory store
client = MemoryClient(region_name="us-west-2")
memory = client.create_memory(
    name="DemoMemory",
    description="Demo memory for customer support"
)

# Create session and add conversation
session_mgr = MemorySessionManager(
    memory_id=memory.get("id"),
    region_name="us-west-2"
)
session = session_mgr.create_memory_session(
    actor_id="User1",
    session_id="session-001"
)

# Store a conversation turn
session.add_turns(messages=[
    ConversationalMessage("I prefer email over phone calls", MessageRole.USER),
    ConversationalMessage("Noted! I'll contact you via email.", MessageRole.ASSISTANT)
])

# Later: retrieve long-term memories
memories = session.search_long_term_memories(
    query="How does this user prefer to be contacted?",
    namespace_prefix="/",
    top_k=3
)
```

### Dependencies

- `bedrock-agentcore` SDK
- AWS credentials with Memory service permissions
- Optional: KMS for encryption configuration

### Sample Output

```json
{
  "memoryRecordSummaries": [
    {
      "memoryRecordId": "mr-abc123",
      "content": {
        "text": "Customer prefers email communication over phone calls"
      },
      "namespaces": ["/strategies/sem-001/actors/User1/"],
      "score": 0.92,
      "createdAt": 1710604800
    }
  ]
}
```

### Cost

- **Short-term memory:** Billed per event created ($0.25 per 1,000 events)
- **Long-term memory:** Billed per stored record + per retrieve request
- **Demo cost:** Under $1 for dozens of test conversations

---

## 7. Gateway

**Demo difficulty: Medium-Hard | Local dev: No**

### Minimal Setup

```python
import boto3

client = boto3.client('bedrock-agentcore-control')

# Create gateway
gateway = client.create_gateway(
    name="demo-gateway",
    roleArn="arn:aws:iam::123456789012:role/gateway-role",
    protocolType="MCP",
    authorizerType="NONE"
)

# Add an OpenAPI-defined API as a tool target
client.create_gateway_target(
    gatewayArn=gateway['gatewayArn'],
    targetName="weather-api",
    targetConfiguration={
        'mcp': {
            'openApiSchema': {
                'uri': 'https://api.weather.gov/openapi.json'
            }
        }
    }
)
```

Or via CLI:
```bash
agentcore gateway create-mcp-gateway --name demo-gateway --region us-east-1
agentcore gateway create-mcp-gateway-target \
  --gateway-arn <arn> --target-name weather-api
```

### Dependencies

- IAM service role for Gateway
- API targets to expose (Lambda, OpenAPI specs, or existing MCP servers)
- OpenAPI specs must include `operationId` fields
- If using auth: Identity + Policy must be configured

### Sample Output

From agent's perspective, Gateway exposes MCP endpoint:
```
Endpoint: https://gw-abc123.gateway.bedrock-agentcore.us-west-2.amazonaws.com/mcp

MCP ListTools response:
{
  "tools": [
    {"name": "getCurrentWeather", "description": "Get current weather for a location"},
    {"name": "getForecast", "description": "Get 7-day forecast"}
  ]
}
```

### Cost

- **$0.005 per 1,000 invocations** (ListTools, CallTool, etc.)
- **Demo cost:** Pennies

---

## 8. Browser

**Demo difficulty: Easy (code) / Medium (infra) | Local dev: No**

### Minimal Setup

```python
from bedrock_agentcore.tools.browser_client import BrowserClient
from playwright.async_api import async_playwright

client = BrowserClient(region="us-west-2")
client.start()
ws_url, headers = client.generate_ws_headers()

async with async_playwright() as p:
    browser = await p.chromium.connect_over_cdp(
        endpoint_url=ws_url, headers=headers
    )
    page = browser.contexts[0].pages[0]
    await page.goto("https://example.com")
    screenshot = await page.screenshot()
    content = await page.content()
    print(f"Page title: {await page.title()}")
```

### Dependencies

- `bedrock-agentcore`, `playwright`
- AWS credentials with browser session permissions
- Browser runs in AWS-managed sandbox (no local browser)

### Sample Output

```python
# Navigation
Page title: Example Domain

# Screenshot returns base64 JPEG
screenshot: b'\x89PNG\r\n...'  # (binary image data)

# Text extraction
"This domain is for use in illustrative examples in documents..."
```

### Cost

- **$0.0895/vCPU-hour + $0.00945/GB-hour** (only active CPU time; I/O wait is free)
- **Example:** 10 min session, 80% I/O wait ≈ **$0.012 per session**
- **Demo cost:** A few cents

---

## 9. Code Interpreter

**Demo difficulty: Easy (code) / Medium (infra) | Local dev: No**

### Minimal Setup

```python
from bedrock_agentcore.tools.code_interpreter_client import CodeInterpreter

code_client = CodeInterpreter('us-west-2')
code_client.start()

result = code_client.invoke({
    "code": """
import numpy as np
data = np.array([1, 2, 3, 4, 5])
print(f"Mean: {data.mean()}")
print(f"Std:  {data.std():.4f}")
print(f"Sum:  {data.sum()}")
""",
    "language": "python"
})

print(result)
```

### Dependencies

- `bedrock-agentcore`, `boto3`
- AWS credentials
- Supports Python, JavaScript, TypeScript
- File upload: up to 100 MB inline, 5 GB via S3

### Sample Output

```
Mean: 3.0
Std:  1.4142
Sum:  15

Execution metadata:
{
  "status": "success",
  "execution_time_ms": 342,
  "memory_used_mb": 48,
  "error": false
}
```

### Cost

- **$0.0895/vCPU-hour + $0.00945/GB-hour** (I/O wait free)
- **Example:** 2 min execution, 60% I/O wait ≈ **$0.004 per session**
- **Demo cost:** A few cents

---

## Summary: Demo Priority Matrix

| Component | Code Lines | Local Dev? | AWS Setup | Demo Cost | Verdict |
|-----------|-----------|------------|-----------|-----------|---------|
| **Runtime** | ~10 | Yes | None for local | $0 local | **Demo first** |
| **Code Interpreter** | ~8 | No | Minimal | ~$0.01/run | **High impact, easy** |
| **Browser** | ~10 | No | Minimal | ~$0.01/run | **High impact, easy** |
| **Observability** | 0 (auto) | No | One-time toggle | Cents | **Free win (automatic)** |
| **Memory** | ~15 | No | Minimal | <$1 | **Good narrative** |
| **Evaluations** | ~8 | No | Needs Runtime + Obs | Cents | **Cool if time allows** |
| **Policy** | Cedar file | No | Needs Gateway | Free | **Good for enterprise story** |
| **Gateway** | ~15 | No | IAM role + API spec | Pennies | **Moderate effort** |
| **Identity** | Config-heavy | No | Cognito + IdP | $0 (free tier) | **Skip unless critical** |

### Recommended Demo Order

1. **Runtime** — "Look, 10 lines of code and I have a running agent"
2. **Code Interpreter** — "Now my agent can execute code safely"
3. **Browser** — "And browse the web autonomously"
4. **Observability** — "All of this is automatically traced" (show CloudWatch dashboard)
5. **Memory** — "The agent remembers across sessions"
6. **Evaluations** — "And I can auto-score quality" (if time permits)
7. **Policy → Gateway → Identity** — mention conceptually, demo only if audience cares about enterprise governance
