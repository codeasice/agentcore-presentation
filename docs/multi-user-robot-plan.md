# Multi-User Robot Demo: Implementation Plan

## Overview

Extend the AgentCore Demo so multiple authenticated users can each control their own
steampunk robot. All robots are visible to everyone, but each user can only animate
their own. This showcases three AgentCore components working together:

| Component | Role |
|---|---|
| **Identity** | Propagates the Cognito user context into the agent invocation |
| **Policy** | Enforces "you may only call trigger tools scoped to your own robot" via Cedar |
| **Guardrails** | Blocks harmful/off-topic prompts before they reach the agent |

---

## Architecture

```
Browser (Phaser 3)
  │  Cognito JWT in Authorization header
  │  WebSocket → receives all robots' positions/actions
  │
  ▼
FastAPI Backend
  │  Validates JWT → extracts userId
  │  Calls AgentCore Runtime with userId as actor context
  │
  ▼
AgentCore Runtime (ECS Fargate)
  │  Identity: AssumeAgentIdentity(actorId=userId)
  │  Policy: Cedar rules evaluate tool calls before execution
  │  Guardrails: Content filters on input prompt
  │
  ▼
Trigger Tools (gesture / move / powerup / idle)
  │  Each tool now accepts userId as a parameter
  │  Backend validates userId matches caller's identity
  │
  ▼
WebSocket Broadcast
  │  Sends {userId, actionType, actionData} to ALL clients
  │
  ▼
All Browsers
  Render their own robot + all other users' robots
```

---

## Step 1: Backend — Scope Trigger Endpoints to a userId

Each trigger endpoint needs to accept a `userId` so the backend can route actions to
the correct robot instance and broadcast ownership info to all clients.

### 1a. Update `TriggerActionRequest` model

**File:** `backend/main.py`

Add `user_id` to the shared request model and create a per-endpoint model where needed:

```python
class TriggerActionRequest(BaseModel):
    direction: Optional[str] = None
    x: Optional[int] = None
    duration: Optional[int] = 1500
    user_id: Optional[str] = None   # ← add this
```

For endpoints with no body (gesture, powerup, idle), add a new model:

```python
class TriggerSimpleRequest(BaseModel):
    user_id: Optional[str] = None
```

### 1b. Update `_broadcast_action` to include userId

```python
async def _broadcast_action(action_type: str, user_id: str, action_data: dict | None = None):
    msg = {
        "type": "game:action",
        "userId": user_id,          # ← new field
        "actionType": action_type,
        "actionData": action_data or {}
    }
    ...
```

### 1c. Update each trigger endpoint to pass userId

```python
@app.post("/api/trigger/gesture", operation_id="gesture", dependencies=[Depends(_verify_trigger_api_key)])
async def trigger_gesture(payload: TriggerSimpleRequest):
    await _broadcast_action("gesture", payload.user_id or "default")
    return {"status": "ok"}
```

Apply the same pattern to `powerup`, `idle`, and `move`.

---

## Step 2: Agent Tools — Pass userId in Every Tool Call

The agent's trigger tools in `infra/runtime/MyAgent/src/main.py` need to receive the
userId from the invocation context and include it in every HTTP call to the backend.

### 2a. Extract userId in the `invoke` entrypoint

```python
@app.entrypoint
async def invoke(payload, context):
    session_id = getattr(context, 'session_id', 'default')
    user_id = payload.get("user_id") or 'default-user'   # already present
    prompt = payload.get("prompt", "")
    ...
```

`user_id` is already in the payload. The challenge is making it available inside the
`@tool` functions, which are module-level and stateless.

### 2b. Thread userId through tool calls using a context variable

```python
import contextvars

_current_user_id: contextvars.ContextVar[str] = contextvars.ContextVar(
    'current_user_id', default='default-user'
)
```

Set it at the top of `invoke`:

```python
@app.entrypoint
async def invoke(payload, context):
    user_id = payload.get("user_id") or 'default-user'
    _current_user_id.set(user_id)
    ...
```

Update each tool to include it in the request body:

