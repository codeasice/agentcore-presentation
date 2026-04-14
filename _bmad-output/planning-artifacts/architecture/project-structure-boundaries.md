# Project Structure & Boundaries

### Complete Project Directory Structure

```
agentcore-demo/
├── README.md
├── package.json
├── package-lock.json
├── vite.config.js
├── index.html
├── smoke-test.html
├── .gitignore
├── .env.example
│
├── src/                                    # Source code
│   ├── main.js                            # Application entry point
│   ├── smoke-test-main.js                 # Smoke test entry point
│   │
│   ├── managers/                          # Manager classes (orchestration)
│   │   ├── SceneManager.js                # Scene transitions and navigation
│   │   └── ConfigManager.js               # Configuration loading and caching
│   │
│   ├── services/                          # Service classes (NEW - business logic)
│   │   ├── AgentCoreService.js           # AgentCore integration and session management
│   │   ├── VoiceIOService.js             # Voice input/output handling
│   │   ├── RealtimeService.js            # WebSocket communication
│   │   ├── StateService.js               # Centralized state management
│   │   └── FallbackService.js            # Risk mitigation and fallback activation
│   │
│   ├── scenes/                            # Phaser scene classes
│   │   ├── BaseScene.js                  # Base scene class
│   │   ├── OpeningScene.js                 # Animated intro scene
│   │   ├── ConfigurableScene.js          # Generic configurable scene
│   │   ├── StartScene.js                 # Start screen
│   │   ├── OpenerScene.js                # Opening scene
│   │   ├── AboutScene.js          # Introduction content
│   │   ├── AgentPrimerScene.js           # Agent primer content
│   │   ├── UtopiaScene.js                # Utopia scene
│   │   ├── ProblemScene.js               # Problem scene
│   │   ├── AgentCoreOverviewScene.js     # AgentCore overview
│   │   ├── WorkshopScene.js              # Workshop scene (main demo scene)
│   │   ├── WorldScene.js                 # World testing scene
│   │   ├── ConclusionScene.js            # Conclusion scene
│   │   └── SmokeTestScene.js             # Smoke test scene
│   │
│   ├── ui/                                # Overlay UI components (NEW - DOM overlay)
│   │   ├── CommandDisplay.js             # AgentCore command display
│   │   ├── TeachingMoment.js             # Teaching moment modals
│   │   ├── CodeSnippet.js                # Code snippet display
│   │   ├── ObservabilityPanel.js         # Observability data display (Phase 2)
│   │   └── OverlayManager.js             # Overlay UI orchestration
│   │
│   ├── bridge/                            # Integration bridge (NEW)
│   │   └── GameControlBridge.js          # AgentCore commands → Phaser actions
│   │
│   └── utils/                             # Utility functions (NEW)
│       ├── errorHandler.js               # Centralized error handling
│       ├── precomputedResponses.js       # Pre-computed response data
│       └── constants.js                  # Application constants
│
├── config/                                # Configuration files
│   ├── scenes/                           # Scene configurations
│   │   ├── opening.json
│   │   ├── opener.json
│   │   ├── about.json
│   │   ├── agent-primer.json
│   │   ├── utopia.json
│   │   ├── problem.json
│   │   ├── agentcore-overview.json
│   │   ├── workshop.json
│   │   ├── world.json
│   │   └── conclusion.json
│   │
│   └── services/                         # Service configurations (NEW)
│       ├── agentcore-config.json         # AgentCore connection settings
│       ├── voice-io-config.json          # Voice I/O settings
│       └── fallback-config.json          # Fallback system settings
│
├── public/                                # Static assets
│   ├── assets/
│   │   ├── audio/                        # Audio files
│   │   │   ├── intro-theme.mp3
│   │   │   ├── city-ambient.mp3
│   │   │   └── propeller.mp3
│   │   │
│   │   ├── intro/                        # Intro scene assets
│   │   │   ├── city-background.jpg
│   │   │   ├── balloon.png
│   │   │   └── [other intro assets]
│   │   │
│   │   ├── workshop/                     # Workshop scene assets (NEW)
│   │   │   ├── workshop-background.png
│   │   │   ├── automaton.png
│   │   │   ├── assembly-line.png
│   │   │   └── [workshop assets]
│   │   │
│   │   └── precomputed/                  # Pre-computed responses (NEW)
│   │       ├── runtime-demo.json
│   │       ├── identity-demo.json
│   │       ├── gateway-demo.json
│   │       └── guardrails-demo.json
│   │
│   ├── favicon.png
│   └── loading.png
│
├── dist/                                  # Build output (generated)
│   └── [Vite build output]
│
└── _bmad-output/                          # BMAD methodology files
    ├── analysis/
    ├── planning-artifacts/
    │   ├── prd.md
    │   └── architecture.md
    └── [other BMAD files]
```

### Architectural Boundaries

**API Boundaries:**

