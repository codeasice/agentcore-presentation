# Cloud: Build backend Docker image, push to ECR, deploy to ECS Fargate + ALB + CloudFront
# Optional env vars:
#   FRONTEND_URL         — GitHub Pages URL (e.g. https://user.github.io/agentcore-demo)
#                          Added to CORS_ORIGINS and used for AUTH_REDIRECT_URI
#   AGENTCORE_AGENT_ARN  — ARN of the deployed AgentCore agent runtime
#                          (from infra/runtime/MyAgent/.bedrock_agentcore.yaml → bedrock_agentcore.agent_arn)
#                          Required when AGENTCORE_MOCK=false
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth

$AccountId = Get-AccountId
$EcrRepoName = "$env:PROJECT_PREFIX-backend"
$EcrUri = "$AccountId.dkr.ecr.$env:AWS_REGION.amazonaws.com"
$EcrRepoUri = "$EcrUri/$EcrRepoName"
$ClusterName = $env:PROJECT_PREFIX
$ServiceName = "$env:PROJECT_PREFIX-backend"
$TaskFamily = "$env:PROJECT_PREFIX-backend"
$AlbName = "$env:PROJECT_PREFIX-alb"
$TgName = "$env:PROJECT_PREFIX-tg"
$AlbSgName = "$env:PROJECT_PREFIX-alb-sg"
$TaskSgName = "$env:PROJECT_PREFIX-task-sg"
$ExecRoleName = "$env:PROJECT_PREFIX-ecs-execution"
$TaskRoleName = "$env:PROJECT_PREFIX-apprunner-instance"
$LogGroup = "/ecs/$env:PROJECT_PREFIX-backend"
$ProjectRoot = Resolve-Path "$PSScriptRoot\..\.."
$BackendDir = Join-Path $ProjectRoot "backend"

$FrontendUrl = $env:FRONTEND_URL
$FrontendOrigin = if ($FrontendUrl) {
    ([uri]$FrontendUrl).GetLeftPart([System.UriPartial]::Authority)
} else { $null }

$CorsOrigins = "http://localhost:3000"
if ($FrontendOrigin) { $CorsOrigins = "http://localhost:3000,$FrontendOrigin" }

$AuthRedirectUri = ""
if ($FrontendUrl) { $AuthRedirectUri = "$($FrontendUrl.TrimEnd('/'))/auth/callback" }

$AgentArn = $env:AGENTCORE_AGENT_ARN

Info "=== Cloud Deployment Setup (ECS Fargate + ALB + CloudFront) ==="
Info "Account: $AccountId | Region: $env:AWS_REGION"
if ($FrontendUrl) { Info "Frontend URL: $FrontendUrl" }
if ($AgentArn) { Info "Agent ARN: $AgentArn" } else { Warn "AGENTCORE_AGENT_ARN not set — agent commands will fail at runtime" }

# ── Step 1: Create ECR Repository ────────────────────────────────────
Info "Creating ECR repository: $EcrRepoName..."
$repoExists = $false
try {
    $null = aws ecr describe-repositories --repository-names $EcrRepoName --output text 2>$null
    if ($LASTEXITCODE -eq 0) { $repoExists = $true }
} catch { }

if (-not $repoExists) {
    $null = aws ecr create-repository `
        --repository-name $EcrRepoName `
        --image-scanning-configuration scanOnPush=true `
        --query 'repository.repositoryArn' `
        --output text
    Ok "Created ECR repository: $EcrRepoName"
} else {
    Info "ECR repository already exists: $EcrRepoName"
}
Save-State $PSScriptRoot "ECR_REPO" $EcrRepoName
Save-State $PSScriptRoot "ECR_REPO_URI" $EcrRepoUri

# ── Step 2: Build & Push Docker Image ────────────────────────────────
Info "Logging in to ECR..."
aws ecr get-login-password --region $env:AWS_REGION | docker login --username AWS --password-stdin $EcrUri
if ($LASTEXITCODE -ne 0) { throw "ECR login failed" }

Info "Building Docker image..."
docker build -t "${EcrRepoName}:latest" $BackendDir
if ($LASTEXITCODE -ne 0) { throw "Docker build failed" }

