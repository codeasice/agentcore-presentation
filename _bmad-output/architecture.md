# Architecture Documentation

## Executive Summary

**AgentCore Demo** is a full-stack interactive conference presentation built with Phaser 3 (frontend game engine), Preact (UI overlay), and FastAPI (Python backend). It demonstrates AWS AgentCore components (Runtime, Identity, Gateway, Guardrails, Memory, Observability) through a steampunk-themed game world where AI agent characters respond to voice/text commands.

The application supports **multi-user mode** where each authenticated user controls their own robot character, showcasing AgentCore Identity (per-user context propagation), Policy (Cedar rules enforcing per-user control), and Guardrails (content filtering).

**Architecture Type**: Full-stack game + AI agent architecture
**Repository Type**: Monolith (frontend + backend + infrastructure)
**Primary Technologies**: JavaScript/Preact (frontend), Python/FastAPI (backend), AWS AgentCore (AI)
**Build Tool**: Vite 5.0.0 (frontend), Docker (backend)

## Technology Stack

| Category | Technology | Version | Purpose |
|---------|-----------|---------|---------|
| Language (FE) | JavaScript | ES6+ | Frontend application language |
| Language (BE) | Python | 3.11+ | Backend application language |
| Game Engine | Phaser | 3.80.1 | Rendering, animation, scene management |
| UI Framework | Preact | 10.29.0 | DOM overlay components (CommandInput, PolicyToast, etc.) |
| Backend Framework | FastAPI | 0.109.0 | REST API, WebSocket server |
| Build Tool | Vite | 5.0.0 | Development server, bundling |
| Cloud SDK | boto3 | 1.42+ | AWS service integration |
| Agent SDK | bedrock-agentcore | 1.1.1 | AgentCore Runtime, Memory, Policy |
| Agent Framework | strands | latest | Tool-calling AI agent framework |
| Auth | Amazon Cognito | Hosted UI | OAuth2/PKCE Google federation |
| Analytics | PostHog | posthog-js | Optional event tracking |
| E2E Testing | Playwright | 1.58+ | Browser automation tests |
| Containerization | Docker | latest | Backend deployment |
| CI/CD | GitHub Actions | v4 | Auto-deploy on push to main |

## Architecture Pattern

### Full-Stack Event-Driven Architecture

```
Browser (Phaser 3 + Preact)
  │  Cognito JWT in Authorization header
  │  WebSocket → receives all robots' positions/actions + presence
  │
  ▼
FastAPI Backend (ECS Fargate)
  │  Validates JWT → extracts userId
  │  Calls AgentCore Runtime with userId as actor context
  │
  ▼
AgentCore Runtime (ECS Fargate)
  │  Identity: runtimeUserId = Cognito sub (per-user context)
  │  Policy: Cedar rules evaluate tool calls before execution
  │  Guardrails: Content filters on input prompt
  │  Memory: Short-term (session) + long-term (semantic search)
  │
  ▼
Trigger Tools (gesture / move / powerup / idle)
  │  Each tool includes user_id from contextvars
  │  Backend validates userId matches caller's identity
  │
  ▼
WebSocket Broadcast
  │  Sends {userId, actionType, actionData} to ALL clients
  │
  ▼
All Browsers
  Render own robot + all other users' robots
```

### Scene Hierarchy

```
Phaser.Scene (Phaser base class)
  └── BaseScene (state restore, navigation, performance monitoring)
      └── ConfigurableScene (JSON-driven scenes)
          ├── WorkshopScene (component showcase checklist)
          ├── WorldScene (interactive multi-user playground)
          └── [Content Scenes] (Opening, About, Vision, etc.)
```

### Service Layer

```
AgentCoreService ─── HTTP/WS ──→ FastAPI Backend ──→ AWS AgentCore
     ↓
StateService (immutable state, deepFreeze)
     ↓
GameControlBridge ← Phaser Events ← tool outputs / WS broadcasts
     ↓
WorldScene (executes game actions per userId)
     ↓
UIBridge ────→ Preact UI (CommandInput, PolicyToast, PresenceList)
```