**External API Integration:**
- **AgentCore API:** `AgentCoreService` → AWS SDK → AgentCore Runtime
  - Endpoint: AgentCore Runtime (via WebSocket or HTTP)
  - Authentication: AWS credentials/IAM roles
  - Data format: JSON payloads, streaming responses

**Internal Service Boundaries:**
- **Service Layer:** All services in `src/services/` communicate via Phaser events
- **Manager Layer:** Managers in `src/managers/` orchestrate services and scenes
- **Scene Layer:** Scenes in `src/scenes/` consume services via events

**Component Boundaries:**

**Frontend Component Communication:**
- **Phaser Events:** Primary communication mechanism between components
  - Services emit events: `agentcore:response-received`
  - Scenes listen for events: `this.events.on('agentcore:response-received')`
  - UI components listen for events: DOM event listeners

**State Management Boundaries:**
- **StateService:** Centralized state management
  - Services update state via `StateService.updateState()`
  - Components read state via `StateService.getState()`
  - State changes emit events: `state:updated`

**Service Communication Patterns:**
- **Event-Driven:** Services communicate via Phaser events (no direct service-to-service calls)
- **State-Driven:** Services read/write state via StateService
- **Example:** `VoiceIOService` emits `voice:command-heard` → `AgentCoreService` listens → processes command

**Data Boundaries:**

**No Database:**
- Client-server architecture: FastAPI Python backend + JavaScript frontend
- No persistent data storage
- State is ephemeral (lost on page refresh)

**Configuration Data:**
- JSON configuration files in `config/` directory
- Loaded via `ConfigManager` at runtime
- Cached in memory

**Pre-Computed Data:**
- Pre-computed responses in `public/assets/precomputed/`
- Loaded as JSON files
- Used for fallback scenarios

### Requirements to Structure Mapping

**FR Category: Agent Character Interaction (FR1-10)**
- **Components:**
  - `src/services/VoiceIOService.js` (FR1-2, FR4, FR7-8)
  - `src/services/AgentCoreService.js` (FR3, FR5-6)
  - `src/ui/CommandDisplay.js` (FR9-10)
- **Scenes:** `src/scenes/WorkshopScene.js` (character display)
- **Config:** `config/services/voice-io-config.json`

**FR Category: Component Demonstrations (FR11-20)**
- **Components:**
  - `src/services/AgentCoreService.js` (FR11-17, FR20)
  - `src/bridge/GameControlBridge.js` (FR18-19)
- **Scenes:** `src/scenes/WorkshopScene.js` (demo execution)
- **Config:** `config/services/agentcore-config.json`

**FR Category: Presentation Control & Navigation (FR21-29)**
- **Components:**
  - `src/managers/SceneManager.js` (FR21-22, FR27-28)
  - `src/services/StateService.js` (FR23-25, FR29)
  - `src/services/FallbackService.js` (FR26)
- **Scenes:** All scenes (navigation support)

**FR Category: Visual Presentation & Environment (FR30-38)**
- **Components:**
  - `src/scenes/WorkshopScene.js` (FR30, FR34-35)
  - `src/scenes/OpeningScene.js` (FR31)
  - `src/scenes/UtopiaScene.js` (FR32)
  - `src/scenes/ProblemScene.js` (FR33)
  - `src/scenes/WorldScene.js` (FR36)
  - Phaser rendering system (FR37-38)
- **Assets:** `public/assets/workshop/`, `public/assets/intro/`

**FR Category: Code & Command Display (FR39-45)**
- **Components:**
  - `src/ui/CommandDisplay.js` (FR39, FR41-42)
  - `src/ui/TeachingMoment.js` (FR40, FR45)
  - `src/ui/CodeSnippet.js` (FR40)
  - `src/ui/ObservabilityPanel.js` (FR44 - Phase 2)
- **Config:** `config/services/agentcore-config.json` (FR43)

**FR Category: Risk Mitigation & Reliability (FR46-55)**
- **Components:**
  - `src/services/FallbackService.js` (FR46-47, FR49, FR53-54)
  - `src/services/RealtimeService.js` (FR48, FR50)
  - `src/services/StateService.js` (FR51-52, FR55)
- **Assets:** `public/assets/precomputed/` (pre-computed responses)

**FR Category: AgentCore Integration (FR56-63)**
- **Components:**
  - `src/services/AgentCoreService.js` (FR56-63)
  - `src/services/RealtimeService.js` (FR56-58)
  - `src/bridge/GameControlBridge.js` (FR61)
- **Config:** `config/services/agentcore-config.json`

**FR Category: Audience Engagement Phase 2 (FR64-68)**
- **Components:**
  - `src/services/AgentCoreService.js` (FR64-65, FR68)
  - `src/services/StateService.js` (FR66-67)
- **Note:** Phase 2 feature, structure may be extended

**Cross-Cutting Concerns:**

**Error Handling:**
- **Components:** `src/utils/errorHandler.js` (centralized error handling)
- **Services:** All services use error handler
- **Pattern:** Errors emit `error:occurred` event

