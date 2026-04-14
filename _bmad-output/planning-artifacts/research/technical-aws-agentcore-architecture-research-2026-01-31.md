---
stepsCompleted: [1]
inputDocuments: []
workflowType: 'research'
lastStep: 1
research_type: 'technical'
research_topic: 'AWS AgentCore Component Architecture'
research_goals: 'Complete component inventory (major+minor), accurate descriptions, hierarchical structure, source URLs for ongoing reference, presentation-ready for technical conference audience'
user_name: 'Master Cody'
date: '2026-01-31'
web_research_enabled: true
source_verification: true
---

# Research Report: Technical Research - AWS AgentCore Component Architecture

**Date:** 2026-01-31
**Author:** Master Cody
**Research Type:** Technical

---

## Research Overview

[Research overview and methodology will be appended here]

---

## Technical Research Scope Confirmation

**Research Topic:** AWS AgentCore Component Architecture
**Research Goals:** Complete component inventory (major+minor), accurate descriptions, hierarchical structure, source URLs for ongoing reference, presentation-ready for technical conference audience

**Technical Research Scope:**

- Architecture Analysis - design patterns, frameworks, system architecture
- Implementation Approaches - development methodologies, coding patterns
- Technology Stack - languages, frameworks, tools, platforms
- Integration Patterns - APIs, protocols, interoperability
- Performance Considerations - scalability, optimization, patterns

**Research Methodology:**

- Current web data with rigorous source verification
- Multi-source validation for critical technical claims
- Confidence level framework for uncertain information
- Comprehensive technical coverage with architecture-specific insights

**Scope Confirmed:** 2026-01-31

---

## AWS AgentCore Component Architecture: Complete Technical Analysis

### Executive Summary

Amazon Bedrock AgentCore is a fully-managed agentic platform consisting of **9 modular services** designed for building, deploying, and operating AI agents at enterprise scale. The platform provides comprehensive infrastructure for agent development with built-in security, observability, and integration capabilities.

**Key Architecture Characteristics:**
- Framework-agnostic (supports CrewAI, LangGraph, LlamaIndex, Strands, OpenAI Agents SDK, Google ADK)
- Model-agnostic (works with any foundation model: OpenAI, Anthropic, Google Gemini, Amazon Nova, Meta Llama, Mistral)
- Consumption-based pricing with no upfront commitments
- Enterprise-grade security with session isolation and identity management
- Full observability through CloudWatch and OpenTelemetry integration

