# Story 3.3: Gateway/Tools Component Demonstration

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **presenter**,
I want **to demonstrate the AgentCore Gateway/Tools component connection**,
So that **the audience understands how agents connect to external tools and systems**.

## Acceptance Criteria

**Given** the workshop scene is active
**When** the presenter demonstrates Gateway/Tools component
**Then** Gateway/Tools component connection is demonstrated (FR13)
**And** character can move/walk in the game world (tool connection visible)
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

## Tasks / Subtasks

- [x] Task 1: Gateway/Tools command detection and activation flow (AC: first Given/When/Then)
  - [x] Map gateway/tool commands ("gateway", "tools", "connect tools", "move forward") to a single handler
  - [x] If AgentCoreService is connected, call `enableComponent('gateway')`
  - [x] If tool outputs are available, route via `agentcore:tool-output` events
  - [x] If AgentCoreService unavailable or fails, use fallback path with local command parsing
  - [x] Emit `agentcore:processing-started` and `agentcore:processing-complete` events for UI coordination
- [x] Task 2: Character movement demonstration (AC: character moves)
  - [x] Use existing GameControlBridge action routing (`move_character`, `perform_gesture`)
  - [x] Ensure movement uses Phaser tweens via `WorkshopScene.moveCharacterTo()`
  - [x] Add visible "tool connected" indicator (badge or panel)
- [x] Task 3: Command display + teaching moment wiring (AC: CommandDisplay + TeachingMoment)
  - [x] Ensure gateway/tools command text appears in `CommandDisplay`
  - [x] On success, mark latest command executed and show tool execution response text
  - [x] Trigger `showGatewayTeachingMoment()` after successful activation
- [x] Task 4: StateService updates for Gateway/Tools (AC: state stored)
  - [x] Update `agentCore.componentsEnabled.gateway` to `true` on success
  - [x] Update `agentCore.gatewayStatus` (or reuse `runtimeStatus` pattern) and store timestamp
  - [x] On failure, set status to `error` and append error to `errors` array
- [x] Task 5: Failure handling and presenter visibility (AC: failure feedback)
  - [x] Emit `agentcore:error` with clear message on connection failure
  - [x] Update Gateway StatusGauge to `error` and show failure message in CommandDisplay
  - [x] Keep UI responsive: show ProcessingIndicator if processing exceeds 2s

## Dev Notes

### Architecture Compliance

