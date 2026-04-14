# Identity: Create Cognito User Pool with Google federation + Hosted UI
# Required env vars:
#   GOOGLE_CLIENT_ID     - Google OAuth client ID
#   GOOGLE_CLIENT_SECRET - Google OAuth client secret
# Optional env vars:
#   FRONTEND_URL         - deployed frontend (default: https://codeasice.github.io/agentcore-demo)
. "$PSScriptRoot\..\common.ps1"

Check-AwsAuth

$FrontendUrl = if ($env:FRONTEND_URL) { $env:FRONTEND_URL.TrimEnd('/') } else { "https://codeasice.github.io/agentcore-demo" }
$FrontendOrigin = ([uri]$FrontendUrl).GetLeftPart([System.UriPartial]::Authority)
$CognitoDomainPrefix = "$env:PROJECT_PREFIX-app"
$CognitoDomain = "https://$CognitoDomainPrefix.auth.$env:AWS_REGION.amazoncognito.com"

$CallbackUrls = "http://localhost:3000/auth/callback,$FrontendUrl/auth/callback"
$LogoutUrls = "http://localhost:3000,$FrontendOrigin"

if (-not $env:GOOGLE_CLIENT_ID -or -not $env:GOOGLE_CLIENT_SECRET) {
    Err "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET env vars are required."
    Err "Get them from https://console.cloud.google.com/apis/credentials"
    exit 1
}

Info "=== Identity Setup (Cognito + Google Federation) ==="
Info "Cognito domain: $CognitoDomain"
Info "Callback URLs:  $CallbackUrls"
Info "Logout URLs:    $LogoutUrls"

# -- Step 1: Create User Pool --
$PoolId = $null
try {
    $existingPools = aws cognito-idp list-user-pools --max-results 20 --query "UserPools[?Name=='$env:PROJECT_PREFIX-pool'].Id" --output text 2>$null
    if ($LASTEXITCODE -eq 0 -and $existingPools -and $existingPools -ne "None") {
        $PoolId = $existingPools.Trim()
    }
} catch { }

if (-not $PoolId) {
    Info "Creating Cognito User Pool..."
    $PoolId = aws cognito-idp create-user-pool `
        --pool-name "$env:PROJECT_PREFIX-pool" `
        --policies 'PasswordPolicy={MinimumLength=8,RequireUppercase=false,RequireLowercase=false,RequireNumbers=false,RequireSymbols=false}' `
        --auto-verified-attributes email `
        --username-attributes email `
        --schema 'Name=email,AttributeDataType=String,Mutable=true,Required=true' `
        --admin-create-user-config 'AllowAdminCreateUserOnly=false' `
        --sign-in-policy 'AllowedFirstAuthFactors=["EMAIL_OTP"]' `
        --region $env:AWS_REGION `
        --query 'UserPool.Id' `
        --output text
    if ($LASTEXITCODE -ne 0 -or -not $PoolId) { throw "Failed to create user pool" }
    Ok "Created User Pool: $PoolId"
} else {
    Info "User Pool already exists: $PoolId — enabling self-signup + EMAIL_OTP..."
    aws cognito-idp update-user-pool `
        --user-pool-id $PoolId `
        --admin-create-user-config 'AllowAdminCreateUserOnly=false' `
        --sign-in-policy 'AllowedFirstAuthFactors=["EMAIL_OTP"]' `
        --region $env:AWS_REGION
    if ($LASTEXITCODE -eq 0) { Ok "Updated User Pool for passwordless OTP" }
    else { Err "Failed to update User Pool (may need AWS CLI >= 2.13 for --sign-in-policy)" }
}
Save-State $PSScriptRoot "POOL_ID" $PoolId

