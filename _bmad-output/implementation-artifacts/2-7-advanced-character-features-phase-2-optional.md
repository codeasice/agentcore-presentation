# Story 2.7: Advanced Character Features (Phase 2 - Optional)

Status: ready-for-dev

## Story

As a **presenter**,
I want **advanced character features like camera input and basic lip sync**,
so that **the agent character interaction is more engaging (if time permits)**.

## Scope / Intent

- **This is Phase 2 / optional**: implement the smallest reliable version first.
- **MVP intent**:
  - Camera: capture a single frame on-demand, send it with the “describe the audience” command, show + speak the description.
  - Lip sync: “good-enough” mouth movement while TTS is speaking (not full viseme/phoneme sync).

## Acceptance Criteria

### AC1: Camera input “describe audience”

**Given** camera input is available (Phase 2)
**When** the presenter requests “describe the audience” (voice or typed)
**Then** the app requests camera permission **only from a user gesture** (not on page load)
**And** captures a frame (image) and sends it to AgentCore backend for processing
**And** the agent response describes the audience
**And** the description is displayed and spoken
**And** if permission is denied/unavailable, the system falls back gracefully (typed-only interaction continues, no crash)

### AC2: Basic lip sync while speaking

**Given** the agent is speaking via Web Speech API SpeechSynthesis
**When** lip sync is enabled
**Then** the character shows a visible “talking” mouth animation while speech is in progress
**And** the animation stops promptly when speech ends/cancels
**And** the implementation does not require phoneme/viseme data (acceptable to approximate)

## Developer Context (Read This First)

### Hard Constraints (Project Rules)

- JavaScript only (no TypeScript).
- Phaser 3.80.1 locked; Vite 5.0.0 locked.
- All async operations must use `async/await` + `try/catch`.
- Emit cross-component events via `this.scene.events.emit()` and use payload shape `{ type, data, timestamp: this.scene.time.now }`.
- Do **not** store sensitive data (no camera frames persisted; no credentials).

### Existing Components to Reuse (Do NOT reinvent)

- **Command input flow**: existing CommandInput + VoiceIOService patterns (typed fallback mandatory).
- **Agent request flow**: `src/services/AgentCoreService.js` `sendCommand()` and event emissions.
- **Character animation hooks**: Workshop scene already handles movement/gesture and emits `agentcore:processing-complete`.
- **Error handling**: `src/utils/errorHandler.js` via `handleError(...)`.

### Recommended Implementation Shape

#### Camera capture

- Add a new per-scene service: `src/services/CameraInputService.js`
  - `constructor(scene) { this.scene = scene; }`
  - `async requestStream()` → calls `navigator.mediaDevices.getUserMedia({ video: true, audio: false })`
  - `captureFrame()` → draw current video frame to an offscreen `<canvas>` and return `{ mimeType, base64 }`
  - `stop()` → stop tracks and clear references
- Permission UX:
  - Only call `getUserMedia` in response to a user gesture (button click / explicit command confirmation).
  - If user denies camera: emit `camera:error` and continue without blocking the presentation.

#### Sending camera data to AgentCore

- Extend `AgentCoreService.sendCommand()` to support an optional image payload:
  - `sendCommand(command, source, { imageBase64, imageMimeType } = {})`
  - Backend contract expected for Phase 2: command + image → response text.
  - If backend doesn’t support image yet: detect and fallback to a text-only “camera unavailable” response.

#### Lip sync (pragmatic)

Web Speech API does not provide visemes/phonemes. Implement “good-enough” lip sync:

- In the TTS path (where `SpeechSynthesisUtterance` is created), emit:
  - `tts:speaking-started`
  - `tts:speaking-ended`
  - `tts:speaking-cancelled`
- In Workshop character rendering:
  - Start a simple loop/timer while speaking that alternates mouth-open / mouth-closed frames (or toggles a “mouth” sprite).
  - Stop the loop on end/cancel; ensure cleanup on scene shutdown.

## Tasks / Subtasks

- [ ] **Task 1: CameraInputService foundation** (AC: 1)
  - [ ] Create `src/services/CameraInputService.js` with request/capture/stop APIs
  - [ ] Add safe cleanup on scene shutdown (stop tracks, remove listeners)
  - [ ] Emit `camera:ready` / `camera:error` events with standard payload format

- [ ] **Task 2: “Describe audience” command path** (AC: 1)
  - [ ] Add a presenter action (button/confirm step) that triggers camera permission + single-frame capture
  - [ ] Integrate captured image into AgentCore request (extend `AgentCoreService.sendCommand`)
  - [ ] Display + speak the resulting description (existing response UI + TTS)
  - [ ] Add graceful fallback when camera denied/unavailable/backend missing support

- [ ] **Task 3: Basic lip sync while speaking** (AC: 2)
  - [ ] Emit `tts:*` speaking lifecycle events from TTS path
  - [ ] Implement a simple “talking” animation in WorkshopScene that runs while speaking is true
  - [ ] Ensure animation stops on end/cancel and doesn’t leak timers/listeners

- [ ] **Task 4: Feature gating (Phase 2 safety)** (AC: 1,2)
  - [ ] Add config flags (prefer `config/services/` or existing config mechanism) for `cameraEnabled` and `lipSyncEnabled`
  - [ ] Default to disabled in production demos unless explicitly enabled

- [ ] **Task 5: Manual test checklist** (AC: 1,2)
  - [ ] No permission prompt on load
  - [ ] Permission prompt appears only after explicit action
  - [ ] Deny permission → app continues; command still works (text-only)
  - [ ] Allow permission → camera capture succeeds; description shown + spoken
  - [ ] Lip sync toggles while speaking and stops immediately on end/cancel

## Dev Notes

### Security / Privacy

- Camera access must be explicitly requested and only used for a single frame per request.
- Stop the camera stream immediately after capture (unless intentionally keeping it open for repeated requests).
- Never persist frames to disk or storage.

### Performance

- Capture a modest resolution frame (e.g., 640×360) unless higher detail is required.
- Avoid doing heavy image processing on the main thread; keep capture minimal.

### UX / Presentation

- Provide a clear visible indicator when camera is active (overlay UI).
- If camera is unavailable, the fallback message must be presenter-friendly (no scary error dumps).

### References

- Epic source: `_bmad-output/planning-artifacts/epics/epic-2-agent-character-basic-interaction.md` (Story 2.7)
- Project rules: `_bmad-output/project-context.md`
- Permissions best practices: `https://web.dev/articles/permissions-best-practices`
- getUserMedia docs: `https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia`
- Speech synthesis docs: `https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance`

## Dev Agent Record

### Agent Model Used

GPT-5.2 (Cursor)

### Debug Log References

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.

### File List

- `src/services/CameraInputService.js` (new)
- `src/services/AgentCoreService.js` (modify)
- `src/scenes/WorkshopScene.js` (modify for lip sync animation / events)
- `config/services/*` or `config/tools/*` (if adding feature flags/config)
