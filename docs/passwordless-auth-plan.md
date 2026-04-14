# Passwordless Auth: Implementation Plan

## Overview

Replace the Google-only login with an email-based passwordless flow where any user
can sign up and authenticate immediately. No password is ever created or stored.

The approach: **Cognito native Email OTP** — user enters their email, Cognito sends a
6-digit code, user enters the code, done. Google login remains available alongside it.

---

## Reliability Assessment

There are two main implementation paths:

| Approach | How it works | Reliability risk |
|---|---|---|
| **Native Cognito Email OTP** ✓ | Built into Cognito; SES managed by AWS | Low — no extra infrastructure |
| **Lambda magic link** | Lambda trigger generates a signed URL, sends via SES | Medium — adds Lambda cold starts, SES config, link expiry edge cases |

**Recommendation: Native Email OTP.**

Cognito added first-class passwordless support (Email OTP + `USER_AUTH` flow) in 2023.
It requires no Lambda triggers, no SES setup beyond what Cognito already manages
internally, and no link expiry handling in your code. The tradeoff vs. a true "magic
link" is UX: users type a 6-digit code instead of clicking a link. For a conference
demo this is actually better — clicking a link in email on a phone while on stage is
awkward. Typing 6 digits is faster and more visible to the audience.

> **If you later want true clickable magic links:** that requires Lambda triggers
> (DefineAuthChallenge / CreateAuthChallenge / VerifyAuthChallenge) + SES + a
> landing page to handle the link. Document that separately. Start with OTP.

---

## What Changes

```
Current flow:  Email → Cognito Hosted UI → Google OAuth → JWT
New flow A:    Email input (your UI) → Cognito sends OTP → Code input → JWT
New flow B:    [unchanged] Google button → Cognito Hosted UI → Google OAuth → JWT
```

Both flows produce the same Cognito JWT. The backend and AgentCore Identity layers are
unaffected.

---

## Step 1: Cognito User Pool — Enable Self-Signup and Email OTP

### 1a. Update `infra/identity/setup.ps1`

The `create-user-pool` call needs two additions:

```powershell
aws cognito-idp create-user-pool `
    --pool-name "$env:PROJECT_PREFIX-pool" `
    --policies 'PasswordPolicy={MinimumLength=8,RequireUppercase=false,RequireLowercase=false,RequireNumbers=false,RequireSymbols=false}' `
    --auto-verified-attributes email `
    --username-attributes email `
    --schema 'Name=email,AttributeDataType=String,Mutable=true,Required=true' `
    --admin-create-user-config 'AllowAdminCreateUserOnly=false' `   # ← allow self-signup
    --user-pool-add-ons 'AdvancedSecurityMode=OFF' `
    --sign-in-policy 'AllowedFirstAuthFactors=["EMAIL_OTP"]' `      # ← enable email OTP
    --region $env:AWS_REGION `
    --query 'UserPool.Id' `
    --output text
```

> **Note on `--sign-in-policy`:** This is the flag for enabling the new
> `USER_AUTH` authentication flow with Email OTP as the first factor. If your
> AWS CLI version doesn't recognize `--sign-in-policy`, use the console or
> check your CLI version (`aws --version` should be ≥ 2.13).

For the **existing** User Pool (already deployed), update it rather than recreate:

```powershell
# In the "pool already exists" branch, add an update call:
aws cognito-idp update-user-pool `
    --user-pool-id $PoolId `
    --admin-create-user-config 'AllowAdminCreateUserOnly=false' `
    --sign-in-policy 'AllowedFirstAuthFactors=["EMAIL_OTP"]' `
    --region $env:AWS_REGION
