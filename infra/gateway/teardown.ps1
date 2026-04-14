# Gateway: Delete target, gateway, and IAM role
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth
Ensure-Venv

Info "=== Gateway Teardown ==="
Confirm-Teardown "Gateway"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot

    if ($GATEWAY_ARN) {
        Info "Deleting gateway target: trigger-api"
        python -c @"
import boto3
client = boto3.client('bedrock-agentcore-control', region_name='$env:AWS_REGION')
try:
    client.delete_gateway_target(gatewayArn='$GATEWAY_ARN', targetName='trigger-api')
    print('Deleted target: trigger-api')
except Exception as e:
    print(f'Target may already be deleted: {e}')
"@

        Info "Deleting gateway target: weather-api"
        python -c @"
import boto3
client = boto3.client('bedrock-agentcore-control', region_name='$env:AWS_REGION')
try:
    client.delete_gateway_target(gatewayArn='$GATEWAY_ARN', targetName='weather-api')
    print('Deleted target: weather-api')
except Exception as e:
    print(f'Target may already be deleted: {e}')
"@

        Info "Deleting gateway: $GATEWAY_ARN"
        python -c @"
import boto3
client = boto3.client('bedrock-agentcore-control', region_name='$env:AWS_REGION')
try:
    client.delete_gateway(gatewayArn='$GATEWAY_ARN')
    print('Deleted gateway')
except Exception as e:
    print(f'Gateway may already be deleted: {e}')
"@
        Ok "Deleted gateway"
    }

    if ($ROLE_NAME) {
        Info "Deleting IAM role: $ROLE_NAME"
        # Detach any policies first
        $policies = aws iam list-attached-role-policies --role-name $ROLE_NAME --query 'AttachedPolicies[].PolicyArn' --output text 2>$null
        if ($policies) {
            $policies -split "`t" | ForEach-Object {
                aws iam detach-role-policy --role-name $ROLE_NAME --policy-arn $_
            }
        }
        aws iam delete-role --role-name $ROLE_NAME 2>$null
        if ($LASTEXITCODE -ne 0) { Warn "Role may already be deleted" }
        else { Ok "Deleted IAM role" }
    }

    Clear-StateFile $PSScriptRoot
} else {
    Warn "No state file found - nothing to tear down"
}

Ok "Gateway teardown complete!"
