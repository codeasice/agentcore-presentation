"""
FastAPI Backend for AgentCore Demo
Handles AgentCore integration, authentication, and real-time communication
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Header, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp, Receive, Scope, Send
from contextlib import asynccontextmanager
from pydantic import BaseModel
from typing import Optional, Any, Dict, List
import json
import os
from pathlib import Path
from dotenv import load_dotenv

from services.agentcore_service import AgentCoreService
from services.state_manager import StateManager
from services.auth_service import AuthService
from services.policy_service import PolicyService
from services.practice_service import PracticeService

# Load environment variables from the backend directory
_backend_dir = Path(__file__).resolve().parent
load_dotenv(_backend_dir / ".env")

# Initialize services
agentcore_service = None
state_manager = None
auth_service = None
policy_service = None
practice_service = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup/shutdown"""
    global agentcore_service, state_manager, auth_service, policy_service, practice_service

    # Startup
    print("🚀 Starting AgentCore Backend...")
    state_manager = StateManager()
    agentcore_service = AgentCoreService(state_manager)
    auth_service = AuthService()
    policy_service = PolicyService()
    scenes_dir = Path(__file__).resolve().parent.parent / "public" / "practice-tool" / "scenes"
    practice_service = PracticeService(scenes_dir)
    await agentcore_service.initialize()
    auth_mode = "dev-bypass" if auth_service.dev_bypass else "cognito"
    policy_mode = "enabled" if policy_service.enabled else "disabled"
    print(f"✅ Backend initialized (auth: {auth_mode}, policy: {policy_mode})")

    yield

    # Shutdown
    print("🛑 Shutting down AgentCore Backend...")
    if agentcore_service:
        await agentcore_service.cleanup()
    print("✅ Backend shutdown complete")


# Create FastAPI app
app = FastAPI(
    title="AgentCore Demo Backend",
    description="Backend service for AgentCore presentation demo",
    version="1.0.0",
    lifespan=lifespan
)


class AuthRequest(BaseModel):
    presenter_id: Optional[str] = None


class ComponentRequest(BaseModel):
    session_id: Optional[str] = None


class PoliciesRequest(BaseModel):
    session_id: Optional[str] = None
    policies: Optional[dict] = None


class CommandRequest(BaseModel):
    command: str
    source: Optional[str] = "typed"
    enableTools: Optional[bool] = True
    timestamp: Optional[float] = None


class ToolOutput(BaseModel):
    toolName: str
    parameters: Dict[str, Any] = {}
    result: Dict[str, Any] = {}
    timestamp: Optional[float] = None


class TokenExchangeRequest(BaseModel):
    code: str
    code_verifier: Optional[str] = None


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class OtpInitRequest(BaseModel):
    email: str


class OtpVerifyRequest(BaseModel):
    email: str
    session: str
    code: str


class SceneNotesRequest(BaseModel):
    notes: str


class StepScriptRequest(BaseModel):
    script: str


class StepNotesRequest(BaseModel):
    notes: str


class RecordingRequest(BaseModel):
    transcript: str
    timestamp: str


class TriggerActionRequest(BaseModel):
    direction: Optional[str] = None
    user_id: Optional[str] = None


class TriggerSimpleRequest(BaseModel):
    user_id: Optional[str] = None


class TriggerSayRequest(BaseModel):
    text: str
    user_id: Optional[str] = None


# API key for trigger endpoints (set via TRIGGER_API_KEY env var)
_trigger_api_key = os.environ.get("TRIGGER_API_KEY", "")

# Public URL of this backend (used in OpenAPI spec servers field for MCP gateway)
_backend_url = os.environ.get("BACKEND_URL", "")


async def _verify_trigger_api_key(request: Request):
    """Validate X-Api-Key header on trigger endpoints."""
    if not _trigger_api_key:
        return
    key = request.headers.get("x-api-key", "")
    if key != _trigger_api_key:
        raise HTTPException(status_code=403, detail="Invalid or missing API key")


# Connected WebSocket clients for push notifications
_ws_clients: set[WebSocket] = set()
# Map ws → {userId, displayName} for presence tracking
_ws_user_map: dict[WebSocket, dict] = {}


