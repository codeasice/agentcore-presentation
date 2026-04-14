# AgentCore Workshop — Presentation Script

> **Scene:** WorkshopScene | **Duration:** ~30 minutes | **Setting:** Steampunk workshop, conveyor belt, lifeless automaton
>
> **Presenter:** Cody | **Audience:** Developers, builders, the curious
>
> _This script covers the Workshop scene — the beating heart of the presentation — where nine AgentCore components are demonstrated live, one by one._

---

## Opening Beat — "Just Metal"

**[Automaton stands idle at left of stage. Conveyor belt runs. Workshop ambiance.]**

> "Welcome to the workshop. This is where we build. You see that automaton right there? Right now, it's just metal. No brain, no identity, no tools, no safety system. Over the next thirty minutes, we're going to bring it to life — one component at a time. Everything I do, you'll see the actual command or code on screen. No black boxes. Let's start."

**Presenter Notes:**
- Gesture toward the automaton. Let the silence land for a beat after "just metal."
- The phrase "no black boxes" is your contract with the audience. It earns trust. Mean it.
- Pace: unhurried. You have 30 minutes and 9 components — roughly 3 minutes each.

---

## Component 1 — Runtime

### The Body

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Every agent needs a place to live. Runtime is the body — the chassis. You write your agent, deploy it, and Runtime handles execution, scaling, and lifecycle. Let me show you how fast this is."

**SHOW — Terminal Commands:**

```bash
pip install bedrock-agentcore bedrock-agentcore-starter-toolkit
agentcore create --project-name MyAgent --non-interactive
cd MyAgent
agentcore dev
agentcore invoke '{"prompt": "Hello world!"}'
```

**SHOW — Code:**

```python
from bedrock_agentcore.runtime import BedrockAgentCoreApp

app = BedrockAgentCoreApp()

@app.entrypoint
def invoke(payload):
    user_message = payload.get("prompt", "Hello")
    return {"result": f"You said: {user_message}"}

if __name__ == "__main__":
    app.run()
```

**KEY TALKING POINT:**
> "Five commands. That's it. You go from nothing to a running agent with a dev server and hot reloading. And when you deploy — roughly nine cents per vCPU-hour. A light agent running a minute a day costs about two dollars and forty-three cents a month."

**Presenter Notes:**
- This is the foundation — keep it brisk and confident. The audience should feel: _"Oh, that's actually easy."_
- Difficulty: **Easy**. This runs locally. Great live demo candidate.
- Pause after showing the output. Let them read `"You said: Hello world!"` — it's satisfying.

**TRANSITION:** "Good. We have a body. But a body without identity is just... a thing anyone can poke at."

---

## Component 2 — Identity

### The Antenna

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Identity is authentication and authorization. It integrates with Cognito, Google, Okta, Microsoft Entra — your existing identity provider. The agent knows *who* is talking to it, and it can act on their behalf."

**SHOW — Code:**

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

**KEY TALKING POINT:**
> "One decorator. That's the difference between an open agent and a secure one. The `@requires_access_token` decorator handles the entire OAuth dance — federated login, token exchange, scoping. The agent can now access Google Drive *as the user*, not as itself. And Cognito's free tier covers ten thousand monthly active users."

**Presenter Notes:**
- Difficulty: **Hard** to demo live (requires Cognito pool setup). Walk through the code and show the sample output instead.
- Emphasize the *decorator pattern* — single line of defense, declarative security.
- The audience insight: _"My agent can access external services on behalf of my users."_

**TRANSITION:** "Now our automaton has a body and knows who's talking to it. But knowing who someone is and knowing what they're *allowed to do* — those are very different things."

---

## Component 3 — Policy

### The Governor

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Policy is enterprise governance. It uses Cedar — a policy language from AWS — to define fine-grained authorization rules. Not suggestions. *Enforcement.*"

**SHOW — Code (Cedar Policy):**

```cedar
// Allow refunds under $500 only
permit(
  principal is AgentCore::OAuthUser,
  action == AgentCore::Action::"RefundTool__process_refund",
  resource == AgentCore::Gateway::"arn:aws:bedrock-agentcore:..."
)
when {
  principal.hasTag("role") &&
  principal.getTag("role") == "manager" &&
  context.input.amount < 500
};
```

