#!/bin/bash
# Destroy a deployed agent from WSL
#
# Usage (from WSL):
#   bash /mnt/c/Users/live/dev/agentcore-demo/infra/destroy.sh [agent-dir]
#
# If no agent-dir given, defaults to runtime/MyAgent
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
AGENT_DIR="${1:-$SCRIPT_DIR/runtime/MyAgent}"
VENV_DIR="$SCRIPT_DIR/.venv-wsl"

# --- Colors ---
info()  { echo -e "\033[0;36m[INFO]\033[0m  $*"; }
ok()    { echo -e "\033[0;32m[OK]\033[0m    $*"; }
warn()  { echo -e "\033[0;33m[WARN]\033[0m  $*"; }
err()   { echo -e "\033[0;31m[ERROR]\033[0m $*" >&2; }
run()   { echo -e "\033[0;90m[RUN]\033[0m   $*"; "$@"; }

# --- Check agent dir ---
if [[ ! -f "$AGENT_DIR/.bedrock_agentcore.yaml" ]]; then
    err "No .bedrock_agentcore.yaml found in $AGENT_DIR"
    exit 1
fi

# --- Check AWS credentials ---
if ! aws sts get-caller-identity &>/dev/null; then
    err "AWS credentials not configured in WSL. See deploy.sh for setup instructions."
    exit 1
fi

# --- Activate Linux venv ---
if [[ -d "$VENV_DIR" ]]; then
    source "$VENV_DIR/bin/activate"
else
    err "WSL venv not found at $VENV_DIR - run deploy.sh first"
    exit 1
fi

# --- Confirm ---
warn "This will DESTROY the deployed agent and all its AWS resources."
read -p "Continue? [y/N] " -n 1 -r
echo ""
[[ $REPLY =~ ^[Yy]$ ]] || { info "Aborted."; exit 0; }

# --- Destroy ---
info "Destroying agent from: $AGENT_DIR"
cd "$AGENT_DIR"
run agentcore destroy --force --delete-ecr-repo

ok "Destroy complete!"
