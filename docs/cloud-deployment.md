# Cloud Deployment Guide

This document covers deploying the AgentCore Demo with a live backend (ECS Fargate + ALB + CloudFront) and static frontend (GitHub Pages).

## Architecture Overview

```
GitHub Pages (frontend)          CloudFront → ALB → ECS Fargate (backend)
https://codeasice.github.io  →   https://<id>.cloudfront.net
      ↓                                ↓
  Vite build with                 FastAPI container from ECR
  VITE_API_URL baked in           with task role for AgentCore
      ↓                                ↓
  HTTP commands + WSS push        boto3 → AgentCore Agent Runtime
```

**Why ECS Fargate?** App Runner does not support WebSocket connections. ECS Fargate behind an ALB provides full WebSocket (WSS) support. CloudFront sits in front for HTTPS termination with the default `*.cloudfront.net` certificate.

**CI/CD**: Both pipelines trigger on push to `main`. Frontend changes deploy to GitHub Pages; backend changes build a Docker image, push to ECR, and trigger an ECS service redeployment.

## Prerequisites

- AWS CLI configured with appropriate permissions (ECR, ECS, ELBv2, CloudFront, IAM, CloudWatch Logs)
- Docker Desktop running (for local image builds)
- Node.js and npm (for frontend builds)
- Python 3.11+ with a virtual environment (for backend development)

## Step-by-Step Setup

### 1. Deploy the Backend

Run the cloud setup script to create all infrastructure:

```powershell
$env:FRONTEND_URL='https://<username>.github.io/agentcore-demo'
infra\cloud\setup.ps1
```

This creates:
- **ECR repository**: `agentcore-demo-backend`
- **VPC security groups**: ALB (port 80 inbound) and task (port 8000 from ALB only)
- **Application Load Balancer** with target group and HTTP listener
- **ECS cluster** `agentcore-demo` with a Fargate service
- **IAM roles**: execution role (ECR pull + CloudWatch Logs) and task role (AgentCore access)
- **CloudFront distribution**: HTTPS frontend with `*.cloudfront.net` certificate
- **CloudWatch log group**: `/ecs/agentcore-demo-backend`

On success, the script outputs the CloudFront URL (e.g., `https://<id>.cloudfront.net`).

### 2. Set Up GitHub Actions OIDC

The backend CI/CD workflow uses OIDC for AWS authentication.

**Create the OIDC identity provider:**

```powershell
aws iam create-open-id-connect-provider `
    --url "https://token.actions.githubusercontent.com" `
    --client-id-list "sts.amazonaws.com" `
    --thumbprint-list "6938fd4d98bab03faadb97b34396831e3780aea1" "1c58a3a8518e8759bf075b76b750d4f2df264fcd"
```

**Create the IAM role for GitHub Actions** (write trust policy to a temp file):

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {
      "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
    },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": { "token.actions.githubusercontent.com:aud": "sts.amazonaws.com" },
      "StringLike": { "token.actions.githubusercontent.com:sub": "repo:<owner>/<repo>:*" }
    }
  }]
}
```

```powershell
aws iam create-role --role-name "github-actions-agentcore-demo" --assume-role-policy-document file://trust.json

aws iam attach-role-policy --role-name "github-actions-agentcore-demo" `
    --policy-arn "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPowerUser"
```

Add an inline policy for ECS deployment:

```powershell
aws iam put-role-policy --role-name "github-actions-agentcore-demo" `
    --policy-name "ECSDeployAccess" `
    --policy-document file://ecs-deploy-policy.json
```

### 3. Add GitHub Repository Secrets

Go to **Settings > Secrets and variables > Actions** and add:

| Type | Name | Value |
|------|------|-------|
| Secret | `AWS_ROLE_ARN` | `arn:aws:iam::<ACCOUNT_ID>:role/github-actions-agentcore-demo` |
| Secret | `VITE_API_URL` | `https://<id>.cloudfront.net` |
| Variable | `AWS_REGION` | `us-east-1` |
| Variable | `ECR_REPOSITORY` | `agentcore-demo-backend` |

### 4. Enable Live Agent Mode

Update the ECS task definition environment variables to point to your deployed agent. The easiest way is to register a new task definition revision and update the service:

```powershell
# Add AGENTCORE_AGENT_ARN to the task definition environment variables
# then:
aws ecs update-service --cluster agentcore-demo --service agentcore-demo-backend `
    --task-definition agentcore-demo-backend:<REVISION> --force-new-deployment