```

### 1b. Update the App Client

The app client needs `USER_AUTH` added to `explicit-auth-flows` and `COGNITO` added
to `supported-identity-providers`:

```powershell
aws cognito-idp update-user-pool-client `
    --user-pool-id $PoolId `
    --client-id $ClientId `
    --explicit-auth-flows ALLOW_USER_SRP_AUTH ALLOW_USER_PASSWORD_AUTH ALLOW_USER_AUTH ALLOW_REFRESH_TOKEN_AUTH `
    --supported-identity-providers COGNITO Google `
    --callback-urls $CallbackUrls.Split(',') `
    --logout-urls $LogoutUrls.Split(',') `
    --allowed-o-auth-flows code `
    --allowed-o-auth-scopes openid email profile `
    --allowed-o-auth-flows-user-pool-client `
    --region $env:AWS_REGION
```

The key additions are:
- `ALLOW_USER_AUTH` — enables the new `USER_AUTH` flow that supports OTP
- `ALLOW_USER_PASSWORD_AUTH` — needed as a fallback
- `COGNITO` in `supported-identity-providers` — makes Cognito appear as an option in the Hosted UI

---

## Step 2: Backend — New OTP Auth Endpoints

The `USER_AUTH` flow is a two-step challenge: initiate → respond with code.
The existing `/auth/token` endpoint handles code exchange (OAuth); we need two new
endpoints for the OTP challenge flow.

### 2a. New Pydantic models in `backend/main.py`

```python
class OtpInitRequest(BaseModel):
    email: str

class OtpVerifyRequest(BaseModel):
    email: str
    session: str   # Cognito session token from the initiate response
    code: str
```

### 2b. New routes in `backend/main.py`

```python
@app.post("/auth/otp/initiate")
async def auth_otp_initiate(payload: OtpInitRequest):
    """Start passwordless OTP flow — Cognito sends a code to the email."""
    try:
        result = await auth_service.initiate_otp(payload.email)
        return result  # { session: str, challenge_name: str }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/auth/otp/verify")
async def auth_otp_verify(payload: OtpVerifyRequest):
    """Submit the OTP code — returns Cognito tokens on success."""
    try:
        tokens = await auth_service.verify_otp(payload.email, payload.session, payload.code)
        return tokens
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"OTP verification failed: {e}")
```

### 2c. New methods in `backend/services/auth_service.py`

```python
async def initiate_otp(self, email: str) -> Dict[str, Any]:
    """Start USER_AUTH flow with EMAIL_OTP challenge."""
    if not self.is_live:
        return {"session": "dev-bypass-session", "challenge_name": "EMAIL_OTP"}

    import boto3
    client = boto3.client("cognito-idp", region_name=self.region)

    # USER_AUTH is the new unified flow; PREFERRED_CHALLENGE=EMAIL_OTP
    resp = client.initiate_auth(
        AuthFlow="USER_AUTH",
        AuthParameters={
            "USERNAME": email,
            "PREFERRED_CHALLENGE": "EMAIL_OTP",
        },
        ClientId=self.client_id,
    )

    # Response contains ChallengeName=EMAIL_OTP and a Session token
    return {
        "session": resp["Session"],
        "challenge_name": resp.get("ChallengeName", "EMAIL_OTP"),
    }


async def verify_otp(self, email: str, session: str, code: str) -> Dict[str, Any]:
    """Respond to EMAIL_OTP challenge and return tokens."""
    if not self.is_live:
        return _mock_tokens()

    import boto3
    client = boto3.client("cognito-idp", region_name=self.region)

    resp = client.respond_to_auth_challenge(
        ClientId=self.client_id,
        ChallengeName="EMAIL_OTP",
        Session=session,
        ChallengeResponses={
            "USERNAME": email,
            "EMAIL_OTP_CODE": code,
        },
    )

    auth_result = resp["AuthenticationResult"]
    return {
        "access_token": auth_result["AccessToken"],
        "id_token": auth_result["IdToken"],
        "refresh_token": auth_result.get("RefreshToken", ""),
        "expires_in": auth_result.get("ExpiresIn", 3600),
        "token_type": auth_result.get("TokenType", "Bearer"),
    }