**SHOW — Sample Output (Allowed vs. Blocked):**

> **Allowed:** `{"tools": [{"name": "process_refund", "permitted": true}]}`
>
> **Blocked:** `{"error": {"decision": "DENY", "reason": "user role is not manager"}}`

**KEY TALKING POINT:**
> "Read that policy out loud. If the user is a manager AND the amount is under five hundred dollars, allow the refund. Otherwise? Deny. The agent doesn't get to decide — the policy decides. This is how you sleep at night when your agent handles money."

**Presenter Notes:**
- Difficulty: **Medium**. Walk through the Cedar policy line by line.
- The dramatic beat: read the DENY output. Let them *feel* the guardrail catch.
- Cost: policy evaluation is free with AgentCore. Gateway calls are $0.005 per thousand.

**TRANSITION:** "We've got a body, identity, and rules. But right now, we're flying blind. If something goes wrong, we wouldn't even know."

---

## Component 4 — Observability

### The Diagnostic Panel

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Observability is automatic tracing and monitoring. If your agent runs on Runtime, you get this for free — zero code changes. For other agents, it's a few environment variables and one command."

**SHOW — Terminal Commands:**

```bash
export AGENT_OBSERVABILITY_ENABLED=true
export OTEL_PYTHON_DISTRO=aws_distro
export OTEL_PYTHON_CONFIGURATOR=aws_configurator
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-demo-agent"
pip install aws-opentelemetry-distro strands-agents
opentelemetry-instrument python agent.py
```

**SHOW — Sample Dashboard Output:**

```
CloudWatch GenAI Observability Dashboard:

Session: user-session-123
├── Trace 1 (Request-response cycle, 2.3s)
│   ├── Span: LLM Invocation (1.8s) — model: claude-3-sonnet
│   ├── Span: Tool Call: weather_lookup (0.3s) — status: success
│   └── Span: Response Generation (0.2s)
├── Trace 2 ...
```

**KEY TALKING POINT:**
> "Every invocation. Every tool call. Every response — traced and logged. OpenTelemetry-compatible, viewable in CloudWatch. Because here's the thing: if you can't see what your agent is doing, you can't trust it. And if you can't trust it, you can't ship it."

**Presenter Notes:**
- Difficulty: **Easy**. The env-var approach is very visual and memorable.
- Emphasize "zero code changes" for Runtime-hosted agents — that's the magic line.
- Cost: $0.35/GB for spans. A few cents for light usage.

**TRANSITION:** "Good. Now we can see everything. But seeing what happened and knowing whether it was *good* — that's the next step."

---

## Component 5 — Evaluations

### The Testing Device

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Evaluations is automated quality scoring. You define what 'good' means, and Evaluations measures it — continuously. Helpfulness. Correctness. Goal success rate. All built-in."

**SHOW — Code:**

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

**SHOW — Sample Output:**

```json
{
  "evaluatorId": "Builtin.Helpfulness",
  "value": 0.83,
  "label": "Very Helpful",
  "explanation": "The agent provided a comprehensive and actionable response..."
}
```

**KEY TALKING POINT:**
> "Zero point eight three — Very Helpful. And it tells you *why*. This isn't a vibe check. This is a structured, repeatable quality measurement. Run it on-demand during development, or set it to continuous in production with a sampling rate. Because 'it seems to work' is not a deployment strategy."

**Presenter Notes:**
- Difficulty: **Medium**. Requires Runtime + Observability to be set up first.
- Emphasize the `explanation` field — it's not just a number, it's reasoning.
- The quotable line: _"'It seems to work' is not a deployment strategy."_

**TRANSITION:** "Our automaton can run, authenticate, enforce rules, trace itself, and measure quality. But it still has the memory of a goldfish. Every conversation starts from zero."

---

## Component 6 — Memory

### The Brain

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Memory is how your agent *remembers*. Short-term memory for the current conversation. Long-term memory that persists across sessions. And semantic search to find what's relevant."