_default_origins = ["http://localhost:3000", "http://localhost:5173", "http://localhost:8001"]
_env_origins = os.environ.get("CORS_ORIGINS", "")
_cors_origins = [o.strip() for o in _env_origins.split(",") if o.strip()] if _env_origins else _default_origins

class _SkipCORSForWebSocket:
    """Wraps CORSMiddleware so WebSocket upgrades bypass CORS checks.
    Origin validation for WS is handled in the websocket_endpoint handler."""
    def __init__(self, app: ASGIApp, **cors_kwargs):
        self._cors = CORSMiddleware(app, **cors_kwargs)
        self._app = app
    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] == "websocket":
            await self._app(scope, receive, send)
        else:
            await self._cors(scope, receive, send)

app.add_middleware(
    _SkipCORSForWebSocket,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "ok",
        "service": "AgentCore Demo Backend",
        "version": "1.0.0"
    }


@app.get("/health")
async def health():
    """Detailed health check"""
    return {
        "status": "healthy",
        "agentcore_connected": agentcore_service.is_connected if agentcore_service else False,
        "session_id": agentcore_service.runtime_session_id if agentcore_service else None,
        "auth_mode": "dev-bypass" if auth_service and auth_service.dev_bypass else "cognito",
        "policy_enabled": policy_service.enabled if policy_service else False,
    }


# ─── Auth Endpoints ──────────────────────────────────────────────────

@app.get("/auth/config")
async def auth_config():
    """Return client-side auth configuration (no secrets)."""
    return auth_service.get_client_config()


@app.post("/auth/token")
async def auth_token(payload: TokenExchangeRequest):
    """Exchange authorization code for tokens."""
    try:
        tokens = await auth_service.exchange_code(payload.code, payload.code_verifier)
        return tokens
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Token exchange failed: {e}")


@app.post("/auth/refresh")
async def auth_refresh(payload: RefreshTokenRequest):
    """Refresh an expired access token."""
    try:
        tokens = await auth_service.refresh_tokens(payload.refresh_token)
        return tokens
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Token refresh failed: {e}")


@app.post("/auth/otp/initiate")
async def auth_otp_initiate(payload: OtpInitRequest):
    """Start passwordless OTP flow — Cognito sends a code to the email."""
    try:
        result = await auth_service.initiate_otp(payload.email)
        return result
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


