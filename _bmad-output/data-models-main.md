# Data Models

## Overview

The AgentCore Demo has both frontend in-memory state and backend runtime data. There is no traditional database — persistence is handled by AgentCore Memory (conversation history) and Cognito (user identity).

## Frontend State (`StateService`)

Immutable state container using `deepFreeze`. All updates create new objects; changes emit `state:updated` Phaser events.

```javascript
{
  agentCore: {
    isConnected: false,       // Backend WS connected
    sessionId: null,          // Agent session ID
    componentsEnabled: {},    // { identity: true, policy: true, ... }
    policiesConfig: {},       // Active policy configuration
    activeModel: null,
    isProcessing: false,
  },
  voice: {
    listening: false,
    lastCommand: '',
    commandHistory: [],
    isSpeaking: false,
  },
  character: {
    x: 0, y: 0,
    facing: 'right',
    currentAnimation: 'idle',
    isMoving: false,
  },
  agentResponse: {
    text: '',
    timestamp: 0,
    processing: false,
  },
  robots: {
    // Dynamic map of userId → robot state
    // { "cognito-sub-123": { position: {x,y}, animation: "idle", lastSeen: 0 } }
  },
  agentPrimer: {
    currentComponentIndex: 0,
  },
  presentation: {},
  errors: [],
}
```

## Backend Models (Pydantic)

### Request Models

```python
class CommandRequest(BaseModel):
    command: str

class TriggerActionRequest(BaseModel):
    direction: Optional[str] = None
    x: Optional[int] = None
    duration: Optional[int] = 1500
    user_id: Optional[str] = None

class TriggerSimpleRequest(BaseModel):
    user_id: Optional[str] = None
```

### Broadcast Message Shape

```json
{
  "type": "game:action",
  "userId": "cognito-sub-123",
  "actionType": "move | gesture | powerup | idle",
  "actionData": {
    "direction": "left",
    "x": 400,
    "duration": 1500
  }
}
```

### Presence Message Shape

```json
{
  "type": "presence:update",
  "users": ["user-a-sub", "user-b-sub"]
}
```

## Robot Instance (WorldScene)

Each entry in the `robots` Map (`WorldScene.robots`) stores:

```javascript
{
  sprite: Phaser.GameObjects.Sprite,  // The robot sprite
  baseX: 400,                         // Horizontal spawn position
  baseY: 520,                         // Vertical spawn position (fixed)
  tween: null,                        // Active Phaser.Tween (for movement)
  label: Phaser.GameObjects.Text,     // Username label above robot
  indicator: Phaser.GameObjects.Graphics, // "YOU" glow for local user
}
```

New robots are created by `getOrCreateRobot(userId)` with horizontal spacing based on `_robotSpawnIndex`.

## AgentCore Models

### Agent Invocation (Backend → AgentCore)

```python
invoke_kwargs = {
    "agentRuntimeId": AGENT_RUNTIME_ID,
    "agentRuntimeAliasId": "LIVE",
    "payload": json.dumps({
        "prompt": command,
        "user_id": user_sub,
    }),
}
# If authenticated:
invoke_kwargs["runtimeUserId"] = user["sub"]  # Cognito sub for Cedar principal
```

### Cedar Policy Principal

```cedar
AgentCore::OAuthUser       // Principal type for Cognito-authenticated users
AgentCore::Action::"move"  // Action types matching tool names
AgentCore::Gateway::"arn:aws:bedrock-agentcore:us-east-1:123456:gateway/gw-xxx"
```

### Agent Context Variables

The agent runtime uses Python `contextvars` to propagate `user_id` to tool functions:

```python
_current_user_id: contextvars.ContextVar[str] = contextvars.ContextVar(
    'current_user_id', default='default-user'
)
```

Set in `invoke()` entrypoint, read in each `@tool` function.

## Configuration Data

JSON configuration files loaded by the frontend:

| File | Key Fields |
|------|------------|
| `config/scenes/*.json` | sceneId, background, controls, transitions, audio |
| `config/services/agentcore-config.json` | backendUrl, wsUrl, reconnection policy |
| `config/services/auth-config.json` | authMode, devBypass settings |
| `config/tools/agentcore-tools.json` | Tool definitions (name, description, parameters) |

## Persistence

| Data | Storage | Lifetime |
|------|---------|----------|
| User identity | Cognito User Pool | Permanent |
| Access/ID tokens | Browser sessionStorage | Session |
| Conversation history | AgentCore Memory (short-term) | Session |
| Semantic memories | AgentCore Memory (long-term) | Cross-session |
| Robot positions | In-memory only | Lost on refresh |
| Presence | Backend `_ws_user_map` | Until disconnect |
| Scene config | Static JSON files | Permanent (code deploys) |