# -- Step 2: Set Cognito Domain --
Info "Setting Cognito domain: $CognitoDomainPrefix..."
try {
    aws cognito-idp create-user-pool-domain `
        --user-pool-id $PoolId `
        --domain $CognitoDomainPrefix `
        --region $env:AWS_REGION 2>$null
    if ($LASTEXITCODE -eq 0) { Ok "Created Cognito domain: $CognitoDomainPrefix" }
    else { Info "Cognito domain may already exist (continuing)" }
} catch {
    Info "Cognito domain may already exist (continuing)"
}
Save-State $PSScriptRoot "COGNITO_DOMAIN" $CognitoDomain

# -- Step 3: Add Google as Identity Provider --
Info "Configuring Google as identity provider..."
$idpFile = Join-Path $env:TEMP "google-idp.json"
$idpJson = '{"client_id":"' + $env:GOOGLE_CLIENT_ID + '","client_secret":"' + $env:GOOGLE_CLIENT_SECRET + '","authorize_scopes":"openid email profile"}'
[System.IO.File]::WriteAllText($idpFile, $idpJson)

$attrFile = Join-Path $env:TEMP "google-attr.json"
$attrJson = '{"email":"email","name":"name","picture":"picture","given_name":"given_name","family_name":"family_name"}'
[System.IO.File]::WriteAllText($attrFile, $attrJson)

try {
    aws cognito-idp create-identity-provider `
        --user-pool-id $PoolId `
        --provider-name Google `
        --provider-type Google `
        --provider-details "file://$idpFile" `
        --attribute-mapping "file://$attrFile" `
        --region $env:AWS_REGION 2>$null
    if ($LASTEXITCODE -eq 0) { Ok "Created Google identity provider" }
    else {
        Info "Google IdP may exist, updating..."
        aws cognito-idp update-identity-provider `
            --user-pool-id $PoolId `
            --provider-name Google `
            --provider-details "file://$idpFile" `
            --attribute-mapping "file://$attrFile" `
            --region $env:AWS_REGION
        Ok "Updated Google identity provider"
    }
} catch {
    Info "Google IdP may exist, updating..."
    aws cognito-idp update-identity-provider `
        --user-pool-id $PoolId `
        --provider-name Google `
        --provider-details "file://$idpFile" `
        --attribute-mapping "file://$attrFile" `
        --region $env:AWS_REGION
    Ok "Updated Google identity provider"
}
Remove-Item -Force $idpFile, $attrFile -ErrorAction SilentlyContinue

# -- Step 4: Create App Client with OAuth --
$ClientId = $null
$ClientSecret = $null
try {
    $existingClients = aws cognito-idp list-user-pool-clients --user-pool-id $PoolId --max-results 10 --query "UserPoolClients[?ClientName=='$env:PROJECT_PREFIX-client'].ClientId" --output text 2>$null
    if ($LASTEXITCODE -eq 0 -and $existingClients -and $existingClients -ne "None") {
        $ClientId = $existingClients.Trim()
    }
} catch { }

if ($ClientId) {
    Info "App client exists: $ClientId - updating OAuth settings..."
    aws cognito-idp update-user-pool-client `
        --user-pool-id $PoolId `
        --client-id $ClientId `
        --explicit-auth-flows ALLOW_USER_SRP_AUTH ALLOW_USER_AUTH ALLOW_REFRESH_TOKEN_AUTH `
        --supported-identity-providers COGNITO Google `
        --callback-urls $CallbackUrls.Split(',') `
        --logout-urls $LogoutUrls.Split(',') `
        --allowed-o-auth-flows code `
        --allowed-o-auth-scopes openid email profile `
        --allowed-o-auth-flows-user-pool-client `
        --region $env:AWS_REGION | Out-Null
    Ok "Updated app client OAuth settings"
    $clientDetails = aws cognito-idp describe-user-pool-client --user-pool-id $PoolId --client-id $ClientId --query "UserPoolClient.ClientSecret" --output text --region $env:AWS_REGION
    if ($clientDetails -and $clientDetails -ne "None") { $ClientSecret = $clientDetails }
} else {
    Info "Creating app client with OAuth..."
    $clientJson = aws cognito-idp create-user-pool-client `
        --user-pool-id $PoolId `
        --client-name "$env:PROJECT_PREFIX-client" `
        --generate-secret `
        --explicit-auth-flows ALLOW_USER_SRP_AUTH ALLOW_USER_AUTH ALLOW_REFRESH_TOKEN_AUTH `
        --supported-identity-providers COGNITO Google `
        --callback-urls $CallbackUrls.Split(',') `
        --logout-urls $LogoutUrls.Split(',') `
        --allowed-o-auth-flows code `
        --allowed-o-auth-scopes openid email profile `
        --allowed-o-auth-flows-user-pool-client `
        --region $env:AWS_REGION `
        --query 'UserPoolClient.{ClientId: ClientId, ClientSecret: ClientSecret}' `
        --output json | ConvertFrom-Json
    $ClientId = $clientJson.ClientId
    $ClientSecret = $clientJson.ClientSecret
    Ok "Created app client: $ClientId"
}
Save-State $PSScriptRoot "CLIENT_ID" $ClientId
if ($ClientSecret) { Save-State $PSScriptRoot "CLIENT_SECRET" $ClientSecret }

# -- Done --
Ok "Identity setup complete!"
Write-Host ""
Info "Cognito User Pool ID:  $PoolId"
Info "App Client ID:         $ClientId"
if ($ClientSecret) { Info "App Client Secret:     $($ClientSecret.Substring(0,8))..." }
Info "Cognito Domain:        $CognitoDomain"
Info "Auth Redirect URI:     $FrontendUrl/auth/callback"
Write-Host ""
Info "Backend env vars to set:"
Write-Host "  COGNITO_USER_POOL_ID=$PoolId"
Write-Host "  COGNITO_CLIENT_ID=$ClientId"
if ($ClientSecret) { Write-Host "  COGNITO_CLIENT_SECRET=$ClientSecret" }
Write-Host "  COGNITO_DOMAIN=$CognitoDomain"
Write-Host "  AUTH_REDIRECT_URI=$FrontendUrl/auth/callback"
Write-Host "  AUTH_DEV_BYPASS=false"
