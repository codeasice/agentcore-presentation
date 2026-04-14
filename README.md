# AgentCore Presentation - Interactive Steampunk Game

An interactive, web-based presentation for the AgentCore conference talk, built with Phaser JS.

## Features

- **Web-based:** Runs in any modern browser, no installation needed
- **Interactive:** Voice-controlled agent character in steampunk game world
- **Scriptable Scenes:** JSON/YAML configuration for easy editing
- **Beautiful Animations:** Steampunk-themed visuals and smooth transitions
- **AgentCore Integration:** Live demonstrations of AgentCore components

## Project Structure

```
agentcore-demo/
├── backend/                    # FastAPI Python backend
│   ├── main.py                # FastAPI application
│   ├── services/              # Backend services
│   │   ├── agentcore_service.py  # AgentCore integration
│   │   └── state_manager.py      # Backend state management
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example          # Environment configuration template
│   └── README.md             # Backend documentation
├── src/                       # Frontend source code
│   ├── main.js               # Game initialization
│   ├── scenes/               # Scene classes
│   │   ├── BaseScene.js      # Base scene with common features
│   │   └── IntroScene.js     # Animated intro scene
│   ├── managers/             # Manager classes
│   │   ├── SceneManager.js   # Scene transitions and control
│   │   └── ConfigManager.js  # Configuration loading
│   └── services/             # Frontend services
│       ├── StateService.js   # Frontend state management
│       └── AgentCoreService.js  # AgentCore API client
├── config/
│   ├── scenes/               # Scene configuration files (JSON)
│   │   └── intro.json        # Intro scene config
│   └── services/             # Service configuration files
├── public/                    # Static assets
│   └── assets/               # Game assets
│       ├── intro/            # Intro scene assets
│       ├── audio/            # Music and sound effects
│       └── ...               # Other scene assets
├── index.html                # Main HTML file
├── package.json              # Frontend dependencies
├── vite.config.js            # Vite configuration
├── BACKEND_SETUP.md          # Detailed backend setup guide
└── README.md                 # This file
```

## Getting Started

### Prerequisites

**Frontend:**
- Node.js (v16 or higher)
- npm or yarn

**Backend:**
- Python 3.9 or higher
- pip (Python package manager)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd agentcore-demo
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Setup backend:**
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

   # Install Python dependencies
   pip install -r requirements.txt

   # Configure environment
   copy .env.example .env  # Windows
   # or
   cp .env.example .env    # Linux/Mac

   # Edit .env with your AWS credentials and configuration
   # See backend/.env.example for required variables
   ```

### Running the Application

**The application requires both frontend and backend to be running.**

#### Option 1: Run Both Separately (Recommended for Development)

**Terminal 1 - Start Backend:**
```bash
cd backend

# Activate virtual environment if not already active
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate

# Run backend server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at `http://localhost:8000`

**Terminal 2 - Start Frontend:**
```bash
# From project root
npm run dev
```

Frontend will open in your browser at `http://localhost:3000`

#### Option 2: Quick Start Scripts

You can create scripts to run both simultaneously. For example, on Windows:

**`start-dev.bat`** (create in project root):
```batch
@echo off
start "Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload"
timeout /t 3
start "Frontend" cmd /k "npm run dev"
```

**Linux/Mac** - Create `start-dev.sh`:
```bash
#!/bin/bash
cd backend
source venv/bin/activate
uvicorn main:app --reload &
cd ..
npm run dev
```

### Verify Setup

1. **Check backend health:**
   ```bash
   curl http://localhost:8000/health
   ```
   Should return: `{"status":"healthy",...}`

2. **Check frontend:**
   - Open `http://localhost:3000` in browser
   - Check browser console for connection status
   - Should see "WebSocket connected" when backend is running

### Troubleshooting

**Backend won't start:**
- Ensure Python virtual environment is activated
- Check that all dependencies are installed: `pip install -r requirements.txt`
- Verify `.env` file exists and has correct AWS configuration

**Frontend can't connect to backend:**
- Ensure backend is running on port 8000
- Check CORS settings in `backend/.env` (CORS_ORIGINS)
- Verify backend URL in frontend code (default: `http://localhost:8000`)

**Port already in use:**
- Backend: Change `BACKEND_PORT` in `backend/.env` or use `--port` flag
- Frontend: Vite will automatically use next available port

### Building for Production

