# Runtime: Create agent project scaffold
# Deploy is done separately via WSL (see infra/deploy.sh)
. "$PSScriptRoot\..\common.ps1"

$AgentDir = Join-Path $PSScriptRoot "MyAgent"

Info "=== Runtime Setup ==="
Ensure-Venv

# Install SDK
Run-Cmd "pip install" pip install bedrock-agentcore bedrock-agentcore-starter-toolkit

# Create agent scaffold (if not already created)
if (Test-Path $AgentDir) {
    Warn "Agent directory already exists at $AgentDir - skipping create"
} else {
    Push-Location $PSScriptRoot
    Run-Cmd "agentcore create" agentcore create --project-name MyAgent --non-interactive --no-venv
    Pop-Location
}

# Save state
Save-State $PSScriptRoot "AGENT_DIR" $AgentDir
Save-State $PSScriptRoot "AGENT_NAME" "MyAgent"
Save-State $PSScriptRoot "CREATED_AT" (Get-Date -Format o)

Ok "Runtime setup complete - agent scaffold created!"
Write-Host ""
Info "Next: deploy to AWS from WSL:"
Write-Host "  wsl bash infra/deploy.sh"
Write-Host ""
Info "For local dev (no AWS needed):"
Write-Host "  cd $AgentDir; agentcore dev"
