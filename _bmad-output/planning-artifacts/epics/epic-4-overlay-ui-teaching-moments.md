# Epic 4: Overlay UI & Teaching Moments

**Epic Goal:** Audience can see AgentCore commands, code snippets, and teaching moments that explain technical concepts clearly, enhancing understanding of AgentCore capabilities.

### Story 4.1: OverlayManager Foundation

As a **developer**,
I want **an OverlayManager to manage all overlay UI components**,
So that **overlay components are positioned correctly and coordinated**.

**Acceptance Criteria:**

**Given** overlay UI components need to be displayed
**When** OverlayManager is initialized
**Then** it manages positioning of all overlay components
**And** it manages z-index to ensure overlays appear above Phaser canvas
**And** it coordinates lifecycle of all overlay components (create, update, destroy)
**And** it handles event coordination between Phaser and DOM

**Given** an overlay component needs to be created
**When** component is created via OverlayManager
**Then** component is positioned correctly over Phaser canvas
**And** component z-index is managed properly
**And** component is added to DOM
**And** component lifecycle is tracked

**Given** an overlay component needs to be removed
**When** component is destroyed via OverlayManager
**Then** component is removed from DOM
**And** component resources are cleaned up
**And** z-index is adjusted if needed

**Technical Notes:**
- Foundation component - must be built first
- Located in `src/ui/OverlayManager.js`
- Manages all overlay UI components
- Coordinates with Phaser canvas
- Follows UX design specifications

**FRs covered:** Foundation for FR39, FR40, FR41, FR42, FR45

---

### Story 4.2: CommandDisplay Component

As a **presenter and audience**,
I want **to see AgentCore commands displayed in a visible overlay**,
So that **everyone can see what commands are being executed**.

**Acceptance Criteria:**

**Given** a command is received or executed
**When** command needs to be displayed (FR39)
**Then** CommandDisplay component shows the command in overlay
**And** command is displayed with status (received, processing, executed, error)
**And** command display follows UX design (brass panel background, steampunk aesthetic)
**And** command is visible to presenter and audience
**And** command display is positioned appropriately over game canvas

**Given** command execution is in progress
**When** command status changes
**Then** CommandDisplay updates status visually
**And** status change is clear and visible
**And** status follows UX design patterns

**Given** command execution completes
**When** result is available
**Then** CommandDisplay shows execution result (FR42)
**And** result is displayed clearly
**And** result follows UX design

**Technical Notes:**
- CommandDisplay component in `src/ui/CommandDisplay.js`
- Managed by OverlayManager
- Follows UX design: brass panel background, design tokens
- Event-driven: listens for `voice:command-heard`, `agentcore:command-sent`, `agentcore:response-received`
- CSS styling with steampunk aesthetic

**FRs covered:** FR39, FR42

---

### Story 4.3: Command Execution Visibility

As a **presenter and audience**,
I want **to see what commands are being executed and their results**,
So that **everyone understands what the agent is doing**.

**Acceptance Criteria:**

**Given** a command is being executed
**When** execution is in progress (FR41)
**Then** system shows what command is being executed
**And** execution status is visible
**And** execution progress is indicated if available

**Given** command execution completes
**When** result is available
**Then** command execution results are displayed (FR42)
**And** results are shown clearly
**And** results follow UX design
**And** results are visible to presenter and audience

**Technical Notes:**
- Extends CommandDisplay component
- Shows execution state and results
- Event-driven: listens for `agentcore:executing`, `agentcore:executed`
- Follows UX design patterns

**FRs covered:** FR41, FR42

---

### Story 4.4: CodeSnippet Component

As a **presenter and audience**,
I want **to see code snippets displayed on CRT monitor backgrounds**,
So that **technical concepts are explained with actual code examples**.

**Acceptance Criteria:**