## Frontend Architecture

### Key Services (`src/services/`)

| Service | Purpose |
|---------|---------|
| `AgentCoreService` | HTTP client for backend, WebSocket for real-time events, token refresh, user identification |
| `StateService` | Immutable state container with `deepFreeze`, emits Phaser events on changes |
| `AuthService` | Cognito Hosted UI (PKCE) or dev-bypass mode |
| `VoiceIOService` | Web Speech API (STT/TTS) |
| `NarrationService` | Optional presentation TTS (`?narrate=true`) |
| `AnalyticsService` | PostHog integration (gated on `VITE_POSTHOG_KEY`) |

### Bridges (`src/bridge/`)

| Bridge | Purpose |
|--------|---------|
| `GameControlBridge` | Translates AgentCore tool outputs → game actions; regex fallback when tools absent |
| `UIBridge` | Pub/sub between Phaser scenes and Preact UI (`window.uiBridge` singleton) |

### Preact UI (`src/ui/preact/`)

| Component | Purpose |
|-----------|---------|
| `UIShell` | Root shell; conditionally renders World UI, Workshop overlay |
| `CommandInput` | Text input for agent commands |
| `ModeToggle` | Manual/Agent toggle switch |
| `PolicyToast` | Red notification toast for policy denials |
| `PresenceList` | Connected users sidebar with green presence dots |
| `WorkshopDetailOverlay` | Tabbed detail overlay for component cards |
| `NavMenu` | Scene navigation |
| `SettingsMenu` | Settings panel |

### Multi-User Robot Rendering (WorldScene)

The `WorldScene` supports multiple simultaneous robot characters:

- **`robots` Map**: `Map<userId, {sprite, baseX, baseY, tween, label, indicator}>` tracks all robot instances
- **Local user identification**: `_resolveLocalUserId()` reads from `AuthService`
- **Robot creation**: `getOrCreateRobot(userId)` spawns a new sprite for unknown users, spaced horizontally
- **Action routing**: `routeGameAction(evt)` reads `evt.userId` and dispatches to the correct robot
- **Visual differentiation**: Local user's robot gets gold "YOU" label + glowing border; others get grey ID labels
- **Presence tracking**: WebSocket `identify` message on connect; `presence:update` events update the UI sidebar

### State Shape (`StateService`)

```javascript
{
  agentCore: { isConnected, sessionId, componentsEnabled, policiesConfig, ... },
  voice: { listening, lastCommand, commandHistory, ... },
  character: { x, y, facing, currentAnimation, isMoving, ... },
  agentResponse: { text, timestamp, processing, ... },
  robots: { [userId]: { position, animation, lastSeen } },
  agentPrimer: { currentComponentIndex },
  presentation: {},
  errors: []
}
```

## Backend Architecture

### FastAPI Application (`backend/main.py`)

| Area | Endpoints | Purpose |
|------|-----------|---------|
| Health | `GET /`, `GET /health` | Status and connection info |
| Auth | `GET /auth/config`, `POST /auth/token`, `POST /auth/refresh`, `GET /auth/me` | Cognito token exchange |
| AgentCore | `POST /api/agentcore/command`, `POST /api/agentcore/reset-session` | Agent invocation |
| Components | `POST /agentcore/components/{name}/enable\|disable` | Toggle AgentCore components |
| Trigger API | `POST /api/trigger/{gesture,powerup,idle,move}` | External animation triggers (called by agent tools) |
| WebSocket | `WS /ws` | Real-time: ping/pong, state updates, game actions, presence |
| Practice | `GET/PUT /practice/scenes/*` | Practice tool scene CRUD |
| OpenAPI | `GET /api/trigger/openapi.json` | Filtered spec for MCP Gateway |

### Trigger Endpoints (Multi-User)

All trigger endpoints accept `user_id` in the request body. The broadcast includes `userId` so every client can route the animation to the correct robot:

```python
class TriggerActionRequest(BaseModel):
    direction: Optional[str] = None
    x: Optional[int] = None
    duration: Optional[int] = 1500
    user_id: Optional[str] = None

class TriggerSimpleRequest(BaseModel):
    user_id: Optional[str] = None
```

