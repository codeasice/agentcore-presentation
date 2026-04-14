# Browser: Clean up local test files (no persistent AWS resources)
. "$PSScriptRoot\..\common.ps1"

Info "=== Browser Teardown ==="
Confirm-Teardown "Browser"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot
    if ($TEST_SCRIPT -and (Test-Path $TEST_SCRIPT)) { Remove-Item -Force $TEST_SCRIPT }
    Clear-StateFile $PSScriptRoot
}

Info "Browser sessions are ephemeral - nothing to clean in AWS."
Ok "Browser teardown complete!"