**State Management:**
- **Component:** `src/services/StateService.js` (centralized state)
- **Usage:** All services and scenes access state via StateService
- **Pattern:** Immutable state updates, event notifications

**Real-Time Communication:**
- **Component:** `src/services/RealtimeService.js` (WebSocket management)
- **Usage:** `AgentCoreService` uses `RealtimeService` for communication
- **Pattern:** Service-to-service via dependency injection

### Integration Points

**Internal Communication:**

**Service → Scene Communication:**
- **Pattern:** Phaser events
- **Example:** `AgentCoreService` emits `agentcore:response-received` → `WorkshopScene` listens and updates UI

**Service → Service Communication:**
- **Pattern:** Phaser events (preferred) or direct dependency injection
- **Example:** `VoiceIOService` emits `voice:command-heard` → `AgentCoreService` processes command

**Manager → Service Communication:**
- **Pattern:** Direct method calls (managers orchestrate services)
- **Example:** `SceneManager` calls `StateService.getState()` to check presentation state

**UI → Service Communication:**
- **Pattern:** DOM events or Phaser events
- **Example:** Command input UI emits DOM event → `VoiceIOService` processes

**External Integrations:**

**AgentCore Runtime:**
- **Integration Point:** `src/services/AgentCoreService.js`
- **Communication:** WebSocket via `RealtimeService` or AWS SDK HTTP
- **Authentication:** AWS credentials/IAM roles
- **Data Format:** JSON payloads, streaming responses

**Web Speech API:**
- **Integration Point:** `src/services/VoiceIOService.js`
- **Communication:** Browser-native APIs (`SpeechRecognition`, `speechSynthesis`)
- **Authentication:** None (browser-native)
- **Data Format:** Audio streams, text strings

**Data Flow:**

**Command Flow:**
1. User input (voice/typed) → `VoiceIOService`
2. `VoiceIOService` → emits `voice:command-heard` event
3. `AgentCoreService` → receives event, sends to AgentCore
4. AgentCore → processes command, returns response
5. `AgentCoreService` → emits `agentcore:response-received` event
6. `GameControlBridge` → receives event, translates to Phaser actions
7. Phaser scene → updates game world
8. `OverlayManager` → displays command/response in UI

**State Flow:**
1. Service updates state → `StateService.updateState()`
2. `StateService` → creates immutable state copy
3. `StateService` → emits `state:updated` event
4. Components → receive event, read state via `StateService.getState()`
5. Components → update UI/game world based on state

**Error Flow:**
1. Error occurs → `errorHandler.handleError()`
2. `errorHandler` → creates error object, logs error
3. `errorHandler` → emits `error:occurred` event
4. `FallbackService` → receives event, checks if fallback needed
5. `FallbackService` → activates appropriate fallback layer
6. UI → displays error/fallback status

### File Organization Patterns

**Configuration Files:**
- **Location:** `config/` directory
- **Structure:**
  - `config/scenes/` - Scene configurations (existing)
  - `config/services/` - Service configurations (new)
- **Naming:** kebab-case (e.g., `agentcore-config.json`)
- **Format:** JSON files
- **Loading:** Via `ConfigManager.loadConfig()`

**Source Organization:**
- **Managers:** `src/managers/` - Orchestration classes
- **Services:** `src/services/` - Business logic classes
- **Scenes:** `src/scenes/` - Phaser scene classes
- **UI:** `src/ui/` - DOM overlay components
- **Bridge:** `src/bridge/` - Integration bridge classes
- **Utils:** `src/utils/` - Utility functions

**Test Organization:**
- **Location:** Not currently implemented (future consideration)
- **Pattern:** Would follow structure: `tests/services/`, `tests/scenes/`, etc.

**Asset Organization:**
- **Location:** `public/assets/`
- **Structure:**
  - `public/assets/audio/` - Audio files
  - `public/assets/{scene-name}/` - Scene-specific assets
  - `public/assets/precomputed/` - Pre-computed response data
- **Loading:** Via Phaser loader or fetch API

### Development Workflow Integration

**Development Server Structure:**
- **Entry Point:** `index.html` → `src/main.js`
- **Dev Server:** Vite dev server on port 3000
- **Hot Reload:** Enabled for all source files
- **Asset Serving:** `public/` directory served directly

**Build Process Structure:**
- **Build Command:** `npm run build`
- **Output:** `dist/` directory
- **Optimization:** Vite handles minification, bundling, asset optimization
- **Static Assets:** Copied from `public/` to `dist/`

**Deployment Structure:**
- **Deployment Target:** Frontend: Static hosting (Netlify, Vercel, S3+CloudFront), Backend: Python hosting (AWS Lambda, EC2, or similar)
- **Deployment Files:** Contents of `dist/` directory
- **Backend Server:** FastAPI Python backend (port 8000) handles AWS integration
- **Frontend:** Static files served by Vite dev server (port 3000) or static hosting
- **HTTPS Required:** For WebSocket connections in production

