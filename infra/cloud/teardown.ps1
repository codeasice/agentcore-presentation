# Cloud: Delete ECS service, ALB, CloudFront, ECR repository, and IAM roles
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth
Info "=== Cloud Deployment Teardown (ECS Fargate + ALB + CloudFront) ==="
Confirm-Teardown "Cloud (ECS + ALB + CloudFront + ECR)"

$stateFile = Get-StateFile $PSScriptRoot
if (-not (Test-Path $stateFile)) {
    Warn "No state file found - nothing to tear down"
    exit 0
}

$null = Load-State $PSScriptRoot

# ── Step 1: Disable & Delete CloudFront Distribution ─────────────────
if ($CF_ID) {
    Info "Disabling CloudFront distribution: $CF_ID..."
    try {
        $etag = aws cloudfront get-distribution --id $CF_ID --query "ETag" --output text
        $cfConfig = aws cloudfront get-distribution-config --id $CF_ID --output json | ConvertFrom-Json
        if ($cfConfig.DistributionConfig.Enabled) {
            $cfConfig.DistributionConfig.Enabled = $false
            $tmpCfFile = Join-Path $env:TEMP "cf-disable.json"
            $cfConfig.DistributionConfig | ConvertTo-Json -Depth 20 | Set-Content $tmpCfFile -Encoding utf8
            $null = aws cloudfront update-distribution --id $CF_ID --distribution-config "file://$tmpCfFile" --if-match $etag --output text
            Remove-Item -Force $tmpCfFile -ErrorAction SilentlyContinue
            Ok "CloudFront distribution disabled (will take a few minutes to deploy)"
            Info "Waiting for CloudFront to finish disabling (up to 10 minutes)..."
            $maxWait = 600; $elapsed = 0
            while ($elapsed -lt $maxWait) {
                $cfStatus = aws cloudfront get-distribution --id $CF_ID --query "Distribution.Status" --output text 2>$null
                if ($cfStatus -eq "Deployed") { break }
                Info "  Status: $cfStatus ($elapsed s)..."
                Start-Sleep -Seconds 20; $elapsed += 20
            }
            $etag = aws cloudfront get-distribution --id $CF_ID --query "ETag" --output text
            aws cloudfront delete-distribution --id $CF_ID --if-match $etag 2>$null
            if ($LASTEXITCODE -eq 0) { Ok "Deleted CloudFront distribution" }
            else { Warn "CloudFront deletion may require manual cleanup" }
        } else {
            $cfStatus = aws cloudfront get-distribution --id $CF_ID --query "Distribution.Status" --output text
            if ($cfStatus -eq "Deployed") {
                aws cloudfront delete-distribution --id $CF_ID --if-match $etag 2>$null
                if ($LASTEXITCODE -eq 0) { Ok "Deleted CloudFront distribution" }
                else { Warn "CloudFront deletion failed — may need manual cleanup" }
            } else {
                Warn "CloudFront not yet deployed; delete manually after it finishes"
            }
        }
    } catch {
        Warn "CloudFront teardown issue: $_"
    }
} else { Warn "No CF_ID in state - skipping CloudFront" }

# ── Step 2: Delete ECS Service ───────────────────────────────────────
if ($SERVICE_NAME -and $CLUSTER_NAME) {
    Info "Deleting ECS service: $SERVICE_NAME..."
    try {
        aws ecs update-service --cluster $CLUSTER_NAME --service $SERVICE_NAME --desired-count 0 --no-cli-pager 2>$null | Out-Null
        aws ecs delete-service --cluster $CLUSTER_NAME --service $SERVICE_NAME --force --no-cli-pager 2>$null | Out-Null
        Ok "ECS service deleted"
    } catch { Warn "ECS service may already be deleted" }
} else { Warn "No SERVICE_NAME/CLUSTER_NAME in state - skipping" }

# ── Step 3: Delete ECS Cluster ───────────────────────────────────────
if ($CLUSTER_NAME) {
    Info "Deleting ECS cluster: $CLUSTER_NAME..."
    aws ecs delete-cluster --cluster $CLUSTER_NAME --no-cli-pager 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { Ok "Deleted ECS cluster" }
    else { Warn "ECS cluster may already be deleted" }
}