```python
@tool
def gesture() -> str:
    """Make the robot wave and gesture at the audience."""
    return _trigger("gesture", {"user_id": _current_user_id.get()})

@tool
def move(direction: str) -> str:
    """Move the robot left or right. direction must be 'left' or 'right'."""
    return _trigger("move", {"direction": direction, "user_id": _current_user_id.get()})
```

---

## Step 3: AgentCore Identity — Propagate User Context

AgentCore Identity lets the backend assert "this agent invocation is acting on behalf
of user X." The Policy engine then receives that principal when evaluating Cedar rules.

### 3a. Update backend `invoke_agent` call

**File:** `backend/services/agent_runtime.py`

When calling `invoke_agent_runtime`, pass the Cognito userId as the actor:

```python
response = client.invoke_agent_runtime(
    agentRuntimeArn=AGENT_ARN,
    sessionId=session_id,
    # AgentCore Identity — bind this invocation to the authenticated user
    actorId=user.get("sub"),          # Cognito sub = stable user ID
    actorType="OAUTH_USER",
    payload=json.dumps({
        "prompt": prompt,
        "user_id": user.get("sub"),   # also in payload for the tool context var
    }),
)
```

> **Note:** Check the exact parameter names against the current
> `bedrock-agentcore` SDK version. The field names may be
> `principalId` / `principalType` depending on the SDK release.

### 3b. Infrastructure — ensure Identity is enabled on the Agent Runtime

The agent runtime ARN is already deployed. Verify the runtime was created with Identity
enabled (or update it):

```bash
aws bedrock-agentcore-control update-agent-runtime \
    --agent-runtime-id <id> \
    --identity-configuration '{"oauthEnabled": true}' \
    --region us-east-1
```

If you need to re-run the runtime setup, `infra/runtime/setup.ps1` should already
handle this — check for an `--identity-configuration` flag being passed.

---

## Step 4: AgentCore Policy — Cedar Rules for Per-User Robot Control

The existing `infra/policy/policy.cedar` permits all tool calls for any OAuthUser.
Replace it with rules that scope each user to their own robot.

### 4a. New Cedar policy

**File:** `infra/policy/policy.cedar`

```cedar
// Allow a user to trigger animations only for their own robot.
// The tool call parameters are available as context.

permit(
  principal is AgentCore::OAuthUser,
  action in [
    AgentCore::Action::"gesture",
    AgentCore::Action::"powerup",
    AgentCore::Action::"idle"
  ],
  resource
) when {
  // No userId mismatch — simple actions always belong to the caller
  true
};

permit(
  principal is AgentCore::OAuthUser,
  action == AgentCore::Action::"move",
  resource
) when {
  // Policy can inspect tool input parameters via context
  context.toolInput.user_id == principal.userId
};

// Deny anyone controlling another user's robot
forbid(
  principal is AgentCore::OAuthUser,
  action == AgentCore::Action::"move",
  resource
) unless {
  context.toolInput.user_id == principal.userId
};
```

> **Note on Cedar + AgentCore:** The exact attribute paths (`context.toolInput`,
> `principal.userId`) depend on how AgentCore Policy maps the invocation context to
> Cedar entities. Consult the AgentCore Policy documentation for the canonical schema.
> The logic above is correct; the attribute names may need adjustment.

### 4b. Re-deploy the policy

After editing `policy.cedar`:

```powershell
cd infra
.\policy\setup.ps1
```

The setup script calls `create-policy-engine` (idempotent if you add an exists check)
and `create-policy` to attach the Cedar document.

---

## Step 5: Frontend — Multi-Robot Rendering

Currently the frontend renders a single robot. This step extends it to render one robot
per connected user and route each `game:action` WebSocket message to the correct robot.

### 5a. Track active robots in state

**File:** `src/services/StateService.js`

Add a `robots` map to the initial state:

```javascript
robots: {},  // { [userId]: { position: {x, y}, animation: string, lastSeen: timestamp } }
```

### 5b. Update `AgentCoreService` WebSocket handler

**File:** `src/services/AgentCoreService.js`

The `game:action` handler already emits `game:action-requested`. Update it to include `userId`:

