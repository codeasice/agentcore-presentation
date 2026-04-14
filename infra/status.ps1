# Show which components are currently set up (have .state files)
. "$PSScriptRoot\common.ps1"

Info "=== AgentCore Infra Status ==="
Write-Host ""

$components = @("runtime","identity","policy","observability","evaluations","memory","gateway","browser","code-interpreter","cloud")

foreach ($component in $components) {
    $stateFile = Join-Path $PSScriptRoot "$component\.state"
    if (Test-Path $stateFile) {
        Write-Host "  " -NoNewline
        Write-Host ([char]0x25CF) -ForegroundColor Green -NoNewline
        Write-Host " $component"
        Get-Content $stateFile | ForEach-Object {
            if ($_ -notmatch '^CREATED_AT=') {
                Write-Host "    $_"
            }
        }
    } else {
        Write-Host "  " -NoNewline
        Write-Host ([char]0x25CB) -ForegroundColor Red -NoNewline
        Write-Host " $component (not set up)"
    }
}

Write-Host ""
Info "Run '.\setup-all.ps1 <component>' to set up a component"
Info "Run '.\teardown-all.ps1' to clean up everything"
