# Browser: Create AWS browser resource + install SDK
. "$PSScriptRoot\..\common.ps1"

Info "=== Browser Setup ==="
Check-AwsAuth
Ensure-Venv

Info "Installing bedrock-agentcore + playwright..."
Run-Cmd "pip install" pip install bedrock-agentcore playwright nest-asyncio

# Create browser resource in AWS (idempotent - will warn if it already exists)
$browserName = ($env:PROJECT_PREFIX -replace '-', '_') + "_browser"
Info "Creating browser resource: $browserName ..."
try {
    $createOutput = aws bedrock-agentcore-control create-browser `
        --name $browserName `
        --network-configuration '{"networkMode":"PUBLIC"}' `
        --region $env:AWS_REGION `
        --output json 2>&1

    if ($LASTEXITCODE -ne 0) {
        if ($createOutput -match "already exists|ConflictException") {
            Warn "Browser already exists - reusing"
            $listOutput = aws bedrock-agentcore-control list-browsers `
                --region $env:AWS_REGION --output json | ConvertFrom-Json
            $existing = $listOutput.browsers | Where-Object { $_.name -eq $browserName }
            $browserId = $existing.browserId
        } else {
            throw "create-browser failed: $createOutput"
        }
    } else {
        $parsed = $createOutput | ConvertFrom-Json
        $browserId = $parsed.browserId
        Ok "Created browser: $browserId"
    }
} catch {
    Err "Failed to create browser resource: $_"
    Warn "You can create it manually:"
    Write-Host "  aws bedrock-agentcore-control create-browser --name $browserName --network-configuration '{""networkMode"":""PUBLIC""}' --region $env:AWS_REGION"
    Write-Host ""
    Warn "Continuing with SDK-only setup..."
    $browserId = $null
}

# Test script lives alongside this file (checked in, not generated)
$testScript = Join-Path $PSScriptRoot "test_browser.py"

# Save state
Save-State $PSScriptRoot "BROWSER_NAME" $browserName
if ($browserId) { Save-State $PSScriptRoot "BROWSER_ID" $browserId }
Save-State $PSScriptRoot "TEST_SCRIPT" $testScript
Save-State $PSScriptRoot "CREATED_AT" (Get-Date -Format o)

Ok "Browser setup complete!"
Write-Host ""
if ($browserId) {
    Info "Browser ID: $browserId"
}
Info "Run the standalone test:"
Write-Host "  python $testScript"
Write-Host ""
Info "Browser sessions are ephemeral - no teardown needed."
Info "You only pay while a session is active."
Write-Host ""
Info "Browser tool is already wired into main.py."
Info "Redeploy with:  wsl bash infra/deploy.sh"
