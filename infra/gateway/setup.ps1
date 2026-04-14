# Gateway: Create an MCP gateway + trigger-api target for backend animation control
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth
Ensure-Venv

$AccountId = Get-AccountId

Info "=== Gateway Setup ==="

# Create IAM role for gateway (if it doesn't exist)
$RoleName = "$env:PROJECT_PREFIX-gateway-role"

$roleExists = $false
try {
    $null = aws iam get-role --role-name $RoleName --output text 2>$null
    if ($LASTEXITCODE -eq 0) { $roleExists = $true }
} catch { }

if (-not $roleExists) {
    Info "Creating IAM role for gateway..."
    $trustFile = Join-Path $env:TEMP "gateway-trust.json"
    $trustJson = '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"bedrock-agentcore.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
    [System.IO.File]::WriteAllText($trustFile, $trustJson)
    $RoleArn = aws iam create-role `
        --role-name $RoleName `
        --assume-role-policy-document "file://$trustFile" `
        --query 'Role.Arn' `
        --output text
    Remove-Item -Force $trustFile -ErrorAction SilentlyContinue
    Save-State $PSScriptRoot "ROLE_NAME" $RoleName
    Ok "Created IAM role: $RoleArn"

    Info "Waiting 10s for IAM role propagation..."
    Start-Sleep -Seconds 10
} else {
    $RoleArn = aws iam get-role --role-name $RoleName --query 'Role.Arn' --output text
    Save-State $PSScriptRoot "ROLE_NAME" $RoleName
    Info "Using existing IAM role: $RoleArn"
}

# Create the MCP gateway
Info "Creating MCP gateway..."
$pyScript = Join-Path $env:TEMP "gw-create.py"
@"
import boto3, json, sys
client = boto3.client('bedrock-agentcore-control', region_name='$env:AWS_REGION')

existing = client.list_gateways().get('items', [])
for gw in existing:
    if gw.get('name') == '$env:PROJECT_PREFIX-gateway':
        print(gw.get('gatewayId', ''))
        sys.exit(0)

resp = client.create_gateway(
    name='$env:PROJECT_PREFIX-gateway',
    roleArn='$RoleArn',
    protocolType='MCP',
    authorizerType='NONE'
)
print(resp.get('gatewayId', ''))
"@ | Set-Content $pyScript -Encoding utf8
$GatewayId = python $pyScript
Remove-Item -Force $pyScript -ErrorAction SilentlyContinue

if (-not $GatewayId) { throw "Failed to create gateway" }
Save-State $PSScriptRoot "GATEWAY_ID" $GatewayId
Ok "Gateway ID: $GatewayId"

# Create trigger-api target (backend animation control)
$TriggerApiUrl = $env:TRIGGER_API_URL
if (-not $TriggerApiUrl) {
    Warn "TRIGGER_API_URL not set - skipping trigger-api target"
    Info "Re-run with `$env:TRIGGER_API_URL='https://xxx.cloudfront.net' to add it later"
} else {
    $specUrl = "$($TriggerApiUrl.TrimEnd('/'))/api/trigger/openapi.json"
    Info "Creating gateway target: trigger-api (spec: $specUrl)..."

    $pyScript2 = Join-Path $env:TEMP "gw-target.py"
    @"
import boto3, json, sys, urllib.request

client = boto3.client('bedrock-agentcore-control', region_name='$env:AWS_REGION')
gw_id = '$GatewayId'

# Check if target already exists
try:
    existing = client.list_gateway_targets(gatewayIdentifier=gw_id).get('items', [])
    for t in existing:
        if t.get('name') == 'trigger-api':
            print(t.get('targetId', 'exists'))
            sys.exit(0)
except Exception:
    pass

# Fetch the OpenAPI spec
resp = urllib.request.urlopen('$specUrl')
spec = json.loads(resp.read())
spec_str = json.dumps(spec)

secret_arn = boto3.client('secretsmanager', region_name='$env:AWS_REGION').describe_secret(
    SecretId='agentcore-demo/trigger-api-key'
)['ARN']
print(f'Using API key secret: {secret_arn}')

result = client.create_gateway_target(
    gatewayIdentifier=gw_id,
    name='trigger-api',
    targetConfiguration={
        'mcp': {
            'openApiSchema': {
                'inlinePayload': spec_str
            }
        }
    },
    credentialProviderConfigurations=[
        {
            'credentialProviderType': 'API_KEY',
            'credentialProvider': {
                'apiKeyCredentialProvider': {
                    'providerArn': secret_arn,
                    'credentialParameterName': 'x-api-key',
                    'credentialLocation': 'HEADER'
                }
            }
        }
    ]
)
print(result.get('targetId', 'created'))
"@ | Set-Content $pyScript2 -Encoding utf8
    $triggerTargetId = python $pyScript2
    Remove-Item -Force $pyScript2 -ErrorAction SilentlyContinue

    Save-State $PSScriptRoot "TRIGGER_TARGET_ID" $triggerTargetId
    Ok "Created target: trigger-api ($triggerTargetId)"
}

Ok "Gateway setup complete!"
Write-Host ""
Info "Gateway ID: $GatewayId"
if ($TriggerApiUrl) {
    Info "Trigger API target registered from: $specUrl"
}
