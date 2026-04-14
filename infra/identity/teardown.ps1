# Identity: Delete Cognito User Pool, domain, and Google IdP
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth

Info "=== Identity Teardown ==="
Confirm-Teardown "Identity (Cognito + Google Federation)"

$stateFile = Get-StateFile $PSScriptRoot
if (-not (Test-Path $stateFile)) {
    Warn "No state file found - nothing to tear down"
    exit 0
}

$null = Load-State $PSScriptRoot

if ($POOL_ID) {
    # Delete domain first (required before pool deletion)
    $CognitoDomainPrefix = $env:PROJECT_PREFIX
    Info "Deleting Cognito domain: $CognitoDomainPrefix..."
    aws cognito-idp delete-user-pool-domain `
        --user-pool-id $POOL_ID `
        --domain $CognitoDomainPrefix `
        --region $env:AWS_REGION 2>$null
    if ($LASTEXITCODE -eq 0) { Ok "Deleted Cognito domain" }
    else { Warn "Cognito domain may already be deleted" }

    Info "Deleting User Pool: $POOL_ID..."
    aws cognito-idp delete-user-pool --user-pool-id $POOL_ID --region $env:AWS_REGION
    if ($LASTEXITCODE -eq 0) { Ok "Deleted User Pool: $POOL_ID" }
    else { Warn "User Pool may already be deleted" }
} else {
    Warn "No POOL_ID in state - skipping"
}

Clear-StateFile $PSScriptRoot

Ok "Identity teardown complete!"
