"""
AgentCore Service
Handles connection, authentication, and communication with AWS AgentCore
"""
import boto3
from botocore.exceptions import ClientError, BotoCoreError
from datetime import datetime, timedelta
import os
import json
import asyncio
from typing import Optional, Dict, Any


class AgentCoreService:
    """Service for managing AgentCore runtime connections"""

    def __init__(self, state_manager):
        self.state_manager = state_manager
        self.client = None
        self.is_connected = False
        self.runtime_session_id = None
        self.auth_token = None
        self.token_expiration = None
        self.region = os.getenv("AWS_REGION", "us-east-1")
        self.endpoint = os.getenv("AGENTCORE_ENDPOINT", None)
        self.presenter_id = os.getenv("PRESENTER_ID", None)
        self.service_name = os.getenv("AGENTCORE_SERVICE_NAME", "bedrock-agentcore")

    async def initialize(self):
        """Initialize AWS SDK client"""
        try:
            # Initialize boto3 client for Bedrock AgentCore
            # Note: Actual client initialization depends on AgentCore SDK availability
            # This is a placeholder structure

            client_config = {
                "region_name": self.region
            }

            if self.endpoint:
                client_config["endpoint_url"] = self.endpoint

            self.client = boto3.client(self.service_name, **client_config)

            print(f"✅ AgentCore service initialized (region: {self.region})")

        except Exception as e:
            print(f"❌ Error initializing AgentCore service: {e}")
            raise

    async def connect(self) -> Dict[str, Any]:
        """Connect to AgentCore runtime"""
        try:
            # Placeholder for actual connection logic
            # In production, this would:
            # 1. Create session using AgentCore API
            # 2. Get runtimeSessionId
            # 3. Establish connection

            # Simulate connection
            await asyncio.sleep(0.1)  # Simulate network delay

            self.runtime_session_id = f"session-{int(datetime.now().timestamp() * 1000)}"
            self.is_connected = True

            # Update state
            self.state_manager.update_state({
                "agentCore": {
                    "isConnected": True,
                    "runtimeSessionId": self.runtime_session_id,
                    "sessionId": self.runtime_session_id,
                    "connectedAt": datetime.now().isoformat()
                }
            })

            return {
                "session_id": self.runtime_session_id,
                "connected_at": datetime.now().isoformat()
            }

        except Exception as e:
            self.is_connected = False
            error_msg = f"Connection failed: {str(e)}"
            print(f"❌ {error_msg}")

            # Update error state
            self.state_manager.update_state({
                "agentCore": {
                    "isConnected": False,
                    "lastError": error_msg
                },
                "errors": self.state_manager.get_state().get("errors", []) + [{
                    "type": "connection_error",
                    "message": error_msg,
                    "timestamp": datetime.now().isoformat()
                }]
            })

            raise

    async def authenticate(self, presenter_id: Optional[str] = None) -> Dict[str, Any]:
        """Authenticate with AgentCore Identity component"""
        try:
            if not self.is_connected:
                raise Exception("Must be connected before authenticating")

            validated_presenter = self._validate_identity(presenter_id)

            # Placeholder for actual authentication logic
            # In production, call AgentCore Identity component using SDK.
            await asyncio.sleep(0.1)

            token_lifetime = 3600  # 1 hour in seconds
            self.auth_token = f"token-{int(datetime.now().timestamp())}"
            self.token_expiration = datetime.now() + timedelta(seconds=token_lifetime)

            # Update state
            self.state_manager.update_state({
                "agentCore": {
                    **self.state_manager.get_state().get("agentCore", {}),
                    "authenticated": True,
                    "authenticationTime": datetime.now().isoformat(),
                    "tokenExpiresAt": self.token_expiration.isoformat(),
                    "presenterId": validated_presenter
                }
            })

            return {
                "authenticated_at": datetime.now().isoformat(),
                "token_expires_at": self.token_expiration.isoformat(),
                "presenter_id": validated_presenter
            }

        except Exception as e:
            error_msg = f"Authentication failed: {str(e)}"
            print(f"❌ {error_msg}")

            # Update error state
            self.state_manager.update_state({
                "agentCore": {
                    **self.state_manager.get_state().get("agentCore", {}),
                    "authenticated": False
                },
                "errors": self.state_manager.get_state().get("errors", []) + [{
                    "type": "authentication_error",
                    "message": error_msg,
                    "timestamp": datetime.now().isoformat()
                }]
            })

            raise

    async def refresh_token(self, presenter_id: Optional[str] = None) -> Dict[str, Any]:
        """Refresh authentication token if expired or near expiry"""
        if self._is_token_valid():
            return {
                "authenticated_at": datetime.now().isoformat(),
                "token_expires_at": self.token_expiration.isoformat(),
                "presenter_id": self.presenter_id or presenter_id
            }

        return await self.authenticate(presenter_id)

    def _is_token_valid(self) -> bool:
        if not self.auth_token or not self.token_expiration:
            return False
        return datetime.now() < self.token_expiration - timedelta(seconds=60)

    def _validate_identity(self, presenter_id: Optional[str]) -> Optional[str]:
        if self.presenter_id and presenter_id and presenter_id != self.presenter_id:
            raise Exception("Presenter identity validation failed")
        return presenter_id or self.presenter_id

    async def cleanup(self):
        """Cleanup resources on shutdown"""
        try:
            self.is_connected = False
            self.runtime_session_id = None
            self.auth_token = None
            print("✅ AgentCore service cleaned up")
        except Exception as e:
            print(f"⚠️ Error during cleanup: {e}")

    async def restore_session(self, session_id: str) -> Dict[str, Any]:
        """Restore an existing AgentCore session"""
        try:
            if not session_id:
                raise Exception("Session ID is required for restoration")

            self.runtime_session_id = session_id
            self.is_connected = True
            status = "active"

            self.state_manager.update_state({
                "agentCore": {
                    **self.state_manager.get_state().get("agentCore", {}),
                    "runtimeSessionId": self.runtime_session_id,
                    "sessionId": self.runtime_session_id,
                    "isConnected": True,
                    "runtimeStatus": status
                }
            })

            return {
                "session_id": self.runtime_session_id,
                "status": status
            }
        except Exception as e:
            error_msg = f"Session restore failed: {str(e)}"
            self.state_manager.update_state({
                "agentCore": {
                    **self.state_manager.get_state().get("agentCore", {}),
                    "isConnected": False,
                    "last_error": error_msg
                },
                "errors": self.state_manager.get_state().get("errors", []) + [{
                    "type": "session_restore_error",
                    "message": error_msg,
                    "timestamp": datetime.now().isoformat()
                }]
            })
            raise

    async def enable_component(self, component_name: str) -> Dict[str, Any]:
        """Enable a specific AgentCore component"""
        components = self.state_manager.get_state().get("agentCore", {}).get("componentsEnabled", {})
        components[component_name] = True
        self.state_manager.update_state({
            "agentCore": {
                **self.state_manager.get_state().get("agentCore", {}),
                "componentsEnabled": components
            }
        })
        return {"component": component_name, "enabled": True}

    async def disable_component(self, component_name: str) -> Dict[str, Any]:
        """Disable a specific AgentCore component"""
        components = self.state_manager.get_state().get("agentCore", {}).get("componentsEnabled", {})
        components[component_name] = False
        self.state_manager.update_state({
            "agentCore": {
                **self.state_manager.get_state().get("agentCore", {}),
                "componentsEnabled": components
            }
        })
        return {"component": component_name, "enabled": False}

    async def configure_policies(self, policies: Dict[str, Any]) -> Dict[str, Any]:
        """Configure AgentCore policies/guardrails"""
        self.state_manager.update_state({
            "agentCore": {
                **self.state_manager.get_state().get("agentCore", {}),
                "policiesConfig": policies or {}
            }
        })
        return {"policies": policies or {}}