```

> **First-time signup:** `USER_AUTH` with `EMAIL_OTP` auto-creates the Cognito user
> on first use if `AllowAdminCreateUserOnly=false`. No explicit registration step
> needed. The user's account is created and confirmed the moment they verify their
> first OTP code.

### 2d. Update `get_client_config` to expose the new mode

```python
def get_client_config(self) -> Dict[str, Any]:
    if not self.is_live:
        return {"mode": "dev-bypass", "devUser": _mock_user()}

    return {
        "mode": "cognito",
        "clientId": self.client_id,
        "cognitoDomain": self.cognito_domain,
        "redirectUri": self.redirect_uri,
        "scopes": "openid email profile",
        "passwordlessEnabled": True,   # ← new flag for frontend
    }
```

---

## Step 3: Frontend — OTP Login UI

The frontend currently has a single "Sign in with Google" button (via `loginAsync()`
which redirects to Cognito Hosted UI). We need to add an email + OTP flow alongside it.

### 3a. New methods in `src/services/AuthService.js`

```javascript
/**
 * Step 1: send OTP to email.
 * Returns { session, challenge_name } — store session for step 2.
 */
async initiateOtp(email) {
    const resp = await fetch(`${this._backendUrl}/auth/otp/initiate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
    if (!resp.ok) throw new Error(`OTP initiate failed: ${resp.status}`);
    return resp.json();   // { session, challenge_name }
}

/**
 * Step 2: verify OTP code.
 * On success, stores tokens and fetches user profile.
 */
async verifyOtp(email, session, code) {
    const resp = await fetch(`${this._backendUrl}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, session, code }),
    });
    if (!resp.ok) throw new Error(`OTP verify failed: ${resp.status}`);

    const data = await resp.json();
    this.tokens = {
        access_token: data.access_token,
        id_token: data.id_token,
        refresh_token: data.refresh_token,
        expires_at: Date.now() + (data.expires_in * 1000),
    };
    this._persistToStorage();
    await this._fetchUser();
    this._scheduleRefresh();
}
```

### 3b. Auth UI component (new file: `src/ui/AuthModal.js`)

A minimal two-screen modal: email entry → code entry.

```javascript
export class AuthModal {
    constructor(scene, authService) {
        this.scene = scene;
        this.auth = authService;
        this._session = null;
        this._email = null;
    }

    show() {
        this._renderEmailScreen();
    }

    _renderEmailScreen() {
        // Render:
        //   [Title: "Sign in to control your robot"]
        //   [Email input]
        //   [Send Code button]  [Sign in with Google button]
        //
        // On "Send Code":
        //   this.auth.initiateOtp(email)
        //     .then(({ session }) => { this._session = session; this._email = email; this._renderCodeScreen(); })
        //     .catch(err => this._showError(err.message));
    }

    _renderCodeScreen() {
        // Render:
        //   [Title: "Check your email"]
        //   [Subtitle: "We sent a 6-digit code to {email}"]
        //   [6-digit code input]
        //   [Verify button]  [← Back button]
        //
        // On "Verify":
        //   this.auth.verifyOtp(this._email, this._session, code)
        //     .then(() => { this.hide(); this.scene.events.emit('auth:signed-in', this.auth.getUser()); })
        //     .catch(err => this._showError("Invalid code. Please try again."));
    }

    _showError(message) { /* show inline error text */ }
    hide() { /* remove DOM/Phaser elements */ }
}
```

The "Sign in with Google" button in `_renderEmailScreen` calls `auth.loginAsync()` —
the existing Google PKCE redirect, unchanged.

### 3c. Wire into the scene that currently triggers login

Find where `auth.login()` or `auth.loginAsync()` is called (likely in `WorkshopScene`
or `StartScene`) and replace it with:

```javascript
import { AuthModal } from '../ui/AuthModal.js';

