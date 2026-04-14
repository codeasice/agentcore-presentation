# Policy: Create a policy engine and attach Cedar policies
# Uses Python/boto3 because bedrock-agentcore-control is not in the standard AWS CLI.
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth
Ensure-Venv

Info "=== Policy Setup ==="

$PolicyFile = Join-Path $PSScriptRoot "policy.cedar"
$PyHelper   = Join-Path $PSScriptRoot "_setup_helper.py"

if (-not (Test-Path $PyHelper)) {
    Err "Missing _setup_helper.py - expected at $PyHelper"
    exit 1
}

# Run the Python helper (it handles create-if-not-exists for engine + policies)
python $PyHelper $env:PROJECT_PREFIX $env:AWS_REGION $PolicyFile
if ($LASTEXITCODE -ne 0) {
    Err "Policy setup failed (exit code $LASTEXITCODE)"
    exit 1
}

# Capture state output
python $PyHelper $env:PROJECT_PREFIX $env:AWS_REGION $PolicyFile --emit-state 2>$null | ForEach-Object {
    if ($_ -match '^([^=]+)=(.*)$') {
        Save-State $PSScriptRoot $Matches[1] $Matches[2]
    }
}

Write-Host ""
Info "Update your backend/.env with:"
Write-Host "  POLICY_ENABLED=true"
