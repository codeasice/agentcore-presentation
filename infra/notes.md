# Infra Notes

Troubleshooting log for setting up AgentCore on Windows. Useful for repeating this on a new machine or handing off to someone else.

---

## Issue Log

### 1. `agentcore create` — wrong CLI flags

**What happened:** The scaffold command failed because the flags in the docs don't match the installed CLI version.

**Errors:**
```
No such option: --name Did you mean --project-name?
No such option: --defaults
```

**Resolution:** The correct flags are:
```powershell
agentcore create --project-name MyAgent --non-interactive --no-venv
```

- `--name` → `--project-name` (or `-p`)
- `--defaults` → `--non-interactive`
- `--no-venv` skips creating a venv inside the project (use this when managing your own)

Always run `agentcore create --help` to verify flags — the CLI is actively evolving.

---

### 2. `agentcore deploy` — `zip` not found

**What happened:** Deploy failed immediately because Windows doesn't ship a `zip` CLI.

**Error:**
```
❌ zip utility is required for direct_code_deploy deployment but was not found.
Install zip: brew install zip (macOS) or apt-get install zip (Ubuntu)
```

**Resolution:** Install via winget:
```powershell
winget install GnuWin32.Zip
```

**Catch:** `winget` installs to `C:\Program Files (x86)\GnuWin32\bin` but does NOT add it to PATH. Open a new terminal and add it manually:
```powershell
$env:PATH += ";C:\Program Files (x86)\GnuWin32\bin"
```

Or make it permanent:
```powershell
[Environment]::SetEnvironmentVariable("PATH", [Environment]::GetEnvironmentVariable("PATH", "User") + ";C:\Program Files (x86)\GnuWin32\bin", "User")
```

The infra scripts (`common.ps1`) auto-detect the GnuWin32 path and add it at runtime, so this is only needed for manual terminal use.

---

### 3. `agentcore deploy` — `pywin32` cross-platform failure (known bug)

**What happened:** Even with `zip` installed, deploy failed with a dependency resolution error.

**Error:**
```
Because pywin32==311 has no wheels with a matching platform tag (e.g., `manylinux_2_28_aarch64`)
and you require pywin32==311, we can conclude that your requirements are unsatisfiable.
```

**Root cause:** The CLI uses `uv` to resolve Python dependencies for the Linux ARM64 target, but resolves them against the Windows Python interpreter. This pulls in `pywin32` (a Windows-only transitive dependency) which has no Linux wheels.

