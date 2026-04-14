# Epic 1: Foundation & AgentCore Connection

**Epic Goal:** Presenter can start the presentation, see all presentation scenes rendered smoothly, and the system successfully connects to AgentCore runtime with authentication and session management.

### Story 1.1: StateService Foundation

As a **developer**,
I want **a centralized StateService to manage application state**,
So that **all components can access and update state consistently**.

**Acceptance Criteria:**

**Given** the application is initializing
**When** StateService is created
**Then** it provides methods to get and update state
**And** state updates are immutable (create new state objects)
**And** state changes emit Phaser events for component coordination
**And** state includes sections for: agentCore, voice, presentation, errors

**Given** a component needs to read state
**When** it calls `stateService.getState()`
**Then** it receives a copy of the current state object
**And** direct mutation of the returned state is prevented

**Given** a component needs to update state
**When** it calls `stateService.updateState(updates)`
**Then** a new state object is created with the updates merged
**And** a `state:updated` Phaser event is emitted with the new state
**And** all state listeners are notified of the change

**Technical Notes:**
- Follows existing manager pattern (like SceneManager, ConfigManager)
- Located in `src/services/StateService.js`
- Uses Phaser events for state change notifications
- State structure: `{ agentCore: {...}, voice: {...}, presentation: {...}, errors: {...} }`

**FRs covered:** Foundation for FR59 (session state management)

---

### Story 1.2: AgentCore Connection & Authentication

As a **presenter**,
I want **the system to connect to AgentCore runtime with authentication**,
So that **I can interact with the agent during the presentation**.

**Acceptance Criteria:**

**Given** the application has loaded
**When** AgentCoreService attempts to connect
**Then** it uses AWS SDK for JavaScript v3 to connect to AgentCore runtime
**And** connection is established within 5 seconds (NFR13)
**And** authentication credentials are handled securely (NFR41, NFR45)
**And** HTTPS is used for all communications (NFR44)

**Given** authentication is required
**When** AgentCoreService authenticates
**Then** it validates presenter identity through AgentCore Identity component (FR60, NFR42)
**And** authentication tokens are managed securely
**And** token expiration and refresh are handled gracefully (NFR46)

**Given** the connection is successful
**When** AgentCoreService is connected
**Then** it emits `agentcore:connected` Phaser event
**And** session state is stored in StateService (FR59)
**And** connection state is available to all components

**Given** the connection fails
**When** AgentCoreService cannot connect
**Then** it emits `agentcore:error` Phaser event with error details
**And** error is logged for analysis (NFR34)
**And** reconnection logic attempts to reconnect with exponential backoff (NFR16)

**Technical Notes:**
- Uses AWS SDK for JavaScript v3 (`@aws-sdk/client-bedrock-agentcore`)
- May require CORS proxy if direct browser access is blocked
- Located in `src/services/AgentCoreService.js`
- Configuration in `config/services/agentcore-config.json`
- Follows existing service pattern

**FRs covered:** FR56, FR57, FR58, FR59, FR60, FR62, FR63, NFR13, NFR14, NFR15, NFR16, NFR41, NFR42, NFR44, NFR45, NFR46

---

### Story 1.3: Presentation Scene Display

As a **presenter**,
I want **all presentation scenes to render correctly**,
So that **I can deliver the presentation with proper visual storytelling**.

**Acceptance Criteria:**

**Given** the presentation is started (FR21)
**When** a scene is loaded
**Then** it renders smoothly with no visible stuttering (NFR6)
**And** animations play at >30 FPS (NFR5, NFR7)
**And** scene transitions complete within 1 second (NFR6)

**Given** the intro scene is displayed
**When** it loads
**Then** animated introduction scene is rendered (FR31)
**And** visual effects are smooth and polished (FR37)

**Given** the utopia scene is displayed
**When** it loads
**Then** utopia scene showing automatons serving humans is rendered (FR32)
**And** visual elements support the presentation narrative (FR38)

**Given** the problem scene is displayed
**When** it loads
**Then** problem scene showing broken robots and failures is rendered (FR33)
**And** visual elements support the presentation narrative (FR38)

**Given** the workshop scene is displayed
**When** it loads
**Then** steampunk-themed workshop environment is rendered (FR30)
**And** assembly line and conveyor belt elements are displayed (FR34)
**And** trash heap of broken robots is displayed (FR35)
**And** visual elements support the presentation narrative (FR38)

**Technical Notes:**
- Extends existing Phaser scene system
- Uses existing scene classes in `src/scenes/`
- Maintains existing scene configuration pattern
- Performance optimization for >30 FPS

**FRs covered:** FR21, FR30, FR31, FR32, FR33, FR34, FR35, FR37, FR38, NFR5, NFR6, NFR7

---

### Story 1.4: Scene Navigation & Flow Management

As a **presenter**,
I want **to navigate between presentation scenes smoothly**,
So that **I can control the presentation flow**.

**Acceptance Criteria:**

**Given** the presentation is running
**When** presenter navigates to the next scene (FR22)
**Then** scene transition is smooth without visible stuttering (FR27, NFR6)
**And** transition completes within 1 second (NFR6)
**And** presentation state is maintained during transition (FR28, NFR39)
**And** no data is lost during scene transitions (NFR39)

