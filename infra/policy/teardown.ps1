# Policy: Delete policy and policy engine
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth

Info "=== Policy Teardown ==="
Confirm-Teardown "Policy"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot

    if ($POLICY_ARN) {
        Info "Deleting policy: $POLICY_ARN"
        aws bedrock-agentcore-control delete-policy `
            --policy-arn $POLICY_ARN `
            --region $env:AWS_REGION 2>$null
        if ($LASTEXITCODE -ne 0) { Warn "Policy may already be deleted" }
        else { Ok "Deleted policy" }
    }

    if ($ENGINE_ARN) {
        Info "Deleting policy engine: $ENGINE_ARN"
        aws bedrock-agentcore-control delete-policy-engine `
            --policy-engine-arn $ENGINE_ARN `
            --region $env:AWS_REGION 2>$null
        if ($LASTEXITCODE -ne 0) { Warn "Engine may already be deleted" }
        else { Ok "Deleted policy engine" }
    }

    Clear-StateFile $PSScriptRoot
} else {
    Warn "No state file found - nothing to tear down"
}

Ok "Policy teardown complete!"
