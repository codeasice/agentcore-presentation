# Epic 2: Agent Character & Basic Interaction

**Epic Goal:** Presenter can issue commands to the agent character (via voice or typed input) and see the character respond with visible actions, speech, text, and animations in the game world.

### Story 2.1: Voice & Typed Command Input

As a **presenter**,
I want **to issue commands to the agent character via voice or typed input**,
So that **I can interact with the agent naturally during the presentation**.

**Acceptance Criteria:**

**Given** the presentation is running
**When** presenter uses voice input (FR1)
**Then** VoiceIOService uses Web Speech API to capture voice commands
**And** speech-to-text recognizes commands with at least 90% accuracy (NFR17)
**And** what was heard is displayed for presenter verification (FR9, NFR20)
**And** typed fallback is available if voice input fails (FR2, NFR19)

**Given** the presentation is running
**When** presenter uses typed input (FR2)
**Then** CommandInput component accepts typed commands
**And** typed commands are displayed immediately (FR9)
**And** typed input works reliably as fallback when voice fails (NFR19)

**Given** a command is received (voice or typed)
**When** command is processed
**Then** command is displayed showing what was heard/received (FR9, NFR20)
**And** command is sent to AgentCoreService for processing
**And** `voice:command-heard` or `command:typed` Phaser event is emitted

**Technical Notes:**
- Uses Web Speech API (browser-native, Chrome-focused)
- Located in `src/services/VoiceIOService.js`
- CommandInput component in `src/ui/CommandInput.js`
- Configuration in `config/services/voice-io-config.json`
- Typed fallback is mandatory (not optional)

**FRs covered:** FR1, FR2, FR9, NFR17, NFR19, NFR20

---

### Story 2.2: Agent Character Display & Basic Animations

As a **presenter**,
I want **the agent character to be visible in the game world with basic animations**,
So that **the audience can see the automaton character that represents the agent**.

**Acceptance Criteria:**

**Given** the workshop scene is active
**When** agent character is displayed
**Then** character sprite is visible in the game world (FR3)
**And** character can perform basic animations: stand, move, gesture (FR6)
**And** animations play smoothly without frame drops (NFR7)
**And** character position and state are managed in StateService

**Given** the agent character is displayed
**When** character needs to animate
**Then** Phaser animation system is used for character animations
**And** animations are smooth and polished (FR37)
**And** animation state is coordinated with agent responses

**Technical Notes:**
- Extends existing Phaser scene system
- Character sprite in `public/assets/workshop/automaton.png` (or similar)
- Animation definitions in WorkshopScene
- Character state in StateService

**FRs covered:** FR3, FR6, FR37, NFR7

---

### Story 2.3: Agent Response Display (Text & Audio)

As a **presenter**,
I want **the agent character to respond with text and audio**,
So that **the audience can hear and see the agent's responses**.

**Acceptance Criteria:**

**Given** a command has been sent to AgentCore
**When** agent response is received (FR58)
**Then** agent response text is displayed visually (FR5)
**And** agent response audio is played using text-to-speech (FR4, NFR18)
**And** text-to-speech generates natural-sounding audio without noticeable delays (NFR18)
**And** response is displayed in CommandDisplay component

**Given** agent response is being processed
**When** response time exceeds 2 seconds
**Then** "thinking" indicator appears automatically (FR10, NFR1, NFR3)
**And** progressive feedback is displayed (NFR3)
**And** ProcessingIndicator component shows processing state

**Given** agent response is complete
**When** response is displayed
**Then** text response is visible to presenter and audience (FR5)
**And** audio response plays clearly (FR4)
**And** response state is updated in StateService

**Technical Notes:**
- Uses Web Speech API SpeechSynthesis for TTS
- CommandDisplay component in `src/ui/CommandDisplay.js`
- ProcessingIndicator component in `src/ui/ProcessingIndicator.js`
- Response handling in AgentCoreService
- Event-driven: `agentcore:response-received` Phaser event

**FRs covered:** FR4, FR5, FR10, FR58, NFR1, NFR3, NFR18

---

### Story 2.4: Agent Character Actions in Game World

As a **presenter**,
I want **the agent character to perform visible actions in the game world**,
So that **commands result in tangible visual demonstrations**.

**Acceptance Criteria:**

**Given** agent receives a command
**When** command requires game world action (FR3)
**Then** AgentCoreService processes the command
**And** GameControlBridge translates AgentCore commands to Phaser actions (FR61)
**And** character performs visible action in game world
**And** action is synchronized with agent response

**Given** agent character needs to move
**When** movement command is received
**Then** character sprite moves in game world
**And** movement animation plays smoothly (FR6, NFR7)
**And** character position updates in StateService

**Given** agent character needs to gesture
**When** gesture command is received
**Then** character performs gesture animation (FR6)
**And** gesture is visible to audience
**And** gesture animation completes smoothly

