# Memory: Create a memory store via the AgentCore SDK
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth

Info "=== Memory Setup ==="
Ensure-Venv

Info "Creating memory store via SDK..."
$MemoryId = python -c @"
import boto3, json
client = boto3.client('bedrock-agentcore', region_name='$env:AWS_REGION')
try:
    resp = client.create_memory(
        name='$env:PROJECT_PREFIX-memory',
        description='Demo memory for AgentCore conference presentation'
    )
    print(resp['id'])
except client.exceptions.ConflictException:
    memories = client.list_memories()
    for m in memories.get('memories', []):
        if m['name'] == '$env:PROJECT_PREFIX-memory':
            print(m['id'])
            break
"@

if (-not $MemoryId) {
    Err "Failed to create memory store"
    exit 1
}

Save-State $PSScriptRoot "MEMORY_ID" $MemoryId
Ok "Created memory store: $MemoryId"

Write-Host ""
Info "Use this memory ID in your agent code:"
Write-Host "  MEMORY_ID=$MemoryId"