```javascript
} else if (data.type === 'game:action') {
    this.scene.events.emit('game:action-requested', {
        type: 'game:action-requested',
        userId: data.userId,                      // ← new
        data: {
            actionType: data.actionType,
            actionData: data.actionData || {}
        },
        timestamp: this.getTimestamp(),
    });
}
```

### 5c. Update `GameControlBridge` to route actions by userId

**File:** `src/bridge/GameControlBridge.js`

The bridge currently calls methods on a single character. Change it to look up the
robot for `userId` and create one if it doesn't exist yet:

```javascript
handleActionRequested(event) {
    const { userId, data } = event;
    const robot = this.getRobotForUser(userId);  // get or create Phaser sprite

    switch (data.actionType) {
        case 'gesture': robot.playGesture(); break;
        case 'move':    robot.moveTo(data.actionData); break;
        case 'powerup': robot.playPowerup(); break;
        case 'idle':    robot.setIdle(); break;
    }
}
```

### 5d. Update `WorkshopScene` to render multiple robots

**File:** `src/scenes/WorkshopScene.js`

- Replace the single `character` reference with a `Map<userId, CharacterSprite>`.
- On first `game:action` for a new userId, create a new robot sprite at a default
  position (spaced horizontally: `baseX + index * 150`).
- Label each robot with the userId (or a display name from a `/users` endpoint).
- Highlight the current user's robot with a subtle border or name tag color.

---

## Step 6: Demo UX Enhancements

These changes make the multi-user nature visible during the presentation:

### 6a. "Your robot" indicator

Add a visual cue (glowing border, crown icon, or name tag) on the robot belonging to
the authenticated user. This makes it immediately clear who controls what.

### 6b. Blocked action feedback

When Policy denies a tool call, the backend already returns `policyDenials` in the
response. Surface this in the UI:

```javascript
if (result.policyDenials?.length > 0) {
    this.showNotification("Policy blocked: you can only control your own robot.", "warning");
}
```

### 6c. Live user presence list

Add a small sidebar or HUD showing connected users and their robot status. WebSocket
can broadcast join/leave events alongside game actions.

---

## Step 7: Infrastructure Updates

### 7a. Policy engine wired to Agent Runtime

The policy engine ARN needs to be attached to the Agent Runtime so AgentCore calls it
automatically on every tool invocation.

**File:** `infra/runtime/setup.ps1` — add `--policy-engine-arn` (or equivalent flag)
when calling `create-agent-runtime` or `update-agent-runtime`.

### 7b. ECS Task Definition — no new env vars needed

The `user_id` flows through the invocation payload, not environment variables. No task
definition changes are needed for this feature.

### 7c. WebSocket CORS

If new users connect from different origins (e.g., a mobile device on the same network),
verify `CORS_ORIGINS` in the ECS task definition includes those origins.

---

## Implementation Order

Work in this sequence to allow incremental testing at each step:

1. **Step 1** — Backend trigger endpoints accept `user_id`, broadcast includes `userId`
2. **Step 2** — Agent tools pass `user_id` via context variable
3. **Step 5b/5c** — Frontend routes WebSocket `game:action` by `userId` (renders N robots)
4. **Step 3** — Wire AgentCore Identity (`actorId`) in backend agent invocation
5. **Step 4** — Deploy Cedar policy restricting cross-user tool calls
6. **Step 6** — UX polish: labels, denied-action feedback, presence list
7. **Step 7** — Wire policy engine ARN to agent runtime in infra scripts

Steps 1–3 deliver the working demo. Steps 4–5 add the Policy enforcement story.
Steps 6–7 add the demo presentation polish.

---

## Testing Checklist

- [ ] Two browser tabs with different Google accounts — each gets its own robot
- [ ] User A's commands only animate User A's robot
- [ ] User B can see User A's robot move but cannot control it
- [ ] Attempting to trigger User B's robot from User A's session returns a policy denial
- [ ] Guardrails blocks a harmful prompt before it reaches the agent
- [ ] Policy denial is visible in the UI (notification or chat response)
- [ ] Robot positions persist across page refresh (Memory component)
