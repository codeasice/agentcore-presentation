# Requirements Inventory

### Functional Requirements

FR1: Presenter can issue commands to the agent character via voice input
FR2: Presenter can issue commands to the agent character via typed input
FR3: Agent character can respond to commands with visible actions in the game world
FR4: Agent character can speak responses with audio output
FR5: Agent character can display text responses visually
FR6: Agent character can perform basic animations (stand, move, gesture)
FR7: Agent character can describe the audience using camera input (if time permits)
FR8: Agent character can synchronize mouth movements with speech (if time permits)
FR9: System can display what command the agent character heard or received
FR10: System can show when the agent character is processing a command
FR11: System can demonstrate AgentCore Runtime component activation
FR12: System can demonstrate AgentCore Identity component authentication
FR13: System can demonstrate AgentCore Gateway/Tools component connection
FR14: System can demonstrate AgentCore Guardrails component safety mechanisms
FR15: System can demonstrate AgentCore Memory component (Phase 2, if time permits)
FR16: System can demonstrate AgentCore Observability component (Phase 2, if time permits)
FR17: System can demonstrate AgentCore Browser/Code Interpreter tools (Phase 2, if time permits)
FR18: System can show visual feedback when each component is activated
FR19: System can show visual feedback when each component fails or is disabled
FR20: System can demonstrate component interactions and dependencies
FR21: Presenter can start the presentation
FR22: Presenter can navigate between presentation scenes
FR23: Presenter can control the pace of component demonstrations
FR24: Presenter can pause or resume the presentation
FR25: Presenter can skip to specific component demonstrations
FR26: Presenter can activate backup systems when needed
FR27: System can transition between presentation scenes smoothly
FR28: System can manage presentation timing and flow
FR29: Presenter can recover from errors and continue the presentation
FR30: System can display a steampunk-themed workshop environment
FR31: System can display an animated introduction scene
FR32: System can display a utopia scene showing automatons serving humans
FR33: System can display a problem scene showing broken robots and failures
FR34: System can display assembly line and conveyor belt elements
FR35: System can display a trash heap of broken robots
FR36: System can display a world testing environment (Phase 2, if time permits)
FR37: System can render smooth animations and visual effects
FR38: System can display visual elements that support the presentation narrative
FR39: System can display AgentCore commands in a visible overlay
FR40: System can display code snippets and prompts in teaching moments
FR41: System can show what commands are being executed
FR42: System can display command execution results
FR43: System can show AgentCore configuration and setup information
FR44: System can display observability data and monitoring information (Phase 2, if time permits)
FR45: System can present teaching moments with explanatory content
FR46: System can activate pre-computed responses when agent is slow
FR47: System can handle timeout scenarios gracefully
FR48: System can switch to backup network connection (hotspot)
FR49: System can display static command information when agent fails
FR50: System can recover from network connectivity issues
FR51: System can handle agent response failures without crashing
FR52: System can provide visual feedback during processing delays
FR53: System can activate recorded backup content when needed
FR54: System can operate in offline mode with pre-computed responses
FR55: System can skip or reset failed demonstrations
FR56: System can connect to AgentCore runtime
FR57: System can send commands to AgentCore agent
FR58: System can receive responses from AgentCore agent
FR59: System can manage AgentCore session state
FR60: System can handle AgentCore authentication and identity
FR61: System can connect AgentCore tools to game world actions
FR62: System can configure AgentCore policies and guardrails
FR63: System can enable and disable AgentCore components programmatically
FR64: Audience members can join the presentation via URL
FR65: System can authenticate and approve audience participants
FR66: Audience participants can interact with their own automatons
FR67: System can coordinate multiple participant interactions
FR68: Audience participants can test guardrails and safety mechanisms

### NonFunctional Requirements

