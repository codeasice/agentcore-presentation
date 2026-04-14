# AgentCore Commands Research

## Overview

Amazon Bedrock AgentCore is an agentic platform for building, deploying, and operating AI agents. It includes modular services:
- **Runtime** - Serverless environment for deploying agents
- **Memory** - Context-aware agents with short/long-term memory
- **Gateway** - Connect tools and APIs (MCP-compatible)
- **Identity** - Secure authentication and authorization
- **Code Interpreter** - Isolated sandbox for code execution
- **Browser** - Cloud-based browser runtime
- **Observability** - Monitoring and debugging
- **Evaluations** - Automated agent assessment
- **Policy** - Deterministic control and guardrails

## CLI Commands (Starter Toolkit)

### Installation
```bash
pip install bedrock-agentcore-starter-toolkit
```

### Create Agent
```bash
agentcore create
```
- Bootstraps agent in Strands, LangGraph, OpenAI Agents SDK, or Google ADK
- Picks foundation model (Bedrock, OpenAI, Gemini, Claude, Nova, Llama, Mistral)
- Creates project folder or IaC code (Terraform/CDK)
- Automatically creates Gateway, Memory, enables Observability
- Configures role, entrypoint, requirements, auth model

### Local Development
```bash
agentcore dev
```
Starts local dev server

### Test Agent (Local)
```bash
agentcore invoke --dev "Hello!"
```
Test agent response locally

### Deploy Agent
```bash
agentcore deploy
```
- Consolidates Python code into zip file
- Deploys to AgentCore Runtime
- Configures CloudWatch logging

### Invoke Agent (Deployed)
```bash
agentcore invoke '{"prompt": "tell me a joke"}'
```
Invoke deployed agent with prompt

## Python SDK

### Installation
```bash
pip install bedrock-agentcore
```
OR
```bash
pip install bedrock-agentcore-starter-toolkit
```

### Runtime - Start/Invoke Agent

**Using boto3 (AWS SDK):**
```python
import boto3
import json

# Initialize the Bedrock AgentCore client
agent_core_client = boto3.client('bedrock-agentcore')

# Prepare the payload
payload = json.dumps({"prompt": "power up"}).encode()

# Invoke the agent
response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload
)

# Process streaming response
if "text/event-stream" in response.get("contentType", ""):
    content = []
    for line in response["response"].iter_lines(chunk_size=10):
        if line:
            line = line.decode("utf-8")
            if line.startswith("data: "):
                line = line[6:]
                print(line)
                content.append(line)
    print("\nComplete response:", "\n".join(content))
```

**Using BedrockAgentCoreApp (Higher-level SDK):**
```python
from bedrock_agentcore import BedrockAgentCoreApp

app = BedrockAgentCoreApp()

@app.entrypoint
def my_agent(payload):
    return {"result": f"Hello {payload.get('name', 'World')}!"}

if __name__ == "__main__":
    app.run()
```

**Key Points:**
- Uses `boto3.client('bedrock-agentcore')` for low-level API calls
- `invoke_agent_runtime()` method with `agentRuntimeArn`, `runtimeSessionId`, `payload`
- Supports streaming responses (`text/event-stream`)
- Session management via `runtimeSessionId`
- Payload up to 100 MB (supports multi-modal)

### Identity - Authentication

**Note:** Need to research exact Python SDK calls. Likely structure:

```python
from agentcore_sdk import AgentCoreIdentity
# OR
from bedrock_agentcore import Identity

# Initialize identity
identity = AgentCoreIdentity(...)

# Authenticate/login
token = identity.authenticate(
    username="...",
    password="..."
)

# Create agent identity
agent_id = identity.create_agent_identity(
    name="...",
    permissions=[...]
)
```

**Research Needed:**
- Exact import statements
- Authentication methods
- Identity creation
- Token management
- Integration with IdP (Cognito, Okta, etc.)

### Gateway - Connect Tools

**Note:** Need to research exact Python SDK calls. Likely structure:

