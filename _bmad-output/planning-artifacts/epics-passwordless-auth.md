---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
workflowComplete: true
completedDate: '2026-03-30'
inputDocuments:
  - 'docs/passwordless-auth-plan.md'
  - '_bmad-output/project-context.md'
version: 'v1 — Passwordless Email OTP Authentication'
parentEpics: '_bmad-output/planning-artifacts/epics-v2.md'
---

# Passwordless Email OTP Authentication — Epic Breakdown

## Overview

This document provides the epic and story breakdown for adding passwordless email OTP authentication to agentcore-demo, enabling any user to sign in with just their email address (no Google account required). Derived from `docs/passwordless-auth-plan.md`.

## Requirements Inventory

### Functional Requirements

- FR-PA1: Users can sign in using email + 6-digit OTP code (Cognito native Email OTP via USER_AUTH flow)
- FR-PA2: First-time email addresses auto-create a Cognito account on first OTP verification (no separate signup step)
- FR-PA3: Google OAuth login remains available alongside email OTP on the same login screen
- FR-PA4: Both auth flows produce identical Cognito JWTs — backend and AgentCore Identity layers are unaffected
- FR-PA5: Login UI presents a two-screen flow: email entry screen, then code entry screen
- FR-PA6: Backend exposes `/auth/otp/initiate` and `/auth/otp/verify` endpoints for the challenge flow
- FR-PA7: Backend returns `passwordlessEnabled` flag in `/auth/config` so frontend conditionally renders OTP option
- FR-PA8: Dev-bypass mode continues to skip all auth (no regression)
- FR-PA9: Token refresh works identically after OTP login (same refresh path as Google)

### Non-Functional Requirements

- NFR-PA1: Uses Cognito's built-in email delivery (50 emails/day limit — sufficient for conference demo)
- NFR-PA2: No Lambda triggers, no SES configuration required
- NFR-PA3: ECS task role needs `cognito-idp:InitiateAuth` and `cognito-idp:RespondToAuthChallenge` IAM permissions

### Additional Requirements

- Cognito User Pool must have `AllowAdminCreateUserOnly=false` to allow self-signup
- Cognito app client must include `ALLOW_USER_AUTH` in explicit-auth-flows
- Cognito app client must include `COGNITO` in supported-identity-providers (alongside Google)
- `--sign-in-policy 'AllowedFirstAuthFactors=["EMAIL_OTP"]'` required on User Pool (AWS CLI >= 2.13)

### FR Coverage Map

```
FR-PA1  → Story PA.3 (email OTP sign-in flow in UI)
FR-PA2  → Story PA.4 (Cognito AllowAdminCreateUserOnly=false enables auto-create)
FR-PA3  → Story PA.3 (Google button remains on email entry screen)
FR-PA4  → Story PA.2 (identical JWT storage/handling regardless of auth method)
FR-PA5  → Story PA.3 (two-screen overlay: email entry → code entry)
FR-PA6  → Story PA.1 (backend /auth/otp/initiate + /auth/otp/verify)
FR-PA7  → Story PA.1 (passwordlessEnabled in /auth/config response)
FR-PA8  → Story PA.1 (dev-bypass returns mock OTP session)
FR-PA9  → Story PA.2 (token refresh path unchanged after OTP login)
NFR-PA1 → Story PA.4 (Cognito built-in email delivery, no SES)
NFR-PA2 → Story PA.4 (no Lambda triggers)
NFR-PA3 → Story PA.4 (IAM permissions for InitiateAuth + RespondToAuthChallenge)
```

## Epic List

### Epic PA: Passwordless Email OTP Authentication
Any user can sign in to the AgentCore Demo by entering their email and a 6-digit code, without needing a Google account or password. Google login continues to work alongside it.
**FRs covered:** FR-PA1, FR-PA2, FR-PA3, FR-PA4, FR-PA5, FR-PA6, FR-PA7, FR-PA8, FR-PA9

---

## Epic PA: Passwordless Email OTP Authentication

Any user can sign in to the AgentCore Demo by entering their email and a 6-digit code, without needing a Google account or password. Google login continues to work alongside it.

### Story PA.1: Backend OTP Endpoints with Mock Support

As a frontend developer,
I want backend endpoints for initiating and verifying email OTP challenges,
So that the frontend can implement the passwordless login flow against a working API.

**Acceptance Criteria:**