**Technical Notes:**
- GameControlBridge in `src/bridge/GameControlBridge.js`
- Translates AgentCore tool outputs to Phaser actions
- Uses Phaser events for coordination: `agentcore:command-sent` → `game:action-requested`
- WorkshopScene handles game world actions

**FRs covered:** FR3, FR6, FR61, NFR7

---

### Story 2.5: Command Display & Processing Feedback

As a **presenter**,
I want **to see what command was received and when the agent is processing**,
So that **I can verify commands and understand system state**.

**Acceptance Criteria:**

**Given** a command is received (voice or typed)
**When** command is displayed (FR9)
**Then** CommandDisplay component shows the command text
**And** command status is shown (received, processing, executed, error)
**And** command display follows UX design (steampunk hardware panel aesthetic)
**And** command is visible to presenter and audience

**Given** agent is processing a command
**When** processing indicator is needed (FR10)
**Then** ProcessingIndicator appears automatically after 2 seconds (NFR1, NFR3)
**And** indicator shows rotating circular animation
**And** indicator follows UX design (Direction 3 style, gold/orange)
**And** indicator disappears when processing completes

**Given** command execution completes
**When** result is available
**Then** CommandDisplay shows execution result (FR42)
**And** status updates to "executed" or "error"
**And** result is visible to presenter and audience

**Technical Notes:**
- CommandDisplay component in `src/ui/CommandDisplay.js`
- ProcessingIndicator component in `src/ui/ProcessingIndicator.js`
- Managed by OverlayManager
- Follows UX design specifications (steampunk aesthetic, design tokens)
- Event-driven: listens for `voice:command-heard`, `agentcore:processing`, `agentcore:response-received`

**FRs covered:** FR9, FR10, FR42, NFR1, NFR3

---

### Story 2.6: AgentCore Tools to Game World Bridge

As a **presenter**,
I want **AgentCore tools to control game world actions**,
So that **agent commands result in visible demonstrations in the workshop**.

**Acceptance Criteria:**

**Given** AgentCore agent uses a tool
**When** tool output is received
**Then** GameControlBridge receives tool output from AgentCoreService
**And** bridge translates tool output to Phaser action commands
**And** Phaser action is executed in WorkshopScene
**And** game world updates visibly

**Given** agent command requires character movement
**When** movement tool is invoked
**Then** GameControlBridge translates to Phaser sprite movement
**And** character moves in game world (FR61)
**And** movement is smooth and visible

**Given** agent command requires game object interaction
**When** interaction tool is invoked
**Then** GameControlBridge translates to Phaser object interaction
**And** interaction occurs in game world
**And** interaction is visible to audience

**Technical Notes:**
- GameControlBridge in `src/bridge/GameControlBridge.js`
- Listens for `agentcore:tool-output` Phaser events
- Emits `game:action-requested` Phaser events
- WorkshopScene handles game world actions
- Tool-to-action mapping defined in bridge

**FRs covered:** FR61

---

### Story 2.7: Advanced Character Features (Phase 2 - Optional)

As a **presenter**,
I want **advanced character features like camera input and lip sync**,
So that **the agent character interaction is more engaging (if time permits)**.

**Acceptance Criteria:**

**Given** camera input is available (Phase 2)
**When** agent needs to describe audience (FR7)
**Then** VoiceIOService captures camera input using WebRTC/getUserMedia (NFR26)
**And** camera input is sent to AgentCore for processing
**And** agent response describes the audience
**And** description is displayed and spoken

**Given** agent is speaking
**When** lip sync is enabled (Phase 2)
**Then** character mouth movements synchronize with speech (FR8)
**And** lip sync animation plays smoothly
**And** synchronization is accurate

**Technical Notes:**
- Phase 2 feature - only if time permits
- Uses WebRTC/getUserMedia for camera (NFR26)
- Lip sync requires audio analysis and animation coordination
- May require additional audio processing libraries

**FRs covered:** FR7, FR8, NFR26 (Phase 2 - Optional)

---

### Epic 3: Core Component Demonstrations

**Epic Goal:** Presenter can demonstrate all 4 core AgentCore components (Runtime, Identity, Gateway/Tools, Guardrails) with clear visual feedback showing component activation, interactions, and failure modes.

**User Outcome:** The main presentation value is delivered - live demonstrations of AgentCore's core components that educate the audience about how AgentCore works.

**FRs covered:** FR11, FR12, FR13, FR14, FR18, FR19, FR20

**Key Capabilities:**
- Runtime component activation demonstration
- Identity component authentication demonstration
- Gateway/Tools component connection demonstration
- Guardrails component safety mechanism demonstration
- Visual feedback for component activation and failures
- Component interaction demonstrations

**Dependencies:** Requires Epic 1 (connection) and Epic 2 (agent interaction).