```python
from agentcore_sdk import AgentCoreGateway
# OR
from bedrock_agentcore import Gateway

# Initialize gateway
gateway = AgentCoreGateway(...)

# Connect tool/MCP server
gateway.connect_tool(
    tool_name="...",
    endpoint="...",
    auth_config={...}
)

# List available tools
tools = gateway.list_tools()
```

**Research Needed:**
- Exact import statements
- Tool connection methods
- MCP server integration
- Tool discovery
- Authentication configuration

### Memory - Enable/Disable

**Python SDK Example:**
```python
from bedrock_agentcore.memory import MemoryClient

# Initialize memory client
client = MemoryClient(region_name="us-east-1")

# Create memory instance
memory = client.create_memory(
    name="CustomerSupportAgentMemory",
    description="Memory for customer support conversations",
)

# Create event (store memory)
client.create_event(
    memory_id=memory.get("id"),
    actor_id="User84",
    session_id="OrderSupportSession1",
    messages=[
        ("Hi, I'm having trouble with my order #12345", "USER"),
    ],
)

# Retrieve memory
events = client.get_events(
    memory_id=memory.get("id"),
    session_id="OrderSupportSession1"
)
```

**Key Points:**
- Uses `MemoryClient` from `bedrock_agentcore.memory`
- `create_memory()` to create memory instance
- `create_event()` to store events/messages
- `get_events()` to retrieve memory
- Supports both short-term (session) and long-term (persistent) memory

### Observability - Enable/Disable

**Note:** Need to research exact Python SDK calls. Likely structure:

```python
from agentcore_sdk import AgentCoreObservability
# OR
from bedrock_agentcore import Observability

# Initialize observability
observability = AgentCoreObservability(...)

# Enable observability
observability.enable(
    agent_id="...",
    config={...}
)

# Get traces
traces = observability.get_traces(
    agent_id="...",
    session_id="..."
)
```

**Research Needed:**
- Exact import statements
- Enable/disable methods
- Trace retrieval
- CloudWatch integration
- OpenTelemetry format

### Policy - Configure Guardrails

**Note:** Need to research exact Python SDK calls. Likely structure:

```python
from agentcore_sdk import AgentCorePolicy
# OR
from bedrock_agentcore import Policy

# Initialize policy
policy = AgentCorePolicy(...)

# Create policy rule
policy.create_rule(
    rule_name="...",
    rule_definition="...",  # Natural language or Cedar
    scope="gateway" | "runtime"
)

# Apply policy
policy.apply(
    agent_id="...",
    rule_name="..."
)
```

**Research Needed:**
- Exact import statements
- Policy creation methods
- Cedar policy language syntax
- Natural language policy rules
- Policy application

## Resources for Further Research

### Official Documentation
- [AgentCore Overview](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html)
- [Runtime Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html)
- [Identity Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity.html)
- [Gateway Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html)
- [Memory Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html)
- [Observability Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html)
- [Policy Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html)