**Given** the backend is running in live mode (AUTH_DEV_BYPASS=false)
**When** a POST request is sent to `/auth/otp/initiate` with `{"email": "user@example.com"}`
**Then** the backend calls Cognito `initiate_auth` with AuthFlow=USER_AUTH and PREFERRED_CHALLENGE=EMAIL_OTP
**And** returns `{"session": "<cognito-session-token>", "challenge_name": "EMAIL_OTP"}` with status 200

**Given** the backend received a valid session from `/auth/otp/initiate`
**When** a POST request is sent to `/auth/otp/verify` with `{"email": "user@example.com", "session": "<session>", "code": "123456"}`
**Then** the backend calls Cognito `respond_to_auth_challenge` with the EMAIL_OTP code
**And** returns `{"access_token": "...", "id_token": "...", "refresh_token": "...", "expires_in": 3600, "token_type": "Bearer"}` with status 200

**Given** the backend is running in dev-bypass mode (AUTH_DEV_BYPASS=true)
**When** a POST request is sent to `/auth/otp/initiate` with any email
**Then** returns `{"session": "dev-bypass-session", "challenge_name": "EMAIL_OTP"}` with status 200

**Given** the backend is running in dev-bypass mode
**When** a POST request is sent to `/auth/otp/verify` with any email, session, and code
**Then** returns mock tokens identical to the existing `_mock_tokens()` response

**Given** the backend is running in any mode
**When** a GET request is sent to `/auth/config`
**Then** the response includes `"passwordlessEnabled": true` when live mode is active
**And** dev-bypass mode response is unchanged (no passwordlessEnabled field needed)

**Given** an invalid or expired OTP code is submitted to `/auth/otp/verify`
**When** Cognito rejects the challenge
**Then** the backend returns status 401 with `{"detail": "OTP verification failed: ..."}`

**Implementation Notes:**
- Add `OtpInitRequest` and `OtpVerifyRequest` Pydantic models to `backend/main.py`
- Add `initiate_otp()` and `verify_otp()` methods to `backend/services/auth_service.py`
- Add `passwordlessEnabled: True` to the live-mode return of `get_client_config()`
- Use boto3 `cognito-idp` client (not httpx/OAuth token endpoint) for the USER_AUTH flow

**Files to modify:**
- `backend/main.py` — new models + routes
- `backend/services/auth_service.py` — new methods + config update

---

### Story PA.2: Frontend AuthService OTP Methods

As a frontend component,
I want AuthService methods to call the OTP backend endpoints and store tokens,
So that login UI can trigger the passwordless flow using the same service patterns.

**Acceptance Criteria:**

**Given** AuthService has been initialized and `passwordlessEnabled` is true in the server config
**When** `authService.passwordlessEnabled` is read
**Then** it returns `true`

**Given** AuthService is initialized
**When** `authService.initiateOtp("user@example.com")` is called
**Then** it sends a POST to `${backendUrl}/auth/otp/initiate` with `{"email": "user@example.com"}`
**And** returns the parsed JSON `{session, challenge_name}` on success
**And** throws an error with the HTTP status on failure

**Given** a valid session token from `initiateOtp`
**When** `authService.verifyOtp("user@example.com", session, "123456")` is called
**Then** it sends a POST to `${backendUrl}/auth/otp/verify` with the email, session, and code
**And** on success, stores tokens in `this.tokens` with computed `expires_at`
**And** persists tokens to sessionStorage
**And** fetches the user profile via `_fetchUser()`
**And** schedules token refresh via `_scheduleRefresh()`

**Given** an OTP-authenticated session
**When** `authService.getToken()` or `authService.getAuthHeader()` is called
**Then** returns the access token / Bearer header identically to a Google-authenticated session

**Given** an OTP-authenticated session with tokens approaching expiry
**When** the scheduled refresh fires
**Then** `refreshToken()` refreshes the token using the same path as Google login (unchanged)

**Implementation Notes:**
- Add `initiateOtp(email)` and `verifyOtp(email, session, code)` methods to `AuthService`
- Set `this.passwordlessEnabled` in `init()` when `serverCfg.passwordlessEnabled` is truthy
- Token storage shape is identical to the existing Google PKCE callback handler

**Files to modify:**
- `src/services/AuthService.js`

---

### Story PA.3: Login UI with Dual Auth Flow

As a conference attendee,
I want to see an email input field on the login screen where I can enter my email and receive a code,
So that I can sign in without needing a Google account.

