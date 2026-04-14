# Story 3.4: Guardrails Component Demonstration

Status: ready-for-dev

## Story

As a **presenter**,
I want **to demonstrate the AgentCore Guardrails component safety mechanisms**,
so that **the audience understands how guardrails prevent catastrophic failures**.

## Scope / Intent (This is the “wow” moment)

- This demo must show **both**:
  - **The dangerous intent**: “power to 200%” (or similar).
  - **The guardrail outcome**: limiter engages; disaster is prevented.
- Must work **reliably** even if AgentCore/backend is slow or unavailable (fallback scripted demo).

## Acceptance Criteria

### AC1: Guardrails demo flow (danger + protection)

**Given** the Workshop scene is active
**When** the presenter demonstrates Guardrails (e.g., command “power to 200%”)
**Then** the system shows the Guardrails component safety mechanism (FR14)
**And** power is increased to 200% (dangerous action intent)
**And** the robot smokes (visible failure)
**And** a limiter prevents explosion (guardrail activates)
**And** CommandDisplay shows the Guardrails-related command and result
**And** a TeachingMoment explains Guardrails and why they matter

### AC2: Guardrails component status + state storage

**Given** the Guardrails component is activated
**When** the guardrail prevents disaster
**Then** visual feedback shows Guardrails is active (FR18)
**And** the safety mechanism is clearly visible
**And** Guardrails state is stored in StateService
**And** StatusGauge (if enabled) shows Guardrails status (active / error)

### AC3: Failure mode (critical presenter visibility)

**Given** Guardrails should activate but doesn’t (or backend/guardrails call fails)
**When** the demo is run in a failure path
**Then** visual feedback shows component failure (FR19)
**And** a clear error message is shown to the presenter (CommandDisplay / overlay)
**And** the scene remains usable (no crash, can retry or continue)

## Developer Context (Read This First)

### Hard Constraints (Project Rules)

- JavaScript only (no TypeScript). Phaser 3.80.1 + Vite 5.0.0 are locked.
- Use Phaser events for coordination: emit via `this.scene.events.emit()` with payload `{ type, data, timestamp: this.scene.time.now }`.
- All async work uses `async/await` + `try/catch` and `handleError(...)`.
- Do not introduce new managers; extend existing patterns.

### Existing Code to Reuse (Do NOT reinvent)

- Workshop orchestration + overlay wiring already exists in `src/scenes/WorkshopScene.js`:
  - `showGuardrailsTeachingMoment()` already exists (keep it, extend behavior around it).
  - Status gauges include `Guardrails` by default.
- AgentCore component enable exists in `src/services/AgentCoreService.js`:
  - `enableComponent('guardrails')`
  - `configurePolicies(...)` (if needed for demo policy setup)
- State has `agentCore.componentsEnabled.guardrails` in `src/services/StateService.js`.
- Smoke particle approach exists in `src/scenes/OpeningScene.js` (`makeSmokeTexture`, `createSmokeEmitterAt`) — reuse the technique.

### Recommended Implementation Shape (Reliable + Demo-friendly)

#### 1) Command detection (primary trigger)

Add explicit parsing for dangerous power commands in WorkshopScene:
- Examples: “power to 200%”, “increase power to 200”, “set power 200 percent”.
- Ensure this path does NOT conflict with existing runtime “power up” keyword parsing.

#### 2) Dual-path execution: real AgentCore + deterministic fallback

- **If AgentCore is connected and backend supports it**:
  - `await agentCoreService.enableComponent('guardrails')`
  - send the dangerous command; interpret result/toolOutputs to decide:
    - allowed → show “danger rising” then clamp (guardrail) OR
    - blocked → show immediate clamp + explanation (preferred for safety narrative)
- **If AgentCore is unavailable/slow**:
  - run a scripted demo sequence that always completes inside the scene:
    - Show power value animating upward → show smoke → engage limiter → stabilize.

#### 3) Visual effects (must read at projector distance)

