# Runtime: Clean up local files. Destroy AWS resources via WSL.
. "$PSScriptRoot\..\common.ps1"

Info "=== Runtime Teardown ==="
Confirm-Teardown "Runtime"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot

    if ($AGENT_DIR -and (Test-Path $AGENT_DIR)) {
        # Attempt AWS destroy via WSL
        Info "Destroying deployed agent via WSL..."
        $wslPath = ($AGENT_DIR -replace '\\','/' -replace '^C:','/mnt/c')
        wsl bash -c "cd '$wslPath' && source /mnt/c/Users/live/dev/agentcore-demo/infra/.venv-wsl/bin/activate 2>/dev/null && agentcore destroy --force --delete-ecr-repo 2>&1"
        if ($LASTEXITCODE -ne 0) {
            Warn "AWS destroy may have failed. Run manually if needed:"
            Write-Host "  wsl bash infra/destroy.sh"
        } else {
            Ok "Destroyed deployed agent"
        }

        # Remove local scaffold
        Info "Removing local agent directory: $AGENT_DIR"
        Remove-Item -Recurse -Force $AGENT_DIR
        Ok "Removed local files"
    }

    Clear-StateFile $PSScriptRoot
} else {
    Warn "No state file found - nothing to tear down"
}

Ok "Runtime teardown complete!"
