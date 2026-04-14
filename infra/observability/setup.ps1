# Observability: Install instrumentation, grant X-Ray permissions, and print env vars
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth

Info "=== Observability Setup ==="
Ensure-Venv

# Install instrumentation packages
Info "Installing OpenTelemetry + AWS distro..."
pip install aws-opentelemetry-distro strands-agents

# Grant X-Ray Transaction Search permission to the current IAM user
Info "Attaching X-Ray Transaction Search policy..."
$CallerArn = aws sts get-caller-identity --query 'Arn' --output text
$UserName = ($CallerArn -split '/')[-1]
$PolicyName = "$env:PROJECT_PREFIX-xray-transaction-search"

$PolicyDoc = @'
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": "xray:UpdateTraceSegmentDestination",
            "Resource": "*"
        }
    ]
}
'@

aws iam put-user-policy `
    --user-name $UserName `
    --policy-name $PolicyName `
    --policy-document $PolicyDoc `
    --region $env:AWS_REGION
Ok "Attached inline policy '$PolicyName' to user '$UserName'"

# Write an env file that can be dot-sourced before running the agent
$EnvFile = Join-Path $PSScriptRoot "otel.env.ps1"
@'
$env:AGENT_OBSERVABILITY_ENABLED = "true"
$env:OTEL_PYTHON_DISTRO = "aws_distro"
$env:OTEL_PYTHON_CONFIGURATOR = "aws_configurator"
$env:OTEL_EXPORTER_OTLP_PROTOCOL = "http/protobuf"
$env:OTEL_RESOURCE_ATTRIBUTES = "service.name=agentcore-demo-agent"
'@ | Out-File $EnvFile -Encoding utf8

Save-State $PSScriptRoot "ENV_FILE" $EnvFile
Save-State $PSScriptRoot "IAM_USER" $UserName
Save-State $PSScriptRoot "XRAY_POLICY_NAME" $PolicyName
Save-State $PSScriptRoot "CREATED_AT" (Get-Date -Format o)

Ok "Observability setup complete!"
Write-Host ""
Info "Before running your agent, dot-source the env file:"
Write-Host "  . $EnvFile"
Write-Host "  opentelemetry-instrument python agent.py"
Write-Host ""
Info "View traces at:"
Write-Host "  https://console.aws.amazon.com/cloudwatch/home#gen-ai-observability"
