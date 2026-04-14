# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AgentCore Demo is an interactive conference presentation built with Phaser 3 (frontend game engine), Preact (UI overlay), and FastAPI (Python backend). It demonstrates AWS AgentCore components (Runtime, Identity, Gateway, Guardrails, Memory, Observability) through a steampunk-themed game world where AI agent characters respond to voice/text commands.

The app supports **multi-user mode**: each authenticated user (via Cognito/Google) controls their own robot character. All robots are visible to everyone, but AgentCore Policy (Cedar) enforces that you can only animate your own robot.

## Commands

### Development
```bash
# Frontend (Terminal 1)
npm run dev # Start Vite dev server on localhost:3000

# Backend (Terminal 2)
cd backend
venv\Scripts\activate # Windows (use source venv/bin/activate on Linux/Mac)
uvicorn main:app --reload --port 8000
```

### Testing
```bash
npm run test:e2e # Run all Playwright E2E tests
npm run test:e2e:p0 # Run priority 0 tests only
```

### Build
```bash
npm run build # Build frontend to dist/
```

### Infrastructure (Manual)
```powershell
.\infra\identity\setup.ps1   # Cognito User Pool + Google federation
.\infra\gateway\setup.ps1    # MCP Gateway + trigger target
.\infra\policy\setup.ps1     # Cedar policy engine + policies (uses boto3)
wsl bash infra/deploy.sh     # Deploy agent to AgentCore Runtime
```

## Architecture

### Frontend-Backend Communication
```
User Command → AgentCoreService (HTTP) → FastAPI Backend → AWS AgentCore
 ↓                                                              ↓
GameControlBridge ← Phaser Events ← AgentCoreService ← Tool Outputs
 ↓                                                              ↓
WorldScene (routes game actions by userId to correct robot)   Identity: runtimeUserId
 ↓                                                            Policy: Cedar eval
Preact UI (CommandInput, PolicyToast, PresenceList)           Guardrails: filter
```

### Multi-User Robot Flow
```
User A sends command → Backend invokes agent with runtimeUserId=A
  → Agent calls move(user_id=A) → Backend broadcasts {userId:A, actionType:move}
  → ALL clients receive → Each client routes animation to User A's robot only

User B tries to move User A's robot → Cedar policy denies (user_id != principal.userId)
  → PolicyToast shows denial in User B's UI
```

### Key Services

**AgentCoreService** (`src/services/AgentCoreService.js`)
- HTTP client for backend communication
- WebSocket for real-time game actions and presence updates
- Session/authentication management with token refresh
- Reconnection with exponential backoff
- Sends `identify` message on WS connect for presence tracking

**StateService** (`src/services/StateService.js`)
- Immutable state container using deepFreeze
- Emits Phaser events on state changes
- Tracks: agentCore connection, character position, voice state, robots map, errors

**GameControlBridge** (`src/bridge/GameControlBridge.js`)
- Translates AgentCore tool outputs to game actions
- Listens to `agentcore:tool-output` events
- Emits `game:action-requested` for scenes to handle
- Tool handlers: `move_character`, `perform_gesture`, `interact_object`

**UIBridge** (`src/bridge/UIBridge.js`)
- Pub/sub bridge between Phaser scenes and Preact UI components
- Singleton at `window.uiBridge`

### Scene Hierarchy
```
BaseScene (state restore, navigation, performance monitoring)
  └── ConfigurableScene (JSON-driven)
        ├── WorkshopScene (component showcase checklist)
        └── WorldScene (multi-user interactive playground)
```

WorldScene is the primary interactive scene. It manages a `robots` Map keyed by userId, dynamically creates robot sprites for new users, and routes game actions to the correct robot.

### Preact UI Components (`src/ui/preact/`)
- `UIShell` - Root shell, conditionally renders overlays per scene
- `CommandInput` - Text input for agent commands
- `ModeToggle` - Manual/Agent mode toggle
- `PolicyToast` - Red notification for policy denials
- `PresenceList` - Connected users sidebar with green dots
- `WorkshopDetailOverlay` - Tabbed detail overlay for component cards

### Event-Driven Communication
Services communicate via Phaser Scene events, not direct coupling:
```javascript
// Emit
scene.scene.events.emit('agentcore:tool-output', { data: toolOutput });
// Listen
scene.scene.events.on('agentcore:tool-output', handler);
```

## Backend Architecture

### Agent Runtime (`infra/runtime/MyAgent/`)
- Strands framework with `@tool` decorators
- Tools: `gesture`, `move`, `powerup`, `idle`, `code_interpreter`, `browser`
- Each tool includes `user_id` from Python `contextvars` in trigger requests
- Backend passes `runtimeUserId` (Cognito sub) for Identity/Policy

### Cedar Policies (`infra/policy/policy.cedar`)
- `simple_actions`: Permits gesture/powerup/idle for any authenticated user
- `move_own_robot`: Permits move only when `context.toolInput.user_id == principal.userId`

### Policy Setup Constraints (Important for AI Agents)
- `bedrock-agentcore-control` is NOT in AWS CLI; use boto3 via `_setup_helper.py`
- Engine/policy names must match `^[A-Za-z][A-Za-z0-9_]*$` (no hyphens)
- One Cedar statement per `create_policy` call (multi-statement rejected)
- Tool-scoped policies need `resource == AgentCore::Gateway::"<specific-ARN>"`
- `forbid` keyword is not supported; use only `permit` rules

### WebSocket Messages
- `game:action` — `{userId, actionType, actionData}` broadcast to all clients
- `presence:update` — `{users: [...]}` broadcast on connect/disconnect
- `identify` — client sends `{userId}` to register for presence

## Configuration Files

- `public/config/services/agentcore-config.json` - Backend URLs, timeouts, reconnection
- `public/config/services/auth-config.json` - Auth mode configuration
- `public/config/tools/agentcore-tools.json` - Tool definitions
- `public/config/scenes/*.json` - Scene configurations (background, controls, transitions)
- `backend/.env` - AWS credentials, CORS origins, agent ARN (copy from `.env.example`)
- `infra/policy/policy.cedar` - Cedar authorization rules

## Testing Notes

- Tests use `waitForActiveSceneKey()` helper to wait for scene transitions
- Backend mock mode (default) allows testing without AWS credentials
- Test files in `tests/e2e/`: `gateway-tools.spec.mjs`, `guardrails.spec.mjs`, `scene-navigation.spec.mjs`

## Sprint Tracking

Stories tracked in `_bmad-output/implementation-artifacts/sprint-status.yaml`. Current focus is Epic 3 (Component Demonstrations) with stories 3-1 through 3-4 in review.