**Scene + Overlay Integration:**
- Gateway/Tools demo lives in `WorkshopScene` [Source: src/scenes/WorkshopScene.js]
- Game control uses `GameControlBridge` for tool output routing [Source: src/bridge/GameControlBridge.js]
- Overlay UI components (CommandDisplay, ProcessingIndicator, TeachingMoment, StatusGauge) are managed via OverlayUIHelper [Source: src/ui/OverlayUIHelper.js]
- Use `this.scene.events.emit()` for cross-component communication [Source: _bmad-output/project-context.md#Event-System-Rules]

**AgentCore Integration:**
- Use `AgentCoreService.enableComponent('gateway')` [Source: src/services/AgentCoreService.js]
- Tool outputs emit `agentcore:tool-output` for GameControlBridge to act on [Source: src/services/AgentCoreService.js]

### Technical Requirements

**Language & Framework:**
- JavaScript ES6+ only (NO TypeScript) [Source: _bmad-output/project-context.md#Technology-Stack]
- Phaser 3.80.1 (do not upgrade) [Source: _bmad-output/project-context.md#Technology-Stack]
- Use ES6 module syntax and named exports for classes [Source: _bmad-output/project-context.md#Language-Specific-Rules]

**Event System:**
- Event naming format: `{component}:{action}` (e.g., `agentcore:tool-output`) [Source: _bmad-output/project-context.md#Event-System-Rules]
- Event payload structure: `{ type, data, timestamp }` using `this.scene.time.now` [Source: _bmad-output/project-context.md#Event-System-Rules]

**State Management:**
- State updates must be immutable and go through `StateService.updateState()` [Source: src/services/StateService.js]
- Do not mutate state directly from scenes or UI [Source: _bmad-output/project-context.md#State-Management-Rules]

### File Structure Requirements

**Primary Implementation Files:**
- Gateway demo orchestration: `src/scenes/WorkshopScene.js`
- Tool routing: `src/bridge/GameControlBridge.js`
- AgentCore integration: `src/services/AgentCoreService.js`
- State updates: `src/services/StateService.js`
- Command UI: `src/ui/CommandDisplay.js`
- Processing indicator: `src/ui/ProcessingIndicator.js`
- Teaching moment modal: `src/ui/TeachingMoment.js`
- Status gauge UI: `src/ui/StatusGauge.js`

### UX Requirements

**Command-Response Loop:**
- Gateway demo must follow the command-response-demonstration flow: command → confirmation → processing → response → visual demo → teaching moment [Source: _bmad-output/planning-artifacts/ux-design-specification.md#2-5-Experience-Mechanics]

**Overlay UI Behavior:**
- ProcessingIndicator appears after 2s of processing (NFR1/NFR3) [Source: src/ui/ProcessingIndicator.js]
- TeachingMoment is modal and auto-dismisses (default 10s) [Source: src/ui/TeachingMoment.js]
- StatusGauge supports active/error states with visible indicators [Source: src/ui/StatusGauge.js]

### Dependencies

- Prefer Runtime (3.1) and Identity (3.2) demo flows ready before Gateway/Tools demo.

### Testing Requirements

**Manual Test Scenarios (Chrome):**
1. In WorkshopScene, issue "move forward" or "gateway tools" command:
   - Command appears in CommandDisplay
   - ProcessingIndicator appears if response >2s
   - Tool connected indicator appears
   - Character moves in game world
   - StatusGauge switches to active
   - TeachingMoment displays Gateway/Tools explanation
2. Simulate tool output via `agentcore:tool-output` and verify movement/gesture
3. Simulate backend failure:
   - CommandDisplay shows error
   - Gateway StatusGauge switches to error
   - Error message visible to presenter
4. Confirm StateService stores gateway state (`componentsEnabled.gateway`)

### Project Structure Notes

**Alignment with Unified Project Structure:**
- Gateway demo changes remain in `WorkshopScene`, `GameControlBridge`, and UI/service layers
- No new managers should be created (extend existing patterns only)
- Keep Phaser scene inheritance intact: `WorkshopScene` extends `ConfigurableScene`

### References

**Source Documents:**
- Epic 3 Story 3.3 requirements: [Source: _bmad-output/planning-artifacts/epics/epic-3-core-component-demonstrations.md]
- Project Context Rules: [Source: _bmad-output/project-context.md]
- UX Mechanics (command-response loop): [Source: _bmad-output/planning-artifacts/ux-design-specification.md#2-5-Experience-Mechanics]

**Relevant Code:**
- WorkshopScene action routing: [Source: src/scenes/WorkshopScene.js]
- GameControlBridge tool outputs: [Source: src/bridge/GameControlBridge.js]
- AgentCore tool output emission: [Source: src/services/AgentCoreService.js]
- CommandDisplay behavior: [Source: src/ui/CommandDisplay.js]
- ProcessingIndicator timing: [Source: src/ui/ProcessingIndicator.js]
- StatusGauge states: [Source: src/ui/StatusGauge.js]
- TeachingMoment modal behavior: [Source: src/ui/TeachingMoment.js]

**FRs Covered:**
- FR13, FR18, FR19 [Source: _bmad-output/planning-artifacts/prd.md]

### Previous Story Intelligence

**N/A - First Gateway/Tools story in Epic 3**

### Git Intelligence

**Not applicable** (no previous story dependency for this epic)

## Dev Agent Record

### Agent Model Used

gpt-5.2-codex

### Debug Log References

### Completion Notes List

- Implemented Gateway/Tools local handler in `WorkshopScene` with connected-path (`AgentCoreService.enableComponent('gateway')`) and fallback demo mode.
- Added tool-output-driven movement (`move_character`) and extended `GameControlBridge` parsing for "move forward".
- Added presenter-visible tool connection indicator and wired StatusGauge + TeachingMoment + CommandDisplay result text.
- Added Playwright coverage for success + failure scenarios.

**Tests run:**
- `npm run test:e2e`

### File List

- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/3-3-gateway-tools-component-demonstration.md`
- `src/services/StateService.js`
- `src/bridge/GameControlBridge.js`
- `src/scenes/WorkshopScene.js`
- `tests/e2e/gateway-tools.spec.mjs`

### Change Log

- 2026-01-25: Implemented Gateway/Tools demonstration flow (activation, tool output routing, movement, UI feedback) + added e2e tests.