**Acceptance Criteria:**

**Given** a user lands on the app and is not authenticated (cognito mode)
**When** the login overlay appears
**Then** it displays an email input field, a "Send Code" button, and the existing "Sign in with Google" button
**And** the email field is focused by default

**Given** the user enters a valid email and clicks "Send Code"
**When** the OTP initiate request succeeds
**Then** the overlay transitions to a code entry screen showing "Check your email" and "We sent a 6-digit code to {email}"
**And** a 6-digit code input field is displayed and focused
**And** a "Verify" button and a "Back" link are visible

**Given** the user enters the correct 6-digit code and clicks "Verify"
**When** the OTP verify request succeeds
**Then** the login overlay is removed
**And** the game starts (same flow as successful Google login)
**And** the user's email is used as their display name in presence

**Given** the user enters an incorrect code
**When** the OTP verify request returns 401
**Then** an inline error message "Invalid code. Please try again." is displayed
**And** the code input is cleared and re-focused
**And** the session remains valid for retry

**Given** the user is on the code entry screen
**When** they click "Back"
**Then** the overlay returns to the email entry screen with the previously entered email pre-filled

**Given** the user clicks "Sign in with Google" on the email entry screen
**When** the button is clicked
**Then** the existing `loginAsync()` flow is triggered (unchanged redirect to Cognito Hosted UI)

**Given** the backend returns `passwordlessEnabled: false` (or the field is absent)
**When** the login overlay renders
**Then** only the "Sign in with Google" button is shown (current behavior, no email input)

**Given** the app is in dev-bypass mode
**When** the app boots
**Then** login is skipped entirely (existing behavior, no regression)

**Implementation Notes:**
- Extend `_showLoginOverlay()` in `src/main.js` with email and code screens
- Use inline DOM (same pattern as existing overlay), not a new class file
- Style consistent with existing steampunk theme (#FFD700, #B8860B, Georgia serif)
- After successful verify, call `this._preloadAndStart()` to enter the game

**Files to modify:**
- `src/main.js` — extend `_showLoginOverlay()`

---

### Story PA.4: Cognito and IAM Infrastructure for Live OTP

As an ops engineer deploying the demo,
I want the Cognito User Pool and ECS task role configured to support email OTP,
So that the passwordless flow works in the deployed environment with real emails.

**Acceptance Criteria:**

**Given** the identity setup script is run against an existing User Pool
**When** the pool already exists
**Then** `update-user-pool` is called with `--admin-create-user-config 'AllowAdminCreateUserOnly=false'` and `--sign-in-policy 'AllowedFirstAuthFactors=["EMAIL_OTP"]'`

**Given** the identity setup script creates a new User Pool
**When** `create-user-pool` is called
**Then** it includes `--admin-create-user-config 'AllowAdminCreateUserOnly=false'` and `--sign-in-policy 'AllowedFirstAuthFactors=["EMAIL_OTP"]'`

**Given** the app client is being created or updated
**When** the `update-user-pool-client` or `create-user-pool-client` command runs
**Then** `--explicit-auth-flows` includes `ALLOW_USER_AUTH` alongside existing flows
**And** `--supported-identity-providers` includes both `COGNITO` and `Google`

**Given** the ECS task role policy is being configured
**When** the inline policy is created/updated in `infra/cloud/setup.ps1`
**Then** the policy includes `cognito-idp:InitiateAuth` and `cognito-idp:RespondToAuthChallenge` permissions
**And** the resource is scoped to the specific User Pool ARN

**Given** a brand-new email address (never used before)
**When** the user completes the OTP flow (initiate → verify)
**Then** a new Cognito user is auto-created and confirmed
**And** subsequent logins for that email work without re-registration

**Given** the Cognito User Pool is in sandbox mode
**When** OTP emails are sent
**Then** Cognito uses its built-in email delivery (no SES configuration required)
**And** the 50 emails/day limit is acceptable for demo purposes

**Implementation Notes:**
- Modify `infra/identity/setup.ps1` — both create and update branches
- Modify `infra/cloud/setup.ps1` — add IAM permissions to ECS task role
- Test auto-signup behavior early; if USER_AUTH doesn't auto-create, add an explicit `sign_up` call to auth_service.py `initiate_otp()` as a fallback
- AWS CLI >= 2.13 required for `--sign-in-policy` flag

**Files to modify:**
- `infra/identity/setup.ps1`
- `infra/cloud/setup.ps1`