Info "Tagging and pushing image..."
docker tag "${EcrRepoName}:latest" "${EcrRepoUri}:latest"
docker push "${EcrRepoUri}:latest"
if ($LASTEXITCODE -ne 0) { throw "Docker push failed" }
Ok "Image pushed to ECR: ${EcrRepoUri}:latest"

# ── Step 3: VPC & Networking ─────────────────────────────────────────
Info "Discovering default VPC..."
$VpcId = aws ec2 describe-vpcs --filters "Name=isDefault,Values=true" --query "Vpcs[0].VpcId" --output text
if (-not $VpcId -or $VpcId -eq "None") { throw "No default VPC found" }
$SubnetIds = (aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VpcId" --query "Subnets[*].SubnetId" --output text) -split "`t"
Info "VPC: $VpcId | Subnets: $($SubnetIds.Count)"
Save-State $PSScriptRoot "VPC_ID" $VpcId

# ALB security group
$albSgId = $null
try {
    $albSgId = aws ec2 describe-security-groups --filters "Name=group-name,Values=$AlbSgName" "Name=vpc-id,Values=$VpcId" --query "SecurityGroups[0].GroupId" --output text 2>$null
    if ($LASTEXITCODE -ne 0 -or $albSgId -eq "None") { $albSgId = $null }
} catch { }
if (-not $albSgId) {
    $albSgId = aws ec2 create-security-group --group-name $AlbSgName --description "ALB for $env:PROJECT_PREFIX" --vpc-id $VpcId --query "GroupId" --output text
    aws ec2 authorize-security-group-ingress --group-id $albSgId --protocol tcp --port 80 --cidr "0.0.0.0/0" | Out-Null
    Ok "Created ALB security group: $albSgId"
} else { Info "ALB security group exists: $albSgId" }
Save-State $PSScriptRoot "ALB_SG_ID" $albSgId

# Task security group
$taskSgId = $null
try {
    $taskSgId = aws ec2 describe-security-groups --filters "Name=group-name,Values=$TaskSgName" "Name=vpc-id,Values=$VpcId" --query "SecurityGroups[0].GroupId" --output text 2>$null
    if ($LASTEXITCODE -ne 0 -or $taskSgId -eq "None") { $taskSgId = $null }
} catch { }
if (-not $taskSgId) {
    $taskSgId = aws ec2 create-security-group --group-name $TaskSgName --description "ECS tasks for $env:PROJECT_PREFIX" --vpc-id $VpcId --query "GroupId" --output text
    aws ec2 authorize-security-group-ingress --group-id $taskSgId --protocol tcp --port 8000 --source-group $albSgId | Out-Null
    Ok "Created task security group: $taskSgId"
} else { Info "Task security group exists: $taskSgId" }
Save-State $PSScriptRoot "TASK_SG_ID" $taskSgId

# ── Step 4: Application Load Balancer ────────────────────────────────
$albArn = $null
try {
    $albArn = aws elbv2 describe-load-balancers --names $AlbName --query "LoadBalancers[0].LoadBalancerArn" --output text 2>$null
    if ($LASTEXITCODE -ne 0 -or $albArn -eq "None") { $albArn = $null }
} catch { }
if (-not $albArn) {
    $albArn = aws elbv2 create-load-balancer --name $AlbName --subnets $SubnetIds --security-groups $albSgId --scheme internet-facing --type application --query "LoadBalancers[0].LoadBalancerArn" --output text
    Ok "Created ALB: $AlbName"
} else { Info "ALB already exists: $AlbName" }
$AlbDns = aws elbv2 describe-load-balancers --load-balancer-arns $albArn --query "LoadBalancers[0].DNSName" --output text
Save-State $PSScriptRoot "ALB_ARN" $albArn
Save-State $PSScriptRoot "ALB_DNS" $AlbDns

# Target group
$tgArn = $null
try {
    $tgArn = aws elbv2 describe-target-groups --names $TgName --query "TargetGroups[0].TargetGroupArn" --output text 2>$null
    if ($LASTEXITCODE -ne 0 -or $tgArn -eq "None") { $tgArn = $null }
} catch { }
if (-not $tgArn) {
    $tgArn = aws elbv2 create-target-group --name $TgName --protocol HTTP --port 8000 --vpc-id $VpcId --target-type ip --health-check-path "/health" --health-check-interval-seconds 15 --healthy-threshold-count 2 --unhealthy-threshold-count 3 --query "TargetGroups[0].TargetGroupArn" --output text
    Ok "Created target group: $TgName"
} else { Info "Target group exists: $TgName" }
Save-State $PSScriptRoot "TG_ARN" $tgArn

# Listener
$listenerArn = $null
try {
    $listenerArn = aws elbv2 describe-listeners --load-balancer-arn $albArn --query "Listeners[0].ListenerArn" --output text 2>$null
    if ($LASTEXITCODE -ne 0 -or $listenerArn -eq "None") { $listenerArn = $null }
} catch { }
if (-not $listenerArn) {
    $listenerArn = aws elbv2 create-listener --load-balancer-arn $albArn --protocol HTTP --port 80 --default-actions "Type=forward,TargetGroupArn=$tgArn" --query "Listeners[0].ListenerArn" --output text
    Ok "Created HTTP listener"
} else { Info "Listener already exists" }
Save-State $PSScriptRoot "LISTENER_ARN" $listenerArn

# ── Step 5: ECS Cluster & IAM Roles ─────────────────────────────────
aws logs create-log-group --log-group-name $LogGroup 2>$null
Save-State $PSScriptRoot "LOG_GROUP" $LogGroup

$clusterArn = $null
try {
    $clusterStatus = aws ecs describe-clusters --clusters $ClusterName --query "clusters[0].status" --output text 2>$null
    if ($LASTEXITCODE -eq 0 -and $clusterStatus -eq "ACTIVE") {
        $clusterArn = aws ecs describe-clusters --clusters $ClusterName --query "clusters[0].clusterArn" --output text
    }
} catch { }
if (-not $clusterArn) {
    $clusterArn = aws ecs create-cluster --cluster-name $ClusterName --query "cluster.clusterArn" --output text
    Ok "Created ECS cluster: $ClusterName"
} else { Info "ECS cluster exists: $ClusterName" }
Save-State $PSScriptRoot "CLUSTER_NAME" $ClusterName

# ECS trust policy (shared by both roles)
$trustFile = Join-Path $env:TEMP "ecs-trust.json"
$trustJson = '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ecs-tasks.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
[System.IO.File]::WriteAllText($trustFile, $trustJson)

# Execution role (pull images, push logs)
$execRoleArn = $null
try {
    $execRoleArn = aws iam get-role --role-name $ExecRoleName --query "Role.Arn" --output text 2>$null
    if ($LASTEXITCODE -ne 0) { $execRoleArn = $null }
} catch { }
if (-not $execRoleArn) {
    $execRoleArn = aws iam create-role --role-name $ExecRoleName --assume-role-policy-document "file://$trustFile" --query "Role.Arn" --output text
    aws iam attach-role-policy --role-name $ExecRoleName --policy-arn "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
    Ok "Created execution role: $ExecRoleName"
} else { Info "Execution role exists: $ExecRoleName" }
Save-State $PSScriptRoot "EXEC_ROLE_NAME" $ExecRoleName

# Task role (app-level AWS permissions)
$taskRoleArn = $null
try {
    $taskRoleArn = aws iam get-role --role-name $TaskRoleName --query "Role.Arn" --output text 2>$null
    if ($LASTEXITCODE -ne 0) { $taskRoleArn = $null }
} catch { }
if (-not $taskRoleArn) {
    $taskRoleArn = aws iam create-role --role-name $TaskRoleName --assume-role-policy-document "file://$trustFile" --query "Role.Arn" --output text
    Ok "Created task role: $TaskRoleName"
} else {
    aws iam update-assume-role-policy --role-name $TaskRoleName --policy-document "file://$trustFile"
    Info "Task role exists: $TaskRoleName (trust policy updated)"
}
Save-State $PSScriptRoot "TASK_ROLE_NAME" $TaskRoleName

# Cognito permissions for passwordless OTP flow (auth + auto-signup + admin confirm)
$identityState = @{}
$identityStateFile = Join-Path "$PSScriptRoot\..\identity" ".state"
if (Test-Path $identityStateFile) {
    Get-Content $identityStateFile | ForEach-Object {
        if ($_ -match '^([^=]+)=(.*)$') { $identityState[$Matches[1]] = $Matches[2] }
    }
}
$PoolId = $identityState["POOL_ID"]
if ($PoolId) {
    Info "Attaching Cognito OTP inline policy to task role..."
    $otpPolicyFile = Join-Path $env:TEMP "cognito-otp-policy.json"
    $otpPolicyJson = @"
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": [
      "cognito-idp:InitiateAuth",
      "cognito-idp:RespondToAuthChallenge",
      "cognito-idp:SignUp",
      "cognito-idp:AdminConfirmSignUp",
      "cognito-idp:AdminUpdateUserAttributes"
    ],
    "Resource": "arn:aws:cognito-idp:$env:AWS_REGION:${AccountId}:userpool/$PoolId"
  }]
}
"@
    [System.IO.File]::WriteAllText($otpPolicyFile, $otpPolicyJson)
    aws iam put-role-policy --role-name $TaskRoleName --policy-name "cognito-otp" --policy-document "file://$otpPolicyFile"
    Remove-Item -Force $otpPolicyFile -ErrorAction SilentlyContinue
    if ($LASTEXITCODE -eq 0) { Ok "Attached Cognito OTP policy" }
    else { Warn "Failed to attach Cognito OTP policy" }
} else {
    Warn "No POOL_ID found from identity setup - skipping Cognito OTP IAM policy"
}

Remove-Item -Force $trustFile -ErrorAction SilentlyContinue

# ── Step 6: ECS Task Definition ──────────────────────────────────────
Info "Registering ECS task definition..."

$taskDefFile = Join-Path $env:TEMP "task-def.json"
$corsWithCf = $CorsOrigins
$taskDefJson = @"
{
  "family": "$TaskFamily",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "$execRoleArn",
  "taskRoleArn": "$taskRoleArn",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "${EcrRepoUri}:latest",
      "portMappings": [{ "containerPort": 8000, "protocol": "tcp" }],
      "essential": true,
      "environment": [
        { "name": "AWS_REGION", "value": "$env:AWS_REGION" },
        { "name": "AGENTCORE_MOCK", "value": "false" },
        { "name": "AUTH_DEV_BYPASS", "value": "true" },
        { "name": "CORS_ORIGINS", "value": "$corsWithCf" },
        { "name": "POLICY_ENABLED", "value": "false" },
        { "name": "BACKEND_URL", "value": "$BackendUrl" }$(if ($AgentArn) { ",`n        { `"name`": `"AGENTCORE_AGENT_ARN`", `"value`": `"$AgentArn`" }" })$(if ($AuthRedirectUri) { ",`n        { `"name`": `"AUTH_REDIRECT_URI`", `"value`": `"$AuthRedirectUri`" }" })
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "$LogGroup",
          "awslogs-region": "$env:AWS_REGION",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
"@
[System.IO.File]::WriteAllText($taskDefFile, $taskDefJson)
$taskDefArn = aws ecs register-task-definition --cli-input-json "file://$taskDefFile" --query "taskDefinition.taskDefinitionArn" --output text
Remove-Item -Force $taskDefFile
Ok "Registered task definition: $taskDefArn"
Save-State $PSScriptRoot "TASK_FAMILY" $TaskFamily

# ── Step 7: ECS Service ──────────────────────────────────────────────
$svcExists = $false
try {
    $svcStatus = aws ecs describe-services --cluster $ClusterName --services $ServiceName --query "services[0].status" --output text 2>$null
    if ($LASTEXITCODE -eq 0 -and $svcStatus -eq "ACTIVE") { $svcExists = $true }
} catch { }

# Pick first 3 subnets for placement
$placementSubnets = ($SubnetIds | Select-Object -First 3) -join '","'

if ($svcExists) {
    Info "ECS service exists, forcing new deployment..."
    aws ecs update-service --cluster $ClusterName --service $ServiceName --task-definition $taskDefArn --force-new-deployment --query "service.serviceName" --output text | Out-Null
    Ok "ECS service updated"
} else {
    $svcFile = Join-Path $env:TEMP "ecs-svc.json"
    $svcJson = @"
{
  "cluster": "$ClusterName",
  "serviceName": "$ServiceName",
  "taskDefinition": "$taskDefArn",
  "desiredCount": 1,
  "launchType": "FARGATE",
  "networkConfiguration": {
    "awsvpcConfiguration": {
      "subnets": ["$placementSubnets"],
      "securityGroups": ["$taskSgId"],
      "assignPublicIp": "ENABLED"
    }
  },
  "loadBalancers": [
    {
      "targetGroupArn": "$tgArn",
      "containerName": "backend",
      "containerPort": 8000
    }
  ],
  "healthCheckGracePeriodSeconds": 60
}
"@
    [System.IO.File]::WriteAllText($svcFile, $svcJson)
    aws ecs create-service --cli-input-json "file://$svcFile" --query "service.serviceArn" --output text | Out-Null
    Remove-Item -Force $svcFile
    Ok "Created ECS service: $ServiceName"
}
Save-State $PSScriptRoot "SERVICE_NAME" $ServiceName

# ── Step 8: Wait for healthy ─────────────────────────────────────────
Info "Waiting for ECS service to stabilise (up to 3 minutes)..."
$maxWait = 180; $elapsed = 0; $interval = 15
while ($elapsed -lt $maxWait) {
    $running = aws ecs describe-services --cluster $ClusterName --services $ServiceName --query "services[0].runningCount" --output text 2>$null
    if ($running -ge 1) { break }
    Info "  running=$running ($elapsed s)..."
    Start-Sleep -Seconds $interval; $elapsed += $interval
}
if ($running -lt 1) { Warn "Service did not stabilise in time — check ECS console" }
else { Ok "ECS service is running" }

# ── Step 9: CloudFront Distribution ──────────────────────────────────
Info "Creating CloudFront distribution for HTTPS..."

$cfId = $null
try {
    $cfId = aws cloudfront list-distributions --query "DistributionList.Items[?Comment=='agentcore-demo-backend'].Id | [0]" --output text 2>$null
    if ($LASTEXITCODE -ne 0 -or $cfId -eq "None" -or -not $cfId) { $cfId = $null }
} catch { }

if (-not $cfId) {
    $callerRef = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $cfFile = Join-Path $env:TEMP "cf-dist.json"
    $cfJson = @"
{
  "CallerReference": "agentcore-demo-backend-$callerRef",
  "Comment": "agentcore-demo-backend",
  "DefaultCacheBehavior": {
    "TargetOriginId": "ecs-alb",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": {
      "Quantity": 7,
      "Items": ["GET","HEAD","OPTIONS","PUT","POST","PATCH","DELETE"],
      "CachedMethods": { "Quantity": 2, "Items": ["GET","HEAD"] }
    },
    "ForwardedValues": {
      "QueryString": true,
      "Cookies": { "Forward": "all" },
      "Headers": { "Quantity": 6, "Items": ["Origin","Access-Control-Request-Headers","Access-Control-Request-Method","Authorization","X-Session-ID","X-Api-Key"] }
    },
    "MinTTL": 0, "DefaultTTL": 0, "MaxTTL": 0, "Compress": true
  },
  "Origins": {
    "Quantity": 1,
    "Items": [{
      "Id": "ecs-alb",
      "DomainName": "$AlbDns",
      "CustomOriginConfig": {
        "HTTPPort": 80, "HTTPSPort": 443,
        "OriginProtocolPolicy": "http-only",
        "OriginSslProtocols": { "Quantity": 1, "Items": ["TLSv1.2"] }
      }
    }]
  },
  "Enabled": true,
  "PriceClass": "PriceClass_100"
}
"@
    [System.IO.File]::WriteAllText($cfFile, $cfJson)
    $cfResult = aws cloudfront create-distribution --distribution-config "file://$cfFile" --query "Distribution.{Id: Id, DomainName: DomainName}" --output json | ConvertFrom-Json
    Remove-Item -Force $cfFile
    $cfId = $cfResult.Id
    $cfDomain = $cfResult.DomainName
    Ok "Created CloudFront distribution: $cfId ($cfDomain)"
} else {
    $cfDomain = aws cloudfront get-distribution --id $cfId --query "Distribution.DomainName" --output text
    Info "CloudFront distribution exists: $cfId ($cfDomain)"
}
Save-State $PSScriptRoot "CF_ID" $cfId
Save-State $PSScriptRoot "CF_DOMAIN" $cfDomain

$BackendUrl = "https://$cfDomain"

# Update CORS to include CloudFront domain
$corsWithCf = "$CorsOrigins,https://$cfDomain"
Info "Updating task definition CORS with CloudFront domain..."
$taskDefFile2 = Join-Path $env:TEMP "task-def-v2.json"
$taskDefJson2 = @"
{
  "family": "$TaskFamily",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "$execRoleArn",
  "taskRoleArn": "$taskRoleArn",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "${EcrRepoUri}:latest",
      "portMappings": [{ "containerPort": 8000, "protocol": "tcp" }],
      "essential": true,
      "environment": [
        { "name": "AWS_REGION", "value": "$env:AWS_REGION" },
        { "name": "AGENTCORE_MOCK", "value": "false" },
        { "name": "AUTH_DEV_BYPASS", "value": "true" },
        { "name": "CORS_ORIGINS", "value": "$corsWithCf" },
        { "name": "POLICY_ENABLED", "value": "false" },
        { "name": "BACKEND_URL", "value": "$BackendUrl" }$(if ($AgentArn) { ",`n        { `"name`": `"AGENTCORE_AGENT_ARN`", `"value`": `"$AgentArn`" }" })$(if ($AuthRedirectUri) { ",`n        { `"name`": `"AUTH_REDIRECT_URI`", `"value`": `"$AuthRedirectUri`" }" })
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "$LogGroup",
          "awslogs-region": "$env:AWS_REGION",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
"@
[System.IO.File]::WriteAllText($taskDefFile2, $taskDefJson2)
$finalTaskDef = aws ecs register-task-definition --cli-input-json "file://$taskDefFile2" --query "taskDefinition.taskDefinitionArn" --output text
Remove-Item -Force $taskDefFile2
aws ecs update-service --cluster $ClusterName --service $ServiceName --task-definition $finalTaskDef --force-new-deployment --query "service.serviceName" --output text | Out-Null
Ok "Deployed with CloudFront CORS"

Save-State $PSScriptRoot "SERVICE_URL" $BackendUrl
Save-State $PSScriptRoot "CREATED_AT" (Get-Date -Format o)

# ── Done ──────────────────────────────────────────────────────────────
Ok "Cloud deployment setup complete!"
Write-Host ""
Info "Backend URL (CloudFront): $BackendUrl"
Info "ALB DNS (direct HTTP):    http://$AlbDns"
Info "Health check:             $BackendUrl/health"
Info "WebSocket:                wss://$cfDomain/ws"
Info "CORS Origins:             $corsWithCf"
if ($AuthRedirectUri) { Info "Auth Redirect URI: $AuthRedirectUri" }
if ($AgentArn) { Info "Agent ARN:         $AgentArn" }
Write-Host ""
Info "For GitHub Actions CI/CD, add these to your repository settings:"
Write-Host "  Secret:   AWS_ROLE_ARN          = (your OIDC role ARN)"
Write-Host "  Secret:   VITE_API_URL          = $BackendUrl"
Write-Host "  Secret:   AGENTCORE_AGENT_ARN   = (from infra/runtime/MyAgent/.bedrock_agentcore.yaml)"
Write-Host "  Variable: AWS_REGION            = $env:AWS_REGION"
Write-Host "  Variable: ECR_REPOSITORY        = $EcrRepoName"
Write-Host ""
Warn "CloudFront may take 5-15 minutes to fully deploy on first creation."
