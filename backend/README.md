# AgentCore Demo Backend

FastAPI backend service for AgentCore presentation demo.

## Setup

1. **Install dependencies:**
```bash
pip install -r requirements.txt
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your AWS credentials and configuration
```

3. **Run the server:**
```bash
# Development
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Or use Python directly
python main.py
```

## API Endpoints

- `GET /` - Health check
- `GET /health` - Detailed health status
- `POST /agentcore/connect` - Connect to AgentCore runtime
- `POST /agentcore/authenticate` - Authenticate with AgentCore Identity
- `POST /agentcore/refresh` - Refresh authentication token
- `POST /agentcore/session/{sessionId}/restore` - Restore AgentCore session
- `POST /agentcore/components/{component}/enable` - Enable component
- `POST /agentcore/components/{component}/disable` - Disable component
- `POST /agentcore/policies/configure` - Configure policies/guardrails
- `GET /agentcore/state` - Get current connection state
- `WS /ws` - WebSocket endpoint for real-time communication

## Architecture

- **FastAPI**: Modern Python web framework
- **boto3**: AWS SDK for Python (AgentCore integration)
- **WebSockets**: Real-time bidirectional communication
- **State Management**: Backend state manager mirrors frontend StateService

## Security

- AWS credentials stored server-side (never exposed to browser)
- CORS configured for frontend origins only
- HTTPS enforced for production
- No sensitive data in browser storage
