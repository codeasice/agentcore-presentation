"""Set SignInPolicy on Cognito User Pool using raw API call (bypasses outdated SDK models)."""
import json, boto3
from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest
from botocore.credentials import Credentials
import requests as req

region = "us-east-1"
pool_id = "us-east-1_uIAR2fioH"

session = boto3.Session(region_name=region)
creds = session.get_credentials().get_frozen_credentials()

endpoint = f"https://cognito-idp.{region}.amazonaws.com/"
payload = json.dumps({
    "UserPoolId": pool_id,
    "SignInPolicy": {
        "AllowedFirstAuthFactors": ["PASSWORD", "EMAIL_OTP"]
    }
})

headers = {
    "Content-Type": "application/x-amz-json-1.1",
    "X-Amz-Target": "AWSCognitoIdentityProviderService.UpdateUserPool",
}

aws_request = AWSRequest(method="POST", url=endpoint, data=payload, headers=headers)
SigV4Auth(creds, "cognito-idp", region).add_auth(aws_request)

resp = req.post(
    endpoint,
    data=payload,
    headers=dict(aws_request.headers),
)

print(f"Status: {resp.status_code}")
print(json.dumps(resp.json() if resp.text else {}, indent=2))
