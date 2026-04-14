"""Create the trigger-api gateway target using the boto3 SDK directly."""
import boto3
import json
import os
import sys
import urllib.request

REGION = os.environ.get("AWS_REGION", "us-east-1")
GATEWAY_ID = os.environ["AGENTCORE_GATEWAY_ID"]
TARGET_NAME = os.environ.get("GATEWAY_TARGET_NAME", "trigger-api")
SPEC_URL = os.environ["TRIGGER_SPEC_URL"]
SECRET_NAME = os.environ.get("TRIGGER_SECRET_NAME", "agentcore-demo/trigger-api-key")

client = boto3.client("bedrock-agentcore-control", region_name=REGION)

existing = client.list_gateway_targets(gatewayIdentifier=GATEWAY_ID).get("items", [])
for t in existing:
    if t.get("name") == TARGET_NAME:
        print(f"Target '{TARGET_NAME}' already exists: {t.get('targetId')}")
        sys.exit(0)

secret_arn = boto3.client("secretsmanager", region_name=REGION).describe_secret(
    SecretId=SECRET_NAME
)["ARN"]
print(f"Using API key secret: {secret_arn}")

print(f"Fetching OpenAPI spec from {SPEC_URL}...")
resp = urllib.request.urlopen(SPEC_URL)
spec = json.loads(resp.read())
spec_str = json.dumps(spec)
print(f"Spec fetched ({len(spec_str)} bytes)")

print("Creating gateway target...")
result = client.create_gateway_target(
    gatewayIdentifier=GATEWAY_ID,
    name=TARGET_NAME,
    targetConfiguration={
        "mcp": {
            "openApiSchema": {
                "inlinePayload": spec_str,
            }
        }
    },
    credentialProviderConfigurations=[
        {
            "credentialProviderType": "API_KEY",
            "credentialProvider": {
                "apiKeyCredentialProvider": {
                    "providerArn": secret_arn,
                    "credentialParameterName": "x-api-key",
                    "credentialLocation": "HEADER",
                }
            },
        }
    ],
)
print(f"Created target: {result.get('targetId', result.get('name', 'ok'))}")