**Given** a code snippet needs to be displayed
**When** CodeSnippet component is shown (FR40)
**Then** code is displayed on CRT monitor background (AI-generated image)
**And** code syntax is highlighted appropriately
**And** code is readable and clear
**And** CRT background follows UX design (AI-generated image, green monospace text aesthetic)
**And** code snippet is positioned appropriately

**Given** code snippet is displayed
**When** snippet needs to be updated
**Then** code updates smoothly
**And** syntax highlighting updates
**And** display remains clear

**Technical Notes:**
- CodeSnippet component in `src/ui/CodeSnippet.js`
- Managed by OverlayManager
- Uses AI-generated CRT monitor background images
- Code syntax highlighting (may use library like Prism.js or highlight.js)
- Follows UX design: green monospace text on CRT background
- CSS styling with steampunk aesthetic

**FRs covered:** FR40

---

### Story 4.5: TeachingMoment Component

As a **presenter and audience**,
I want **to see teaching moments with explanatory content and code snippets**,
So that **complex AgentCore concepts are explained clearly**.

**Acceptance Criteria:**

**Given** a teaching moment needs to be displayed
**When** TeachingMoment component is shown (FR45)
**Then** modal-style overlay appears with explanatory content
**And** content explains the concept clearly
**And** code snippets are included if needed (uses CodeSnippet component)
**And** CRT background is used (AI-generated image)
**And** modal follows UX design (centered overlay, backdrop, focus trap)
**And** ESC key closes the modal
**And** modal is accessible (keyboard navigation, screen reader support)

**Given** teaching moment is displayed
**When** presenter wants to close it
**Then** ESC key closes the modal
**And** close button closes the modal
**And** focus returns to previous element
**And** backdrop click can close modal (optional)

**Given** teaching moment includes code
**When** code is displayed
**Then** CodeSnippet component is used within TeachingMoment
**And** code is readable and clear
**And** code supports the explanation

**Technical Notes:**
- TeachingMoment component in `src/ui/TeachingMoment.js`
- Managed by OverlayManager
- Uses CodeSnippet component for code display
- Modal pattern: centered overlay, backdrop, focus trap
- Follows UX design: CRT backgrounds, steampunk aesthetic
- Accessibility: keyboard navigation, screen reader support, focus management
- Event-driven: can be triggered by component demonstrations

**FRs covered:** FR40, FR45

---

### Story 4.6: Observability Data Display (Phase 2 - Optional)

As a **presenter and audience**,
I want **to see observability data and monitoring information**,
So that **everyone can see how the agent system is performing (if time permits)**.

**Acceptance Criteria:**

**Given** observability component is enabled (Phase 2)
**When** observability data is available (FR44)
**Then** observability data is displayed in overlay
**And** data shows system performance metrics
**And** data is updated in real-time
**And** display follows UX design

**Technical Notes:**
- Phase 2 feature - only if time permits
- ObservabilityPanel component in `src/ui/ObservabilityPanel.js` (if implemented)
- Shows AgentCore observability data
- Real-time updates
- Follows UX design patterns

**FRs covered:** FR44 (Phase 2 - Optional)

---

### Epic 5: Risk Mitigation & Reliability

**Epic Goal:** System handles all failure scenarios gracefully with automatic fallbacks, maintaining presenter confidence and audience engagement even when technical issues occur.

**User Outcome:** Zero critical failures during the presentation, with seamless fallback activation that feels intentional rather than like failures.

**FRs covered:** FR26, FR29, FR46, FR47, FR48, FR49, FR50, FR51, FR52, FR53, FR54, FR55

**Key Capabilities:**
- Pre-computed response activation on timeout
- Graceful timeout handling
- Backup network connection (hotspot)
- Static command display fallback
- Network connectivity recovery
- Agent response failure handling
- Processing delay visual feedback
- Recorded backup content activation
- Offline mode with pre-computed responses
- Skip/reset failed demonstrations
- Manual backup system activation
- Error recovery and continuation

**Dependencies:** Requires Epic 1 (foundation), Epic 2 (interaction), and Epic 3 (component demos to protect).
