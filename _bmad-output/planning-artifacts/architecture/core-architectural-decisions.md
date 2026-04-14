# Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
1. Real-Time Communication Architecture - Native WebSocket API
2. AgentCore Integration Architecture - AWS SDK for JavaScript v3
3. Voice I/O Architecture - Web Speech API with typed fallback
4. Overlay UI Architecture - DOM overlay on Phaser canvas
5. State Management Approach - Manager pattern + Service classes
6. Error Handling & Fallback Strategy - Multi-layer fallback system

**Important Decisions (Shape Architecture):**
- All critical decisions also shape the architecture significantly
- No additional important decisions identified beyond critical ones

**Deferred Decisions (Post-MVP):**
- Advanced voice I/O features (cloud STT/TTS fallback) - Phase 2 if time permits
- Multi-player coordination architecture - Phase 2 if time permits
- Advanced physics engine integration - Phase 3 if time permits

### Real-Time Communication Architecture

**Decision:** Native WebSocket API

**Version:** Browser-native WebSocket API (no external library)

**Rationale:**
- Full bidirectional communication support (client ↔ server)
- Low latency for real-time agent responses
- No external dependencies (browser-native)
- Efficient connection management
- Supports reconnection logic for reliability
- Works seamlessly with AgentCore runtime

**Affects:**
- Real-Time Communication Layer component
- AgentCore Integration Layer
- Game Control Bridge
- Error handling and reconnection logic

**Implementation Notes:**
- Use native `WebSocket` API
- Implement connection state management
- Handle reconnection with exponential backoff
- Support graceful degradation to HTTP polling if WebSocket fails

### AgentCore Integration Architecture

**Decision:** FastAPI Python Backend with boto3 + JavaScript Frontend

**Architecture:**
- **Backend:** FastAPI Python service using boto3 for AWS AgentCore integration
- **Frontend:** JavaScript service communicating with backend via HTTP/WebSocket
- **Communication:** REST API endpoints + WebSocket for real-time updates

**Rationale:**
- **Security:** AWS credentials stored server-side, never exposed to browser (NFR41, NFR45)
- **No CORS Issues:** Backend handles all AWS SDK calls, no browser CORS restrictions
- **Better SDK Support:** boto3 is more mature and better documented for AgentCore
- **Voice Processing:** Python backend enables Whisper STT and TTS libraries (pyttsx3/ElevenLabs)
- **Clean Separation:** Frontend focuses on presentation, backend handles AWS integration
- **Production-Ready:** Standard client-server architecture with proper security boundaries

**Affects:**
- AgentCore Integration Layer component (now split: frontend service + backend service)
- Authentication and identity management (backend handles securely)
- Session state management (synchronized between frontend and backend)
- Command execution and response handling (via backend API)

**Implementation Notes:**
- **Backend:** FastAPI with boto3 (`backend/services/agentcore_service.py`)
- **Frontend:** JavaScript service (`src/services/AgentCoreService.js`) communicates with backend
- **API Endpoints:** `/agentcore/connect`, `/agentcore/authenticate`, `/agentcore/state`
- **WebSocket:** `/ws` endpoint for real-time state synchronization
- **Credentials:** Managed server-side via environment variables or IAM roles
- **Session Management:** Backend creates and manages `runtimeSessionId`

### Voice I/O Architecture

**Decision:** Web Speech API (with typed fallback mandatory)

**Version:** Browser-native Web Speech API (SpeechRecognition and SpeechSynthesis)

**Rationale:**
- Browser-native, no external dependencies or API costs
- Works offline for TTS (STT may require network)
- Chrome-focused project aligns with Web Speech API support
- Typed fallback is mandatory per PRD requirements
- Simple integration with existing JavaScript codebase
- No additional infrastructure needed

**Affects:**
- Voice I/O Service Layer component
- Command input system
- Agent response audio output
- Fallback system implementation

**Implementation Notes:**
- Use `window.SpeechRecognition` or `window.webkitSpeechRecognition` for STT
- Use `window.speechSynthesis` for TTS
- Implement typed command fallback as primary reliability mechanism
- Handle browser compatibility checks
- Display what command was heard for presenter verification

### Overlay UI Architecture

**Decision:** DOM overlay on Phaser canvas with custom CSS components (steampunk hardware interface aesthetic)

**Version:** Native HTML/CSS/JavaScript (no UI framework required), minimal/CSS-only design system

**Rationale:**
- Full HTML/CSS capabilities for code display and syntax highlighting
- Easier to style and maintain than Phaser UI system
- Can leverage existing web UI libraries (e.g., syntax highlighters)
- Phaser canvas remains untouched for game rendering
- Standard web UI patterns familiar to developers
- Better accessibility and text rendering for code display
- Custom steampunk styling aligns with presentation aesthetic
- AI-generated background images enhance visual realism

