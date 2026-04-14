# Observability: Clean up local files and IAM policies
. "$PSScriptRoot\..\common.ps1"

Info "=== Observability Teardown ==="
Confirm-Teardown "Observability"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot

    if ($IAM_USER -and $XRAY_POLICY_NAME) {
        Info "Removing inline policy '$XRAY_POLICY_NAME' from user '$IAM_USER'..."
        aws iam delete-user-policy `
            --user-name $IAM_USER `
            --policy-name $XRAY_POLICY_NAME 2>$null
        if ($LASTEXITCODE -ne 0) { Warn "Policy may already be deleted" }
        else { Ok "Deleted inline policy" }
    }

    if ($ENV_FILE -and (Test-Path $ENV_FILE)) { Remove-Item -Force $ENV_FILE }
    Clear-StateFile $PSScriptRoot
} else {
    Warn "No state file found - nothing to tear down"
}

Info "Note: CloudWatch traces/logs are not deleted automatically."
Info "To clean those up, visit the CloudWatch console."

Ok "Observability teardown complete!"
