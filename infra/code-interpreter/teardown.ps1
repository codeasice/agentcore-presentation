# Code Interpreter: Clean up local test files (no persistent AWS resources)
. "$PSScriptRoot\..\common.ps1"

Info "=== Code Interpreter Teardown ==="
Confirm-Teardown "Code Interpreter"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot
    if ($TEST_SCRIPT -and (Test-Path $TEST_SCRIPT)) { Remove-Item -Force $TEST_SCRIPT }
    Clear-StateFile $PSScriptRoot
}

Info "Code Interpreter sessions are ephemeral - nothing to clean in AWS."
Ok "Code Interpreter teardown complete!"
