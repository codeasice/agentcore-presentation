# AgentCore Presentation Commands - Quick Reference

## Component 1: Runtime (Power Up)

### CLI Command
```bash
agentcore invoke '{"prompt": "power up"}'
```

### Python SDK (boto3)
```python
import boto3
import json

agent_core_client = boto3.client('bedrock-agentcore')
payload = json.dumps({"prompt": "power up"}).encode()

response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload
)
```

### Python SDK (High-level)
```python
from bedrock_agentcore import BedrockAgentCoreApp

app = BedrockAgentCoreApp()

@app.entrypoint
def my_agent(payload):
    return {"result": "Powering up!"}

if __name__ == "__main__":
    app.run()
```

---

## Component 2: Identity (Login/Authentication)

### CLI Command
```bash
# Identity configured during agent creation
agentcore create
```

### Python SDK (Authentication Token)
```python
import boto3
import json

agent_core_client = boto3.client('bedrock-agentcore')
payload = json.dumps({"prompt": "Hello"}).encode()

response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload,
    bearerToken=auth_token  # Identity token
)
```

### Note
- Identity integrates with IdP (Cognito, Okta, Microsoft Entra ID, Auth0)
- Bearer tokens passed in `invoke_agent_runtime` calls
- "Welcome Cody" message shown after authentication

---

## Component 3: Gateway/Tools (Power Up Command)

### CLI Command
```bash
agentcore gateway \
  --name my-gateway \
  --target arn:aws:lambda:us-west-2:123456789012:function:MyFunction \
  --execution-role MyExecutionRole
```

### Python SDK
```python
# Gateway configured via CLI or AWS Console
# Tools then accessible through agent runtime
# Agent can use tools via tool calls in prompts
```

### Note
- Gateway converts APIs/Lambda into MCP-compatible tools
- Tools accessible to agent automatically
- Character can move/walk after tools connected

---

## Component 4: Memory (Remember Interactions)

### Python SDK
```python
from bedrock_agentcore.memory import MemoryClient

client = MemoryClient(region_name="us-east-1")

# Create memory instance
memory = client.create_memory(
    name="AgentMemory",
    description="Memory for agent conversations",
)

# Store event
client.create_event(
    memory_id=memory.get("id"),
    actor_id="User84",
    session_id="Session1",
    messages=[
        ("What's my name?", "USER"),
        ("Your name is Cody", "ASSISTANT"),
    ],
)

# Retrieve memory
events = client.get_events(
    memory_id=memory.get("id"),
    session_id="Session1"
)
```

### Note
- `create_memory()` - Creates memory instance
- `create_event()` - Stores events/messages
- `get_events()` - Retrieves memory
- Supports short-term (session) and long-term (persistent) memory

---

## Component 5: Guardrails/Policy (Safety Limits)

### CLI Command - Create Policy Engine
```bash
agentcore policy create-policy-engine \
  --name "SafetyPolicyEngine" \
  --description "Policy engine for agent safety limits"
```

### CLI Command - Create Policy
```bash
agentcore policy create-policy \
  --policy-engine-id "SafetyPolicyEngine-abc123" \
  --name "PowerLimitPolicy" \
  --definition '{"cedar": {"statement": "permit(principal, action == AgentCore::Action::\"PowerTarget___power_up\", resource == AgentCore::Gateway::\"arn:aws:bedrock-agentcore:us-east-1:123456789012:gateway/my-gateway\") when { context.input.power_level <= 100 };"}}' \
  --description "Policy to limit power to 100% maximum"
```

### Natural Language Policy (Alternative)
```python
# Policies can also be defined in natural language
policy_definition = """
Prevent the agent from:
- Powering up beyond 100%
- Accessing unauthorized resources
- Performing dangerous operations
"""
```

### Note
- Policies use Cedar language or natural language
- Policies intercept tool calls before execution
- Limiter module appears on automaton when policy active

---

## Component 6: Observability (Monitoring)

### Python SDK
```python
import boto3

# Observability automatically enabled with Runtime
# Access traces via CloudWatch
cloudwatch = boto3.client('cloudwatch')

# Get agent traces
traces = cloudwatch.get_metric_statistics(
    Namespace='AgentCore/Runtime',
    MetricName='AgentInvocations',
    Dimensions=[
        {'Name': 'AgentRuntimeArn', 'Value': agent_arn}
    ],
    StartTime=start_time,
    EndTime=end_time,
    Period=300,
    Statistics=['Sum']
)
```

### Note
- Observability automatically enabled with AgentCore Runtime
- Traces available through CloudWatch
- OpenTelemetry (OTEL) compatible format
- Antenna indicator shows when observability active

---

## Component 7: Browser Tool

### Python SDK (Agent Uses Browser)
```python
# Browser is built-in tool, automatically available
# Agent uses it via tool calls in prompts

payload = json.dumps({
    "prompt": "What's the weather today?",
    "tools": ["browser"]  # Agent can use browser tool
}).encode()

response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload
)
```

### Note
- Browser tool is built-in, no configuration needed
- Agent uses it automatically when needed
- Fast, secure cloud-based browser runtime

---

## Component 8: Code Interpreter

### Python SDK (Agent Uses Code Interpreter)
```python
# Code Interpreter is built-in tool, automatically available
# Agent uses it via tool calls in prompts

payload = json.dumps({
    "prompt": "Solve this math problem: 2x + 5 = 15",
    "tools": ["code_interpreter"]  # Agent can use code interpreter
}).encode()

response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload
)
```

