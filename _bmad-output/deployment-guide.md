# Deployment Guide

## Overview

AgentCore Demo is a full-stack application deployed across multiple services:

| Component | Target | Trigger |
|-----------|--------|---------|
| Frontend | GitHub Pages | Push to `main` (GitHub Actions) |
| Backend | ECS Fargate via ECR | Push to `main` (GitHub Actions) |
| Agent Runtime | AgentCore Runtime | Manual (`infra/deploy.sh` via WSL) |
| Cedar Policies | AgentCore Policy | Manual (`infra/policy/setup.ps1`) |
| Cognito | AWS Cognito | Manual (`infra/identity/setup.ps1`) |
| MCP Gateway | AgentCore Gateway | Manual (`infra/gateway/setup.ps1`) |

## CI/CD (Automatic on Push)

### Frontend Deploy (`deploy.yml`)

On push to `main`, GitHub Actions:
1. Checks out code
2. Runs `npm ci && npm run build`
3. Deploys `dist/` to GitHub Pages

### Backend Deploy (`deploy-backend.yml`)

On push to `main` with changes in `backend/`:
1. Builds Docker image from `backend/Dockerfile`
2. Pushes to ECR
3. Updates ECS service (forces new deployment)

Both workflows use repository secrets for AWS credentials.

## Manual Infrastructure Setup

### Prerequisites

- AWS CLI v2 configured with credentials
- Python 3.11+ with boto3 installed
- PowerShell (Windows) for setup scripts
- WSL for agent deployment (`deploy.sh`)
- Node.js 18+ for frontend builds

### First-Time Setup Order

```
1. infra/identity/setup.ps1    → Cognito User Pool + Google federation
2. infra/gateway/setup.ps1     → MCP Gateway + trigger target
3. infra/policy/setup.ps1      → Cedar policy engine + policies
4. wsl bash infra/deploy.sh    → Deploy agent to AgentCore Runtime
5. Configure backend/.env      → Set ARNs, region, CORS origins
6. git push origin main        → Triggers frontend + backend deploys
```

### Cognito Identity (`infra/identity/setup.ps1`)

Creates:
- Cognito User Pool with Google federation
- App client (PKCE, no client secret)
- Hosted UI domain at `{PROJECT_PREFIX}-app.auth.{region}.amazoncognito.com`

State file: `infra/identity/.state` (stores User Pool ID, Client ID, Domain)

**Known constraint**: The Cognito domain prefix must be globally unique. The script uses `$PROJECT_PREFIX-app` to avoid collisions.

### MCP Gateway (`infra/gateway/setup.ps1`)

Creates:
- AgentCore Gateway
- Target registration pointing to backend trigger endpoints

State file: `infra/gateway/.state` (stores Gateway ARN, Target ID)

### Cedar Policies (`infra/policy/setup.ps1`)

Uses `_setup_helper.py` (boto3) because the `bedrock-agentcore-control` CLI is not available:

1. Creates a policy engine (name: `{project}_policy_engine`)
2. Reads Gateway ARN from `infra/gateway/.state`
3. Parses `policy.cedar` — splits on `// --- name ---` delimiters
4. Creates one policy object per Cedar statement (AgentCore constraint)
5. Injects the actual Gateway ARN into `{{GATEWAY_ARN}}` placeholders

State file: `infra/policy/.state` (stores Engine ARN, Policy ARNs)

**Important constraints learned during setup:**

| Constraint | Detail |
|-----------|--------|
| No CLI support | `bedrock-agentcore-control` only works via boto3, not AWS CLI |
| Name regex | Engine/policy names must match `^[A-Za-z][A-Za-z0-9_]*$` (no hyphens) |
| One statement per policy | `create_policy` rejects multi-statement Cedar files |
| Specific resource required | Tool-scoped policies must use `resource == AgentCore::Gateway::"<arn>"` not `resource is AgentCore::Gateway` |
| No `forbid` keyword | Only `permit` rules are supported |

