#!/bin/bash
# Deploy an agent to AWS from WSL
# Workaround for https://github.com/aws/bedrock-agentcore-starter-toolkit/issues/397
#
# Usage (from WSL):
#   bash /mnt/c/Users/live/dev/agentcore-demo/infra/deploy.sh [agent-dir]
#
# If no agent-dir given, defaults to runtime/MyAgent
set -euo pipefail

# Ensure ~/.local/bin (where AWS CLI v2 is installed) is on PATH
export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"

# If AWS credentials are not already configured, point to the Windows ~/.aws files
if [[ -z "${AWS_ACCESS_KEY_ID:-}" && -z "${AWS_PROFILE:-}" ]]; then
    WIN_HOME="$(wslpath "$(powershell.exe -c '$env:USERPROFILE' | tr -d '\r')" 2>/dev/null || true)"
    if [[ -n "$WIN_HOME" && -f "$WIN_HOME/.aws/credentials" ]]; then
        export AWS_SHARED_CREDENTIALS_FILE="$WIN_HOME/.aws/credentials"
        export AWS_CONFIG_FILE="$WIN_HOME/.aws/config"
    fi
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
AGENT_DIR="${1:-$SCRIPT_DIR/runtime/MyAgent}"
VENV_DIR="$SCRIPT_DIR/.venv-wsl"

# --- Colors ---
info()  { echo -e "\033[0;36m[INFO]\033[0m  $*"; }
ok()    { echo -e "\033[0;32m[OK]\033[0m    $*"; }
err()   { echo -e "\033[0;31m[ERROR]\033[0m $*" >&2; }
run()   { echo -e "\033[0;90m[RUN]\033[0m   $*"; "$@"; }

# --- Check agent dir ---
if [[ ! -f "$AGENT_DIR/.bedrock_agentcore.yaml" ]]; then
    err "No .bedrock_agentcore.yaml found in $AGENT_DIR"
    err "Run the PowerShell setup.ps1 first to create the agent scaffold."
    exit 1
fi

# --- Check AWS credentials ---
info "Checking AWS credentials..."
if ! aws sts get-caller-identity &>/dev/null; then
    err "AWS credentials not configured in WSL."
    echo ""
    echo "  Option 1 - Share Windows credentials:"
    echo "    export AWS_ACCESS_KEY_ID=\$(powershell.exe -c '\$env:AWS_ACCESS_KEY_ID' | tr -d '\\r')"
    echo "    export AWS_SECRET_ACCESS_KEY=\$(powershell.exe -c '\$env:AWS_SECRET_ACCESS_KEY' | tr -d '\\r')"
    echo "    export AWS_REGION=\$(powershell.exe -c '\$env:AWS_REGION' | tr -d '\\r')"
    echo ""
    echo "  Option 2 - Configure directly:"
    echo "    aws configure"
    exit 1
fi
ok "AWS credentials valid"

# --- Create/activate Linux venv (separate from Windows venv) ---
if [[ ! -d "$VENV_DIR" ]]; then
    info "Creating WSL venv at $VENV_DIR..."
    python3 -m venv "$VENV_DIR"
    ok "Created venv"
fi
source "$VENV_DIR/bin/activate"
info "Using venv: $(which python)"

# --- Ensure uv is installed (required by agentcore deploy) ---
if ! command -v uv &>/dev/null; then
    info "Installing uv..."
    curl -LsSf https://astral.sh/uv/install.sh | sh
    # Add uv to PATH for this session
    export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"
    if ! command -v uv &>/dev/null; then
        err "uv install failed or not on PATH. Try: source ~/.local/bin/env"
        exit 1
    fi
    ok "Installed uv"
else
    # Ensure uv is on PATH even if installed previously
    export PATH="$HOME/.local/bin:$HOME/.cargo/bin:$PATH"
fi

# --- Install SDK ---
info "Installing agentcore SDK..."
run pip install --quiet bedrock-agentcore bedrock-agentcore-starter-toolkit

# --- Deploy ---
info "Deploying from: $AGENT_DIR"
cd "$AGENT_DIR"
run agentcore deploy --auto-update-on-conflict

ok "Deploy complete!"
echo ""
info "Check status:  cd $AGENT_DIR && agentcore status"
info "Invoke agent:  cd $AGENT_DIR && agentcore invoke '{\"prompt\": \"Hello world!\"}'"