@app.get("/auth/me")
async def auth_me(authorization: Optional[str] = Header(None)):
    """Return the current authenticated user from the Bearer token."""
    user = await auth_service.get_user_from_header(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user


# ─── Policy Helpers ───────────────────────────────────────────────────

def _apply_policies(result: Dict[str, Any], user: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    """Run policy evaluation on tool outputs. Splits into permitted + denied."""
    tool_outputs = result.get("toolOutputs", [])
    if not tool_outputs or not policy_service:
        return result

    evaluated = policy_service.evaluate_tool_calls(tool_outputs, user)
    result["toolOutputs"] = evaluated["permitted"]
    if evaluated["denied"]:
        result["policyDenials"] = evaluated["denied"]
    return result


# ─── AgentCore Endpoints ─────────────────────────────────────────────

@app.post("/api/agentcore/command")
async def agentcore_command(payload: CommandRequest, authorization: Optional[str] = Header(None)):
    """Command execution endpoint — delegates to the AgentCore agent."""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        user = await auth_service.get_user_from_header(authorization)
        cmd = (payload.command or "").strip()

        from services.agent_runtime import invoke_agent
        result = await invoke_agent(cmd, user=user, enable_tools=payload.enableTools)
        return _apply_policies(result, user)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/agentcore/reset-session")
async def reset_session(authorization: Optional[str] = Header(None)):
    """Reset the runtime session so the next command starts a fresh conversation.
    Short-term memory is lost; long-term memory persists."""
    try:
        from services.agent_runtime import reset_session as _reset
        user = await auth_service.get_user_from_header(authorization)
        new_id = _reset(user)
        return {"status": "reset", "new_session_id": new_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agentcore/connect")
async def connect():
    """Connect to AgentCore runtime"""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        result = await agentcore_service.connect()
        return {
            "status": "connected",
            "session_id": result.get("session_id"),
            "connected_at": result.get("connected_at")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agentcore/authenticate")
async def authenticate(payload: AuthRequest):
    """Authenticate with AgentCore Identity component"""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        result = await agentcore_service.authenticate(payload.presenter_id)
        return {
            "status": "authenticated",
            "authenticated_at": result.get("authenticated_at"),
            "token_expires_at": result.get("token_expires_at"),
            "presenter_id": result.get("presenter_id")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agentcore/refresh")
async def refresh(payload: AuthRequest):
    """Refresh authentication token"""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        result = await agentcore_service.refresh_token(payload.presenter_id)
        return {
            "status": "refreshed",
            "authenticated_at": result.get("authenticated_at"),
            "token_expires_at": result.get("token_expires_at"),
            "presenter_id": result.get("presenter_id")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agentcore/session/{session_id}/restore")
async def restore_session(session_id: str):
    """Restore an AgentCore session"""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        result = await agentcore_service.restore_session(session_id)
        return {
            "status": "restored",
            "session_id": result.get("session_id"),
            "runtime_status": result.get("status")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agentcore/components/{component_name}/enable")
async def enable_component(component_name: str, payload: ComponentRequest):
    """Enable a specific AgentCore component"""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        result = await agentcore_service.enable_component(component_name)
        return {
            "status": "enabled",
            "component": result.get("component"),
            "enabled": result.get("enabled")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agentcore/components/{component_name}/disable")
async def disable_component(component_name: str, payload: ComponentRequest):
    """Disable a specific AgentCore component"""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        result = await agentcore_service.disable_component(component_name)
        return {
            "status": "disabled",
            "component": result.get("component"),
            "enabled": result.get("enabled")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agentcore/policies/configure")
async def configure_policies(payload: PoliciesRequest):
    """Configure AgentCore policies/guardrails"""
    try:
        if not agentcore_service:
            raise HTTPException(status_code=503, detail="AgentCore service not initialized")

        result = await agentcore_service.configure_policies(payload.policies or {})
        return {
            "status": "configured",
            "policies": result.get("policies")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agentcore/state")
async def get_state():
    """Get current AgentCore connection state"""
    if not agentcore_service:
        raise HTTPException(status_code=503, detail="AgentCore service not initialized")

    state = state_manager.get_state()
    return {
        "agentCore": state.get("agentCore", {}),
        "connection": {
            "is_connected": agentcore_service.is_connected,
            "session_id": agentcore_service.runtime_session_id
        }
    }


async def _broadcast_presence():
    """Send the current user list to all connected clients."""
    seen: dict[str, dict] = {}
    for info in _ws_user_map.values():
        uid = info.get("userId") if isinstance(info, dict) else info
        if not uid or uid in seen:
            continue
        display = info.get("displayName") if isinstance(info, dict) else None
        seen[uid] = {"userId": uid, "displayName": display or uid}
    users = list(seen.values())
    msg = {"type": "presence:update", "users": users}
    dead: set[WebSocket] = set()
    for ws in _ws_clients:
        try:
            await ws.send_json(msg)
        except Exception:
            dead.add(ws)
    _ws_clients.difference_update(dead)
    for ws in dead:
        _ws_user_map.pop(ws, None)


async def _broadcast_sync(data: dict, sender: WebSocket | None = None):
    """Relay a sync:scene message to all clients except the sender."""
    msg = {
        "type": "sync:scene",
        "sceneKey": data.get("sceneKey", ""),
        "sceneIndex": data.get("sceneIndex"),
        "stepIndex": data.get("stepIndex"),
    }
    dead: set[WebSocket] = set()
    for ws in _ws_clients:
        if ws is sender:
            continue
        try:
            await ws.send_json(msg)
        except Exception:
            dead.add(ws)
    _ws_clients.difference_update(dead)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time communication"""
    origin = (websocket.headers.get("origin") or "").rstrip("/")
    if origin and origin not in _cors_origins:
        await websocket.close(code=1008, reason="Origin not allowed")
        return
    await websocket.accept()
    _ws_clients.add(websocket)

    try:
        await websocket.send_json({
            "type": "connected",
            "message": "WebSocket connection established"
        })

        while True:
            data = await websocket.receive_json()

            if data.get("type") == "ping":
                await websocket.send_json({"type": "pong"})
            elif data.get("type") == "identify":
                user_id = data.get("userId", "")
                display_name = data.get("displayName", "")
                _ws_user_map[websocket] = {
                    "userId": user_id,
                    "displayName": display_name or user_id,
                }
                await _broadcast_presence()
            elif data.get("type") == "sync:scene":
                await _broadcast_sync(data, sender=websocket)
            elif data.get("type") == "get_state":
                state = state_manager.get_state()
                await websocket.send_json({
                    "type": "state_update",
                    "data": state
                })
            else:
                await websocket.send_json({
                    "type": "error",
                    "message": f"Unknown message type: {data.get('type')}"
                })

    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        _ws_clients.discard(websocket)
        removed_user = _ws_user_map.pop(websocket, None)
        if removed_user:
            await _broadcast_presence()


async def _broadcast_action(action_type: str, user_id: str = "default", action_data: dict | None = None):
    """Push a game action to all connected frontend clients."""
    msg = {"type": "game:action", "userId": user_id, "actionType": action_type, "actionData": action_data or {}}
    dead = set()
    for ws in _ws_clients:
        try:
            await ws.send_json(msg)
        except Exception:
            dead.add(ws)
    _ws_clients.difference_update(dead)


# ─── Trigger API OpenAPI Spec ─────────────────────────────────────────

@app.get("/api/trigger/openapi.json", include_in_schema=False)
async def trigger_openapi():
    """Filtered OpenAPI spec containing only the trigger endpoints (for MCP Gateway)."""
    full = app.openapi()
    filtered_paths = {}
    for path, ops in full.get("paths", {}).items():
        if not path.startswith("/api/trigger/") or path == "/api/trigger/openapi.json":
            continue
        # Strip 422 validation-error responses — gateway doesn't need them and
        # their $ref schemas are not included, which causes gateway validation failures.
        cleaned_ops = {}
        for method, op in ops.items():
            if isinstance(op, dict) and "responses" in op:
                op = {**op, "responses": {k: v for k, v in op["responses"].items() if k != "422"}}
            cleaned_ops[method] = op
        filtered_paths[path] = cleaned_ops
    spec = {
        "openapi": full.get("openapi", "3.1.0"),
        "info": {
            "title": "AgentCore Demo Trigger API",
            "description": "Animation trigger tools for the AgentCore conference demo robot character.",
            "version": full.get("info", {}).get("version", "1.0.0"),
        },
        "servers": [{"url": _backend_url}] if _backend_url else [],
        "paths": filtered_paths,
    }
    ref_schemas = set()
    for ops in filtered_paths.values():
        for op in ops.values():
            if isinstance(op, dict) and "requestBody" in op:
                _collect_refs(op["requestBody"], ref_schemas)
    if ref_schemas and "components" in full:
        schemas = full["components"].get("schemas", {})
        filtered = {k: v for k, v in schemas.items() if k in ref_schemas}
        spec["components"] = {"schemas": _simplify_nullable_anyof(filtered)}
    return JSONResponse(content=spec)


def _collect_refs(obj, refs: set):
    """Walk a JSON structure collecting $ref schema names."""
    if isinstance(obj, dict):
        if "$ref" in obj:
            refs.add(obj["$ref"].rsplit("/", 1)[-1])
        for v in obj.values():
            _collect_refs(v, refs)
    elif isinstance(obj, list):
        for v in obj:
            _collect_refs(v, refs)


def _simplify_nullable_anyof(obj):
    """Recursively replace anyOf:[{type:X},{type:null}] with type:X.

    Pydantic generates this shape for Optional[X] fields. AgentCore Gateway
    misinterprets it — expecting an object — so we flatten it to a plain type.
    """
    if isinstance(obj, dict):
        if "anyOf" in obj and isinstance(obj["anyOf"], list):
            non_null = [s for s in obj["anyOf"] if s != {"type": "null"}]
            if len(non_null) == 1 and isinstance(non_null[0], dict) and "type" in non_null[0]:
                simplified = {**obj, **non_null[0]}
                del simplified["anyOf"]
                return _simplify_nullable_anyof(simplified)
        return {k: _simplify_nullable_anyof(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_simplify_nullable_anyof(v) for v in obj]
    return obj


# ─── Trigger Endpoints (external → frontend animation) ──────────────

@app.post("/api/trigger/gesture", operation_id="gesture", dependencies=[Depends(_verify_trigger_api_key)])
async def trigger_gesture(payload: TriggerSimpleRequest = TriggerSimpleRequest()):
    """Make the robot wave/gesture."""
    await _broadcast_action("gesture", payload.user_id or "default")
    return {"status": "ok"}


@app.post("/api/trigger/powerup", operation_id="powerup", dependencies=[Depends(_verify_trigger_api_key)])
async def trigger_powerup(payload: TriggerSimpleRequest = TriggerSimpleRequest()):
    """Make the robot do the powerup animation."""
    await _broadcast_action("powerup", payload.user_id or "default")
    return {"status": "ok"}


@app.post("/api/trigger/idle", operation_id="idle", dependencies=[Depends(_verify_trigger_api_key)])
async def trigger_idle(payload: TriggerSimpleRequest = TriggerSimpleRequest()):
    """Reset the robot to idle stance."""
    await _broadcast_action("idle", payload.user_id or "default")
    return {"status": "ok"}


@app.post("/api/trigger/move", operation_id="move", dependencies=[Depends(_verify_trigger_api_key)])
async def trigger_move(payload: TriggerActionRequest):
    """Move the robot. Pass direction ('left'/'right')."""
    await _broadcast_action("move", payload.user_id or "default", {
        "direction": payload.direction,
    })
    return {"status": "ok"}


@app.post("/api/trigger/say", operation_id="say", dependencies=[Depends(_verify_trigger_api_key)])
async def trigger_say(payload: TriggerSayRequest):
    """Show a speech bubble above the robot (max 140 chars)."""
    await _broadcast_action("say", payload.user_id or "default", {
        "text": payload.text[:140],
    })
    return {"status": "ok"}


# ─── Practice Tool Endpoints ─────────────────────────────────────────

@app.get("/practice/scenes")
async def practice_list_scenes():
    """List all practice scene files."""
    return practice_service.list_scenes()


@app.get("/practice/scenes/{scene_id}")
async def practice_get_scene(scene_id: str):
    """Read and parse a single scene markdown file."""
    data = practice_service.read_scene(scene_id)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Scene '{scene_id}' not found")
    return data


@app.put("/practice/scenes/{scene_id}/notes")
async def practice_update_scene_notes(scene_id: str, payload: SceneNotesRequest):
    """Update scene-level notes."""
    try:
        return practice_service.update_scene_notes(scene_id, payload.notes)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Scene '{scene_id}' not found")


@app.put("/practice/scenes/{scene_id}/steps/{step_id}/script")
async def practice_update_step_script(scene_id: str, step_id: str, payload: StepScriptRequest):
    """Update a step's script text."""
    try:
        return practice_service.update_step_script(scene_id, step_id, payload.script)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Scene '{scene_id}' not found")
    except KeyError:
        raise HTTPException(status_code=404, detail=f"Step '{step_id}' not found in scene '{scene_id}'")


@app.put("/practice/scenes/{scene_id}/steps/{step_id}/notes")
async def practice_update_step_notes(scene_id: str, step_id: str, payload: StepNotesRequest):
    """Update a step's custom notes."""
    try:
        return practice_service.update_step_notes(scene_id, step_id, payload.notes)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Scene '{scene_id}' not found")
    except KeyError:
        raise HTTPException(status_code=404, detail=f"Step '{step_id}' not found in scene '{scene_id}'")


@app.post("/practice/scenes/{scene_id}/steps/{step_id}/recordings")
async def practice_add_recording(scene_id: str, step_id: str, payload: RecordingRequest):
    """Append a new recording to a step."""
    try:
        return practice_service.append_recording(scene_id, step_id, payload.transcript, payload.timestamp)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Scene '{scene_id}' not found")
    except KeyError:
        raise HTTPException(status_code=404, detail=f"Step '{step_id}' not found in scene '{scene_id}'")



if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