**Given** the presentation is running
**When** SceneManager manages presentation timing and flow (FR28)
**Then** scene transitions are coordinated properly
**And** timing is managed according to presentation requirements
**And** flow between scenes is logical and smooth

**Given** a scene transition occurs
**When** state needs to be preserved
**Then** StateService maintains presentation state (NFR39)
**And** AgentCore session state is preserved (FR59)
**And** component demo state is preserved

**Technical Notes:**
- Extends existing SceneManager in `src/managers/SceneManager.js`
- Uses existing scene navigation patterns
- Coordinates with StateService for state preservation
- Follows existing configuration-driven design

**FRs covered:** FR22, FR27, FR28, NFR6, NFR39

---

### Story 1.5: AgentCore Session Management & Configuration

As a **presenter**,
I want **AgentCore session state and component configuration to be managed**,
So that **the agent connection remains stable throughout the presentation**.

**Acceptance Criteria:**

**Given** AgentCore is connected
**When** session state needs to be managed (FR59)
**Then** runtimeSessionId is stored in StateService
**And** session state persists during scene transitions (NFR39)
**And** session state is available to all components that need it

**Given** AgentCore components need configuration
**When** components are enabled or disabled (FR63)
**Then** AgentCoreService provides methods to enable/disable components programmatically
**And** component state is stored in StateService
**And** component state changes emit Phaser events

**Given** AgentCore policies and guardrails need configuration
**When** policies are configured (FR62)
**Then** AgentCoreService provides methods to configure policies and guardrails
**And** configuration is applied to the AgentCore runtime
**And** configuration state is stored in StateService

**Given** AgentCore configuration needs to be displayed
**When** configuration information is requested (FR43)
**Then** system can show AgentCore configuration and setup information
**And** configuration is displayed in a readable format
**And** configuration display follows UX design specifications

**Given** the connection is lost during presentation
**When** reconnection is needed (NFR16)
**Then** AgentCoreService attempts to reconnect automatically
**And** reconnection uses exponential backoff strategy
**And** session state is restored if possible
**And** connection state is updated in StateService

**Technical Notes:**
- Extends AgentCoreService from Story 1.2
- Uses StateService for state management
- Configuration in `config/services/agentcore-config.json`
- Follows event-driven pattern for state changes

**FRs covered:** FR43, FR59, FR62, FR63, NFR16, NFR39

---

### Story 1.6: Visual Asset Generation & Integration

As a **presenter**,
I want **all placeholder images replaced with proper animated sprites and visual assets**,
So that **the presentation looks polished and professional with smooth animations**.

**Acceptance Criteria:**

**Given** scenes require visual assets
**When** assets are generated using AI tools
**Then** 2D animated sprites are created using Ludo.ai (transparent PNG/sprite sheets)
**And** pixel art assets are created using PixelLab AI for retro elements
**And** 3D models are created using Meshy/Tripo AI/Kaedim as needed
**And** all assets are optimized for web performance

**Given** animated sprites are needed
**When** sprites are generated
**Then** sprite sheets are created with proper frame sequences
**And** animations are smooth and performant (>30 FPS requirement, NFR5, NFR7)
**And** sprites use transparent backgrounds for compositing

**Given** assets are generated
**When** assets are integrated into scenes
**Then** static placeholder images are replaced with animated sprites
**And** assets are loaded in appropriate scenes
**And** assets follow the steampunk aesthetic
**And** file sizes are optimized for fast loading

**Given** automaton character needs animation
**When** character sprites are created
**Then** animations include: idle, walk, gesture, activation, smoke/failure states
**And** animations sync with game world actions (FR3, FR6)
**And** character follows steampunk automaton design

**Technical Notes:**
- AI Tools: Ludo.ai (2D animation), PixelLab AI (pixel art), Meshy/Tripo AI/Kaedim (3D models)
- Output formats: Transparent PNG, sprite sheets, FBX/OBJ/GLB
- Assets location: `public/assets/` organized by scene
- Sprite sheet integration with Phaser animation system
- Optimize for web: compression, appropriate resolutions (1920x1080, 4K projector support)
- Priority assets: automaton character animations, workshop elements, component demo visuals, scene backgrounds
- Asset categories: Characters (automaton), Environment (workshop, assembly line, trash heap), UI elements (gauges, panels), Effects (smoke, sparks, activation effects)

**FRs covered:** FR3, FR6, FR30, FR31, FR32, FR33, FR34, FR35, FR37, FR38, NFR5, NFR7

---

### Epic 2: Agent Character & Basic Interaction

**Epic Goal:** Presenter can issue commands to the agent character (via voice or typed input) and see the character respond with visible actions, speech, text, and animations in the game world.

**User Outcome:** The core command-response loop is functional, allowing natural interaction with the agent character that demonstrates basic AgentCore capabilities.

**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR9, FR10, FR61

**Key Capabilities:**
- Voice and typed command input with fallback
- Agent character visible in game world with animations
- Agent responses (audio, text, actions)
- Command display and processing feedback
- AgentCore tools connected to game world actions
- Optional: Camera input for audience description, lip sync (Phase 2)

**Dependencies:** Requires Epic 1 (AgentCore connection and game world foundation).
