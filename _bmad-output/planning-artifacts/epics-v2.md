---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
workflowComplete: true
completedDate: '2026-03-16'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture/index.md'
  - '_bmad-output/planning-artifacts/architecture/core-architectural-decisions.md'
  - '_bmad-output/planning-artifacts/architecture/project-structure-boundaries.md'
  - '_bmad-output/planning-artifacts/architecture/implementation-patterns-consistency-rules.md'
  - '_bmad-output/planning-artifacts/ux-design-specification.md'
  - 'cowork/agentcore-demo-guide.md'
version: 'v2 — Revised 4-week sprint scope (March 2026)'
priorEpics: '_bmad-output/planning-artifacts/epics/'
---

# agentcore-demo - Epic Breakdown (v2 — 4-Week Sprint)

## Overview

This document provides the revised epic and story breakdown for agentcore-demo, aligned to the March 2026 scope revision: 3-scene narrative arc (Overview → Workshop checklist → World interactive), 4-week timeline, Workshop-first delivery.

Prior epics (14-week scope) preserved at `_bmad-output/planning-artifacts/epics/`.

## Requirements Inventory

### Functional Requirements

> Full comprehensive list from PRD. Legend: **[EXISTING]** = already implemented, **[REVISED]** = scope changed, **[NEW]** = March 2026 revision, **[DEFERRED]** = out of 4-week sprint
>
> **For epic/story creation, focus on [NEW] and [REVISED] items. [EXISTING] items are done. [DEFERRED] items are out of scope.**

**Agent Character Interaction (FR1-10)**
- FR1: [DEFERRED] Voice input
- FR2: [EXISTING] Typed command input
- FR3: [EXISTING] Agent responds with visible game actions
- FR4: [DEFERRED] Audio output (TTS)
- FR5: [EXISTING] Text responses displayed visually
- FR6: [EXISTING] Basic animations (stand, move, gesture, powerup)
- FR7: [DEFERRED] Camera/audience description
- FR8: [DEFERRED] Lip sync
- FR9: [EXISTING] Command display (what was received)
- FR10: [EXISTING] Processing indicator

**Workshop Scene — Checklist/Showcase (FR11-20)**
- FR11: [NEW] Card/panel for each of 9 AgentCore components
- FR12: [NEW] Name, description, difficulty, local dev availability per card
- FR13: [NEW] CLI commands revealed on interaction
- FR14: [NEW] Python code snippets per component
- FR15: [NEW] Sample terminal/API output per component
- FR16: [NEW] Cost information per component
- FR17: [NEW] JSON-driven data (not hardcoded)
- FR18: [REVISED] Robot character ambient in Workshop (idle only)
- FR19: [REVISED] Presenter paces through components
- FR20: [NEW] Works entirely offline

**Manual / Agent Toggle (FR21-27)**
- FR21: [NEW] Visible toggle in World scene
- FR22: [NEW] Manual mode: typed commands → direct game actions
- FR23: [NEW] Agent mode: commands → AgentCore backend
- FR24: [NEW] Agent mode: tool outputs → game actions via GameControlBridge
- FR25: [NEW] Instant toggle switch
- FR26: [NEW] Both modes produce same visual actions
- FR27: [NEW] Manual always works as fallback

**Component Demonstrations — Workshop Showcase (FR28-38)**
- FR28-36: [REVISED/NEW] All 9 components showcased with CLI, code, and output
- FR37: [EXISTING] Visual feedback on component activation
- FR38: [EXISTING] Visual feedback on component failure/disable

**Component Demonstrations — World Live (FR39-48)**
- FR39: [NEW] Runtime live integration
- FR40: [NEW] Gateway/Tools live via MCP
- FR41: [NEW] Tool outputs trigger game actions
- FR42: [NEW] Google social login (Cognito + Identity)
- FR43: [NEW] User identity passed to agent context
- FR44: [NEW] Local dev auth bypass
- FR45: [NEW] Cedar policy enforcement (should-have)
- FR46: [NEW] Policy violation feedback
- FR47: [DEFERRED] Memory live demo
- FR48: [DEFERRED] Observability trace panel live