Build the presentation:
```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment.

### Preview Production Build

Preview the production build:
```bash
npm run preview
```

## Scene System

All scenes support common features:
- Mouse/Button/Clicker control
- Animations (GIFs, sprites, tweens)
- Camera controls (pan, zoom, follow)
- Visual effects (blur, lighting)
- Text/Modal system
- Audio system (music, SFX, voice)
- Cutscenes
- AI command control

### Creating a New Scene

1. Create a new scene class in `src/scenes/`:
   ```javascript
   import { BaseScene } from './BaseScene';

   export class MyScene extends BaseScene {
       constructor() {
           super({ sceneId: 'MyScene' });
       }

       preload() {
           // Load assets
       }

       create() {
           // Setup scene
           this.setupBackground();
           this.setupControls();
       }
   }
   ```

2. Create a configuration file in `config/scenes/my-scene.json`

3. Register the scene in `src/main.js`:
   ```javascript
   import { MyScene } from './scenes/MyScene';

   // Add to scene array
   scene: [
       IntroScene,
       MyScene
   ]
   ```

4. Add to scene order in `SceneManager.js`:
   ```javascript
   this.sceneOrder = [
       'IntroScene',
       'MyScene',
       // ...
   ];
   ```

## Configuration

Scenes are configured via JSON files in `config/scenes/`. See `config/scenes/intro.json` for an example.

## Layering / Depth (draw order)

Phaser uses a numeric **depth** (a.k.a. z-index) to decide draw order:

- **Lower depth renders behind** higher depth
- **Higher depth renders on top**
- **Negative depths are valid** and simply mean “behind depth 0”
- If two objects have the **same depth**, Phaser will usually render them in **creation order** (so keep depths distinct for reliable layering)

### IntroScene layer guide (common defaults)

These are the main “layers” used by `src/scenes/IntroScene.js` and `config/scenes/intro.json`:

- **Furthest back**
  - **Camera background color** (not a sprite; just fill)
  - **Background image** (`background.depth`, typically `0`)
- **Midground**
  - **Clouds** (`cityElements.clouds.depth`, default `0.5`)
  - **Vehicles / People / Robots** (`cityElements.*.depth`, default `1`)
  - **Background smoke emitters** (`background.smoke.sources[*].depth`, currently `1` in `intro.json`)
  - **Details (e.g., billboard)** (`details.*.depth`, billboard default `2`)
  - **Lamppost occluders** (`details.lampposts.depth`, default `3`)
- **Foreground occlusion**
  - **Foreground layers** (`foregroundLayers[*].depth`, default `5`)
- **Front-most (hero elements)**
  - **Balloon** (`balloon.depth`, currently `10`)
  - **Propellers** (defaults near `11`)
  - **Basket / You** (currently `12`)
  - **Title text** (currently `13`)

Practical rule: to put something **behind** the foreground, give it a depth **less than** the foreground layer (e.g. `< 5`). To put something **in front**, give it a depth **greater than** the foreground layer (e.g. `> 5`).

### Scene Configuration Structure

```json
{
  "sceneId": "SceneName",
  "sceneType": "static|video|interactive|teaching",
  "background": {
    "image": "path/to/image.jpg",
    "music": "path/to/music.mp3",
    "volume": 0.7
  },
  "controls": {
    "clickToAdvance": true,
    "keyboardShortcuts": ["SPACE", "ENTER"],
    "autoAdvance": false
  }
}
```

## Controls

- **Click anywhere** - Advance to next scene/step
- **SPACE** - Advance
- **ENTER** - Advance (clicker support)
- **LEFT Arrow** - Previous scene
- **RIGHT Arrow** - Next scene
- **ESC** - Close modal

## Asset Organization

```
assets/
├── intro/              # Intro scene assets
│   ├── city-background.jpg
│   ├── balloon.png
│   ├── basket.png
│   └── ...
├── audio/              # Audio files
│   ├── intro-theme.mp3
│   ├── city-ambient.mp3
│   └── ...
└── [scene-name]/       # Other scene assets
```

## Development Tips

1. **Scene Configuration:** Edit JSON files to modify scenes without code changes
2. **Asset Loading:** Place assets in `public/assets/` for Vite to serve them
3. **Debugging:** Use browser DevTools console for debugging
4. **Performance:** Monitor FPS in Phaser debug mode (enable in config)

## Deployment

### Frontend Deployment

The built files in `dist/` can be deployed to any static hosting service:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Any web server

**Build for production:**
```bash
npm run build
```

### Backend Deployment

The backend can be deployed to:
- AWS Lambda (serverless)
- AWS EC2
- Heroku
- Railway
- Any Python hosting service

**Important:** Update frontend `AgentCoreService` backend URL for production:
```javascript
const agentCoreService = new AgentCoreService(
  scene,
  stateService,
  'https://your-backend-url.com'  // Production backend URL
);
```

### Local Network

For presentation use:
1. Build the frontend: `npm run build`
2. Run backend on accessible IP: `uvicorn main:app --host 0.0.0.0 --port 8000`
3. Serve the `dist/` folder on your local network
4. Access via IP address (e.g., `http://192.168.1.100:8080`)
5. Update frontend backend URL to match backend IP

## Architecture

This project uses a **client-server architecture**:

- **Frontend:** JavaScript/Phaser game engine (runs in browser)
- **Backend:** FastAPI Python service (handles AWS AgentCore integration)

**Why Backend?**
- Secure AWS credential management (never exposed to browser)
- No CORS issues with AWS services
- Better SDK support (boto3 for Python)
- Enables voice processing (Whisper STT, TTS libraries)

See `BACKEND_SETUP.md` for detailed backend architecture documentation.

## Google OAuth: Adding Test Users

While the Google OAuth consent screen is in **Testing** publishing status (the default before Google verification), only explicitly listed test users can sign in. To add a new tester:

1. Open the [Google Cloud OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent) for the project.
2. Scroll down to the **Test users** section and click **+ Add users**.
3. Enter the Gmail address (or Google Workspace email) of each person who needs access.
4. Click **Save**. The new user can sign in immediately — no deploy or restart needed.

> **Limit:** Google allows up to 100 test users while the app is in Testing mode. If you need unrestricted access, submit the app for verification from the same page.

## Next Steps

1. **Setup backend:** Follow backend setup instructions above
2. **Configure AWS:** Add credentials to `backend/.env`
3. **Test connection:** Verify frontend-backend communication
4. Generate mockup images using prompts in `_bmad-output/analysis/mockup-image-prompts.md`
5. Add assets to `public/assets/`
6. Create additional scenes as needed
7. Integrate AgentCore API (backend handles this)
8. Add voice input/output (backend will handle this)
9. Test and iterate

## Resources

- [Phaser 3 Documentation](https://photonstorm.github.io/phaser3-docs/)
- [Vite Documentation](https://vitejs.dev/)
- Scene system design: `_bmad-output/analysis/scene-system-design.md`
- Intro scene design: `_bmad-output/analysis/intro-scene-design.md`

## License

MIT
