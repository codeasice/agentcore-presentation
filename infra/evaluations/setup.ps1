# Evaluations: Create an online evaluation for a running agent
# Requires: Runtime agent already deployed (needs AGENT_ID)
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth
Ensure-Venv

Info "=== Evaluations Setup ==="

if (-not $env:AGENT_ID) {
    Err "AGENT_ID is required. Deploy an agent with Runtime first, then:"
    Write-Host '  $env:AGENT_ID = "your-agent-id"; .\setup.ps1'
    exit 1
}

Info "Creating online evaluation for agent: $env:AGENT_ID"
$output = agentcore eval online create `
    --name "$env:PROJECT_PREFIX-eval" `
    --agent-id $env:AGENT_ID `
    --sampling-rate 1.0 `
    --evaluator "Builtin.GoalSuccessRate" `
    --evaluator "Builtin.Helpfulness" 2>&1

$EvalId = ($output | Select-String -Pattern 'eval-[a-z0-9]+' -AllMatches).Matches[0].Value

if (-not $EvalId) {
    Err "Failed to create evaluation - check output above"
    Write-Host $output
    exit 1
}

Save-State $PSScriptRoot "EVAL_ID" $EvalId
Save-State $PSScriptRoot "AGENT_ID" $env:AGENT_ID
Ok "Created evaluation: $EvalId"