Broadcast message shape: `{"type": "game:action", "userId": "abc123", "actionType": "move", "actionData": {...}}`

### WebSocket Presence Tracking

The backend maintains a `_ws_user_map: dict[WebSocket, str]` mapping connections to user IDs:

1. Client sends `{"type": "identify", "userId": "..."}` on connect
2. Backend stores the mapping and broadcasts `{"type": "presence:update", "users": [...]}`
3. On disconnect, the user is removed and presence re-broadcast

### Agent Runtime (`backend/services/agent_runtime.py`)

Invokes the deployed AgentCore agent via `invoke_agent_runtime`:
- Passes `user_id` (Cognito `sub`) in the payload for the agent's `contextvars`
- Passes `runtimeUserId` (Cognito sub) for AgentCore Identity/Policy
- Streams SSE response and maps to `{ response, toolOutputs }` format

### Policy Service (`backend/services/policy_service.py`)

Evaluates tool outputs against configured policies. Splits results into `permitted` and `denied` arrays. Denials are returned as `policyDenials` in the response and surfaced via `PolicyToast` in the UI.

## Agent Architecture (`infra/runtime/MyAgent/`)

The deployed agent uses the Strands framework with AgentCore Runtime:

### Tools

| Tool | Description |
|------|-------------|
| `gesture()` | Wave/gesture animation — includes `user_id` from contextvars |
| `move(direction)` | Move robot left/right — includes `user_id` |
| `powerup()` | Power-up animation — includes `user_id` |
| `idle()` | Return to idle stance — includes `user_id` |
| `code_interpreter` | AgentCore Code Interpreter sandbox |
| `browser` | AgentCore Browser tool |

### User Context Threading

```python
import contextvars
_current_user_id: contextvars.ContextVar[str] = contextvars.ContextVar(
    'current_user_id', default='default-user'
)

@app.entrypoint
async def invoke(payload, context):
    user_id = payload.get("user_id") or 'default-user'
    _current_user_id.set(user_id)  # Available to all @tool functions
    ...
```

Each tool reads `_current_user_id.get()` and includes it in the HTTP request to the backend trigger endpoint, ensuring the broadcast carries the correct `userId`.

### Memory Integration

- **Short-term**: `MemorySessionManager` with `session_id` per user
- **Long-term**: Semantic search via `search_long_term_memories(query, top_k=5)`
- Conversation turns saved after each invocation

## AgentCore Policy (Cedar)

### Policy Engine

- **Engine**: `agentcore_demo_policy_engine` (Amazon Verified Permissions via AgentCore)
- **Important**: AgentCore requires **one Cedar statement per policy object** (not multiple statements in one policy)
- **Resource scope**: Tool-specific policies must reference a **specific Gateway ARN** (not just the type)

### Cedar Policies

**`agentcore_demo_simple_actions`** — Permits gesture/powerup/idle for any authenticated user:
```cedar
permit(
  principal is AgentCore::OAuthUser,
  action in [AgentCore::Action::"gesture", AgentCore::Action::"powerup", AgentCore::Action::"idle"],
  resource == AgentCore::Gateway::"{{GATEWAY_ARN}}"
);
```

**`agentcore_demo_move_own_robot`** — Permits movement only when user_id matches:
```cedar
permit(
  principal is AgentCore::OAuthUser,
  action == AgentCore::Action::"move",
  resource == AgentCore::Gateway::"{{GATEWAY_ARN}}"
) when {
  context.toolInput.user_id == principal.userId
};
```

### Policy Setup Constraints (Learned)

| Constraint | Detail |
|-----------|--------|
| CLI unavailable | `bedrock-agentcore-control` is not in standard AWS CLI; must use boto3 |
| Naming pattern | Engine/policy names must match `^[A-Za-z][A-Za-z0-9_]*$` (no hyphens) |
| One statement per policy | Multiple Cedar statements in one `create_policy` call are rejected |
| Resource scope | `resource is AgentCore::Gateway` (type-only) is rejected for tool-specific policies; must use `resource == AgentCore::Gateway::"<full-arn>"` |
| `forbid` keyword | Not supported in this version of AgentCore Cedar; use only `permit` rules |