**Presentation Control (FR49-57)** — All [EXISTING]

**Visual Environment (FR58-63)** — All [EXISTING] except FR61 [REVISED] (World scene now core, was Phase 2)

**Code & Command Display (FR64-69)** — All [EXISTING]

**Risk Mitigation (FR70-80)** — FR70-78 [EXISTING], FR79-80 [NEW] (toggle + Workshop as fallbacks)

**AgentCore Integration (FR81-87)** — FR81-84,86-87 [EXISTING], FR85 [NEW] (Google social login)

**Audience Engagement (FR88-91)** — All [DEFERRED]

**Chat Interface (FR92)** — [DEFERRED]

### Non-Functional Requirements

**Agent Response Performance**
- NFR1: Agent must provide first response indication within 2 seconds of command receipt
- NFR2: Agent must complete full response within 10 seconds of command receipt
- NFR3: System displays progressive feedback when response time exceeds 2 seconds
- NFR4: System handles timeout scenarios with fallback responses when total response time exceeds 10 seconds

**Game Performance**
- NFR5: Game world must maintain ≥30 FPS during all scenes
- NFR6: Scene transitions must complete within 1 second without visible stuttering
- NFR7: Animations must play smoothly without frame drops

**System Resource Performance**
- NFR8: CPU usage below 80% during normal operation
- NFR9: Memory usage below 4GB during normal operation
- NFR10: Resource usage optimized to prevent system overload

**Network Performance**
- NFR11: Real-time agent communication handles latency up to 500ms without degrading UX
- NFR12: System gracefully handles network interruptions and resumes when connectivity restored

**AgentCore Integration**
- NFR13: AgentCore runtime connection established within 5 seconds
- NFR14: Stable connection maintained throughout 50-60 minute presentation
- NFR15: AgentCore authentication and identity verification works reliably
- NFR16: Reconnection supported if connection is lost

**Real-Time Communication**
- NFR21: Bidirectional communication between game world and AgentCore agent
- NFR22: Minimal latency between command and game world response
- NFR23: Graceful degradation when network conditions are poor

**Browser Integration**
- NFR24: Works reliably in Chrome (latest stable version)
- NFR25: Supports WebSocket or SSE for real-time communication

**Presentation Reliability**
- NFR27: Zero critical failures during 50-60 minute presentation
- NFR28: All 9 components showcased in Workshop; at least Runtime + Gateway/Tools working live in World
- NFR29: Graceful recovery from minor failures without interrupting presentation flow
- NFR30: Visual feedback when errors occur

**Error Recovery**
- NFR31: Pre-computed responses activate automatically when agent response exceeds thresholds
- NFR32: Backup systems switch seamlessly when primary systems fail
- NFR33: Presenter can skip or reset failed demos without restarting
- NFR34: Errors logged for post-presentation analysis

**Backup Systems**
- NFR35: Recorded backup video available for worst-case failure
- NFR36: Hotspot network backup when primary WiFi fails
- NFR37: Offline mode with pre-computed responses when network unavailable
- NFR38: Static command display fallback when agent integration fails

**Data Persistence**
- NFR39: Presentation state maintained during scene transitions
- NFR40: Browser refresh handled gracefully (clean restart)

**Authentication & Identity**
- NFR41: AgentCore authentication credentials handled securely
- NFR42: Presenter identity validated through AgentCore Identity component
- NFR43: Unauthorized access to presentation controls prevented

**Data Protection**
- NFR44: HTTPS for all network communications
- NFR45: No sensitive auth data stored in browser storage
- NFR46: Auth token expiration and refresh handled gracefully

**Deferred (Not in scope for 4-week sprint)**
- ~~NFR17-20: Voice I/O~~
- ~~NFR26: WebRTC/camera~~

