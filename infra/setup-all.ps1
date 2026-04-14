# Setup all AgentCore components (or a subset)
# Usage:
#   .\setup-all.ps1                          # Setup all components
#   .\setup-all.ps1 runtime memory           # Setup specific components
param([string[]]$Components)

. "$PSScriptRoot\common.ps1"

# Components in recommended setup order
$AllComponents = @(
    "runtime"
    "observability"
    "code-interpreter"
    "browser"
    "memory"
    "identity"
    "policy"
    "evaluations"
    "gateway"
    "cloud"
)

if ($Components.Count -eq 0) { $Components = $AllComponents }

Info "=== Setting up components: $($Components -join ', ') ==="
Write-Host ""

$Failed = @()
foreach ($component in $Components) {
    $setupScript = Join-Path $PSScriptRoot "$component\setup.ps1"
    if (-not (Test-Path $setupScript)) {
        Err "No setup.ps1 found for: $component"
        $Failed += $component
        continue
    }

    Write-Host ("{0}" -f ([char]0x2501) * 44) # horizontal line
    Info "Setting up: $component"
    Write-Host ("{0}" -f ([char]0x2501) * 44)

    try {
        & $setupScript
        Ok "$component setup succeeded"
    } catch {
        Err "$component setup FAILED: $_"
        $Failed += $component
    }
    Write-Host ""
}

Write-Host ("{0}" -f ([char]0x2501) * 44)
if ($Failed.Count -eq 0) {
    Ok "All components set up successfully!"
} else {
    Err "Failed components: $($Failed -join ', ')"
    exit 1
}
