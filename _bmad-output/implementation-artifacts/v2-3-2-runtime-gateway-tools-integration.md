# Story v2-3-2: Runtime & Gateway/Tools Integration

## Status: Review

## What Was Built

### Agent Runtime (`backend/services/agent_runtime.py`)
- Strands Agents SDK integration for real LLM-powered command processing
- Three MCP-compatible tool definitions matching GameControlBridge expectations:
  - `move_character(x, y, duration)` — Move robot to pixel coordinates
  - `perform_gesture(gesture_type)` — Trigger wave/powerup/idle animations
  - `interact_object(object_id, action)` — Interact with world objects
- System prompt instructs the agent to:
  - Always use tools (not just describe actions)
  - Translate natural language directions to pixel coordinates
  - Stay in-character as a steampunk automaton
  - Chain multiple tool calls for compound commands
- Lazy singleton agent creation (initialized on first command)
- Async execution via `run_in_executor` to avoid blocking the FastAPI event loop
- Structured output parsing: extracts text responses and tool outputs from Strands result
- Configurable model via `AGENT_MODEL_ID` env var (default: Claude Sonnet)

### Command Endpoint Integration (`backend/main.py`)
- When `AGENTCORE_MOCK=false`: delegates to `agent_runtime.invoke_agent()`
- When `AGENTCORE_MOCK=true` (default): existing keyword-matching mock preserved
- User identity from auth is passed to agent context
- Health endpoint now reports `mock_mode` and `auth_mode` status

### Frontend Timeout Handling (`src/scenes/7-WorldScene.js`)
- 10-second timeout on agent commands (per acceptance criteria)
- On timeout: processing indicator dismissed, error shown, toggle status indicates "Timeout — try Manual"
- Manual mode always available as fallback via toggle

### Dependencies Added (`backend/requirements.txt`)
- `strands-agents==0.1.0` — Agent framework
- `strands-agents-tools==0.1.0` — Tool utilities

### Environment Variables
- `AGENTCORE_MOCK=true/false` — Toggle between mock and live agent
- `AGENT_MODEL_ID` — Bedrock model ID for the agent (default: Claude Sonnet)

## Data Flow (Live Mode)

```
User types command
  → CommandInput emits command:typed
  → WorldScene.handleAgentCommand()
  → AgentCoreService.sendCommand() [with Authorization header]
  → POST /api/agentcore/command
  → agent_runtime.invoke_agent()
  → Strands Agent (Bedrock LLM) decides tools
  → Tool functions execute, return structured results
  → { response, toolOutputs } returned to frontend
  → AgentCoreService.processToolOutputs()
  → Emits agentcore:tool-output events
  → GameControlBridge translates to game:action-requested
  → WorldScene.executeGameAction() animates robot
```

## Acceptance Criteria Met
- [x] Agent mode sends commands to AgentCore Runtime via backend
- [x] Agent processes commands using configured Bedrock model
- [x] Agent invokes tools (move_character, perform_gesture, interact_object)
- [x] Tool definitions are structured for MCP compatibility
- [x] Tool outputs returned to frontend via AgentCoreService
- [x] GameControlBridge translates tool outputs to game actions
- [x] Robot performs requested actions with correct animations
- [x] Processing indicator visible during agent response
- [x] 10-second timeout with graceful fallback
- [x] Authenticated user identity passed to agent context
