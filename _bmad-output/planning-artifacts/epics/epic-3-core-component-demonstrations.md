# Epic 3: Core Component Demonstrations

**Epic Goal:** Presenter can demonstrate all 4 core AgentCore components (Runtime, Identity, Gateway/Tools, Guardrails) with clear visual feedback showing component activation, interactions, and failure modes.

### Story 3.1: Runtime Component Demonstration

As a **presenter**,
I want **to demonstrate the AgentCore Runtime component activation**,
So that **the audience understands how the agent runtime powers the automaton**.

**Acceptance Criteria:**

**Given** the workshop scene is active
**When** presenter issues "power up" command
**Then** Runtime component activation is demonstrated (FR11)
**And** blinking light appears on automaton (visual feedback)
**And** character comes to life (visible activation)
**And** CommandDisplay shows the AgentCore Runtime command
**And** TeachingMoment explains what Runtime means

**Given** Runtime component is activated
**When** activation is successful
**Then** visual feedback shows component is active (FR18)
**And** StatusGauge (if implemented) shows Runtime status
**And** component state is stored in StateService

**Given** Runtime component activation fails
**When** activation fails
**Then** visual feedback shows component failure (FR19)
**And** error is displayed clearly
**And** presenter can see what went wrong

**Technical Notes:**
- Runtime demo uses AgentCore runtime activation
- Visual feedback: blinking light, character activation animation
- Command: "power up" or similar
- Teaching moment explains Runtime concept
- Pre-computed response available for fallback

**FRs covered:** FR11, FR18, FR19

---

### Story 3.2: Identity Component Demonstration

As a **presenter**,
I want **to demonstrate the AgentCore Identity component authentication**,
So that **the audience understands how identity and security work in AgentCore**.

**Acceptance Criteria:**

**Given** the workshop scene is active
**When** presenter demonstrates Identity component
**Then** Identity component authentication is demonstrated (FR12)
**And** login screen appears (visual feedback)
**And** "Welcome Cody" message is displayed (identity confirmation)
**And** live URL demonstration shows identity in action
**And** CommandDisplay shows the AgentCore Identity command
**And** TeachingMoment explains what Identity means

**Given** Identity component is activated
**When** authentication is successful
**Then** visual feedback shows component is active (FR18)
**And** presenter identity is validated (NFR42)
**And** authentication state is stored in StateService
**And** StatusGauge (if implemented) shows Identity status

**Given** Identity component authentication fails
**When** authentication fails
**Then** visual feedback shows component failure (FR19)
**And** error message is displayed
**And** presenter can see authentication failure

**Technical Notes:**
- Identity demo uses AgentCore Identity component
- Visual feedback: login screen, welcome message, URL display
- Command: "authenticate" or "login" or similar
- Teaching moment explains Identity concept
- Pre-computed response available for fallback

**FRs covered:** FR12, FR18, FR19, NFR42

---

### Story 3.3: Gateway/Tools Component Demonstration

As a **presenter**,
I want **to demonstrate the AgentCore Gateway/Tools component connection**,
So that **the audience understands how agents connect to external tools and systems**.

**Acceptance Criteria:**

**Given** the workshop scene is active
**When** presenter demonstrates Gateway/Tools component
**Then** Gateway/Tools component connection is demonstrated (FR13)
**And** character can move/walk in game world (tool connection visible)
**And** tool connection is shown visually
**And** CommandDisplay shows the AgentCore Gateway/Tools command
**And** TeachingMoment explains what Gateway/Tools means

**Given** Gateway/Tools component is activated
**When** tool connection is successful
**Then** visual feedback shows component is active (FR18)
**And** character can perform actions via tools
**And** tool connection state is stored in StateService
**And** StatusGauge (if implemented) shows Gateway/Tools status

**Given** Gateway/Tools component connection fails
**When** connection fails
**Then** visual feedback shows component failure (FR19)
**And** error message is displayed
**And** presenter can see connection failure

**Technical Notes:**
- Gateway/Tools demo uses AgentCore tool connection
- Visual feedback: character movement, tool actions in game world
- Command: "move forward" or "walk" or similar
- Teaching moment explains Gateway/Tools concept
- Uses GameControlBridge to translate tool outputs to game actions
- Pre-computed response available for fallback

**FRs covered:** FR13, FR18, FR19

---

### Story 3.4: Guardrails Component Demonstration

As a **presenter**,
I want **to demonstrate the AgentCore Guardrails component safety mechanisms**,
So that **the audience understands how guardrails prevent catastrophic failures**.

**Acceptance Criteria:**

**Given** the workshop scene is active
**When** presenter demonstrates Guardrails component
**Then** Guardrails component safety mechanisms are demonstrated (FR14)
**And** power is increased to 200% (dangerous action)
**And** robot smokes (failure visible)
**And** limiter prevents explosion (guardrail activates)
**And** CommandDisplay shows the AgentCore Guardrails command
**And** TeachingMoment explains what Guardrails means and why they're important

**Given** Guardrails component is activated
**When** guardrail prevents disaster
**Then** visual feedback shows component is active (FR18)
**And** safety mechanism is clearly visible
**And** audience sees both failure and protection
**And** guardrail state is stored in StateService
**And** StatusGauge (if implemented) shows Guardrails status

**Given** Guardrails component fails to activate
**When** guardrail should activate but doesn't
**Then** visual feedback shows component failure (FR19)
**And** error message is displayed
**And** presenter can see guardrail failure (critical for safety demonstration)

**Technical Notes:**
- Guardrails demo is the "wow" moment - shows failure and protection
- Visual feedback: power increase, smoke, limiter activation
- Command: "power to 200%" or similar dangerous command
- Teaching moment explains Guardrails concept and importance
- Pre-computed response available for fallback (critical demo)

**FRs covered:** FR14, FR18, FR19

---

### Story 3.5: Component Interactions & Dependencies

As a **presenter**,
I want **to demonstrate how AgentCore components interact and depend on each other**,
So that **the audience understands the integrated nature of AgentCore**.

**Acceptance Criteria:**

**Given** multiple components are active
**When** components interact
**Then** component interactions are demonstrated (FR20)
**And** dependencies between components are shown
**And** how components work together is explained
**And** visual feedback shows component interactions

**Given** a component depends on another
**When** dependency is demonstrated
**Then** dependency relationship is visible
**And** TeachingMoment explains the dependency
**And** audience understands why components need each other

**Technical Notes:**
- Demonstrates component relationships
- Shows how Runtime enables other components
- Shows how Identity secures interactions
- Shows how Gateway/Tools enable actions
- Shows how Guardrails protect all components
- Teaching moments explain component architecture

**FRs covered:** FR20

---

### Epic 4: Overlay UI & Teaching Moments

**Epic Goal:** Audience can see AgentCore commands, code snippets, and teaching moments that explain technical concepts clearly, enhancing understanding of AgentCore capabilities.

**User Outcome:** The educational value is maximized through clear command display, code visibility, and explanatory teaching moments that make complex concepts accessible.

**FRs covered:** FR39, FR40, FR41, FR42, FR45, FR44 (Phase 2)

**Key Capabilities:**
- AgentCore command overlay display
- Code snippets and prompts in teaching moments
- Command execution visibility
- Command execution results display
- Teaching moments with explanatory content
- Optional: Observability data display (Phase 2)

**Dependencies:** Requires Epic 1 (foundation), Epic 2 (commands), and Epic 3 (component demos to explain).