### Additional Requirements (from Architecture)

**Infrastructure & Backend:**
- AR1: FastAPI Python backend with boto3 for AWS AgentCore integration
- AR2: WebSocket (native browser API) for real-time bidirectional communication
- AR3: HTTP REST fallback if WebSocket fails (graceful degradation)
- AR4: AWS credentials stored server-side only (never exposed to browser)

**Frontend Architecture:**
- AR5: DOM overlay on Phaser canvas for UI components (OverlayManager pattern)
- AR6: Manager + Service pattern (StateService, AgentCoreService, etc.)
- AR7: Event-driven communication via Phaser events (no direct service coupling)
- AR8: Immutable state management via StateService

**Existing Infrastructure to Reuse:**
- AR9: GameControlBridge already translates tool outputs to game actions
- AR10: CommandInput, CommandDisplay, ProcessingIndicator UI components exist
- AR11: AgentCoreService already handles backend communication with token refresh
- AR12: StateService already provides immutable state container with event emission
- AR13: Existing robot spritesheets (walk, standing, wave, powerup) and animation configs

**UX Design Considerations:**
- AR14: Steampunk hardware interface aesthetic (brass/copper panels, CRT backgrounds)
- AR15: 7 custom overlay components defined (OverlayManager, CommandDisplay, CommandInput, ProcessingIndicator, TeachingMoment, CodeSnippet, StatusGauge)
- AR16: Design tokens established (Brass #B8860B, Gold #FFD700, Copper #B87333)

### FR Coverage Map

| FR Range | Epic | Status | Description |
|----------|------|--------|-------------|
| FR1, FR4, FR7-8 | — | DEFERRED | Voice I/O, camera, lip sync |
| FR2-3, FR5-6, FR9-10 | (existing) | EXISTING | Character interaction basics |
| FR11-20 | Epic 1 | NEW/REVISED | Workshop checklist |
| FR21-27 | Epic 2 | NEW | Manual/Agent toggle |
| FR28-36 | Epic 1 | NEW/REVISED | 9 component showcases |
| FR37-38 | Epic 1 | EXISTING | Component visual feedback |
| FR39-44 | Epic 3 | NEW | Runtime, Gateway, Identity live |
| FR45-46 | Epic 4 | NEW | Policy enforcement |
| FR47-48 | — | DEFERRED | Memory, Observability live |
| FR49-57 | (existing) | EXISTING | Presentation control |
| FR58-60, FR62 | (existing) | EXISTING | Visual environment |
| FR61 | Epic 2 | REVISED | World scene (now core) |
| FR63 | Epic 2 | EXISTING | Robot in World scene |
| FR64-69 | (existing) | EXISTING | Code/command display |
| FR70-78 | (existing) | EXISTING | Risk mitigation (existing) |
| FR79 | Epic 2 | NEW | Toggle as fallback |
| FR80 | Epic 1 | NEW | Workshop as fallback |
| FR81-84, FR86-87 | (existing) | EXISTING | AgentCore integration basics |
| FR85 | Epic 3 | NEW | Google social login |
| FR88-92 | — | DEFERRED | Audience, chat |

## Epic List

### Epic 1: Workshop Component Showcase (Week 1 — Safety Net)

**Epic Goal:** Presenter can walk through all 9 AgentCore components showing real CLI commands, code snippets, sample output, and cost data. This is a complete educational presentation that works standalone, entirely offline.

**User Outcome:** The presentation has a reliable, shippable scene that delivers full educational value about AgentCore setup — even if nothing else ships.

**FRs covered:** FR11-20, FR28-36, FR37, FR38, FR80

**Key Capabilities:**
- 9 component cards with interactive reveal (CLI, code, output, cost)
- JSON-driven data from `agentcore-demo-guide.md`
- Robot character ambient with idle animations
- Conveyor belt and steampunk workshop environment (existing)
- Works entirely offline — no backend dependency
- IS the presentation fallback if nothing else ships

**Dependencies:** None. This is the foundation.

---

### Epic 2: World Scene with Manual/Agent Toggle (Week 2)

**Epic Goal:** Presenter demonstrates an interactive robot character responding to typed commands in the World scene. Visible toggle switches between Manual mode (direct game actions, no backend) and Agent mode (routed to AgentCore). Manual mode always works as a reliability fallback.

**User Outcome:** The robot is alive and interactive in the World scene. The presenter controls it via commands, and can switch between manual control and agent-driven control with a visible toggle.

**FRs covered:** FR18, FR21-27, FR61, FR63, FR79

**Key Capabilities:**
- World scene with character animation system (migrated from existing Workshop)
- Command input (text box, existing component reused)
- Visible Manual/Agent toggle in UI
- Manual mode: typed commands → direct game actions (move, gesture, interact)
- Agent mode: typed commands → backend (wired up in Epic 3)
- Toggle serves as demo teaching moment AND fallback mechanism

**Dependencies:** Reuses existing character animations, CommandInput, GameControlBridge. Epic 1 not required but expected to be done first.

---

### Epic 3: Live AgentCore Integration (Week 2-3)

**Epic Goal:** Agent mode in the World scene is powered by real AWS AgentCore. The robot responds to natural language via Runtime, executes tools via Gateway, and users authenticate via Google social login. This is the "it's actually real" moment.

**User Outcome:** The agent character operates autonomously — the presenter types a request, the real AgentCore agent processes it, calls tools, and the robot acts. Users log in securely with Google.

**FRs covered:** FR39-44, FR85

**Key Capabilities:**
- Runtime integration: agent invocation and response cycle
- Gateway/Tools integration: agent tool calls → game actions
- Identity: Google social login via AWS Cognito
- Authenticated identity passed to agent context
- Local dev bypass for development and fallback
- Agent mode in toggle now actually works

**Dependencies:** Epic 2 (toggle and World scene must exist). Identity should be started early in Week 2.

---

### Epic 4: Policy Enforcement (Week 3 — Should-Have)

**Epic Goal:** Presenter can demonstrate "try to break it" — Cedar policies block unauthorized tool calls, and the audience sees the policy violation feedback.

**User Outcome:** A powerful enterprise governance demo moment — the audience sees that agents can be constrained by policy, and violations are caught and displayed.

**FRs covered:** FR45-46

**Key Capabilities:**
- Cedar policy definitions for tool call authorization
- Policy violation visual feedback (blocked action + reason)
- "Try to make the agent misbehave" demo beat

**Dependencies:** Epic 3 (needs real AgentCore integration for policy to enforce against).

---

## Epic 1: Workshop Component Showcase

**Epic Goal:** Presenter can walk through all 9 AgentCore components showing real CLI commands, code snippets, sample output, and cost data. This is a complete educational presentation that works standalone, entirely offline.

### Story 1.1: Workshop Component Data Configuration

As a presenter,
I want all 9 AgentCore component data (CLI commands, code, output, cost) stored in a structured JSON file,
So that the Workshop scene is data-driven and easy to update without code changes.

**Acceptance Criteria:**

**Given** the Workshop scene needs component data
**When** a JSON configuration file is created at `public/config/scenes/6-workshop-components.json`
**Then** it contains entries for all 9 components (Runtime, Identity, Policy, Observability, Evaluations, Memory, Gateway, Browser, Code Interpreter)
**And** each entry includes: name, description, demoDifficulty, localDev (boolean), cliCommands (array of strings), codeSnippet (string), sampleOutput (string), costInfo (string)
**And** all data is sourced from `cowork/agentcore-demo-guide.md`
**And** the file loads successfully via ConfigManager

*Covers: FR17, FR28-36*

---

### Story 1.2: Workshop Scene Checklist Layout

As a presenter,
I want the Workshop scene rebuilt as a clean checklist of component cards,
So that I can walk through each AgentCore component in a clear, organized format.

**Acceptance Criteria:**

**Given** the existing WorkshopScene (3,053 lines)
**When** the scene is rebuilt as a checklist layout
**Then** 9 component cards are displayed, each showing component name, description, demo difficulty, and local dev availability
**And** the robot character is present with idle animation (existing spritesheets reused)
**And** the conveyor belt visual is preserved (existing asset reused)
**And** the steampunk workshop background is preserved
**And** the presenter can scroll or navigate through the component list
**And** the existing 3K-line interactive demo code is removed (character interaction, voice IO, AgentCore service, command listeners, etc.)

*Covers: FR11, FR12, FR18, FR19*

---

### Story 1.3: Interactive Component Card Reveal

As a presenter,
I want to click or toggle each component card to reveal its CLI commands, code snippet, sample output, and cost data,
So that I can walk the audience through the actual setup for each component.

**Acceptance Criteria:**

**Given** a component card is displayed in collapsed state
**When** the presenter clicks or toggles the card
**Then** the card expands to reveal: CLI commands section, Python code snippet section, sample output section, and cost information section
**And** code snippets have syntax highlighting or monospace formatting for readability
**And** the presenter can collapse the card to return to the overview
**And** only one card is expanded at a time (or configurable)
**And** keyboard navigation works (arrow keys, enter to toggle)
**And** the component data loads from the JSON configuration (Story 1.1)

*Covers: FR13, FR14, FR15, FR16*

---

### Story 1.4: Workshop Offline Verification & Presentation Fallback

As a presenter,
I want the Workshop scene to work entirely offline with no backend dependency,
So that I have a guaranteed-functional presentation even if all live integrations fail.

**Acceptance Criteria:**

**Given** the Workshop scene is loaded
**When** there is no network connectivity and no backend running
**Then** all 9 component cards display correctly with full data
**And** all interactions (expand, collapse, navigate) work without errors
**And** component cards show visual state (highlighted when active, dimmed when not)
**And** the scene can be navigated to and from adjacent scenes (Overview → Workshop → World)
**And** the presenter can deliver a complete presentation using only Overview + Workshop scenes

*Covers: FR20, FR37, FR38, FR80*

---

## Epic 2: World Scene with Manual/Agent Toggle

**Epic Goal:** Presenter demonstrates an interactive robot character responding to typed commands in the World scene. Visible toggle switches between Manual mode (direct game actions, no backend) and Agent mode (routed to AgentCore). Manual mode always works as a reliability fallback.

### Story 2.1: World Scene Foundation

As a presenter,
I want the World scene to display the robot character with full animations and a steampunk world environment,
So that there's an interactive scene where the agent can operate in "the real world."

**Acceptance Criteria:**

**Given** the World scene is loaded
**When** the scene initializes
**Then** the steampunk world/map background displays (existing asset `steampunk-map.png`)
**And** the robot character is present with idle animation playing
**And** the character supports all existing animations: idle, walkRight, walkLeft, gesture, powerup
**And** the character animation system is migrated from the existing WorkshopScene code (spritesheets, animation configs, tween management)
**And** the scene navigation works (from Workshop → World → Conclusion)

*Covers: FR61, FR63*

---

### Story 2.2: Manual Command Mode

As a presenter,
I want to type commands that directly control the robot character in the World scene,
So that I can demonstrate the robot's capabilities without any backend dependency.

**Acceptance Criteria:**

**Given** the World scene is active with the robot character
**When** the presenter types `move right` (or similar movement command) in the command input
**Then** the robot walks to the right with walk animation playing
**And** when the presenter types `wave` (or gesture command), the robot performs the wave/gesture animation
**And** when the presenter types `powerup`, the robot performs the powerup animation
**And** the command display shows what command was received
**And** the processing indicator shows briefly during command parsing
**And** the CommandInput component (existing) is positioned in the World scene
**And** the GameControlBridge (existing) translates commands to game actions: move_character, perform_gesture, interact_object
**And** all commands work with no backend running (purely client-side)

*Covers: FR22, FR26*

---

### Story 2.3: Manual/Agent Toggle UI

As a presenter,
I want a visible toggle in the World scene that switches between Manual and Agent mode,
So that I can demonstrate both direct control and agent-driven control, and always have a fallback.

**Acceptance Criteria:**

**Given** the World scene is active
**When** the scene loads
**Then** a visible toggle switch is displayed (steampunk-styled), defaulting to Manual mode
**And** the toggle clearly labels "Manual" and "Agent" modes
**When** the toggle is set to Manual mode
**Then** typed commands directly trigger game actions (as per Story 2.2)
**When** the toggle is set to Agent mode
**Then** typed commands are routed to the AgentCore backend via AgentCoreService (existing)
**And** if the backend is unavailable, the system shows a connection status indicator
**And** tool outputs from AgentCore are translated to game actions via GameControlBridge
**When** the presenter clicks the toggle
**Then** the mode switches instantly with no delay or loading state
**And** both modes produce the same visual game actions (move_character, perform_gesture, interact_object)
**And** Manual mode always works as a fallback — if Agent mode fails, toggling to Manual recovers immediately

*Covers: FR21, FR23, FR24, FR25, FR27, FR79*

---

## Epic 3: Live AgentCore Integration

**Epic Goal:** Agent mode in the World scene is powered by real AWS AgentCore. The robot responds to natural language via Runtime, executes tools via Gateway, and users authenticate via Google social login. This is the "it's actually real" moment.

### Story 3.1: Google Social Login (Identity)

As a user visiting the published demo,
I want to log in with my Google account,
So that the application is secured and I can be identified by the AgentCore agent.

**Acceptance Criteria:**

**Given** the application is loaded in a browser
**When** the user is not authenticated
**Then** a login screen or prompt is displayed with a "Sign in with Google" button
**When** the user clicks "Sign in with Google"
**Then** the Google OAuth flow initiates via AWS Cognito
**And** after successful authentication, the user is redirected back to the application
**And** the user's identity (name, email) is displayed in the UI
**And** the authenticated identity is available to pass to AgentCore agent context
**When** the application is running in local development mode
**Then** a dev bypass skips authentication and uses a mock identity
**And** the bypass is controlled by an environment variable or config flag
**When** the Cognito token expires
**Then** the system handles token refresh gracefully without interrupting the presentation

*Covers: FR42, FR43, FR44, FR85*

---

### Story 3.2: Runtime & Gateway/Tools Integration

As a presenter,
I want the Agent mode toggle to connect to a real AgentCore agent that processes my commands and controls the robot via tools,
So that the audience sees a live, real AI agent powering the robot — not a simulation.

**Acceptance Criteria:**

**Given** the World scene is active and the toggle is set to Agent mode
**When** the presenter types a command (e.g., "move to the right side of the screen")
**Then** the command is sent to the AgentCore Runtime via the backend (FastAPI → boto3)
**And** the AgentCore agent processes the command using the configured model
**And** the agent invokes tool calls (move_character, perform_gesture, interact_object) via the Gateway
**And** the Gateway tool definitions are MCP-compatible
**And** tool outputs are returned to the frontend via AgentCoreService
**And** the GameControlBridge translates tool outputs to game actions
**And** the robot performs the requested action with the correct animation
**When** the agent response takes longer than 2 seconds
**Then** the processing indicator is visible
**When** the agent response times out (>10 seconds)
**Then** the system falls back gracefully (error displayed, Manual mode available via toggle)
**When** the authenticated user identity is available (from Story 3.1)
**Then** it is passed to the AgentCore agent context so the agent knows who it's talking to

*Covers: FR39, FR40, FR41*

---

## Epic 4: Policy Enforcement

**Epic Goal:** Presenter can demonstrate "try to break it" — Cedar policies block unauthorized tool calls, and the audience sees the policy violation feedback.

### Story 4.1: Cedar Policy Enforcement & Violation Feedback

As a presenter,
I want Cedar policies to block unauthorized agent tool calls and show the audience visible feedback when a policy is violated,
So that I can demonstrate the "try to break it" moment — proving agents can be constrained by governance rules.

**Acceptance Criteria:**

**Given** the AgentCore agent is connected via Runtime and Gateway (Epic 3)
**When** Cedar policy definitions are configured for the agent's tool calls
**Then** the Policy component intercepts tool calls before execution
**And** permitted tool calls execute normally (robot performs the action)
**When** the presenter issues a command that violates a policy (e.g., a restricted action or exceeding a threshold)
**Then** the policy evaluation returns DENY
**And** the UI displays visible feedback: the blocked action name, the denial reason, and the policy that triggered it
**And** the robot does NOT perform the blocked action
**And** the presenter can explain to the audience why the action was blocked
**When** no Policy component is configured (e.g., local dev or Policy not set up)
**Then** all tool calls pass through without policy evaluation (graceful skip)

*Covers: FR45, FR46*

---

---

### Epic 5: Cloud Deployment & Public Access (Week 3-4)

**Epic Goal:** Deploy the frontend and backend to AWS so the demo is publicly accessible from any device, laptop-independent, supports multi-user sessions, and exposes the trigger API for external agents to call via AgentCore Gateway.

**User Outcome:** The demo runs in the cloud. Anyone with the URL can access it. The presenter isn't tethered to a specific laptop. External agents can trigger animations via a stable AWS-hosted API. Multi-user sessions work with Identity (Cognito) already in place.

**FRs covered:** AR1, AR3, NFR11, NFR12, NFR13, NFR27, NFR44

**Key Capabilities:**
- FastAPI backend containerized and deployed to AWS App Runner (WebSocket-compatible)
- Frontend continues deploying via existing GitHub Pages pipeline (free, already working)
- GitHub Actions CI/CD for backend — auto-deploys on push to main (backend/** path)
- All configuration aligned to cloud URLs (CORS, Cognito callbacks, API base URL)
- MCP Gateway target registered against App Runner URL — external agents call trigger endpoints
- Infra scripts for initial setup/teardown (consistent with existing `infra/` pattern)
- Works alongside local dev workflow — cloud deployment is additive, not replacing localhost

**Dependencies:** Epic 3 (Identity and Runtime integration must exist). Works best after Epic 4 (Policy) so all features are deployed together, but not strictly required.

---

### Epic 5 Stories

### Story 5.1: Backend Containerization & App Runner Deployment

As a presenter,
I want the FastAPI backend deployed to AWS App Runner,
So that the backend is publicly accessible, laptop-independent, and supports WebSocket connections from any browser.

**Acceptance Criteria:**

**Given** the existing FastAPI backend (`backend/main.py` + services)
**When** a Dockerfile is created for the backend
**Then** it builds successfully and the container runs locally with the same behavior as `uvicorn main:app`
**And** all Python dependencies from `backend/requirements.txt` are included
**And** environment variables are passed at runtime (not baked into the image)

**Given** the Docker image is built
**When** it is deployed to AWS App Runner
**Then** the service is accessible via a public HTTPS URL
**And** the health endpoint (`GET /health`) returns 200
**And** WebSocket connections (`/ws`) work through App Runner
**And** the trigger endpoints (`POST /api/trigger/gesture`, etc.) are reachable
**And** the command endpoint (`POST /api/agentcore/command`) works in both mock and live agent mode

**Given** the existing `infra/` script pattern
**When** deployment scripts are created
**Then** `infra/cloud/setup.ps1` deploys the backend to App Runner
**And** `infra/cloud/teardown.ps1` removes the App Runner service
**And** the scripts follow the same conventions as other `infra/` scripts (common.ps1, .state files)

---

### Story 5.2: Frontend Hosting via GitHub Pages (Existing Pipeline)

As a user,
I want to access the demo at a public URL with the frontend connecting to the cloud backend,
So that I can experience the presentation from any device without depending on the presenter's laptop.

**Acceptance Criteria:**

**Given** the existing GitHub Actions deploy workflow (`.github/workflows/deploy.yml`)
**When** the workflow is updated to pass `VITE_API_URL` at build time
**Then** the deployed GitHub Pages site connects to the App Runner backend
**And** WebSocket connections from GitHub Pages reach App Runner `/ws`
**And** all scenes, assets, and configs load correctly
**And** local development (`npm run dev`) still uses localhost defaults

---

### Story 5.3: Cloud Configuration Alignment

As a developer,
I want all configuration updated to use cloud URLs instead of localhost,
So that the deployed frontend connects to the deployed backend and auth flows work end-to-end.

**Acceptance Criteria:**

**Given** the backend is deployed to App Runner with a public URL
**When** the frontend is deployed to GitHub Pages
**Then** the frontend's API base URL points to the App Runner URL (not localhost:8000)
**And** the WebSocket URL points to the App Runner URL
**And** CORS on the backend allows the GitHub Pages domain origin
**And** Cognito callback URLs include the GitHub Pages domain
**And** the login flow (Google OAuth → Cognito → callback → token exchange) works end-to-end
**And** token refresh works without interruption

**Given** the local development workflow
**When** running `npm run dev` + `uvicorn` locally
**Then** the existing localhost configuration still works (cloud config does not break local dev)
**And** configuration is environment-driven (e.g., `VITE_API_URL` for frontend, `.env` for backend)

---

### Story 5.4: Gateway Target Registration (Trigger API)

As a presenter,
I want the App Runner trigger API registered as an AgentCore MCP Gateway target,
So that external agents can call tools that trigger frontend animations via a stable cloud endpoint.

**Acceptance Criteria:**

**Given** the backend is deployed to App Runner (Story 5.1)
**When** the gateway setup script is updated
**Then** a new gateway target is registered pointing to the App Runner URL's OpenAPI spec
**And** the target exposes the trigger endpoints as MCP-compatible tools: `trigger_gesture`, `trigger_powerup`, `trigger_idle`, `trigger_move`
**And** the existing weather-api target is preserved (or replaced, presenter's choice)

**Given** an external agent connected to the MCP Gateway
**When** the agent calls `trigger_gesture` (or any trigger tool) via the Gateway
**Then** the Gateway routes the call to the App Runner trigger endpoint
**And** the App Runner backend broadcasts the action via WebSocket to all connected frontends
**And** the frontend animation plays

**Given** the existing agent (`infra/runtime/MyAgent`)
**When** it is configured to use the MCP Gateway
**Then** it can invoke trigger tools alongside its existing tools (code interpreter, browser, etc.)

---

## Backlog Summary

| Epic | Stories | FRs | Week | Priority |
|------|---------|-----|------|----------|
| Epic 1: Workshop Showcase | 4 stories (1.1–1.4) | 22 FRs | Week 1 | Must-have (safety net) |
| Epic 2: World Scene + Toggle | 3 stories (2.1–2.3) | 11 FRs | Week 2 | Must-have |
| Epic 3: Live AgentCore | 2 stories (3.1–3.2) | 7 FRs | Week 2–3 | Must-have |
| Epic 4: Policy Enforcement | 1 story (4.1) | 2 FRs | Week 3 | Should-have |
| Epic 5: Cloud Deployment | 4 stories (5.1–5.4) | 7 ARs/NFRs | Week 3–4 | Must-have |
| **Total** | **14 stories** | **49 FRs/ARs/NFRs** | **4 weeks** | |

Week 4 is buffer — no new stories. Testing, polish, end-to-end rehearsal only.
