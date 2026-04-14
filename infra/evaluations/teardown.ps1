# Evaluations: Delete the evaluation
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth
Ensure-Venv

Info "=== Evaluations Teardown ==="
Confirm-Teardown "Evaluations"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot

    if ($EVAL_ID) {
        Info "Deleting evaluation: $EVAL_ID"
        agentcore eval online delete --eval-id $EVAL_ID 2>$null
        if ($LASTEXITCODE -ne 0) { Warn "Evaluation may already be deleted" }
        else { Ok "Deleted evaluation" }
    }

    Clear-StateFile $PSScriptRoot
} else {
    Warn "No state file found - nothing to tear down"
}

Ok "Evaluations teardown complete!"
