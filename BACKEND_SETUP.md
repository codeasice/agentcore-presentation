# Backend Setup Guide

## Architecture Overview

The project now uses a **FastAPI Python backend** for secure AWS AgentCore integration, with the JavaScript frontend communicating via HTTP/WebSocket.

### Why Backend?

- **Security:** AWS credentials stored server-side, never exposed to browser (NFR41, NFR45)
- **No CORS Issues:** Backend handles all AWS SDK calls
- **Better SDK Support:** boto3 is more mature for AgentCore
- **Voice Processing:** Python backend enables Whisper STT and TTS libraries

## Quick Start

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your AWS credentials and configuration

# Run backend server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup

```bash
# From project root
npm install
npm run dev
```

Frontend runs on `http://localhost:3000` (Vite dev server)
Backend runs on `http://localhost:8000` (FastAPI)

## Configuration

### Backend Environment Variables

Edit `backend/.env`:

```env
# AWS Configuration
AWS_REGION=us-east-1
AGENTCORE_ENDPOINT=https://bedrock-agentcore.us-east-1.amazonaws.com

# Backend Configuration
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000

# CORS Origins (comma-separated)
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Frontend Configuration

The frontend `AgentCoreService` defaults to `http://localhost:8000`. You can override this:

```javascript
const agentCoreService = new AgentCoreService(scene, stateService, 'http://your-backend-url:8000');
```

## API Endpoints

- `GET /` - Health check
- `GET /health` - Detailed health status
- `POST /agentcore/connect` - Connect to AgentCore runtime
- `POST /agentcore/authenticate` - Authenticate with AgentCore Identity
- `GET /agentcore/state` - Get current connection state
- `WS /ws` - WebSocket endpoint for real-time communication

## Development Workflow

1. **Start Backend First:**
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

2. **Start Frontend:**
   ```bash
   npm run dev
   ```

3. **Test Connection:**
   - Frontend automatically connects to backend on `http://localhost:8000`
   - Check browser console for connection status
   - Check backend logs for AWS SDK activity

## Architecture Files

- **Backend:** `backend/main.py` (FastAPI app)
- **Backend Services:** `backend/services/agentcore_service.py` (AWS integration)
- **Frontend Service:** `src/services/AgentCoreService.js` (HTTP/WebSocket client)

## Security Notes

- ✅ AWS credentials stored in backend `.env` file (never committed)
- ✅ No credentials exposed to browser
- ✅ HTTPS enforced for production
- ✅ CORS configured for frontend origins only

## Next Steps

1. Configure AWS credentials in `backend/.env`
2. Test backend connection: `curl http://localhost:8000/health`
3. Test frontend-backend connection
4. Integrate actual AgentCore API calls in `backend/services/agentcore_service.py`