### GitHub Repositories
- [AgentCore Samples](https://github.com/awslabs/amazon-bedrock-agentcore-samples/)
- [Starter Toolkit](https://github.com/aws/bedrock-agentcore-starter-toolkit)

### PyPI Packages
- `bedrock-agentcore-starter-toolkit` - CLI toolkit
- `agentcore-sdk` - Python SDK (may be different package name)

## Next Steps

1. **Check GitHub Samples Repository** - Look for actual Python code examples
2. **Review Starter Toolkit Source** - Understand how CLI commands map to SDK calls
3. **Test Local Installation** - Install packages and explore available methods
4. **Review API Documentation** - Check for REST API documentation that shows request/response formats
5. **Create Test Scripts** - Build simple test scripts to understand actual SDK usage

## Presentation Commands (Actual)

Based on our presentation structure, here are the actual commands we can show:

### Component 1: Runtime
**CLI:**
```bash
agentcore invoke '{"prompt": "power up"}'
```

**Python SDK:**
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

### Component 2: Identity
**CLI:**
```bash
# Identity is typically configured during agent creation
agentcore create
```

**Python SDK:**
```python
# Identity is handled through authentication tokens
# Bearer tokens can be passed in invoke_agent_runtime calls
# Or configured through IdP integration (Cognito, Okta, etc.)
```

### Component 3: Gateway/Tools
**CLI:**
```bash
agentcore gateway \
  --name my-gateway \
  --target arn:aws:lambda:us-west-2:123456789012:function:MyFunction \
  --execution-role MyExecutionRole
```

**Python SDK:**
```python
# Gateway is typically configured via CLI or AWS Console
# Tools are then accessible through the agent runtime
```

### Component 4: Memory
**Python SDK:**
```python
from bedrock_agentcore.memory import MemoryClient

client = MemoryClient(region_name="us-east-1")
memory = client.create_memory(
    name="AgentMemory",
    description="Memory for agent conversations",
)
```

### Component 5: Guardrails/Policy
**CLI:**
```bash
# Create policy engine
agentcore policy create-policy-engine \
  --name "RefundPolicyEngine" \
  --description "Policy engine to regulate refund operations"

# Create policy
agentcore policy create-policy \
  --policy-engine-id "testPolicyEngine-abc123" \
  --name "RefundPolicy" \
  --definition '{"cedar": {"statement": "permit(principal, action == AgentCore::Action::\"RefundTarget___process_refund\", resource == AgentCore::Gateway::\"arn:aws:bedrock-agentcore:us-east-1:123456789012:gateway/my-gateway\") when { context.input.amount < 1000 };"}}' \
  --description "Policy to allow refunds under $1000"
```

### Component 6: Observability
**Python SDK:**
```python
# Observability is automatically enabled when using AgentCore Runtime
# Traces are available through CloudWatch
# Can be accessed via boto3 or AWS Console
```

### Component 7: Browser/Code Interpreter
**Python SDK:**
```python
# Browser and Code Interpreter are built-in tools
# They're available to agents automatically when using AgentCore Runtime
# No explicit configuration needed - agents can use them via tool calls
```

## Notes

- **CLI vs SDK:** CLI commands are simpler but SDK gives more control
- **Local vs Cloud:** Runtime can run locally, but LLM typically in cloud
- **Framework Agnostic:** Works with LangGraph, Strands, CrewAI, etc.
- **Model Flexibility:** Works with any LLM (Bedrock, OpenAI, Claude, etc.)
- **MCP Support:** Gateway supports Model Context Protocol
- **Session Isolation:** Each session runs in dedicated microVM

## Action Items

1. ✅ Research AgentCore overview and components
2. ✅ Find CLI commands
3. ✅ Research Python SDK exact syntax (boto3 and BedrockAgentCoreApp)
4. ✅ Find code examples (found in AWS documentation)
5. ⏳ Test local installation
6. ⏳ Create test scripts
7. ✅ Document exact commands for presentation

## Summary

**Key Findings:**
- **Runtime:** Use `boto3.client('bedrock-agentcore').invoke_agent_runtime()` or `BedrockAgentCoreApp`
- **Memory:** Use `MemoryClient` from `bedrock_agentcore.memory`
- **Gateway:** Configure via CLI `agentcore gateway` command
- **Policy:** Configure via CLI `agentcore policy` commands
- **Identity:** Handled through authentication tokens and IdP integration
- **Observability:** Automatically enabled, accessible via CloudWatch
- **Browser/Code Interpreter:** Built-in tools, automatically available

**Package Installation:**
```bash
pip install bedrock-agentcore
# OR
pip install bedrock-agentcore-starter-toolkit
```

**Main Import Patterns:**
- `boto3.client('bedrock-agentcore')` - Low-level API access
- `from bedrock_agentcore import BedrockAgentCoreApp` - High-level app framework
- `from bedrock_agentcore.memory import MemoryClient` - Memory operations

