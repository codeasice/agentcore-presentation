# Tear down all AgentCore components (or a subset)
# Usage:
#   .\teardown-all.ps1                                  # Teardown all
#   .\teardown-all.ps1 runtime memory                   # Teardown specific
#   $env:FORCE_TEARDOWN="true"; .\teardown-all.ps1      # Skip confirmations
param([string[]]$Components)

. "$PSScriptRoot\common.ps1"

# Teardown in reverse order (dependencies first)
$AllComponents = @(
    "evaluations"
    "gateway"
    "policy"
    "identity"
    "memory"
    "browser"
    "code-interpreter"
    "observability"
    "runtime"
)

if ($Components.Count -eq 0) { $Components = $AllComponents }

# For teardown-all, auto-confirm individual components
$env:FORCE_TEARDOWN = "true"

Write-Host ""
Warn "=== TEARING DOWN: $($Components -join ', ') ==="
Write-Host ""

$Failed = @()
foreach ($component in $Components) {
    $teardownScript = Join-Path $PSScriptRoot "$component\teardown.ps1"
    if (-not (Test-Path $teardownScript)) {
        Warn "No teardown.ps1 for: $component - skipping"
        continue
    }

    $stateFile = Join-Path $PSScriptRoot "$component\.state"
    if (-not (Test-Path $stateFile)) {
        Info "Skipping $component (no .state file - not set up)"
        continue
    }

    Write-Host ("{0}" -f ([char]0x2501) * 44)
    Info "Tearing down: $component"
    Write-Host ("{0}" -f ([char]0x2501) * 44)

    try {
        & $teardownScript
        Ok "$component teardown succeeded"
    } catch {
        Err "$component teardown FAILED - may need manual cleanup! $_"
        $Failed += $component
    }
    Write-Host ""
}

Write-Host ("{0}" -f ([char]0x2501) * 44)
if ($Failed.Count -eq 0) {
    Ok "All teardowns complete!"
} else {
    Err "Failed teardowns (need manual cleanup): $($Failed -join ', ')"
    exit 1
}