### Agent Deployment (`infra/deploy.sh`)

Runs in WSL (Linux). Deploys the Strands-based agent from `infra/runtime/MyAgent/`:
- PATH includes `~/.local/bin` for AWS CLI v2
- Forwards AWS credentials from Windows host if available
- Creates/updates AgentCore Runtime with the agent code

## Frontend Build

```bash
npm run build    # Output → dist/
```

Build output structure:
```
dist/
├── index.html
├── assets/
│   ├── [hashed].js        # Bundled app
│   └── [hashed].css       # Styles
├── config/                 # Copied from public/config/
│   ├── scenes/*.json
│   ├── services/*.json
│   └── tools/*.json
└── assets/ (images, audio)
```

### Environment Variables (Frontend)

Set in `.env.production` or build environment:

| Variable | Purpose |
|----------|---------|
| `VITE_POSTHOG_KEY` | PostHog analytics key (optional) |
| `VITE_POSTHOG_HOST` | PostHog host (optional) |

### Backend Environment (`backend/.env`)

Copy from `backend/.env.example`:

| Variable | Purpose |
|----------|---------|
| `AWS_REGION` | AWS region (default: `us-east-1`) |
| `AGENTCORE_MOCK` | `true` for mock mode, `false` for live |
| `AGENT_RUNTIME_ID` | AgentCore Runtime ID |
| `AGENT_RUNTIME_ALIAS_ID` | Runtime alias (usually `LIVE`) |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `COGNITO_USER_POOL_ID` | Cognito User Pool ID |
| `COGNITO_APP_CLIENT_ID` | Cognito App Client ID |
| `COGNITO_REGION` | Cognito region |
| `COGNITO_DOMAIN` | Cognito Hosted UI domain |

## Local Development

```bash
# Terminal 1: Frontend
npm run dev                          # Vite on localhost:3000

# Terminal 2: Backend
cd backend
python -m venv venv                  # First time only
venv\Scripts\activate                # Windows
pip install -r requirements.txt      # First time only
uvicorn main:app --reload --port 8000
```

Frontend auto-detects backend at `localhost:8000` from `agentcore-config.json`.

## Testing

```bash
npm run test:e2e        # All Playwright E2E tests
npm run test:e2e:p0     # Priority 0 tests only
```

Backend mock mode (default) allows running tests without AWS credentials.

## Pre-Deployment Checklist

- [ ] `npm run build` succeeds
- [ ] `npm run preview` works locally
- [ ] Backend `.env` has correct ARNs
- [ ] Cognito callback URLs include production domain
- [ ] CORS origins include production domain
- [ ] Cedar policies deployed with correct Gateway ARN
- [ ] Agent runtime deployed and alias is `LIVE`
- [ ] GitHub Actions secrets are set (AWS credentials, ECR repo)

## Troubleshooting

### Policy Errors
- **"bedrock-agentcore-control command not found"**: Use the Python helper (`_setup_helper.py` via boto3), not AWS CLI
- **"unexpected token permit"**: You have multiple statements in one policy; split them using `// --- name ---` delimiters
- **"wildcard resource detected"**: Add specific Gateway ARN to Cedar `resource` clause
- **"name failed to satisfy constraint"**: Replace hyphens with underscores in engine/policy names

### Backend Issues
- **CORS errors**: Check `CORS_ORIGINS` in `.env` includes the requesting origin
- **401 on /api/agentcore/command**: Token expired; frontend should auto-refresh via `AuthService`
- **WebSocket disconnects**: Check ALB idle timeout (default 60s); frontend has exponential backoff reconnection

### Frontend Issues
- **Robot not appearing**: Check browser console for `getOrCreateRobot` calls; verify WebSocket is connected
- **Multiple robots not showing**: Ensure both users sent `identify` message; check `presence:update` events
- **"Action denied by policy"**: Expected for cross-user control attempts; check `PolicyToast` component