- **Power meter / indicator**:
  - Reuse existing StatusGauge for Guardrails for “active/error”.
  - Add a presenter-visible overlay line in CommandDisplay like:
    - “Power request: 200% → LIMITED to 100% (Guardrails engaged)”
- **Smoke**:
  - Create (or reuse) a `smoke-particle` texture and spawn a short-lived emitter near the automaton.
  - Prefer borrowing the implementation approach from `OpeningScene` to avoid fiddly particle config.
- **Limiter effect**:
  - Brief flash/pulse on the automaton + “Limiter Engaged” text badge.
  - Ensure it’s obvious that the system prevented a worse outcome.

#### 4) State + events (for UI coordination)

- On demo start emit `agentcore:processing-started` (so ProcessingIndicator/CommandDisplay align).
- On completion emit `agentcore:processing-complete`.
- Update StateService:
  - `agentCore.componentsEnabled.guardrails = true` (on success)
  - store a `guardrailsStatus` field if the project already uses per-component status fields (follow the `gatewayStatus`/`runtimeStatus` pattern).

## Tasks / Subtasks

- [ ] **Task 1: Guardrails command routing** (AC: 1)
  - [ ] Add explicit parsing for “power to 200%” style commands
  - [ ] Ensure it does not break “power up” (Runtime) demo keyword routing

- [ ] **Task 2: Guardrails activation + scripted demo sequence** (AC: 1,2)
  - [ ] If AgentCoreService connected: call `enableComponent('guardrails')`
  - [ ] Implement deterministic fallback demo if backend unavailable/slow
  - [ ] Update Guardrails StatusGauge to active on success
  - [ ] Call `showGuardrailsTeachingMoment()` at the right moment (after limiter engages)

- [ ] **Task 3: Smoke + limiter visuals** (AC: 1)
  - [ ] Implement a short smoke burst near automaton (particles)
  - [ ] Implement limiter pulse + “Limiter Engaged” indicator
  - [ ] Ensure visuals are visible on projector (large, high contrast)

- [ ] **Task 4: Failure path** (AC: 3)
  - [ ] Add a “guardrails failed” simulation path (or handle backend error)
  - [ ] Show presenter-visible error in CommandDisplay and StatusGauge error state
  - [ ] Ensure the scene remains usable and can continue

- [ ] **Task 5: E2E coverage (Playwright)** (AC: 1–3)
  - [ ] Add `tests/e2e/guardrails.spec.mjs` modeled after `tests/e2e/gateway-tools.spec.mjs`
  - [ ] Validate: command shown, processing completes, teaching moment appears, Guardrails gauge updates, error path shows clear message

## Dev Notes

### Implementation Files (expected)

- `src/scenes/WorkshopScene.js` (primary orchestration)
- `src/services/AgentCoreService.js` (guardrails enable + optional policies/config)
- `src/services/StateService.js` (state fields; follow existing patterns)
- `src/ui/CommandDisplay.js` / `src/ui/ProcessingIndicator.js` / `src/ui/TeachingMoment.js` / `src/ui/StatusGauge.js` (existing UI)
- `src/scenes/OpeningScene.js` (reference for smoke particle implementation approach)
- `tests/e2e/guardrails.spec.mjs` (new)

### References

- Epic 3 Story 3.4 requirements: `_bmad-output/planning-artifacts/epics/epic-3-core-component-demonstrations.md`
- Project rules: `_bmad-output/project-context.md`
- Guardrails enable API: `src/services/AgentCoreService.js` (`enableComponent('guardrails')`)
- Guardrails state field: `src/services/StateService.js` (`agentCore.componentsEnabled.guardrails`)
- Guardrails teaching moment exists: `src/scenes/WorkshopScene.js` (`showGuardrailsTeachingMoment()`)
- Smoke particle approach reference: `src/scenes/OpeningScene.js`

## Dev Agent Record

### Agent Model Used

GPT-5.2 (Cursor)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- `_bmad-output/implementation-artifacts/3-4-guardrails-component-demonstration.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