# ── Step 4: Delete ALB, Target Group, Listener ──────────────────────
if ($LISTENER_ARN) {
    Info "Deleting ALB listener..."
    aws elbv2 delete-listener --listener-arn $LISTENER_ARN 2>$null | Out-Null
}
if ($ALB_ARN) {
    Info "Deleting ALB: $ALB_ARN..."
    aws elbv2 delete-load-balancer --load-balancer-arn $ALB_ARN 2>$null | Out-Null
    Ok "ALB deletion initiated"
    Start-Sleep -Seconds 5
}
if ($TG_ARN) {
    Info "Deleting target group..."
    aws elbv2 delete-target-group --target-group-arn $TG_ARN 2>$null | Out-Null
    Ok "Deleted target group"
}

# ── Step 5: Delete Security Groups ──────────────────────────────────
Start-Sleep -Seconds 10
if ($TASK_SG_ID) {
    Info "Deleting task security group: $TASK_SG_ID..."
    aws ec2 delete-security-group --group-id $TASK_SG_ID 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { Ok "Deleted task SG" } else { Warn "Task SG may still be in use — retry later" }
}
if ($ALB_SG_ID) {
    Info "Deleting ALB security group: $ALB_SG_ID..."
    aws ec2 delete-security-group --group-id $ALB_SG_ID 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { Ok "Deleted ALB SG" } else { Warn "ALB SG may still be in use — retry later" }
}

# ── Step 6: Delete CloudWatch Log Group ──────────────────────────────
if ($LOG_GROUP) {
    Info "Deleting log group: $LOG_GROUP..."
    aws logs delete-log-group --log-group-name $LOG_GROUP 2>$null
    Ok "Deleted log group"
}

# ── Step 7: Delete ECR Repository ───────────────────────────────────
if ($ECR_REPO) {
    Info "Deleting ECR repository: $ECR_REPO (force — removes all images)"
    aws ecr delete-repository --repository-name $ECR_REPO --force --no-cli-pager 2>$null
    if ($LASTEXITCODE -eq 0) { Ok "Deleted ECR repository" }
    else { Warn "ECR repository may already be deleted" }
}

# ── Step 8: Delete IAM Roles ────────────────────────────────────────
function Remove-IamRole($roleName) {
    if (-not $roleName) { return }
    Info "Cleaning up IAM role: $roleName..."
    $policies = aws iam list-attached-role-policies --role-name $roleName --query 'AttachedPolicies[].PolicyArn' --output text 2>$null
    if ($policies -and $policies -ne "None") {
        $policies -split "`t" | ForEach-Object { if ($_) { aws iam detach-role-policy --role-name $roleName --policy-arn $_ } }
    }
    $inlinePolicies = aws iam list-role-policies --role-name $roleName --query 'PolicyNames[]' --output text 2>$null
    if ($inlinePolicies -and $inlinePolicies -ne "None") {
        $inlinePolicies -split "`t" | ForEach-Object { if ($_) { aws iam delete-role-policy --role-name $roleName --policy-name $_ } }
    }
    aws iam delete-role --role-name $roleName 2>$null
    if ($LASTEXITCODE -eq 0) { Ok "Deleted IAM role: $roleName" }
    else { Warn "IAM role $roleName may already be deleted" }
}

Remove-IamRole $EXEC_ROLE_NAME
Remove-IamRole $TASK_ROLE_NAME

# Deregister task definitions
if ($TASK_FAMILY) {
    Info "Deregistering task definitions for $TASK_FAMILY..."
    $taskDefs = aws ecs list-task-definitions --family-prefix $TASK_FAMILY --query "taskDefinitionArns[]" --output text 2>$null
    if ($taskDefs -and $taskDefs -ne "None") {
        $taskDefs -split "`t" | ForEach-Object {
            if ($_) { aws ecs deregister-task-definition --task-definition $_ --no-cli-pager 2>$null | Out-Null }
        }
        Ok "Deregistered task definitions"
    }
}

# ── Cleanup ──────────────────────────────────────────────────────────
Clear-StateFile $PSScriptRoot

Ok "Cloud deployment teardown complete!"