```

Find your agent ARN with:

```python
import boto3
client = boto3.client('bedrock-agentcore-control', region_name='us-east-1')
for a in client.list_agent_runtimes().get('agentRuntimes', []):
    print(a.get('agentRuntimeArn'), a.get('status'))
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `AGENTCORE_MOCK` | `true` | `false` for live agent, `true` for scripted responses |
| `AGENTCORE_AGENT_ARN` | (unset) | ARN of the deployed AgentCore agent runtime |
| `AWS_REGION` | `us-east-1` | AWS region for API calls |
| `CORS_ORIGINS` | localhost only | Comma-separated allowed origins |
| `AUTH_DEV_BYPASS` | `true` | `false` to require Cognito login |
| `AUTH_REDIRECT_URI` | localhost | OAuth callback URL for Cognito |
| `POLICY_ENABLED` | `false` | `true` to enable Cedar policy enforcement |
| `COGNITO_USER_POOL_ID` | (unset) | Required when `AUTH_DEV_BYPASS=false` |
| `COGNITO_CLIENT_ID` | (unset) | Required when `AUTH_DEV_BYPASS=false` |
| `COGNITO_CLIENT_SECRET` | (unset) | Required when `AUTH_DEV_BYPASS=false` |
| `COGNITO_DOMAIN` | (unset) | Required when `AUTH_DEV_BYPASS=false` |

## When to Run What

| What changed | What to do |
|---|---|
| `src/**`, `public/**` (frontend) | `git push` — GitHub Pages auto-deploys |
| `backend/**` (Python code) | `git push` — CI builds Docker image, ECS redeploys |
| Task definition env vars or service config | Run `infra\cloud\setup.ps1` or update task def + `aws ecs update-service` |
| New frontend domain needs CORS | `$env:FRONTEND_URL='https://...'` then `infra\cloud\setup.ps1` |
| Infra scripts (`infra/**`) | `git push` to save, run locally when needed |

## Verification

**Backend health:**

```powershell
Invoke-RestMethod https://<cloudfront-domain>/health
```

Expected response:

```json
{
  "status": "healthy",
  "mock_mode": false,
  "auth_mode": "dev-bypass",
  "agentcore_connected": false,
  "policy_enabled": false
}
```

**WebSocket test:**

```python
import asyncio, websockets
async def test():
    async with websockets.connect('wss://<cloudfront-domain>/ws',
        additional_headers={'Origin': 'https://codeasice.github.io'}) as ws:
        print(await asyncio.wait_for(ws.recv(), timeout=5))
asyncio.run(test())
```

**Test a command:**

```powershell
Invoke-RestMethod -Uri "https://<cloudfront-domain>/api/agentcore/command" `
    -Method POST -ContentType "application/json" `
    -Body '{"command":"hello","source":"typed","confidence":1.0}'
```

## Teardown

```powershell
infra\cloud\teardown.ps1
```

This deletes: CloudFront distribution, ECS service + cluster, ALB + target group, security groups, CloudWatch log group, ECR repository, IAM roles, and task definitions.

The OIDC provider and GitHub Actions role must be deleted separately:

```powershell
aws iam delete-role-policy --role-name "github-actions-agentcore-demo" --policy-name "ECSDeployAccess"
aws iam detach-role-policy --role-name "github-actions-agentcore-demo" `
    --policy-arn "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPowerUser"
aws iam delete-role --role-name "github-actions-agentcore-demo"

aws iam delete-open-id-connect-provider `
    --open-id-connect-provider-arn "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
```

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `setup.ps1` fails with `NativeCommandError` | PowerShell `$ErrorActionPreference = "Stop"` treats AWS CLI stderr as fatal | Wrap AWS CLI probe commands in `try/catch` |
| `MalformedPolicyDocument` on IAM role creation | PowerShell corrupts inline JSON strings | Write JSON to temp file, reference via `file://` |
| GitHub Actions "Could not load credentials" | Missing OIDC provider, role, or `AWS_ROLE_ARN` secret | Follow Steps 2 and 3 above |
| Mixed content WebSocket error | Frontend tries `ws://` from HTTPS page | `VITE_API_URL` derives `wss://` URL automatically |
| 500 "Unable to locate credentials" | Container has no AWS credentials | Task role must have correct trust policy for `ecs-tasks.amazonaws.com` |
| WebSocket 403 on connection | Starlette CORSMiddleware blocks WS upgrades | Backend uses `_SkipCORSForWebSocket` wrapper middleware |
| "No text objects found" console error | Scene config has `"text": []` (empty array) | `ConfigurableScene` skips creation for empty arrays |
| Security group deletion fails on teardown | ENI still attached from recently stopped tasks | Wait a few minutes and retry, or delete via AWS Console |
