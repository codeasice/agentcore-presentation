# API Contracts

## Overview

The AgentCore Demo has a FastAPI backend (`backend/main.py`) that provides REST endpoints, a WebSocket server, and integrates with AWS AgentCore. The frontend communicates via HTTP and WebSocket.

## Base URL

- **Development**: `http://localhost:8000`
- **Production**: CloudFront-proxied via `/api/` path pattern → ALB → ECS Fargate

## Authentication

All `/api/agentcore/*` and `/api/trigger/*` endpoints require a valid Cognito JWT in the `Authorization: Bearer <token>` header. Auth endpoints handle token exchange.

---

## REST Endpoints

### Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | No | Root status + connected clients count |
| `GET` | `/health` | No | Health check (returns `{"status": "healthy"}`) |

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/auth/config` | No | Returns Cognito client config (userPoolId, clientId, domain, redirectUri) |
| `POST` | `/auth/token` | No | Exchange authorization code for tokens |
| `POST` | `/auth/refresh` | No | Refresh an access token |
| `GET` | `/auth/me` | Bearer | Return decoded user info from JWT |

#### `POST /auth/token`

**Request:**
```json
{ "code": "cognito-auth-code", "redirect_uri": "https://..." }
```

**Response (200):**
```json
{ "access_token": "...", "id_token": "...", "refresh_token": "...", "expires_in": 3600 }
```

### AgentCore Commands

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/agentcore/command` | Bearer | Send a text command to the AgentCore agent |
| `POST` | `/api/agentcore/reset-session` | Bearer | Reset the agent session |

#### `POST /api/agentcore/command`

**Request:**
```json
{ "command": "wave at the audience" }
```

**Response (200):**
```json
{
  "response": "I'll wave for you!",
  "toolOutputs": [
    { "tool": "gesture", "output": "{\"status\": \"triggered\", ...}" }
  ],
  "policyDenials": []
}
```

**Response with Policy Denial:**
```json
{
  "response": "That action was denied.",
  "toolOutputs": [],
  "policyDenials": [
    { "tool": "move", "reason": "You can only control your own robot." }
  ]
}
```

### Trigger API (Called by Agent Tools)

All trigger endpoints accept an optional `user_id` in the body. Broadcasts are sent to all connected WebSocket clients with the `userId` field.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/trigger/gesture` | No* | Trigger wave animation |
| `POST` | `/api/trigger/powerup` | No* | Trigger power-up animation |
| `POST` | `/api/trigger/idle` | No* | Return to idle animation |
| `POST` | `/api/trigger/move` | No* | Move robot to position |
| `GET` | `/api/trigger/openapi.json` | No | OpenAPI spec for MCP Gateway |

*Trigger endpoints are typically called by the agent runtime, not the browser directly.

#### `POST /api/trigger/move`

**Request:**
```json
{
  "direction": "right",
  "x": 700,
  "duration": 1500,
  "user_id": "cognito-sub-123"
}
```

**Broadcast (WebSocket):**
```json
{
  "type": "game:action",
  "userId": "cognito-sub-123",
  "actionType": "move",
  "actionData": { "direction": "right", "x": 700, "duration": 1500 }
}
```

#### `POST /api/trigger/gesture`

**Request:**
```json
{ "user_id": "cognito-sub-123" }
```

### Component Toggle

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/agentcore/components/{name}/enable` | No | Enable an AgentCore component |
| `POST` | `/agentcore/components/{name}/disable` | No | Disable an AgentCore component |

Component names: `identity`, `policy`, `guardrails`, `memory`, `observability`, `gateway`

---

## WebSocket

### Connection

```
WS /ws
```

No authentication required for the WebSocket connection itself; user identity is established via the `identify` message.

### Client → Server Messages

| Type | Payload | Description |
|------|---------|-------------|
| `ping` | `{}` | Keep-alive ping |
| `identify` | `{ "userId": "cognito-sub-123" }` | Register user identity for presence tracking |

### Server → Client Messages

| Type | Payload | Description |
|------|---------|-------------|
| `pong` | `{}` | Keep-alive response |
| `state` | `{ "components": {...}, "policies": {...} }` | AgentCore component/policy state |
| `game:action` | `{ "userId": "...", "actionType": "move", "actionData": {...} }` | Robot animation command |
| `presence:update` | `{ "users": ["user-a", "user-b"] }` | Currently connected user IDs |

### Presence Lifecycle

1. Client connects via WebSocket
2. Client sends `{"type": "identify", "userId": "..."}` with their Cognito sub
3. Server broadcasts `presence:update` to all clients
4. On disconnect, server removes the user and re-broadcasts

---

## Configuration Loading (Static)

The frontend loads JSON configuration files via `fetch()`:

| Pattern | Description |
|---------|-------------|
| `/config/scenes/{sceneId}.json` | Scene visual/audio configuration |
| `/config/services/agentcore-config.json` | Backend URL, timeouts, reconnection |
| `/config/services/auth-config.json` | Auth mode, dev-bypass |
| `/config/tools/agentcore-tools.json` | Tool definitions |

These are static files served by Vite (dev) or S3/CloudFront (prod).
