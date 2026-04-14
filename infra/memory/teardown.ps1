# Memory: Delete the memory store
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth

Info "=== Memory Teardown ==="
Ensure-Venv
Confirm-Teardown "Memory"

$stateFile = Get-StateFile $PSScriptRoot
if (Test-Path $stateFile) {
    $null = Load-State $PSScriptRoot

    if ($MEMORY_ID) {
        Info "Deleting memory store: $MEMORY_ID"
        python -c @"
import boto3
client = boto3.client('bedrock-agentcore', region_name='$env:AWS_REGION')
client.delete_memory(memoryId='$MEMORY_ID')
print('Deleted')
"@
        Ok "Deleted memory store: $MEMORY_ID"
    }
    Clear-StateFile $PSScriptRoot
} else {
    Warn "No state file found - nothing to tear down"
}

Ok "Memory teardown complete!"