## Infrastructure

### Deployment Architecture

```
GitHub (push to main)
  ├── GitHub Actions: Deploy Frontend → GitHub Pages
  └── GitHub Actions: Deploy Backend → ECR → ECS Fargate
                                              │
                                    ┌─────────┼─────────┐
                                    ▼         ▼         ▼
                              ALB (HTTP)  CloudFront  AgentCore
                                              │       (Runtime,
                                              ▼        Identity,
                                         S3 Static     Policy,
                                                       Memory)
```

### Key AWS Resources

| Resource | Service | Purpose |
|----------|---------|---------|
| Cognito User Pool | Identity | Google federation, OAuth2/PKCE |
| ECS Fargate Cluster | Compute | Backend container hosting |
| ECR Repository | Container | Backend Docker images |
| ALB | Networking | Load balancer for ECS |
| CloudFront | CDN | Frontend + backend routing |
| S3 | Storage | Static assets |
| AgentCore Runtime | AI | Deployed agent (Strands framework) |
| AgentCore Policy Engine | Authorization | Cedar policy evaluation |
| AgentCore Memory | Persistence | Short-term + long-term conversation memory |
| AgentCore Gateway | Integration | MCP Gateway for trigger tools |

### Infrastructure Scripts (`infra/`)

| Script | Purpose |
|--------|---------|
| `identity/setup.ps1` | Create Cognito User Pool + Google federation |
| `gateway/setup.ps1` | Create MCP Gateway + trigger target |
| `policy/setup.ps1` | Create policy engine + Cedar policies (via `_setup_helper.py`) |
| `runtime/setup.ps1` | Scaffold agent project |
| `deploy.sh` | Deploy agent to AgentCore Runtime (WSL) |
| `common.ps1` | Shared utilities (logging, state, venv, AWS helpers) |

## Configuration Files

| Path | Purpose |
|------|---------|
| `public/config/services/agentcore-config.json` | Backend URLs, timeouts, reconnection policy |
| `public/config/services/auth-config.json` | Client auth settings |
| `public/config/services/voice-io-config.json` | Voice I/O settings |
| `public/config/tools/agentcore-tools.json` | Tool definitions |
| `public/config/scenes/*.json` | Scene configurations (backgrounds, controls, transitions) |
| `backend/.env` | AWS credentials, CORS origins, agent ARN, mock mode |

## Testing

### E2E Tests (Playwright)

```bash
npm run test:e2e        # Run all tests
npm run test:e2e:p0     # Run priority 0 tests only
```

Test files in `tests/e2e/`:
- `gateway-tools.spec.mjs` — Gateway trigger tool integration
- `guardrails.spec.mjs` — Content filtering
- `scene-navigation.spec.mjs` — Scene transitions

### Mock Mode

Backend supports `AGENTCORE_MOCK=true` (default) for testing without AWS credentials. Mock mode returns deterministic keyword-matching responses.

## Development Workflow

### Local Development

```bash
# Terminal 1: Frontend
npm run dev                          # Vite on localhost:3000

# Terminal 2: Backend
cd backend
venv\Scripts\activate                # Windows
uvicorn main:app --reload --port 8000
```

### Build & Deploy

```bash
npm run build                        # Frontend → dist/
git push origin main                 # Triggers both deploy workflows
```

### Agent Deployment (separate)

```bash
wsl bash infra/deploy.sh             # Deploy agent to AgentCore Runtime
.\infra\policy\setup.ps1             # Deploy Cedar policies
```

## Related Documentation

- [Source Tree Analysis](./source-tree-analysis.md)
- [UI Component Inventory](./ui-component-inventory-main.md)
- [Development Guide](./development-guide-main.md)
- [Deployment Guide](./deployment-guide.md)
- [Multi-User Robot Plan](../docs/multi-user-robot-plan.md)
- [Cloud Deployment Guide](../docs/cloud-deployment-guide.md)