**SHOW — Code:**

```python
from bedrock_agentcore.memory import MemoryClient
from bedrock_agentcore.memory.session import MemorySessionManager
from bedrock_agentcore.memory.constants import ConversationalMessage, MessageRole

client = MemoryClient(region_name="us-west-2")
memory = client.create_memory(
    name="DemoMemory",
    description="Demo memory for customer support"
)

session_mgr = MemorySessionManager(
    memory_id=memory.get("id"),
    region_name="us-west-2"
)
session = session_mgr.create_memory_session(
    actor_id="User1",
    session_id="session-001"
)

session.add_turns(messages=[
    ConversationalMessage("I prefer email over phone calls", MessageRole.USER),
    ConversationalMessage("Noted! I'll contact you via email.", MessageRole.ASSISTANT)
])

memories = session.search_long_term_memories(
    query="How does this user prefer to be contacted?",
    namespace_prefix="/",
    top_k=3
)
```

**SHOW — Sample Output:**

```json
{
  "content": { "text": "Customer prefers email communication over phone calls" },
  "score": 0.92
}
```

**KEY TALKING POINT:**
> "The user said 'I prefer email.' The agent extracted that. Stored it. And later, when you search 'How does this user prefer to be contacted?' — it comes back with a ninety-two percent relevance score. That's not keyword matching. That's semantic understanding. Your agent doesn't just hear — it *remembers*."

**Presenter Notes:**
- Difficulty: **Medium**. SDK-driven, no CLI shortcuts.
- The demo is the *search* — show the query and the result side-by-side. The 0.92 score is the dramatic payoff.
- Cost: under $1 for dozens of test conversations.

**TRANSITION:** "A brain that remembers. Beautiful. But our automaton still can't *do* anything in the outside world. It needs tools. And tools need a gateway."

---

## Component 7 — Gateway

### The Neural Pathways

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Gateway is how you give your agent tools. It takes your APIs, Lambda functions, and OpenAPI specs — and turns them into MCP-compatible tools the agent can discover and call natively."

**SHOW — Code:**

```python
import boto3

client = boto3.client('bedrock-agentcore-control')

gateway = client.create_gateway(
    name="demo-gateway",
    roleArn="arn:aws:iam::123456789012:role/gateway-role",
    protocolType="MCP",
    authorizerType="NONE"
)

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

**SHOW — Sample Output:**

```
MCP ListTools response:
{
  "tools": [
    {"name": "getCurrentWeather", "description": "Get current weather for a location"},
    {"name": "getForecast", "description": "Get 7-day forecast"}
  ]
}
```

**KEY TALKING POINT:**
> "I gave it a URL to an OpenAPI spec. Gateway parsed it, wrapped it, and now the agent has two new tools — getCurrentWeather and getForecast. The agent didn't need to know anything about HTTP, REST, or authentication. It just sees tools. That's the abstraction. And at half a cent per thousand invocations, the cost is essentially invisible."

**Presenter Notes:**
- Difficulty: **Medium-Hard**. The "MCP" acronym may be new — briefly explain: _"Model Context Protocol — an open standard for agent-tool communication."_
- The demo power is in the ListTools output — the agent *discovered* tools from a raw API spec.

**TRANSITION:** "Tools unlocked. But sometimes the tool you need isn't an API call — it's a web browser."

---

## Component 8 — Browser

### The Spyglass

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Browser is a cloud-hosted browser sandbox. Your agent can navigate web pages, take screenshots, extract content, interact with UIs — all running securely in AWS via Playwright. No local browser needed."

**SHOW — Code:**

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

**KEY TALKING POINT:**
> "Your agent just opened a browser in the cloud, navigated to a website, took a screenshot, and extracted the content. This is Playwright running in a secure AWS sandbox — not on your machine, not on the user's machine. The agent can see the web. And you only pay for active CPU time — I/O wait is free. A ten-minute session with eighty percent wait time costs about a penny."

**Presenter Notes:**
- Difficulty: **Easy** conceptually — the Playwright pattern is familiar to many devs.
- Emphasize "I/O wait is free" — that's the cost model differentiator.
- If time permits, the screenshot capability is a great visual hook.

**TRANSITION:** "One more. Our automaton can think, remember, authenticate, enforce policy, use tools, and browse the web. But sometimes it needs to *compute.*"

---

## Component 9 — Code Interpreter

### The Analytical Backpack

**[Component arrives on conveyor belt. Code panel displays.]**

**SAY:**

> "Code Interpreter is sandboxed code execution. Python, JavaScript, TypeScript — running in an isolated environment. When the agent needs to calculate, analyze data, or run a script, this is how."

**SHOW — Code:**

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

**SHOW — Sample Output:**

```
Mean: 3.0
Std:  1.4142
Sum:  15

