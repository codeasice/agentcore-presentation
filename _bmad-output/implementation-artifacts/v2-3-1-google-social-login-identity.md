# Story v2-3-1: Google Social Login (Identity)

## Status: Review

## What Was Built

### Backend Auth Service (`backend/services/auth_service.py`)
- Full Cognito JWT verification using `python-jose` and JWKS endpoint
- Token exchange endpoint (authorization code → access/id/refresh tokens)
- Token refresh endpoint
- User extraction from Bearer token
- **Dev bypass mode**: When `AUTH_DEV_BYPASS=true` (default), all auth calls return a mock identity ("Demo Presenter") with no external dependencies
- JWKS caching with configurable TTL to avoid repeated network calls
- PKCE support for the authorization code flow

### Auth Endpoints in `backend/main.py`
- `GET /auth/config` — Returns client-side config (mode, clientId, domain, redirectUri) or dev-bypass flag
- `POST /auth/token` — Exchange authorization code for tokens
- `POST /auth/refresh` — Refresh expired tokens
- `GET /auth/me` — Return authenticated user from Bearer token
- Command endpoint (`POST /api/agentcore/command`) now accepts `Authorization` header and passes user identity to the agent

### Frontend Auth Service (`src/services/AuthService.js`)
- Two-mode architecture: `dev-bypass` (instant, no login) and `cognito` (full OAuth)
- OAuth2 Authorization Code + PKCE flow via Cognito Hosted UI
- Token storage in `sessionStorage`
- Automatic token refresh scheduling before expiry
- `login()` / `loginAsync()` for redirect-based Google login
- `logout()` with Cognito logout redirect
- `getAuthHeader()` for API calls
- Callback handling: detects `?code=` in URL, exchanges for tokens, cleans URL

### Login UI Overlay
- Steampunk-themed login screen with "Sign in with Google" button (SVG Google logo)
- Only shown in `cognito` mode when user is not authenticated
- In `dev-bypass` mode: completely transparent, game starts immediately

### App Integration (`src/main.js`)
- AuthService initialized before game creation
- Auth state gates game start in cognito mode
- `window.authService` globally accessible

### WorldScene Integration
- Agent mode toggle shows authenticated user's name when connected
- `AgentCoreService.sendCommand()` now includes `Authorization: Bearer <token>` header

### Configuration
- `public/config/services/auth-config.json` — backend URL, callback path, refresh buffer
- `backend/.env.example` — New env vars: `AUTH_DEV_BYPASS`, `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID`, `COGNITO_CLIENT_SECRET`, `COGNITO_DOMAIN`, `AUTH_REDIRECT_URI`
- `backend/requirements.txt` — Added `python-jose[cryptography]`, `httpx`

## Acceptance Criteria Met
- [x] Login screen with "Sign in with Google" when not authenticated (cognito mode)
- [x] Google OAuth flow via AWS Cognito
- [x] User identity displayed in UI (toggle status bar)
- [x] Identity available for AgentCore agent context (passed via Authorization header)
- [x] Dev bypass skips auth with mock identity (controlled by AUTH_DEV_BYPASS env var)
- [x] Token refresh handled gracefully (automatic scheduling before expiry)