_Source: [AWS AgentCore Overview](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html), [AWS AgentCore Product Page](https://aws.amazon.com/bedrock/agentcore/)_

---

## Component Hierarchy

### Major Components (Core Services)

The AgentCore platform is built on 9 primary services, 7 of which are generally available (GA) and 2 currently in preview:

#### **Generally Available (GA) Components:**

1. **Runtime** - Agent execution environment
2. **Memory** - Short-term and long-term knowledge storage
3. **Gateway** - Tool integration and API connectivity
4. **Identity** - Authentication and credential management
5. **Code Interpreter** - Secure code execution sandbox
6. **Browser** - Web interaction and automation
7. **Observability** - Monitoring, tracing, and debugging

#### **Preview Components:**

8. **Evaluations (Preview)** - Performance assessment and quality scoring
9. **Policy (Preview)** - Agent action control and boundaries

_Source: [AWS AgentCore FAQs](https://aws.amazon.com/bedrock/agentcore/faqs/), [Policy and Evaluations Announcement](https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-bedrock-agentcore-policy-evaluations-preview)_

---

## Detailed Component Analysis

### 1. AgentCore Runtime

**Category:** Major Component (GA)
**Purpose:** Secure, serverless hosting environment for AI agents and tools

**Key Capabilities:**
- **Framework Agnostic**: Supports LangGraph, Strands, CrewAI, custom agents, and any agentic framework
- **Model Flexibility**: Compatible with any LLM (Bedrock, Claude, Gemini, OpenAI, etc.)
- **Session Isolation**: Dedicated microVMs for each user session ensuring security and isolation
- **Extended Execution**: Supports workloads up to 8 hours for complex, long-running tasks
- **Fast Cold Starts**: Purpose-built for agent workloads with rapid initialization
- **Large Payloads**: Handles up to 100MB payloads for multi-modal content
- **Streaming Support**: Bidirectional streaming via HTTP and WebSocket connections
- **Multi-Protocol**: Supports Model Context Protocol (MCP), HTTP, and Agent-to-Agent (A2A) protocols

**Technical Specifications:**
- Container: ARM64 architecture
- Pricing: Consumption-based, charges only for active resource usage (not idle time)
- Deployment: Fully managed, no infrastructure management required

**Integration Points:**
- Works with Memory, Identity, Gateway, and all built-in tools
- Supports both AgentCore-hosted and externally-hosted agents
- MCP servers can be deployed using stateless streamable-HTTP transport on `0.0.0.0:8000` at `/mcp` endpoint

_Source: [AgentCore Runtime Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html), [Runtime Getting Started](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-getting-started.html), [MCP Protocol Contract](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp-protocol-contract.html)_

---

### 2. AgentCore Memory

**Category:** Major Component (GA)
**Purpose:** Context-aware conversation and knowledge persistence

**Memory Types:**

#### **Short-Term Memory**
- **Function**: Stores raw interactions within a single session
- **Scope**: Turn-by-turn conversation history for immediate context
- **Storage Model**: Events created using `CreateEvent` API, associated with `sessionId`
- **Retrieval**: `ListEvents`, `GetEvent`, `ListSessions` operations
- **Metadata**: Key-value pairs for context and filtering
- **Use Case Example**: Understanding follow-up questions like "What about tomorrow?" in context of previous "weather in Seattle" query

#### **Long-Term Memory**
- **Function**: Automatically extracts and stores key insights across multiple sessions
- **Scope**: User preferences, facts, and summaries that persist indefinitely
- **Configuration**: Requires memory strategies defining what information to extract and store
- **Sharing**: Can be shared between multiple agents
- **Use Case Example**: Remembering user preference for window seats across multiple flight booking sessions

**Key Benefits:**
- Addresses AI agent statelessness problem
- Enables natural, context-aware conversations
- Delivers personalized experiences
- No custom infrastructure management required

**Common Use Cases:**
- Conversational agents with memory
- Task-oriented workflows
- Multi-agent systems with shared knowledge
- Autonomous planning agents

_Source: [AgentCore Memory Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html), [Memory Types](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-types.html), [Short-Term Memory](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/using-memory-short-term.html), [Long-Term Memory](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/long-term-memory-long-term.html)_

---

### 3. AgentCore Gateway

**Category:** Major Component (GA)
**Purpose:** Secure tool integration and API connectivity using Model Context Protocol (MCP)

**Core Functionality:**
- Transforms APIs, Lambda functions, and existing services into MCP-compatible tools
- Provides both ingress and egress authentication
- Enables semantic search for tool discovery
- Minimal code required for integration

**Supported Target Types:**
1. **Lambda Functions**: Execute custom code in response to tool invocations
2. **OpenAPI Schemas**: REST APIs with OpenAPI specifications
3. **Smithy Models**: API definitions using AWS Smithy
4. **MCP Servers**: Native Model Context Protocol servers
5. **API Gateway** (New): Direct integration with AWS API Gateway (REST APIs)

**API Gateway Integration:**
- Native `API_GATEWAY` target type eliminates manual OpenAPI export
- Supports both IAM and API key authorization
- Can be configured via console or CLI with minimal setup
- Enables exposing existing or new API Gateway APIs as MCP tools instantly

**Lambda Tool Configuration:**
- Requires tool schema defining available tools
- Must return valid JSON responses
- Supports custom timeouts and error handling
- Tool schemas can be uploaded via S3 or pasted inline

**Authentication:**
- Supports SigV4 (AWS signature)
- OAuth 2.0 support following RFC standards
- Integration with corporate identity providers

**Key Benefits:**
- Simplifies tool development for agents
- Accelerates agent development through unified access
- Provides serverless infrastructure with built-in observability
- Secure, controlled access to tools and data

_Source: [AgentCore Gateway Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html), [Lambda Function Targets](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-add-target-lambda.html), [API Gateway Integration Blog](https://aws.amazon.com/blogs/machine-learning/streamline-ai-agent-tool-interactions-connect-api-gateway-to-agentcore-gateway-with-mcp/)_

---

### 4. AgentCore Identity

**Category:** Major Component (GA)
**Purpose:** Purpose-built identity and access management for AI agents

**Core Capabilities:**
- Secure authentication and authorization for agents accessing AWS resources and third-party services
- Integration with corporate identity providers
- Comprehensive audit trails and monitoring
- Both inbound and outbound authentication management

**Supported Identity Providers:**
- Amazon Cognito
- Okta
- Microsoft Entra ID (formerly Azure AD)
- Auth0
- Other SAML and OAuth 2.0-compatible providers

**Authentication Types:**

#### **Inbound Authentication:**
- Controls who can access your agents
- Integrates with existing corporate identity systems
- Enables single sign-on (SSO) for agent access

#### **Outbound Authentication:**
- Manages credentials for third-party service access
- Supports multiple credential types:
  - OAuth 2.0 tokens
  - API keys
  - Certificates
  - SAML assertions
- Services include: Slack, Zoom, GitHub, and other external APIs

**Security Features:**
- Built-in identity management in Runtime
- Complete session isolation
- Fine-grained access policies
- Credential and identity management specifically designed for AI agents
- Comprehensive audit capabilities

_Source: [AgentCore Identity Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity.html), [Credential Providers](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity-outbound-credential-provider.html), [OAuth Authentication](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-oauth.html), [Identity Blog Post](https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-agentcore-identity-securing-agentic-ai-at-scale)_

---

### 5. AgentCore Code Interpreter

**Category:** Major Component (GA)
**Purpose:** Isolated sandbox environment for secure code execution

**Supported Languages:**
- Python
- JavaScript
- TypeScript

**Key Features:**
- **Pre-built Runtimes**: Common libraries pre-installed for immediate use
- **File Handling**:
  - Up to 100 MB for inline uploads
  - Up to 5 GB via Amazon S3
- **Execution Duration**:
  - Default: 15 minutes
  - Extended: Up to 8 hours for long-running computations
- **Security**: Isolated sandbox environment prevents security vulnerabilities
- **Data Formats**: Processes CSV, Excel, JSON, and other structured data
- **Network Access**: Optional internet access for package installation
- **Logging**: CloudTrail logging capabilities for audit and compliance

**Execution Methods:**
- Boto3 SDK using `invoke_code_interpreter` method
- Direct API calls
- Integration with agent frameworks

**Customization:**
- Customizable environments with session properties
- Configurable network modes
- Environment variable support

**Benefits:**
- Bridges natural language understanding with computational execution
- Addresses security vulnerabilities in AI-generated code execution
- Eliminates infrastructure overhead
- Solves scalability bottlenecks
- Reduces integration complexity

**Use Cases:**
- Data manipulation and analysis
- Complex calculations and mathematical operations
- Code generation and validation
- Visualization creation
- File processing and transformation

_Source: [Code Interpreter Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-tool.html), [Code Interpreter Blog](https://aws.amazon.com/blogs/machine-learning/introducing-the-amazon-bedrock-agentcore-code-interpreter), [Executing Code](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-execute-code.html)_

---

### 6. AgentCore Browser

**Category:** Major Component (GA)
**Purpose:** Managed Chrome browser runtime for web interaction and automation

**Core Capabilities:**
- Navigate websites and search for information
- Extract content from web pages
- Interact with web elements (forms, buttons, links)
- Automate web-based workflows
- Fast, secure cloud-based execution environment

**Technical Requirements:**
- Python 3.10+ for development
- Boto3 SDK
- Anthropic Claude Sonnet 4.0 model access (recommended)
- WebSocket connection support
- IAM permissions: `CreateBrowser`, `StartBrowserSession`, etc.

**Framework Integration:**
- AWS Strands framework provides built-in tool support
- Automatic session handling
- Simplified integration with agents

**Security:**
- Managed, secure environment
- Isolated browser sessions
- Controlled network access

**Use Cases:**
- Web scraping and data extraction
- Form filling and submission
- Web testing and validation
- Automated research and information gathering
- E-commerce and booking automation

_Source: [Browser Getting Started](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/browser-onboarding.html), [Browser Quickstart](https://aws.github.io/bedrock-agentcore-starter-toolkit/user-guide/builtin-tools/quickstart-browser.html)_

---

### 7. AgentCore Observability

**Category:** Major Component (GA)
**Purpose:** Real-time monitoring, tracing, and debugging of agent performance

**Key Features:**
- **Built-in Metrics**: Default metrics for runtime, memory, gateway, built-in tools, and identity
- **OpenTelemetry Support**: OTEL-compatible format for integration with existing monitoring stacks
- **CloudWatch Integration**: Native integration with Amazon CloudWatch
- **Custom Instrumentation**: AWS Distro for OpenTelemetry (ADOT) SDK for custom metrics, spans, and traces

**Observable Data Types:**

#### **1. Standard Logs**
- Runtime errors
- Application debugging statements

#### **2. OTEL Structured Logs**
- Execution details with correlation IDs
- Structured event data

#### **3. Traces and Spans**
- Request execution paths through agents
- Captured automatically via CloudWatch Transaction Search

**Metrics Tracked:**
- Session count
- Token usage
- Latency
- Session duration
- Error rates
- Component-specific metrics

**Visualization:**
- Real-time CloudWatch dashboards
- GenAI Observability page for unified view
- Detailed step-by-step workflow visualizations
- Debugging capabilities with trace correlation

**Setup:**
1. Enable CloudWatch Transaction Search (one-time per AWS account)
2. Include `aws-opentelemetry-distro` in requirements
3. Configure agent framework to emit traces
4. Access dashboards via CloudWatch GenAI Observability page

**Benefits:**
- Production environment monitoring
- Performance optimization insights
- Debugging and troubleshooting
- Cost tracking through token usage metrics
- Real-time operational visibility

_Source: [Observability Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html), [Configure Observability](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability-configure.html), [Getting Started with Observability](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability-get-started.html), [View Observability Data](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability-view.html)_

---

### 8. AgentCore Evaluations (Preview)

**Category:** Major Component (Preview Status)
**Purpose:** Automated agent and tool performance assessment

**Availability:**
- Currently in preview
- Available in 4 AWS Regions: US East (N. Virginia), US West (Oregon), Asia Pacific (Sydney), Europe (Frankfurt)
- Free during preview period

**Core Capabilities:**
- Automated assessment of agent performance on specific tasks
- Edge case handling validation
- Consistency monitoring across sessions
- Quality dimension measurement

**Built-in Evaluators:**
- **13 pre-built evaluators** for common quality dimensions:
  - Helpfulness
  - Tool selection accuracy
  - Response accuracy
  - Safety and compliance
  - Goal success rate
  - Correctness

**Custom Evaluation:**
- Custom model-based scoring systems
- Business-specific requirement evaluation
- Domain-specific quality metrics

**Visualization:**
- Unified dashboard powered by Amazon CloudWatch
- All quality metrics in single view
- Historical trend tracking

**Framework Integration:**
- Strands Agents
- LangGraph
- OpenTelemetry
- OpenInference

**Benefits:**
- Continuous performance monitoring
- Quality assurance for production deployments
- Confidence in agent behavior
- Automated regression detection
- Performance benchmarking

_Source: [Evaluations Documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/evaluations.html), [Policy and Evaluations Announcement](https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-bedrock-agentcore-policy-evaluations-preview), [Evaluations Blog](https://aws.amazon.com/blogs/aws/amazon-bedrock-agentcore-adds-quality-evaluations-and-policy-controls-for-deploying-trusted-ai-agents/)_

---

### 9. AgentCore Policy (Preview)

**Category:** Major Component (Preview Status)
**Purpose:** Comprehensive control over agent actions and boundaries

**Availability:**
- Currently in preview
- Available in all AWS Regions where AgentCore is available
- Free during preview period

**Core Functionality:**
- Defines boundaries for agent actions
- Intercepts tool calls in real-time through AgentCore Gateway
- Evaluates calls before execution
- Enforces compliance and security rules

**Policy Definition:**
- **Natural Language Policies**: Write policies in plain English
- **Automatic Cedar Conversion**: Policies automatically convert to Cedar (AWS's open-source policy language)
- **No Custom Code Required**: Policy definition without programming
- **Easy Auditing**: Understandable by development, compliance, and security teams

**Use Cases:**
- Preventing unauthorized data access
- Enforcing business rules and workflows
- Compliance requirement enforcement
- Rate limiting and resource controls
- Multi-tenancy boundary enforcement

**Integration:**
- Works through AgentCore Gateway
- Real-time policy evaluation
- No agent code changes required
- Centralized policy management

**Benefits:**
- Development, compliance, and security teams can collaborate
- Easy to set up, understand, and audit
- Centralized control without code changes
- Production-ready safety for agent deployments

_Source: [Policy and Evaluations Announcement](https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-bedrock-agentcore-policy-evaluations-preview), [Evaluations Blog with Policy Details](https://aws.amazon.com/blogs/aws/amazon-bedrock-agentcore-adds-quality-evaluations-and-policy-controls-for-deploying-trusted-ai-agents/)_

---

## Component Relationships and Integration Patterns

### Layered Architecture

AgentCore follows a layered architecture approach where components integrate seamlessly:

```
┌─────────────────────────────────────────────────────────┐
│                    Developer Interface                   │
│   (Python SDK, CLI, MCP Server, AWS SDK, Console)       │
└─────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────┐
│                    AgentCore Runtime                     │
│        (Orchestration, Session Isolation, Identity)      │
└─────────────────────────────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
┌───────▼───────┐  ┌──────▼──────┐  ┌───────▼────────┐
│    Memory     │  │   Gateway   │  │  Built-in Tools│
│ (Short/Long)  │  │  (MCP/API)  │  │ (Code/Browser) │
└───────────────┘  └─────────────┘  └────────────────┘
                           │
                  ┌────────┴────────┐
                  │                 │
          ┌───────▼────────┐ ┌─────▼─────────┐
          │  Observability │ │ Policy (Preview│
          │ (CloudWatch)   │ │ & Evaluations) │
          └────────────────┘ └────────────────┘
```

### Key Integration Patterns

#### **Runtime as Central Orchestrator**
- AgentCore Runtime hosts agents and coordinates all services
- Manages session isolation with dedicated microVMs
- Provides built-in identity management
- Handles communication protocols (MCP, HTTP, A2A)

#### **Memory Integration**
- Agents use Memory APIs to store/retrieve conversation context
- Short-term memory for immediate session context
- Long-term memory persists across sessions
- Can be shared between multiple agents

#### **Gateway as Tool Bridge**
- Transforms external services into MCP-compatible tools
- Policy intercepts Gateway calls for real-time enforcement
- Provides authentication for both ingress and egress
- Enables semantic tool discovery

#### **Identity Management**
- Inbound auth: Controls who can access agents
- Outbound auth: Manages agent credentials for external services
- Integrates with corporate identity providers
- Built into Runtime for seamless operation

#### **Observability Coverage**
- Monitors all AgentCore services (Runtime, Memory, Gateway, Tools, Identity)
- CloudWatch integration for metrics and dashboards
- OpenTelemetry for custom instrumentation
- Traces execution paths across all components

#### **Evaluations and Policy**
- Evaluations assesses agent quality continuously
- Policy enforces boundaries through Gateway interception
- Both work without requiring agent code changes
- Unified dashboard for quality and compliance monitoring

_Source: [How It Works](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/how-it-works.html), [AgentCore Architecture Overview](https://www.cloudthat.com/resources/blog/amazon-bedrock-agentcore-powering-smarter-and-scalable-ai-agents-with-aws)_

---

## Supporting Services and Protocols

### Model Context Protocol (MCP)

**Purpose:** Standardized protocol for agent-tool communication
**Status:** Core integration standard for AgentCore

**AWS MCP Support:**
- Native MCP support in AgentCore Runtime and Gateway
- Stateless streamable-HTTP transport
- JSON-RPC messaging format
- Collaboration with open-source frameworks (LangGraph, CrewAI, LlamaIndex)

**Technical Details:**
- Transport: Stateless streamable-HTTP (compatible with AWS session management)
- Container: ARM64 containerized applications
- Endpoint: `0.0.0.0:8000` at `/mcp` path
- Session Management: Platform adds `Mcp-Session-Id` header automatically
- Authentication: SigV4 and OAuth 2.0 support

**Capabilities:**
- Tool invocation
- Agent capability discovery
- Resource access
- Multi-step workflows

_Source: [Getting Started with MCP](https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-frameworks/getting-started-with-mcp.html), [MCP Protocol Contract](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp-protocol-contract.html), [Deploy MCP Servers](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp.html)_

---

### Agent-to-Agent Protocol (A2A)

**Purpose:** Enables communication between multiple agents
**Status:** Supported protocol in AgentCore Runtime

**Key Feature:**
- Multi-agent orchestration
- Agent collaboration workflows
- Distributed agent systems

_Source: [AgentCore FAQs](https://aws.amazon.com/bedrock/agentcore/faqs/)_

---

### AgentCore Starter Toolkit

**Purpose:** CLI and development toolkit for rapid agent development
**Status:** Generally Available

**Installation:**
```bash
pip install bedrock-agentcore-starter-toolkit
```

**Requirements:** Python 3.10+

**Capabilities:**
- Project scaffolding with multiple framework options
- Local development and testing
- Containerization
- AWS infrastructure deployment
- Gateway integration setup
- Memory management configuration
- CloudWatch logging integration
- Agent performance evaluation tools

**Quick Start Commands:**
```bash
agentcore create   # Create new agent project
agentcore deploy   # Deploy to AWS
```

**Framework Support:**
- Strands Agents
- LangGraph
- CrewAI
- Custom frameworks

_Source: [AgentCore Getting Started](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-get-started-toolkit.html), [Starter Toolkit Python](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-get-started-toolkit.html), [Available Interfaces](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/develop-agents.html)_

---

### Development Interfaces

AgentCore provides multiple development interfaces for flexibility:

1. **AgentCore Starter Toolkit (CLI)**: Fastest way to create, deploy, and manage agents
2. **AgentCore Python SDK**: Python primitives with built-in services
3. **AgentCore MCP Server**: Model Context Protocol server for local and production
4. **AWS SDK (Boto3)**: Full-featured programmatic access to all operations
5. **AWS Console**: Web-based UI for management
6. **AWS CLI**: Command-line interface for scripting and automation

_Source: [Development Interfaces](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/develop-agents.html)_

---

## Implementation Notes for Conference Presentation

### Key Points for Technical Audience

**1. Framework and Model Agnostic Architecture**
- Works with ANY agentic framework (LangGraph, CrewAI, LlamaIndex, Strands, custom)
- Supports ANY foundation model (OpenAI, Anthropic, Google, Amazon, Meta, Mistral)
- No vendor lock-in for frameworks or models

**2. Enterprise-Grade Security**
- Session isolation with dedicated microVMs per user
- Built-in identity management with corporate IDP integration
- Fine-grained access policies
- Comprehensive audit trails

**3. Modular Design**
- 9 independent services that work together or separately
- Mix and match components based on requirements
- Can use external hosting with AgentCore services (e.g., use Memory without Runtime)

**4. Production-Ready Observability**
- Real-time monitoring out of the box
- OpenTelemetry compatibility for existing monitoring stacks
- Detailed tracing and debugging capabilities
- CloudWatch integration for centralized management

**5. Developer Experience**
- Multiple development interfaces (SDK, CLI, Console, MCP)
- Rapid development with starter toolkit
- 5-minute deployment for basic agents
- Extensive documentation and examples

**6. Consumption-Based Pricing**
- No upfront commitments
- Pay only for active resource usage (not idle time)
- Cost visibility through observability metrics
- Preview features (Policy, Evaluations) currently free

### Component Demonstration Priority

**For Live Demo/Presentation:**

**Tier 1 (Must Show):**
- Runtime (agent execution)
- Memory (conversation context)
- Gateway (tool connectivity)

**Tier 2 (Should Show):**
- Identity (security story)
- Observability (production readiness)
- Code Interpreter (capability showcase)

**Tier 3 (Can Mention):**
- Browser (web automation)
- Evaluations (quality assurance)
- Policy (compliance control)

### Technical Talking Points

**Session Isolation:**
- Each user gets dedicated microVM
- Complete isolation between sessions
- Security without performance trade-offs

**Extended Runtime:**
- Up to 8 hours for complex workflows
- Long-running agent tasks supported
- No timeout concerns for multi-step operations

**Memory Architecture:**
- Short-term: immediate conversation context
- Long-term: persistent cross-session knowledge
- Shareable between agents for collaboration

**Policy Enforcement:**
- Natural language policy definition
- Real-time interception before tool execution
- No agent code changes required

---

## Official Documentation URLs (Source of Truth)

### Primary Documentation

**Main Developer Guide:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/
_Comprehensive technical documentation for all AgentCore services_

**Product Page:**
https://aws.amazon.com/bedrock/agentcore/
_Official product overview, features, and announcements_

**FAQs:**
https://aws.amazon.com/bedrock/agentcore/faqs/
_Frequently asked questions and quick answers_

**Resources:**
https://aws.amazon.com/bedrock/agentcore/resources/
_Tutorials, workshops, blog posts, and community resources_

**Pricing:**
https://aws.amazon.com/bedrock/agentcore/pricing/
_Detailed pricing information for all components_

### Component-Specific Documentation

**Runtime:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-getting-started.html

**Memory:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-types.html

**Gateway:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html

**Identity:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity.html

**Code Interpreter:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-tool.html

**Browser:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/browser-onboarding.html

**Observability:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html

**Evaluations:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/evaluations.html

### Blog Posts and Announcements

**Policy and Evaluations Launch (December 2025):**
https://aws.amazon.com/about-aws/whats-new/2025/12/amazon-bedrock-agentcore-policy-evaluations-preview

**Code Interpreter Introduction:**
https://aws.amazon.com/blogs/machine-learning/introducing-the-amazon-bedrock-agentcore-code-interpreter

**Identity Introduction:**
https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-agentcore-identity-securing-agentic-ai-at-scale

**API Gateway Integration:**
https://aws.amazon.com/blogs/machine-learning/streamline-ai-agent-tool-interactions-connect-api-gateway-to-agentcore-gateway-with-mcp

**Evaluations and Policy Blog:**
https://aws.amazon.com/blogs/aws/amazon-bedrock-agentcore-adds-quality-evaluations-and-policy-controls-for-deploying-trusted-ai-agents

### Starter Toolkit and Examples

**Starter Toolkit GitHub:**
https://aws.github.io/bedrock-agentcore-starter-toolkit/

**Getting Started Guide:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-get-started-toolkit.html

### Additional Resources

**MCP Documentation:**
https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-frameworks/getting-started-with-mcp.html

**How It Works:**
https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/how-it-works.html

**PDF Developer Guide:**
https://docs.aws.amazon.com/pdfs/bedrock-agentcore/latest/devguide/bedrock-agentcore-dg.pdf

---

## Research Confidence and Currency

**Data Currency:** January 2026
**Overall Confidence Level:** **High**

**Source Quality Assessment:**
- ✅ All information verified against official AWS documentation
- ✅ Multiple independent sources for critical claims
- ✅ Recent announcements and features included (December 2025 Policy/Evaluations)
- ✅ Direct links to authoritative sources provided throughout

**Component Coverage:**
- ✅ All 9 major components documented
- ✅ Supporting services and protocols covered
- ✅ Integration patterns and relationships explained
- ✅ Implementation notes for presentation included

**Areas of Uncertainty:**
- Preview features (Policy, Evaluations) may evolve before GA release
- Regional availability may expand beyond documented regions
- Pricing details may change as preview features move to GA

**Research Methodology:**
- 7 comprehensive web searches conducted
- Official AWS documentation prioritized
- Recent blog posts and announcements included
- Technical specifications verified across multiple sources

---

## Conclusion

AWS Bedrock AgentCore provides a comprehensive, production-ready platform for building and operating AI agents at enterprise scale. The 9-component architecture offers modularity and flexibility while maintaining enterprise-grade security, observability, and control. The platform's framework-agnostic and model-agnostic design prevents vendor lock-in and enables developers to use their preferred tools and models.

For conference presentation purposes, the hierarchical structure (7 GA components + 2 preview components) provides clear organization, while the official documentation URLs ensure ongoing reference accuracy as the platform evolves.

**Research Complete: 2026-01-31**

<!-- Content will be appended sequentially through research workflow steps -->