Execution metadata:
  status: success
  execution_time_ms: 342
  memory_used_mb: 48
```

**KEY TALKING POINT:**
> "The agent just ran numpy in a sandbox. Not on your server. Not anywhere near your production data. An isolated container that spins up, executes, and tears down. Supports file uploads up to five gigs via S3. And like Browser — you only pay for active compute. A two-minute execution costs less than half a cent."

**Presenter Notes:**
- Difficulty: **Easy**. Simple, satisfying demo — numbers in, numbers out.
- This is the final component — let the "completeness" land. The automaton is now fully assembled.
- Let the audience absorb the output before moving on.

---

## Closing Beat — "It's Alive"

**[All 9 components installed. Automaton plays powerup animation.]**

**SAY:**

> "That's nine components. Nine capabilities. And our automaton — the one that started as just metal — can now run anywhere, authenticate users, enforce enterprise policy, trace every action, measure its own quality, remember across sessions, discover and use tools, browse the web, and execute code."

**[Pause. Let the powerup animation finish.]**

> "Everything you saw was real code. Real commands. Real output. No black boxes."

**[Beat.]**

> "Let's take it out into the world and see what happens."

**Presenter Notes:**
- This is the emotional peak of the Workshop. The automaton is alive.
- Resist the urge to rush. The powerup animation is doing work — let it breathe.
- The transition to WorldScene should feel like opening the workshop doors: anticipation, not conclusion.

---

## Quick Reference — Component Order & Timing

| # | Component | Analogy | Difficulty | ~Time |
|---|-----------|---------|------------|-------|
| 1 | Runtime | Body/Chassis | Easy | 3 min |
| 2 | Identity | Antenna | Hard | 3 min |
| 3 | Policy | Governor | Medium | 3 min |
| 4 | Observability | Diagnostic Panel | Easy | 3 min |
| 5 | Evaluations | Testing Device | Medium | 3 min |
| 6 | Memory | Brain | Medium | 4 min |
| 7 | Gateway | Neural Pathways | Medium-Hard | 3 min |
| 8 | Browser | Spyglass | Easy | 3 min |
| 9 | Code Interpreter | Analytical Backpack | Easy | 3 min |

**Total Workshop Time:** ~28–32 minutes

---

## Pacing & Energy Guide

| Phase | Components | Energy | Audience State |
|-------|-----------|--------|----------------|
| **Foundation** | Runtime, Identity | Confident, steady | Curious, assessing |
| **Governance** | Policy, Observability | Authoritative | Leaning in, "this is real" |
| **Quality** | Evaluations, Memory | Warm, detailed | Engaged, impressed |
| **Capabilities** | Gateway, Browser, Code Interpreter | Accelerating | Excited, wanting to try |
| **Closing Beat** | Powerup animation | Quiet pride | Applause territory |

---

## Audience Engagement Cues

- **After Runtime:** Glance up. Smile. _"Five commands."_ Let it sink in.
- **After Policy DENY:** Read the error message aloud like a verdict. Dramatic.
- **After Memory search:** Point at the 0.92 score. _"Semantic, not keyword."_
- **After Gateway ListTools:** _"It discovered the tools itself."_ — Raise eyebrows.
- **After Code Interpreter:** Count on your fingers — _"Nine."_ — Then look at the automaton.

---

*Crafted for Master Cody's AgentCore presentation at CodeStock 2026.*
*May the gears turn true and the audience leave transformed.*
