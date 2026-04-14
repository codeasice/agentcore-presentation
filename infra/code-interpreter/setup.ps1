# Code Interpreter: Install SDK (sessions are ephemeral, no persistent resources)
. "$PSScriptRoot\..\common.ps1"

Info "=== Code Interpreter Setup ==="
Ensure-Venv

Info "Installing bedrock-agentcore + boto3..."
pip install bedrock-agentcore boto3

# Write a quick test script
$testScript = Join-Path $PSScriptRoot "test_code_interpreter.py"
@'
"""Quick test: run Python code in AWS-managed sandbox."""
from bedrock_agentcore.tools.code_interpreter_client import CodeInterpreter

client = CodeInterpreter("us-east-1")  # adjust region
client.start()

result = client.invoke({
    "code": """
import math
data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
mean = sum(data) / len(data)
std = math.sqrt(sum((x - mean) ** 2 for x in data) / len(data))
print(f"Mean: {mean}")
print(f"Std:  {std:.4f}")
print(f"Sum:  {sum(data)}")
""",
    "language": "python"
})

print(result)
client.stop()
print("Code Interpreter session closed cleanly.")
'@ | Out-File $testScript -Encoding utf8

"TEST_SCRIPT=$testScript" | Out-File (Get-StateFile $PSScriptRoot) -Encoding utf8
"CREATED_AT=$(Get-Date -Format o)" | Out-File -Append (Get-StateFile $PSScriptRoot) -Encoding utf8

Ok "Code Interpreter setup complete!"
Write-Host ""
Info "Run the test:"
Write-Host "  python $testScript"
Write-Host ""
Info "Code Interpreter sessions are ephemeral - no teardown needed for AWS resources."
