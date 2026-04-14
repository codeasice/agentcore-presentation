# AgentCore Demo — Infrastructure

Setup and teardown scripts for the 9 AgentCore components used in the conference demo (Scenes 6 & 7).

## Quick Start

```powershell
# 1. Scaffold the runtime agent (PowerShell, one time)
cd infra\runtime
.\setup.ps1

# 2. Deploy to AWS (WSL — required due to Windows CLI bug)
wsl bash infra/deploy.sh

# 3. Check what's running
.\status.ps1
```

## Structure

```
infra/
  common.ps1              Shared utilities (logging, state, venv, AWS auth)
  deploy.sh               Deploy agent to AWS (run from WSL)
  destroy.sh              Destroy deployed agent (run from WSL)
  setup-all.ps1           Setup all components (or a subset)
  teardown-all.ps1        Teardown all components (reverse order)
  status.ps1              Show which components are currently set up
  notes.md                Troubleshooting notes and known issues
  .venv/                  Shared Python venv for PowerShell (gitignored)
  .venv-wsl/              Shared Python venv for WSL (gitignored)

  runtime/                Agent Runtime — scaffold, deploy, invoke
  identity/               Cognito User Pool + Client
  policy/                 Cedar policy engine + policies
  observability/          OpenTelemetry instrumentation (env vars only)
  evaluations/            Online evaluation (requires deployed agent)
  memory/                 Persistent memory store
  gateway/                MCP gateway + tool targets
  browser/                Cloud browser sandbox (ephemeral sessions)
  code-interpreter/       Cloud code execution (ephemeral sessions)
```

Each component directory contains `setup.ps1` and `teardown.ps1`.

## Workflow

### PowerShell vs WSL

Due to a [known Windows bug](https://github.com/aws/bedrock-agentcore-starter-toolkit/issues/397) in the AgentCore CLI, deploying from Windows fails. The workflow is split:

| Task | Where | Command |
|------|-------|---------|
| Scaffold agent | PowerShell | `.\infra\runtime\setup.ps1` |
| Deploy to AWS | WSL | `wsl bash infra/deploy.sh` |
| Destroy from AWS | WSL | `wsl bash infra/destroy.sh` |
| Setup other components | PowerShell | `.\infra\setup-all.ps1 memory gateway` |
| Teardown components | PowerShell | `.\infra\teardown-all.ps1` |
| Check status | PowerShell | `.\infra\status.ps1` |
| Local dev | PowerShell | `cd infra\runtime\MyAgent; agentcore dev` |
| Redeploy after edits | WSL | `wsl bash infra/deploy.sh` |

### First-Time Setup

1. **AWS CLI** — configured in both PowerShell and WSL (`aws configure` in each)
2. **Python 3.10+** — available as `python` in PowerShell and `python3` in WSL
3. **zip** — `winget install GnuWin32.Zip` (scripts auto-detect the path)

### Setting Up a Component

```powershell
# Individual component
.\infra\runtime\setup.ps1

# Multiple components at once
.\infra\setup-all.ps1 runtime memory gateway

# All components (recommended order)
.\infra\setup-all.ps1
```

### Tearing Down

```powershell
# Individual component
.\infra\runtime\teardown.ps1

# Everything (reverse dependency order, skips components not set up)
.\infra\teardown-all.ps1

# Skip confirmation prompts
$env:FORCE_TEARDOWN="true"; .\infra\teardown-all.ps1
```

### State Tracking

Each `setup.ps1` writes a `.state` file in its component directory with resource IDs (ARNs, pool IDs, etc). Teardown reads this file to know what to delete. If setup fails mid-way, the `.state` file may not exist — delete the leftover directory manually and re-run setup.

```powershell
# See what's tracked
.\infra\status.ps1

# Example output:
#   ● runtime
#     AGENT_DIR=C:\...\infra\runtime\MyAgent
#     AGENT_NAME=MyAgent
#   ○ identity (not set up)
#   ○ memory (not set up)
```

## Deploying from WSL

The AgentCore CLI has a [known Windows bug](https://github.com/aws/bedrock-agentcore-starter-toolkit/issues/397) that prevents `agentcore deploy` from working in PowerShell. Use WSL instead.

### 1. Share AWS Credentials

If your AWS credentials are configured in Windows but not WSL, forward them for the session:

```bash
export AWS_ACCESS_KEY_ID=$(powershell.exe -c '$env:AWS_ACCESS_KEY_ID' | tr -d '\r')
export AWS_SECRET_ACCESS_KEY=$(powershell.exe -c '$env:AWS_SECRET_ACCESS_KEY' | tr -d '\r')
export AWS_REGION=$(powershell.exe -c '$env:AWS_REGION' | tr -d '\r')
```

Or configure them permanently in WSL with `aws configure`.

### 2. Deploy

From a **PowerShell** terminal (the `wsl` prefix enters WSL automatically):

```powershell
wsl bash infra/deploy.sh
```

Or from inside a **WSL** terminal:

```bash
cd /mnt/c/Users/live/dev/agentcore-demo
bash infra/deploy.sh
```

The script creates its own Linux venv (`.venv-wsl`), installs dependencies including `uv`, and runs `agentcore deploy`.

### 3. After Deploy

```bash
# Check status (from WSL, inside the agent dir)
cd /mnt/c/Users/live/dev/agentcore-demo/infra/runtime/MyAgent
agentcore status

# Invoke
agentcore invoke '{"prompt": "Hello world!"}'
```

### 4. Redeploy After Edits

Same command — the script is idempotent:

```powershell
wsl bash infra/deploy.sh
```

### 5. Destroy

```powershell
wsl bash infra/destroy.sh
```

## Component Notes

### Creates AWS resources (need teardown)

| Component | Resources Created | Cost |
|-----------|------------------|------|
| Runtime | Agent endpoint, IAM role, ECR repo, CodeBuild project | ~$0.09/vCPU-hour |
| Identity | Cognito User Pool + Client + test user | Free tier: 10K MAU |
| Policy | Policy engine + Cedar policy | Free with AgentCore |
| Memory | Memory store | $0.25/1K events |
| Gateway | MCP gateway, IAM role, gateway target | $0.005/1K invocations |

### No persistent AWS resources (ephemeral)

| Component | What Happens | Cost |
|-----------|-------------|------|
| Observability | Installs packages, sets env vars | CloudWatch: $0.35/GB |
| Evaluations | Creates online eval (requires deployed agent) | Per-evaluation tokens |
| Browser | Ephemeral sandbox sessions | $0.09/vCPU-hour active |
| Code Interpreter | Ephemeral sandbox sessions | $0.09/vCPU-hour active |

## Recommended Setup Order

1. **Runtime** — deploy the agent first (everything else builds on this)
2. **Observability** — just env vars, zero risk
3. **Code Interpreter** — ephemeral, visually impressive for demo
4. **Browser** — ephemeral, crowd-pleaser
5. **Memory** — persistent store, low cost
6. **Identity** — Cognito setup
7. **Policy** — Cedar policies
8. **Evaluations** — requires running agent
9. **Gateway** — most complex (gateway + IAM role + targets)

## Troubleshooting

See [notes.md](notes.md) for detailed troubleshooting including Windows-specific bugs and gotchas.
