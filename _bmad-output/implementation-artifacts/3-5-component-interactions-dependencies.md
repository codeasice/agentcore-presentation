# Story 3.5: Component Interactions & Dependencies

Status: ready-for-dev

## Story

As a **presenter**,
I want **to demonstrate how AgentCore components interact and depend on each other**,
so that **the audience understands the integrated nature of AgentCore**.

## Scope / Intent (The Integration "Aha" Moment)

- This demo must show the **interconnected nature** of the 4 AgentCore components:
  - **Runtime** enables all other components
  - **Identity** secures all interactions
  - **Gateway/Tools** enable actions that require Runtime + Identity
  - **Guardrails** protect all components from dangerous operations
- Must work **reliably** via both live AgentCore and scripted fallback
- This is the **capstone** of Epic 3 - ties all component demos together

## Acceptance Criteria

### AC1: Component interactions demonstration

**Given** multiple components are active in Workshop scene
**When** components interact during demonstration
**Then** component interactions are demonstrated (FR20)
**And** dependencies between components are shown visually
**And** how components work together is explained
**And** visual feedback shows component interactions (status gauges update together)

### AC2: Component dependency visualization

**Given** a component depends on another (e.g., Gateway depends on Runtime + Identity)
**When** dependency is demonstrated
**Then** dependency relationship is visible (command shows requirements)
**And** TeachingMoment explains the dependency architecture
**And** audience understands why components need each other

### AC3: Integrated command flow demonstration

**Given** all 4 components are active (Runtime, Identity, Gateway, Guardrails)
**When** presenter issues a complex command that exercises all components
**Then** the command execution shows:
  - Runtime processing the agent request
  - Identity validating the request
  - Gateway/Tools executing the action
  - Guardrails ensuring safety
**And** CommandDisplay shows the full flow
**And** StatusGauges show all components activating
**And** TeachingMoment explains the integrated architecture

## Developer Context (Read This First)

### Hard Constraints (Project Rules)

- JavaScript only (no TypeScript). Phaser 3.80.1 + Vite 5.0.0 are locked.
- Use Phaser events for coordination: emit via `this.scene.events.emit()` with payload `{ type, data, timestamp: this.scene.time.now }`.
- All async work uses `async/await` + `try/catch` and centralized `handleError(...)`.
- Do not introduce new managers; extend existing patterns in WorkshopScene.

### Existing Code to Reuse (Do NOT reinvent)

Stories 3.1-3.4 have already implemented individual component demonstrations:

- **3.1 Runtime**: `showRuntimeTeachingMoment()`, runtime activation flow
- **3.2 Identity**: `showIdentityTeachingMoment()`, identity activation flow
- **3.3 Gateway/Tools**: `showGatewayToolsTeachingMoment()`, tool connection flow
- **3.4 Guardrails**: `showGuardrailsTeachingMoment()`, safety mechanism flow

All in `src/scenes/WorkshopScene.js`:
- Component activation logic exists
- Teaching moments for each component exist
- Status gauges show individual component status
- State tracking via StateService exists

### What This Story ADDS (Integration Layer)

This story creates the **meta-demonstration** that shows how components work together:

1. **New TeachingMoment**: Component Architecture Overview
   - Shows dependency diagram (Runtime → Identity → Gateway, Guardrails wraps all)
   - Explains why each component needs the others
   - Demonstrates the integrated flow

2. **Integrated Command Demo**: A command that exercises all 4 components
   - Example: "Perform a secure authenticated movement check"
   - Shows Runtime processing → Identity validating → Gateway executing → Guardrails protecting

3. **Visual Dependency Indicators**:
   - When activating Gateway, briefly highlight Runtime + Identity gauges (dependencies)
   - Show visual "connection lines" or highlight sequence

4. **Component Interaction State**:
   - Track which components have been demonstrated
   - Enable "full integration demo" only after all 4 components shown individually

### Recommended Implementation Shape

#### 1) Add interaction tracking to StateService

Add field to track component demo completion:
```javascript
agentCore: {
  componentsEnabled: {
    runtime: false,
    identity: false,
    gateway: false,
    guardrails: false
  },
  componentsDemonstrated: {
    runtime: false,
    identity: false,
    gateway: false,
    guardrails: false
  },
  allComponentsDemonstrated: false, // true when all 4 shown
  interactionsDemonstrated: false   // true when 3.5 completed
}
```

#### 2) Update existing component demos to mark demonstrated

In WorkshopScene, after each component teaching moment, update state:
```javascript
// In showRuntimeTeachingMoment(), after teaching moment shown:
stateService.updateState({
  agentCore: {
    ...stateService.getAgentCoreState(),
    componentsDemonstrated: {
      ...stateService.getAgentCoreState().componentsDemonstrated,
      runtime: true
    }
  }
});
```

Do same for identity, gateway, guardrails demos.

#### 3) Add component architecture teaching moment