NFR1: Agent character must provide first response indication within 2 seconds of command receipt
NFR2: Agent character must complete full response (including game world action) within 10 seconds of command receipt
NFR3: System must display progressive feedback ("thinking" indicator, partial responses) when response time exceeds 2 seconds
NFR4: System must handle timeout scenarios gracefully with fallback responses when total response time exceeds 10 seconds
NFR5: Game world must maintain frame rate of at least 30 frames per second during all presentation scenes
NFR6: Scene transitions must complete within 1 second without visible stuttering
NFR7: Animations must play smoothly without frame drops that distract from presentation content
NFR8: System must operate with CPU usage below 80% during normal presentation operation
NFR9: System must operate with memory usage below 4GB during normal presentation operation
NFR10: System must optimize resource usage to prevent system overload that could impact presentation delivery
NFR11: Real-time agent communication must handle network latency up to 500ms without degrading user experience
NFR12: System must gracefully handle network interruptions and resume operation when connectivity is restored
NFR13: System must successfully connect to AgentCore runtime with connection establishment within 5 seconds
NFR14: System must maintain stable connection to AgentCore runtime throughout the 50-60 minute presentation
NFR15: System must handle AgentCore authentication and identity verification reliably
NFR16: System must support reconnection to AgentCore runtime if connection is lost during presentation
NFR17: Speech-to-text system must accurately recognize expected presentation commands with at least 90% accuracy
NFR18: Text-to-speech system must generate natural-sounding audio output without noticeable delays
NFR19: Voice I/O integration must provide typed command fallback that works reliably when voice input fails
NFR20: System must display what command was heard/received to allow presenter verification
NFR21: Real-time communication layer must support bidirectional communication between game world and AgentCore agent
NFR22: System must handle real-time command execution with minimal latency between command and game world response
NFR23: Real-time communication must support graceful degradation when network conditions are poor
NFR24: System must work reliably in Chrome browser (latest stable version)
NFR25: System must support WebSocket or Server-Sent Events for real-time communication
NFR26: System must support WebRTC/getUserMedia for camera input (Phase 2, if time permits)
NFR27: System must achieve zero critical failures during the 50-60 minute presentation
NFR28: All 4 core component demonstrations must execute successfully during presentation
NFR29: System must recover gracefully from minor failures without interrupting presentation flow
NFR30: System must provide visual feedback when errors occur to allow presenter awareness
NFR31: System must activate pre-computed responses automatically when agent response time exceeds thresholds
NFR32: System must switch to backup systems (hotspot, offline mode, recorded content) seamlessly when primary systems fail
NFR33: System must allow presenter to skip or reset failed demonstrations without restarting entire presentation
NFR34: System must log errors and failures for post-presentation analysis without disrupting presentation
NFR35: System must have recorded backup video available for worst-case failure scenarios
NFR36: System must support hotspot network backup when primary WiFi connection fails
NFR37: System must support offline mode with pre-computed responses when network connectivity is unavailable
NFR38: System must provide static command display fallback when agent integration fails
NFR39: System must maintain presentation state during scene transitions without data loss
NFR40: System must handle browser refresh gracefully (though state may be lost, system must restart cleanly)
NFR41: System must securely handle AgentCore authentication credentials
NFR42: System must validate presenter identity through AgentCore Identity component
NFR43: System must prevent unauthorized access to presentation controls during live demonstration
NFR44: System must use HTTPS for all network communications with AgentCore
NFR45: System must not store sensitive authentication data in browser storage
NFR46: System must handle authentication token expiration and refresh gracefully

### Additional Requirements

**Architecture Technical Requirements:**
- No starter template needed - brownfield project extending existing Phaser 3.80.1 + Vite 5.0.0 codebase
- Must extend existing scene-based architecture with manager pattern (SceneManager, ConfigManager)
- Must implement 7 architectural components:
  1. AgentCore Integration Layer (AgentCoreService) - AWS SDK for JavaScript v3
  2. Real-Time Communication Layer (RealtimeService) - Native WebSocket API
  3. Voice I/O Service Layer (VoiceIOService) - Web Speech API with typed fallback
  4. Overlay UI System (OverlayManager + 7 custom components) - DOM overlay on Phaser canvas
  5. Risk Mitigation System (FallbackService) - Pre-computation, fallbacks, backups
  6. Game Control Bridge (GameControlBridge) - AgentCore commands → Phaser actions
  7. State Management (StateService) - Centralized state management
- Must follow existing patterns: Manager pattern, Service classes, Event-driven communication via Phaser events
- Must use Chrome-focused browser support (latest stable version)
- Must support static hosting deployment (no backend server)
- Must maintain existing codebase structure: `src/managers/`, `src/scenes/`, extend with `src/services/`, `src/ui/`, `src/bridge/`
- Must use configuration-driven design: extend `config/scenes/` with `config/services/` for service configs
- Must implement multi-layer fallback system: pre-computed responses, timeout handling, offline mode, recorded backup
- Must handle AWS SDK browser compatibility (may require CORS proxy if direct access blocked)
- Must implement connection state management with reconnection logic (exponential backoff)
- Must support graceful degradation: WebSocket → HTTP polling if WebSocket fails