// Instead of: auth.loginAsync()
const modal = new AuthModal(this, auth);
modal.show();
```

---

## Step 4: Update `auth/config` Response

Update `get_client_config` (already done in Step 2d) and update the frontend's
`init()` to check `passwordlessEnabled`:

```javascript
// In AuthService.init():
if (serverCfg.passwordlessEnabled) {
    this.passwordlessEnabled = true;
}
```

This flag lets the UI conditionally show the email OTP option only when the backend
confirms it's available (useful for keeping dev-bypass mode simple).

---

## Step 5: IAM Permissions for ECS Task

The backend calls `cognito-idp:InitiateAuth` and `cognito-idp:RespondToAuthChallenge`
directly (as a server-side API call on behalf of the user). The ECS task role needs
these permissions.

**File:** `infra/cloud/setup.ps1` — in the task role inline policy block, add:

```json
{
    "Effect": "Allow",
    "Action": [
        "cognito-idp:InitiateAuth",
        "cognito-idp:RespondToAuthChallenge"
    ],
    "Resource": "arn:aws:cognito-idp:REGION:ACCOUNT:userpool/POOL_ID"
}
```

In the setup script this looks like adding to the `$TaskPolicy` JSON string:

```powershell
# After the existing cognito-idp:GetUser permission (if any), add:
"{`"Effect`":`"Allow`",`"Action`":[`"cognito-idp:InitiateAuth`",`"cognito-idp:RespondToAuthChallenge`"],`"Resource`":`"arn:aws:cognito-idp:$env:AWS_REGION:${AccountId}:userpool/$PoolId`"}"
```

---

## Step 6: Email Delivery — Cognito Sandbox vs. Production

By default, Cognito uses its own internal email delivery for OTP codes. It works
immediately with no SES setup required.

**Limits in sandbox mode:**
- Cognito's built-in sending: 50 emails/day per account (fine for a demo)
- For production scale: configure Cognito to use your SES domain

For a conference demo, the built-in limit is sufficient. No SES configuration needed.

If you later need SES, add to the User Pool update:

```powershell
aws cognito-idp update-user-pool `
    --user-pool-id $PoolId `
    --email-configuration 'EmailSendingAccount=DEVELOPER,SourceArn=arn:aws:ses:REGION:ACCOUNT:identity/yourdomain.com,From=noreply@yourdomain.com'
```

---

## Implementation Order

1. **Step 1** — Update `infra/identity/setup.ps1`, run it against your existing pool
2. **Step 2** — Add `initiate_otp` / `verify_otp` to `auth_service.py` + new routes in `main.py`
3. **Step 5** — Add IAM permissions to ECS task role in `cloud/setup.ps1`, redeploy
4. **Step 3** — Build `AuthModal.js` UI component
5. **Step 4** — Wire `passwordlessEnabled` flag end-to-end
6. Test: new email address → receives code → enters code → authenticated → robot spawns

---

## Testing Checklist

- [ ] Fresh email address (not pre-registered) — signs up and gets a code
- [ ] Existing email — signs in with code (no "user already exists" error)
- [ ] Wrong code — shows "Invalid code" error, does not consume session
- [ ] Expired code (>15 min old) — prompts to resend
- [ ] Google login still works alongside email OTP
- [ ] Dev bypass (`AUTH_DEV_BYPASS=true`) still skips all auth for local dev
- [ ] Token refresh works after OTP login (same path as Google login)
- [ ] Two different email addresses → two robots in the scene

---

## What Stays the Same

- `AuthService.refreshToken()` — unchanged, refresh flow is identical
- `AuthService.logout()` — unchanged
- `backend/services/auth_service.verify_token()` — unchanged, JWT verification is the same regardless of how the token was obtained
- AgentCore Identity (`actorId`) — unchanged, uses `user.sub` which Cognito provides for both Google and OTP users
- All existing Google users continue to work with no changes required