### Note
- Code Interpreter is built-in, no configuration needed
- Supports Python, JavaScript, TypeScript
- Isolated sandbox environment
- Agent uses it automatically when needed

---

## Installation Commands

### Install AgentCore CLI/SDK
```bash
pip install bedrock-agentcore-starter-toolkit
```

### Verify Installation
```bash
agentcore --help
```

### Create Agent
```bash
agentcore create
```

### Deploy Agent
```bash
agentcore deploy
```

---

## Session Management

### Create New Session
```python
import uuid

session_id = str(uuid.uuid4())  # Generate unique session ID
```

### Continue Existing Session
```python
# Use same session_id from previous request
session_id = "existing-session-id"
```

### Note
- Use UUID for session IDs to avoid collisions
- Same session ID maintains conversation context
- Each session runs in isolated microVM

---

## Streaming Response Handling

### Python SDK (Streaming)
```python
response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload
)

# Handle streaming response
if "text/event-stream" in response.get("contentType", ""):
    content = []
    for line in response["response"].iter_lines(chunk_size=10):
        if line:
            line = line.decode("utf-8")
            if line.startswith("data: "):
                line = line[6:]
                print(line)  # Show progressive response
                content.append(line)
```

### Note
- Streaming provides real-time feedback
- Progressive responses shown as they arrive
- Better user experience than waiting for complete response

---

## Multi-Modal Support

### Python SDK (With Image)
```python
import base64

# Read and encode image
with open("image.jpg", "rb") as image_file:
    image_data = base64.b64encode(image_file.read()).decode('utf-8')

# Prepare multi-modal payload
payload = json.dumps({
    "prompt": "Describe what you see in this image",
    "media": {
        "type": "image",
        "format": "jpeg",
        "data": image_data
    }
}).encode()

response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload
)
```

### Note
- Supports text, images, audio, video
- Payload up to 100 MB
- Multi-modal capabilities built-in

---

## Quick Command Cheat Sheet

| Component | CLI Command | Python SDK |
|-----------|-------------|------------|
| **Runtime** | `agentcore invoke '{"prompt": "..."}'` | `boto3.client('bedrock-agentcore').invoke_agent_runtime()` |
| **Identity** | `agentcore create` | Bearer token in `invoke_agent_runtime()` |
| **Gateway** | `agentcore gateway --name ... --target ...` | Configured via CLI |
| **Memory** | N/A | `MemoryClient().create_memory()` |
| **Policy** | `agentcore policy create-policy-engine` | Configured via CLI |
| **Observability** | N/A | Automatic, CloudWatch |
| **Browser** | N/A | Built-in, automatic |
| **Code Interpreter** | N/A | Built-in, automatic |

---

## Presentation Flow Commands

### 1. Power Up (Runtime)
```bash
agentcore invoke '{"prompt": "power up"}'
```

### 2. Login (Identity)
```python
# Show: "Welcome Cody" after authentication
# Bearer token passed in invoke_agent_runtime()
```

### 3. Move/Walk (Gateway/Tools)
```bash
agentcore gateway --name game-tools --target lambda-arn --execution-role role
```

### 4. Remember (Memory)
```python
from bedrock_agentcore.memory import MemoryClient
client = MemoryClient(region_name="us-east-1")
memory = client.create_memory(name="AgentMemory")
```

### 5. Safety Limits (Policy)
```bash
agentcore policy create-policy-engine --name "SafetyPolicy"
agentcore policy create-policy --policy-engine-id "..." --name "PowerLimit"
```

### 6. Monitoring (Observability)
```python
# Automatic with Runtime
# Show: Antenna indicator, gauges, CloudWatch traces
```

### 7. Browser Search
```python
# Built-in tool
# Agent uses automatically: "What's the weather?"
```

### 8. Code Execution
```python
# Built-in tool
# Agent uses automatically: "Solve this problem"
```

---

## Notes for Presentation

1. **Runtime:** Show blinking light, character comes to life
2. **Identity:** Show login screen, "Welcome Cody" message
3. **Gateway:** Show character can move/walk after tools connected
4. **Memory:** Ask question twice - first time no memory, second time remembers
5. **Policy:** Try to power to 200%, limiter prevents, robot smokes
6. **Observability:** Show blank screen → enable → show gauges/antenna
7. **Browser:** Ask weather, agent searches and responds
8. **Code Interpreter:** Ask math problem, agent solves it

---

## Error Handling

### Common Errors
```python
try:
    response = agent_core_client.invoke_agent_runtime(...)
except agent_core_client.exceptions.ValidationException:
    print("Invalid request parameters")
except agent_core_client.exceptions.ResourceNotFoundException:
    print("Agent runtime not found")
except agent_core_client.exceptions.AccessDeniedException:
    print("Permission denied")
except agent_core_client.exceptions.ThrottlingException:
    print("Rate limit exceeded - retry with backoff")
```

---

## Best Practices

1. **Use Session Management:** Maintain conversation context
2. **Handle Streaming:** Process responses incrementally
3. **Error Handling:** Implement retry logic
4. **Payload Size:** Keep under 100 MB
5. **Unique Session IDs:** Use UUIDs to avoid collisions
6. **Authentication:** Use bearer tokens for user auth
7. **Observability:** Monitor via CloudWatch