**UX Design Requirements:**
- Must implement 7 custom overlay UI components:
  1. OverlayManager - Foundation component managing positioning, z-index, lifecycle
  2. CommandDisplay - Displays AgentCore commands with status (brass panel background)
  3. CommandInput - Voice/typed input with hardware panel styling
  4. ProcessingIndicator - Rotating circular indicator appearing when processing >2 seconds
  5. TeachingMoment - Modal-style overlays with explanatory content and code snippets (CRT backgrounds)
  6. CodeSnippet - Code display on CRT monitor backgrounds (AI-generated images)
  7. StatusGauge - Gauge-style indicators for component status (overlaid on AI-generated gauge images)
- Must follow steampunk hardware interface aesthetic: brass/copper hardware panels, riveted borders, mechanical details
- Must implement design tokens: Color palette (Brass #B8860B, Gold #FFD700, Copper #B87333), typography (Victorian-inspired fonts, 16-18px body, 24-32px headings), spacing (8px base unit)
- Must use AI-generated background images for hardware panels, CRT monitors, and gauges (applied via CSS background-image)
- Must implement desktop-first responsive strategy: optimized for projector displays (1920x1080, 4K), maintains 16:9 Phaser canvas aspect ratio
- Must achieve WCAG AA accessibility compliance: semantic HTML, ARIA labels, keyboard navigation, screen reader support, focus management, 44x44px touch targets
- Must implement command-response-demonstration loop as core interaction pattern
- Must show processing indicator automatically when processing >2 seconds (NFR1 compliance)
- Must implement smooth animations: 300ms fade-in for modals, 2s rotation cycle for processing indicators
- Must optimize AI-generated background images for web (compression, lazy loading)
- Must implement component dependencies: OverlayManager → all components, ProcessingIndicator → CommandDisplay, TeachingMoment → CodeSnippet
- Must implement phase-based component rollout: Phase 1 (OverlayManager, CommandDisplay, CommandInput, ProcessingIndicator), Phase 2 (TeachingMoment, CodeSnippet), Phase 3 (StatusGauge)
- Must support keyboard navigation: Tab, Enter, Space, ESC with focus traps in modals
- Must implement focus management: focus traps in modals, focus return on close, clear focus indicators (gold outline, 2px)
- Must support screen reader announcements: ARIA live regions for dynamic content, proper announcements
- Must implement responsive breakpoints: Desktop (1024px+), Large Desktop/Projector (1920px+), Tablet (768px-1023px), Mobile (320px-767px)
- Must ensure all text readable at projector distance with appropriate sizing and contrast

**Integration Requirements:**
- Must integrate with existing Phaser 3.80.1 scene system without breaking existing scenes
- Must integrate AgentCore via AWS SDK for JavaScript v3 (verify browser compatibility, may need CORS proxy)
- Must integrate Web Speech API for voice I/O (Chrome-focused, browser-native)
- Must integrate WebSocket API for real-time communication (browser-native, bidirectional)
- Must coordinate Phaser events for cross-component communication
- Must integrate DOM overlay UI with Phaser canvas (z-index management, event coordination)
- Must integrate pre-computed responses from `public/assets/precomputed/` directory
- Must integrate configuration files from `config/services/` directory (agentcore-config.json, voice-io-config.json, fallback-config.json)

**Data & State Requirements:**
- Must maintain AgentCore session state (runtimeSessionId, connection state)
- Must maintain presentation state (current scene, component demo state, error state)
- Must handle state persistence during scene transitions (no data loss)
- Must support graceful state recovery on browser refresh (state may be lost, clean restart)
- Must not store sensitive authentication data in browser storage
- Must handle authentication token expiration and refresh gracefully

**Performance Requirements:**
- Must meet performance targets: <2s first response, <10s total response, >30 FPS, <80% CPU, <4GB memory
- Must implement pre-computation for critical component demos to meet response time targets
- Must optimize Phaser rendering for >30 FPS during all scenes
- Must optimize overlay UI rendering to not impact game performance
- Must implement progressive feedback during processing delays
- Must handle network latency up to 500ms gracefully

**Security Requirements:**
- Must use HTTPS for all network communications with AgentCore
- Must securely handle AgentCore authentication credentials (no browser storage)
- Must validate presenter identity through AgentCore Identity component
- Must prevent unauthorized access to presentation controls during live demonstration
- Must handle authentication token expiration and refresh gracefully

### FR Coverage Map

FR1: Epic 2 - Voice command input
FR2: Epic 2 - Typed command input
FR3: Epic 2 - Agent character visible actions
FR4: Epic 2 - Agent character audio output
FR5: Epic 2 - Agent character text display
FR6: Epic 2 - Agent character animations
FR7: Epic 2 - Audience description via camera (Phase 2)
FR8: Epic 2 - Lip sync with speech (Phase 2)
FR9: Epic 2 - Command display
FR10: Epic 2 - Processing indicator
FR11: Epic 3 - Runtime component demonstration
FR12: Epic 3 - Identity component demonstration
FR13: Epic 3 - Gateway/Tools component demonstration
FR14: Epic 3 - Guardrails component demonstration
FR15: Epic 7 - Memory component demonstration (Phase 2)
FR16: Epic 7 - Observability component demonstration (Phase 2)
FR17: Epic 7 - Browser/Code Interpreter tools demonstration (Phase 2)
FR18: Epic 3 - Component activation visual feedback
FR19: Epic 3 - Component failure visual feedback
FR20: Epic 3 - Component interactions demonstration
FR21: Epic 1 - Start presentation
FR22: Epic 1 - Navigate between scenes
FR23: Epic 6 - Control demonstration pace
FR24: Epic 6 - Pause/resume presentation
FR25: Epic 6 - Skip to specific demonstrations
FR26: Epic 5 - Activate backup systems
FR27: Epic 1 - Smooth scene transitions
FR28: Epic 1 - Presentation timing and flow
FR29: Epic 5 - Error recovery
FR30: Epic 1 - Steampunk workshop environment
FR31: Epic 1 - Animated introduction scene
FR32: Epic 1 - Utopia scene
FR33: Epic 1 - Problem scene
FR34: Epic 1 - Assembly line elements
FR35: Epic 1 - Trash heap of broken robots
FR36: Epic 7 - World testing environment (Phase 2)
FR37: Epic 1 - Smooth animations and visual effects
FR38: Epic 1 - Visual narrative elements
FR39: Epic 4 - AgentCore command overlay display
FR40: Epic 4 - Code snippets in teaching moments
FR41: Epic 4 - Command execution display
FR42: Epic 4 - Command execution results display
FR43: Epic 1 - AgentCore configuration display
FR44: Epic 4 - Observability data display (Phase 2)
FR45: Epic 4 - Teaching moments with explanatory content
FR46: Epic 5 - Pre-computed response activation
FR47: Epic 5 - Timeout scenario handling
FR48: Epic 5 - Backup network connection (hotspot)
FR49: Epic 5 - Static command display fallback
FR50: Epic 5 - Network connectivity recovery
FR51: Epic 5 - Agent response failure handling
FR52: Epic 5 - Processing delay visual feedback
FR53: Epic 5 - Recorded backup content activation
FR54: Epic 5 - Offline mode with pre-computed responses
FR55: Epic 5 - Skip/reset failed demonstrations
FR56: Epic 1 - Connect to AgentCore runtime
FR57: Epic 1 - Send commands to AgentCore agent
FR58: Epic 1 - Receive responses from AgentCore agent
FR59: Epic 1 - Manage AgentCore session state
FR60: Epic 1 - Handle AgentCore authentication and identity
FR61: Epic 2 - Connect AgentCore tools to game world actions
FR62: Epic 1 - Configure AgentCore policies and guardrails
FR63: Epic 1 - Enable/disable AgentCore components programmatically
FR64: Epic 7 - Audience join via URL (Phase 2)
FR65: Epic 7 - Authenticate and approve audience participants (Phase 2)
FR66: Epic 7 - Audience participants interact with automatons (Phase 2)
FR67: Epic 7 - Coordinate multiple participant interactions (Phase 2)
FR68: Epic 7 - Audience participants test guardrails (Phase 2)

