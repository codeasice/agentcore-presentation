"""
Auth Service — Cognito + Google Social Login

Supports two modes:
  1. Live: Validates JWTs from Cognito Hosted UI (Google federation)
  2. Dev bypass: Returns a mock identity when AUTH_DEV_BYPASS=true

The frontend uses the Authorization Code + PKCE flow:
  - Redirect to Cognito Hosted UI
  - Callback with ?code=...
  - Exchange code for tokens via POST /auth/token
  - Subsequent requests carry Authorization: Bearer <access_token>
"""

import os
import time
import json
import hashlib
import hmac
import base64
from typing import Optional, Dict, Any
from datetime import datetime

import httpx
from jose import jwt, jwk, JWTError


_JWKS_CACHE: Dict[str, Any] = {}
_JWKS_CACHE_TTL = 3600
_JWKS_CACHE_TIME = 0.0


class AuthService:
    def __init__(self):
        self.dev_bypass = os.getenv("AUTH_DEV_BYPASS", "true").lower() == "true"

        self.user_pool_id = os.getenv("COGNITO_USER_POOL_ID", "")
        self.client_id = os.getenv("COGNITO_CLIENT_ID", "")
        self.client_secret = os.getenv("COGNITO_CLIENT_SECRET", "")
        self.cognito_domain = os.getenv("COGNITO_DOMAIN", "")
        self.redirect_uri = os.getenv("AUTH_REDIRECT_URI", "http://localhost:3000/auth/callback")
        self.region = os.getenv("AWS_REGION", "us-east-1")

        if self.user_pool_id:
            self.issuer = f"https://cognito-idp.{self.region}.amazonaws.com/{self.user_pool_id}"
            self.jwks_url = f"{self.issuer}/.well-known/jwks.json"
        else:
            self.issuer = ""
            self.jwks_url = ""

    @property
    def is_live(self) -> bool:
        return not self.dev_bypass and bool(self.user_pool_id) and bool(self.client_id)

    def get_client_config(self) -> Dict[str, Any]:
        """Return config the frontend needs to initiate the OAuth flow."""
        if not self.is_live:
            return {
                "mode": "dev-bypass",
                "devUser": _mock_user(),
            }

        return {
            "mode": "cognito",
            "clientId": self.client_id,
            "cognitoDomain": self.cognito_domain,
            "redirectUri": self.redirect_uri,
            "scopes": "openid email profile",
            "passwordlessEnabled": True,
        }

    async def initiate_otp(self, email: str) -> Dict[str, Any]:
        """Start USER_AUTH flow with EMAIL_OTP challenge.
        Auto-signs-up the user if they don't exist yet."""
        if not self.is_live:
            return {"session": "dev-bypass-session", "challenge_name": "EMAIL_OTP"}

        import boto3
        from botocore.exceptions import ClientError
        client = boto3.client("cognito-idp", region_name=self.region)

        secret_hash = _compute_secret_hash(self.client_id, self.client_secret, email) if self.client_secret else None

        auth_params = {
            "USERNAME": email,
            "PREFERRED_CHALLENGE": "EMAIL_OTP",
        }
        if secret_hash:
            auth_params["SECRET_HASH"] = secret_hash

        try:
            resp = client.initiate_auth(
                AuthFlow="USER_AUTH",
                AuthParameters=auth_params,
                ClientId=self.client_id,
            )
        except ClientError as exc:
            err = exc.response["Error"]["Code"]
            if err == "UserNotConfirmedException":
                self._admin_ensure_ready(client, email)
            elif err == "UserNotFoundException":
                signup_kwargs = {
                    "ClientId": self.client_id,
                    "Username": email,
                    "Password": _random_password(),
                    "UserAttributes": [{"Name": "email", "Value": email}],
                }
                if secret_hash:
                    signup_kwargs["SecretHash"] = secret_hash
                try:
                    client.sign_up(**signup_kwargs)
                except ClientError as signup_exc:
                    if signup_exc.response["Error"]["Code"] != "UsernameExistsException":
                        raise
                self._admin_ensure_ready(client, email)
            else:
                raise
            resp = client.initiate_auth(
                AuthFlow="USER_AUTH",
                AuthParameters=auth_params,
                ClientId=self.client_id,
            )

        return {
            "session": resp["Session"],
            "challenge_name": resp.get("ChallengeName", "EMAIL_OTP"),
        }

    def _admin_ensure_ready(self, client, email: str):
        """Confirm user and mark email verified so Cognito will deliver OTP."""
        client.admin_confirm_sign_up(UserPoolId=self.user_pool_id, Username=email)
        client.admin_update_user_attributes(
            UserPoolId=self.user_pool_id,
            Username=email,
            UserAttributes=[{"Name": "email_verified", "Value": "true"}],
        )

    async def verify_otp(self, email: str, session: str, code: str) -> Dict[str, Any]:
        """Respond to EMAIL_OTP challenge and return tokens."""
        if not self.is_live:
            return _mock_tokens()

        import boto3
        client = boto3.client("cognito-idp", region_name=self.region)

        challenge_responses = {
            "USERNAME": email,
            "EMAIL_OTP_CODE": code,
        }
        if self.client_secret:
            challenge_responses["SECRET_HASH"] = _compute_secret_hash(self.client_id, self.client_secret, email)

        resp = client.respond_to_auth_challenge(
            ClientId=self.client_id,
            ChallengeName="EMAIL_OTP",
            Session=session,
            ChallengeResponses=challenge_responses,
        )

        auth_result = resp["AuthenticationResult"]
        return {
            "access_token": auth_result["AccessToken"],
            "id_token": auth_result["IdToken"],
            "refresh_token": auth_result.get("RefreshToken", ""),
            "expires_in": auth_result.get("ExpiresIn", 3600),
            "token_type": auth_result.get("TokenType", "Bearer"),
        }

    async def exchange_code(self, code: str, code_verifier: Optional[str] = None) -> Dict[str, Any]:
        """Exchange an authorization code for Cognito tokens."""
        if not self.is_live:
            return _mock_tokens()

        token_url = f"{self.cognito_domain}/oauth2/token"
        data: Dict[str, str] = {
            "grant_type": "authorization_code",
            "client_id": self.client_id,
            "redirect_uri": self.redirect_uri,
            "code": code,
        }
        if code_verifier:
            data["code_verifier"] = code_verifier

        headers: Dict[str, str] = {"Content-Type": "application/x-www-form-urlencoded"}
        if self.client_secret:
            secret_hash = _compute_secret_hash(self.client_id, self.client_secret, self.client_id)
            data["client_secret"] = self.client_secret

        async with httpx.AsyncClient() as client:
            resp = await client.post(token_url, data=data, headers=headers)
            resp.raise_for_status()
            tokens = resp.json()

        return {
            "access_token": tokens["access_token"],
            "id_token": tokens["id_token"],
            "refresh_token": tokens.get("refresh_token", ""),
            "expires_in": tokens.get("expires_in", 3600),
            "token_type": tokens.get("token_type", "Bearer"),
        }

    async def refresh_tokens(self, refresh_token: str) -> Dict[str, Any]:
        """Refresh tokens using a Cognito refresh_token."""
        if not self.is_live:
            return _mock_tokens()

        token_url = f"{self.cognito_domain}/oauth2/token"
        data: Dict[str, str] = {
            "grant_type": "refresh_token",
            "client_id": self.client_id,
            "refresh_token": refresh_token,
        }
        if self.client_secret:
            data["client_secret"] = self.client_secret

        async with httpx.AsyncClient() as client:
            resp = await client.post(token_url, data=data, headers={"Content-Type": "application/x-www-form-urlencoded"})
            resp.raise_for_status()
            tokens = resp.json()

        return {
            "access_token": tokens["access_token"],
            "id_token": tokens["id_token"],
            "refresh_token": refresh_token,
            "expires_in": tokens.get("expires_in", 3600),
            "token_type": tokens.get("token_type", "Bearer"),
        }

    async def verify_token(self, token: str) -> Dict[str, Any]:
        """Verify an access_token or id_token JWT and return decoded claims."""
        if not self.is_live:
            return _mock_user()

        keys = await self._get_jwks()
        try:
            unverified_header = jwt.get_unverified_header(token)
        except JWTError as exc:
            raise ValueError(f"Invalid token header: {exc}") from exc

        kid = unverified_header.get("kid")
        key = next((k for k in keys.get("keys", []) if k["kid"] == kid), None)
        if not key:
            keys = await self._get_jwks(force_refresh=True)
            key = next((k for k in keys.get("keys", []) if k["kid"] == kid), None)
            if not key:
                raise ValueError("Token signing key not found in JWKS")

        try:
            claims = jwt.decode(
                token,
                key,
                algorithms=["RS256"],
                audience=self.client_id,
                issuer=self.issuer,
            )
        except JWTError as exc:
            raise ValueError(f"Token verification failed: {exc}") from exc

        return {
            "sub": claims.get("sub", ""),
            "email": claims.get("email", ""),
            "name": claims.get("name", claims.get("cognito:username", "")),
            "picture": claims.get("picture", ""),
            "email_verified": claims.get("email_verified", False),
        }

    async def get_user_from_header(self, authorization: Optional[str]) -> Optional[Dict[str, Any]]:
        """Extract and verify user from an Authorization header value."""
        if not self.is_live:
            return _mock_user()

        if not authorization or not authorization.startswith("Bearer "):
            return None

        token = authorization[7:]
        try:
            return await self.verify_token(token)
        except (ValueError, JWTError):
            return None

    async def _get_jwks(self, force_refresh: bool = False) -> Dict[str, Any]:
        global _JWKS_CACHE, _JWKS_CACHE_TIME
        now = time.time()
        if not force_refresh and _JWKS_CACHE and (now - _JWKS_CACHE_TIME) < _JWKS_CACHE_TTL:
            return _JWKS_CACHE

        async with httpx.AsyncClient() as client:
            resp = await client.get(self.jwks_url)
            resp.raise_for_status()
            _JWKS_CACHE = resp.json()
            _JWKS_CACHE_TIME = now
        return _JWKS_CACHE


def _mock_user() -> Dict[str, Any]:
    return {
        "sub": "dev-bypass-001",
        "email": "presenter@agentcore-demo.local",
        "name": "Demo Presenter",
        "picture": "",
        "email_verified": True,
    }


def _mock_tokens() -> Dict[str, Any]:
    return {
        "access_token": "dev-bypass-access-token",
        "id_token": "dev-bypass-id-token",
        "refresh_token": "dev-bypass-refresh-token",
        "expires_in": 86400,
        "token_type": "Bearer",
    }


def _random_password() -> str:
    """Generate a throwaway password for sign_up (never used for login)."""
    import secrets
    import string
    chars = string.ascii_letters + string.digits + "!@#$%"
    return "".join(secrets.choice(chars) for _ in range(32))


def _compute_secret_hash(client_id: str, client_secret: str, username: str) -> str:
    msg = username + client_id
    dig = hmac.new(
        client_secret.encode("utf-8"),
        msg.encode("utf-8"),
        digestmod=hashlib.sha256,
    ).digest()
    return base64.b64encode(dig).decode("utf-8")