Create `showComponentArchitectureTeachingMoment()` in WorkshopScene:
- Triggered by command: "show architecture", "explain components", "how do components work together"
- Shows comprehensive diagram or step-by-step explanation
- References all 4 components and their relationships
- Uses existing TeachingMoment overlay system

#### 4) Add integrated flow demonstration command

Create `demonstrateIntegratedFlow()` in WorkshopScene:
- Triggered by command: "show full integration", "demonstrate all components", "integrated demo"
- Sequentially shows:
  1. Runtime activation (if not already shown)
  2. Identity authentication (if not already shown)
  3. Gateway connection (if not already shown)
  4. Guardrails protection (if not already shown)
  5. Integrated flow with all 4 components working together
- Updates CommandDisplay at each step
- Shows dependency highlights on StatusGauges
- Culminates in Component Architecture teaching moment

#### 5) Visual dependency indicators

When demonstrating integrated flow:
- Briefly pulse/highlight dependent component gauges
- Example: When showing Gateway, pulse Runtime + Identity gauges first (dependencies)
- Use existing StatusGauge component, add temporary highlight class

#### 6) Dual-path execution (live + fallback)

- **If AgentCore connected**: Use actual component enable calls, real command flow
- **If AgentCore unavailable**: Scripted sequence showing all interactions deterministically
- Always complete successfully (presentation reliability)

## Tasks / Subtasks

- [ ] **Task 1: Component demonstration tracking** (AC: 1, 2)
  - [ ] Add `componentsDemonstrated` tracking to StateService
  - [ ] Update Stories 3.1-3.4 demos to mark components as demonstrated
  - [ ] Add `allComponentsDemonstrated` computed flag

- [ ] **Task 2: Component architecture teaching moment** (AC: 2)
  - [ ] Implement `showComponentArchitectureTeachingMoment()` in WorkshopScene
  - [ ] Add command parsing for "show architecture" and variations
  - [ ] Create teaching moment content explaining component relationships
  - [ ] Show dependency diagram or step-by-step explanation

- [ ] **Task 3: Integrated flow demonstration** (AC: 1, 3)
  - [ ] Implement `demonstrateIntegratedFlow()` in WorkshopScene
  - [ ] Add command parsing for "show full integration" and variations
  - [ ] Sequence through all 4 components with CommandDisplay updates
  - [ ] Show status gauge updates and dependency highlighting

- [ ] **Task 4: Visual dependency indicators** (AC: 2)
  - [ ] Add temporary highlight capability to StatusGauge component
  - [ ] Implement dependency highlight sequences (Gateway highlights Runtime+Identity first)
  - [ ] Ensure visual indicators are projector-visible (high contrast, obvious)

- [ ] **Task 5: Fallback scripted demo** (AC: 1, 3)
  - [ ] Implement deterministic fallback for integrated flow demo
  - [ ] Ensure all visual indicators work in fallback mode
  - [ ] Test with backend disconnected

- [ ] **Task 6: E2E coverage** (AC: 1-3)
  - [ ] Add `tests/e2e/component-interactions.spec.mjs`
  - [ ] Test: individual component demos mark as demonstrated
  - [ ] Test: integrated flow command executes successfully
  - [ ] Test: architecture teaching moment displays
  - [ ] Test: all status gauges update during integrated flow

## Dev Notes

### Critical Implementation Details

**1. Component Dependency Hierarchy:**
```
Runtime (foundation)
  ↓
Identity (secures everything)
  ↓
Gateway/Tools (requires Runtime + Identity to function)
  ↓
Guardrails (wraps all components, protects entire system)
```

**2. Teaching Moment Content Structure:**

Component Architecture Teaching Moment should explain:
- **Runtime**: The execution engine that powers all agent operations
- **Identity**: The security layer that validates all requests
- **Gateway/Tools**: The action layer that connects agents to the world
- **Guardrails**: The safety layer that prevents catastrophic failures
- **Integration**: How they work together in every agent request

**3. Integrated Flow Example Command:**

Best demo command: "Perform a secure authenticated movement with safety checks"
- Shows Runtime processing the complex request
- Shows Identity validating the presenter's credentials
- Shows Gateway executing the movement tool
- Shows Guardrails ensuring movement is within safe bounds
- All 4 components visible in one command!

**4. Visual Timing:**

For integrated flow demo, use timing that's presentation-friendly:
- 500ms pause between component activations (visible but not slow)
- 1000ms for each component explanation in CommandDisplay
- 2000ms for integrated explanation before architecture teaching moment
- Total flow: ~6-8 seconds (engaging but not tedious)

**5. State Updates:**

Mark `interactionsDemonstrated: true` when:
- Component architecture teaching moment has been shown, OR
- Integrated flow demo has been completed

This allows other systems to know Epic 3 is fully demonstrated.

### Implementation Files (expected)

