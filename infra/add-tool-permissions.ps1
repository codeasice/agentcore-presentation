# Add Browser + Code Interpreter IAM permissions to the agent execution role
. "$PSScriptRoot\common.ps1"

Info "=== Add Built-in Tool Permissions ==="
Check-AwsAuth

$accountId = Get-AccountId
$region = $env:AWS_REGION
$roleName = "AmazonBedrockAgentCoreSDKRuntime-$region-6334bfc83a"
$policyName = "AgentCoreBuiltInToolsAccess"

Info "Role:    $roleName"
Info "Account: $accountId"
Info "Region:  $region"
Write-Host ""

# Check role exists
Info "Verifying role exists..."
$null = aws iam get-role --role-name $roleName 2>&1
if ($LASTEXITCODE -ne 0) {
    Err "Role '$roleName' not found. Check the role name in .bedrock_agentcore.yaml"
    exit 1
}
Ok "Role found"

# Write policy to a temp file (avoids shell quoting issues with inline JSON)
$policyFile = Join-Path $env:TEMP "agentcore-tools-policy.json"
@"
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "BrowserAccess",
            "Effect": "Allow",
            "Action": [
                "bedrock-agentcore:CreateBrowser",
                "bedrock-agentcore:ListBrowsers",
                "bedrock-agentcore:GetBrowser",
                "bedrock-agentcore:DeleteBrowser",
                "bedrock-agentcore:StartBrowserSession",
                "bedrock-agentcore:ListBrowserSessions",
                "bedrock-agentcore:GetBrowserSession",
                "bedrock-agentcore:StopBrowserSession",
                "bedrock-agentcore:UpdateBrowserStream",
                "bedrock-agentcore:ConnectBrowserAutomationStream",
                "bedrock-agentcore:ConnectBrowserLiveViewStream"
            ],
            "Resource": "*"
        },
        {
            "Sid": "CodeInterpreterAccess",
            "Effect": "Allow",
            "Action": [
                "bedrock-agentcore:CreateCodeInterpreter",
                "bedrock-agentcore:InvokeCodeInterpreter",
                "bedrock-agentcore:ListCodeInterpreters",
                "bedrock-agentcore:GetCodeInterpreter",
                "bedrock-agentcore:DeleteCodeInterpreter",
                "bedrock-agentcore:StartCodeInterpreterSession",
                "bedrock-agentcore:GetCodeInterpreterSession",
                "bedrock-agentcore:StopCodeInterpreterSession"
            ],
            "Resource": "arn:aws:bedrock-agentcore:${region}:${accountId}:code-interpreter/*"
        },
        {
            "Sid": "MemoryAccess",
            "Effect": "Allow",
            "Action": [
                "bedrock-agentcore:GetMemory",
                "bedrock-agentcore:CreateMemorySession",
                "bedrock-agentcore:GetMemorySession",
                "bedrock-agentcore:CreateEvent",
                "bedrock-agentcore:ListEvents",
                "bedrock-agentcore:SearchMemoryRecords",
                "bedrock-agentcore:ListMemoryRecords",
                "bedrock-agentcore:RetrieveMemoryRecords"
            ],
            "Resource": "arn:aws:bedrock-agentcore:${region}:${accountId}:memory/*"
        },
        {
            "Sid": "BedrockModelAccess",
            "Effect": "Allow",
            "Action": [
                "bedrock:InvokeModel",
                "bedrock:InvokeModelWithResponseStream"
            ],
            "Resource": "*"
        },
        {
            "Sid": "CloudWatchLogsDelivery",
            "Effect": "Allow",
            "Action": [
                "logs:CreateLogGroup",
                "logs:CreateLogStream",
                "logs:PutLogEvents",
                "logs:DescribeLogStreams",
                "logs:CreateDelivery",
                "logs:GetDelivery",
                "logs:DeleteDelivery",
                "logs:PutDeliveryDestination",
                "logs:PutDeliveryDestinationPolicy",
                "logs:GetDeliveryDestination",
                "logs:DeleteDeliveryDestination",
                "logs:PutDeliverySource",
                "logs:GetDeliverySource",
                "logs:DeleteDeliverySource",
                "logs:DescribeDeliveries",
                "logs:DescribeDeliveryDestinations",
                "logs:DescribeDeliverySources"
            ],
            "Resource": "*"
        }
    ]
}
"@ | Out-File $policyFile -Encoding ascii

Info "Policy written to $policyFile"
Info "Attaching inline policy: $policyName ..."
aws iam put-role-policy `
    --role-name $roleName `
    --policy-name $policyName `
    --policy-document "file://$policyFile"

if ($LASTEXITCODE -ne 0) {
    Err "Failed to attach policy"
    exit 1
}

Ok "Policy '$policyName' attached to role '$roleName'"

# Also attach to the calling IAM user (for setup-time operations like memory observability)
Info "Detecting current IAM identity..."
$identity = aws sts get-caller-identity --output json | ConvertFrom-Json
$callerArn = $identity.Arn

if ($callerArn -match "user/(.+)$") {
    $userName = $Matches[1]
    Info "Attaching policy to IAM user: $userName ..."
    aws iam put-user-policy `
        --user-name $userName `
        --policy-name $policyName `
        --policy-document "file://$policyFile"
    if ($LASTEXITCODE -eq 0) {
        Ok "Policy also attached to user '$userName'"
    } else {
        Warn "Could not attach to user (non-critical if using role-based access)"
    }
} else {
    Info "Caller is a role/session - skipping user policy attachment"
}

Write-Host ""
Info "Permissions granted:"
Info "  - Browser (create, start, connect, live view)"
Info "  - Code Interpreter (create, invoke, sessions)"
Info "  - Memory (sessions, events, search records)"
Info "  - CloudWatch Logs delivery (for memory/browser observability)"
Info "  - Bedrock model invocation"
Write-Host ""
Info "Verify with:"
Write-Host "  aws iam get-role-policy --role-name $roleName --policy-name $policyName"