**Status:** Open bug — [aws/bedrock-agentcore-starter-toolkit#397](https://github.com/aws/bedrock-agentcore-starter-toolkit/issues/397) — no fix as of March 2026.

**Resolution:** Deploy from WSL instead of native Windows. See "Deployment Workflow" below. `deploy.sh` handles this automatically.

---

### 4. `deploy.sh` — "invalid option name: pipefail"

**What happened:** Running `wsl bash infra/deploy.sh` failed immediately.

**Error:**
```
: invalid option name 9: set: pipefail
```

**Root cause:** The file was created on Windows with `\r\n` line endings. Bash on Linux expects `\n` only. The `\r` character was being interpreted as part of the `set -euo pipefail` command.

**Resolution:** Convert line endings:
```bash
wsl sed -i 's/\r$//' infra/deploy.sh infra/destroy.sh
```

This is a one-time fix. The files are now stored with LF endings.

---

### 5. WSL — `python3-venv` not installed

**What happened:** `deploy.sh` tried to create a Python venv in WSL but failed.

**Error:**
```
The virtual environment was not created successfully because ensurepip is not available.
On Debian/Ubuntu systems, you need to install the python3-venv package.
```

**Resolution:** Install it in WSL:
```powershell
wsl sudo apt install python3-venv python3-pip -y
```

---

### 6. WSL venv — incomplete from failed previous run

**What happened:** After fixing the `python3-venv` issue, `deploy.sh` failed because the `.venv-wsl` directory had been partially created by the earlier failed attempt and was missing the `activate` script.

**Error:**
```
infra/deploy.sh: line 50: /mnt/c/.../infra/.venv-wsl/bin/activate: No such file or directory
```

**Resolution:** Delete the incomplete venv and let `deploy.sh` recreate it:
```powershell
wsl rm -rf infra/.venv-wsl
wsl bash infra/deploy.sh
```

---

### 7. WSL — `uv` not installed

**What happened:** Deploy reached the `agentcore deploy` step but failed because `uv` (used internally by the CLI for dependency resolution) wasn't installed in WSL.

**Error:**
```
❌ uv is required for direct_code_deploy deployment but was not found.
Install uv: https://docs.astral.sh/uv/getting-started/installation/
```

**Resolution:** `deploy.sh` now auto-installs `uv` if it's missing:
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

If you need to install it manually in WSL:
```bash
wsl curl -LsSf https://astral.sh/uv/install.sh | sh
```

Then reload PATH:
```bash
export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"
```

---

### 8. `.bedrock_agentcore.yaml` — Windows absolute paths break deploy from WSL

**What happened:** Deploy succeeded in packaging but failed at the endpoint creation step.

**Error:**
```
Using entrypoint: C:\Users\live\dev\agentcore-demo\infra\runtime\MyAgent\src\main.py
❌ Launch failed: Agent endpoint create failed: The specified entrypoint could not be found
or accessed in your artifact. Please verify the entrypoint path is correct.
```

**Root cause:** `agentcore create` ran on Windows and wrote absolute Windows paths into `.bedrock_agentcore.yaml`. When deploying from WSL, the deployment zip is built on Linux and the entrypoint `C:\Users\...` doesn't exist inside the zip.

**Resolution:** Edit `.bedrock_agentcore.yaml` and replace the absolute paths with relative ones:
```yaml
# Before (broken)
entrypoint: C:\Users\live\dev\agentcore-demo\infra\runtime\MyAgent\src\main.py
source_path: C:\Users\live\dev\agentcore-demo\infra\runtime\MyAgent\src

# After (fixed)
entrypoint: main.py
source_path: src
```

This is a one-time fix — the file is committed to the repo so it persists across deploys.

---

### 10. WSL — AWS credentials not configured

**What happened:** `deploy.sh` reported AWS credentials were missing in WSL even though they were configured in Windows.

**Resolution:** Configure AWS credentials inside WSL separately (one-time):
```bash
wsl
aws configure
# Enter Access Key ID, Secret Access Key, region (us-east-1), output (json)
```

WSL has its own credential store separate from Windows. You can also share credentials by copying `~/.aws/` from Windows into WSL's home directory.

---

### 9. Deploy warning — X-Ray `Transaction Search` permission denied

**What happened:** Deploy succeeded but printed a warning about X-Ray permissions.

**Warning:**
```
Transaction Search configuration failed: An error occurred (AccessDeniedException) when calling
the UpdateTraceSegmentDestination operation: User: arn:aws:iam::...user/Terraform is not
authorized to perform: xray:UpdateTraceSegmentDestination
Agent launch will continue without Transaction Search
```

**Impact:** Non-fatal. The agent deploys and runs normally. Basic CloudWatch observability still works. Only the X-Ray Transaction Search feature is disabled.

**Root cause:** The IAM user doesn't have the `xray:UpdateTraceSegmentDestination` permission.

**Resolution options:**
- Ignore it for the demo — everything else works fine.
- Or add the permission to the IAM user/role: `xray:UpdateTraceSegmentDestination` on resource `*`.

---

### 10. Teardown says "nothing to tear down" but files still exist

**What happened:** Running `teardown.ps1` after a failed setup showed no state to clean up, but the `MyAgent` folder still existed on disk.

**Root cause:** The `.state` file is written at the end of `setup.ps1`. If setup fails mid-way (e.g. deploy fails), the `.state` file never gets written, so teardown doesn't know anything was created.

**Resolution:** Delete the leftover folder manually, then re-run setup:
```powershell
Remove-Item -Recurse -Force infra\runtime\MyAgent
.\infra\runtime\setup.ps1
```

---

## Deployment Workflow

Because of issue #3 above, deploying from Windows PowerShell is not possible. The workflow is split:

| Task | Where | Command |
|------|-------|---------|
| Scaffold agent | PowerShell | `.\infra\runtime\setup.ps1` |
| Deploy to AWS | PowerShell (via WSL) | `wsl bash infra/deploy.sh` |
| Destroy from AWS | PowerShell (via WSL) | `wsl bash infra/destroy.sh` |
| Redeploy after edits | PowerShell (via WSL) | `wsl bash infra/deploy.sh` |
| Check status | PowerShell | `.\infra\status.ps1` |
| Local dev | PowerShell | `cd infra\runtime\MyAgent; agentcore dev` |

`deploy.sh` handles: creating a Linux venv, installing the SDK, ensuring `uv` is available, and running `agentcore deploy`.

---

## Windows Prerequisites Checklist

For setting up on a new machine:

- [ ] Python 3.10+ (`python --version`)
- [ ] AWS CLI (`aws --version`) + configured (`aws sts get-caller-identity`)
- [ ] Node.js + npm (for frontend)
- [ ] WSL with Ubuntu (`wsl --install` if not present)
- [ ] In WSL: `sudo apt install python3-venv python3-pip awscli -y`
- [ ] In WSL: `aws configure` (separate from Windows credentials)
- [ ] GnuWin32 zip: `winget install GnuWin32.Zip` (scripts handle PATH automatically)
- [ ] `uv` in WSL: handled automatically by `deploy.sh`