- `src/scenes/WorkshopScene.js` (primary orchestration, add new methods)
- `src/services/StateService.js` (add componentsDemonstrated tracking)
- `src/ui/CommandDisplay.js` (show integrated flow steps)
- `src/ui/TeachingMoment.js` (component architecture content)
- `src/ui/StatusGauge.js` (add highlight/pulse capability)
- `tests/e2e/component-interactions.spec.mjs` (new)

### Anti-Patterns to Avoid

❌ Don't create new component enable logic - reuse existing flows from Stories 3.1-3.4
❌ Don't create separate teaching moment UI - use existing TeachingMoment component
❌ Don't bypass StateService - always update state via service methods
❌ Don't hardcode component demo order - make it flexible (user can demo in any order)
❌ Don't make integrated demo fail if individual demos not shown - gracefully show them as part of integrated flow

### Code Patterns from Recent Commits

Recent commits (git log analysis):
- **0e3aa91**: Gateway/Tools implementation shows pattern for component activation + state updates
- **7dc474c**: Scene navigation and UI cleanup shows proper event handling patterns
- **8397b7b**: BMAD artifact updates show story completion patterns

Key patterns to follow:
- Emit `agentcore:processing-started` before async operations
- Emit `agentcore:processing-complete` after completion
- Update StateService before showing teaching moments
- Use `try/catch` around all AgentCore calls with fallback to scripted demo
- Test with Playwright e2e tests (follow `tests/e2e/gateway-tools.spec.mjs` pattern)

### Performance Considerations

- Integrated flow demo should complete in <10 seconds total
- Component highlights should be 300-500ms (visible but not distracting)
- Teaching moment should load instantly (content is local)
- Fallback mode must activate if backend takes >2 seconds (NFR1 compliance)

### Security & Error Handling

- All component enable calls go through AgentCoreService (centralized error handling)
- Fallback mode never fails - always provides scripted demo
- Teaching moments are static content (no security concerns)
- State updates are immutable (follow existing StateService patterns)

### References

- Epic 3 Story 3.5 requirements: `_bmad-output/planning-artifacts/epics/epic-3-core-component-demonstrations.md`
- Project rules: `_bmad-output/project-context.md`
- Architecture patterns: `_bmad-output/planning-artifacts/architecture/core-architectural-decisions.md`
- Implementation patterns: `_bmad-output/planning-artifacts/architecture/implementation-patterns-consistency-rules.md`
- State management: `src/services/StateService.js`
- AgentCore integration: `src/services/AgentCoreService.js`
- Workshop orchestration: `src/scenes/WorkshopScene.js`
- Previous demos (3.1-3.4): `_bmad-output/implementation-artifacts/3-[1-4]-*.md`
- Gateway/Tools reference (most recent): `tests/e2e/gateway-tools.spec.mjs`

## Latest Tech Information

### Web Speech API (Voice Commands)

**Latest Status (2026):**
- Chrome 132+ has stable SpeechRecognition API
- No API changes since implementation started
- Continuous recognition mode recommended for demo flow
- Interim results provide immediate feedback

**Implementation Notes:**
- Already implemented in VoiceIOService.js
- No updates needed for this story
- Reuse existing command parsing infrastructure

### Phaser 3.80.1 (Game Engine)

**Version Locked:**
- Project uses Phaser 3.80.1 (not upgrading to 3.81+ or 4.x)
- All APIs stable and tested
- Event system patterns well-established in codebase

**Implementation Notes:**
- Follow existing event patterns from BaseScene/ConfigurableScene
- Use `this.scene.events.emit()` for cross-component communication
- Particle systems (for visual effects) fully stable in 3.80.1

### AWS SDK for JavaScript v3 (AgentCore Integration)

**Backend Integration:**
- Python backend with boto3 handles all AWS SDK calls
- Frontend communicates via HTTP/WebSocket (already implemented)
- No browser SDK security issues

**Implementation Notes:**
- AgentCoreService.js already abstracts backend communication
- Component enable API already exists and tested
- No SDK updates needed for this story

### Playwright (E2E Testing)

**Latest Version (2026):**
- Playwright has stable browser automation API
- Project uses headless Chrome for testing
- Already configured in `playwright.config.mjs`

**Implementation Notes:**
- Follow patterns from `tests/e2e/gateway-tools.spec.mjs`
- Use `page.locator()` with data-testid attributes
- Test both live and fallback modes

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.5 (Cursor) - SM Agent with YOLO workflow execution

### Debug Log References

_To be added during implementation_

### Completion Notes List

- Ultimate context engine analysis completed
- Comprehensive developer guide created with full Epic 3 context
- All component demos (3.1-3.4) analyzed for integration patterns
- Git history reviewed for implementation patterns
- Architecture and PRD requirements integrated
- Latest tech stack versions verified (Phaser 3.80.1, Web Speech API, AWS SDK v3)
- Fallback strategy aligned with risk mitigation requirements
- E2E testing pattern established from gateway-tools spec

### File List

- `_bmad-output/implementation-artifacts/3-5-component-interactions-dependencies.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (to be updated)