**UX Design Integration:**
- **7 Custom Components**: OverlayManager, CommandDisplay, CommandInput, ProcessingIndicator, TeachingMoment, CodeSnippet, StatusGauge
- **Steampunk Aesthetic**: Brass/copper hardware panels with AI-generated background images
- **Design Tokens**: Color palette (Brass #B8860B, Gold #FFD700, Copper #B87333), typography (Victorian-inspired, 16-18px body), spacing (8px base unit)
- **Responsive Strategy**: Desktop-first, scales proportionally with viewport, maintains 16:9 Phaser canvas aspect ratio
- **Accessibility**: WCAG AA compliance, semantic HTML, ARIA labels, keyboard navigation, screen reader support

**Affects:**
- Overlay UI System component
- Code & Command Display functionality
- Teaching moment modals
- Observability data display
- All 7 custom overlay components

**Component Architecture:**
- **OverlayManager**: Foundation component managing positioning, z-index, lifecycle, event coordination
- **CommandDisplay**: Displays AgentCore commands with status (brass panel background, text overlay)
- **CommandInput**: Voice/typed input with hardware panel styling (microphone button, text field)
- **ProcessingIndicator**: Rotating circular indicator (Direction 3 style, gold/orange) appearing when processing >2 seconds
- **TeachingMoment**: Modal-style overlays with explanatory content and code snippets (CRT backgrounds)
- **CodeSnippet**: Code display on CRT monitor backgrounds (AI-generated images, green monospace text)
- **StatusGauge**: Gauge-style indicators for component status (overlaid on AI-generated gauge images)

**Implementation Notes:**
- Create DOM elements positioned absolutely over Phaser canvas (via OverlayManager)
- Use z-index management to ensure overlay appears above game (managed by OverlayManager)
- Handle event propagation (prevent game interactions when overlay visible)
- Use CSS for styling and animations (custom CSS with design tokens)
- AI-generated background images applied via CSS background-image
- Vanilla JavaScript modules for component behavior (no framework dependencies)
- Event-driven communication via Phaser events for component updates
- Focus management for modals (focus traps, ESC to close, keyboard navigation)

### State Management Architecture

**Decision:** Manager pattern + Service classes

**Version:** Extend existing pattern (no new framework)

**Rationale:**
- Maintains consistency with existing architecture (SceneManager, ConfigManager)
- Service classes handle business logic and state
- Manager classes handle orchestration and coordination
- Follows established patterns in codebase
- No additional state management library needed
- Clear separation of concerns

**Affects:**
- All new components (AgentCore, Voice I/O, Real-time communication)
- State synchronization between components
- Session management
- Error state handling

**Implementation Notes:**
- Create new service classes in `src/services/` directory:
  - `AgentCoreService.js` - AgentCore integration and session management
  - `VoiceIOService.js` - Voice input/output handling
  - `StateService.js` - Centralized state management
  - `RealtimeService.js` - WebSocket communication
- Extend existing manager pattern for orchestration
- Use Phaser events for cross-component communication
- Maintain state in service classes, expose via getters/setters

### Error Handling & Fallback Strategy

**Decision:** Multi-layer fallback system

**Version:** Custom implementation following PRD requirements

**Rationale:**
- Aligns with PRD risk mitigation requirements
- Ensures presentation reliability (zero critical failures)
- Provides graceful degradation at each layer
- Maintains presenter confidence through seamless fallbacks

**Affects:**
- All live components (AgentCore, Voice I/O, Real-time communication)
- Presentation flow management
- User experience during failures
- Risk mitigation system

**Implementation Notes:**
- **Layer 1:** Pre-computed responses for critical component demos
- **Layer 2:** Timeout handling with automatic fallback activation (<10s threshold)
- **Layer 3:** Offline mode with static command display
- **Layer 4:** Recorded backup video (worst case scenario)
- Implement fallback activation logic in StateService
- Log all fallback activations for post-presentation analysis

### Decision Impact Analysis

**Implementation Sequence:**

1. **Foundation Layer:**
   - StateService (centralized state management)
   - Error handling infrastructure

2. **Integration Layer:**
   - AgentCoreService (AWS SDK integration)
   - RealtimeService (WebSocket communication)

3. **User Interface Layer:**
   - VoiceIOService (Web Speech API)
   - Overlay UI System (DOM overlay)

4. **Orchestration Layer:**
   - Extend SceneManager for new components
   - Game Control Bridge (AgentCore → Phaser actions)

5. **Risk Mitigation Layer:**
   - Pre-computation system
   - Fallback activation logic
   - Backup system integration

**Cross-Component Dependencies:**

- **AgentCoreService** depends on **RealtimeService** for WebSocket communication
- **Game Control Bridge** depends on **AgentCoreService** for agent commands
- **Overlay UI** depends on **StateService** for displaying agent state
- **VoiceIOService** feeds commands to **AgentCoreService**
- **Error Handling** monitors all services and activates fallbacks
- **StateService** coordinates state across all components
