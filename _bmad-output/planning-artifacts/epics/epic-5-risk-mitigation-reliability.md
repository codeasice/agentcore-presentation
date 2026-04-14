# Epic 5: Risk Mitigation & Reliability

**Epic Goal:** System handles all failure scenarios gracefully with automatic fallbacks, maintaining presenter confidence and audience engagement even when technical issues occur.

### Story 5.1: Pre-Computed Response System

As a **presenter**,
I want **pre-computed responses to activate automatically when agent is slow**,
So that **the presentation continues smoothly even if agent responses are delayed**.

**Acceptance Criteria:**

**Given** agent response time exceeds threshold
**When** response time exceeds 10 seconds (NFR2, NFR4)
**Then** pre-computed response is activated automatically (FR46, NFR31)
**And** pre-computed response is displayed seamlessly
**And** activation feels intentional, not like a failure
**And** presenter can continue presentation smoothly

**Given** critical component demos need pre-computed responses
**When** pre-computed responses are needed
**Then** responses are stored in `public/assets/precomputed/` directory
**And** responses are loaded when needed
**And** responses match the expected live responses
**And** responses are displayed with same visual feedback as live responses

**Technical Notes:**
- FallbackService in `src/services/FallbackService.js`
- Pre-computed responses in `public/assets/precomputed/` (JSON format)
- Automatic activation on timeout (>10 seconds)
- Seamless fallback - feels intentional
- Configuration in `config/services/fallback-config.json`

**FRs covered:** FR46, NFR2, NFR4, NFR31

---

### Story 5.2: Timeout Handling & Graceful Degradation

As a **presenter**,
I want **timeout scenarios to be handled gracefully**,
So that **the presentation doesn't stall or appear broken**.

**Acceptance Criteria:**

**Given** agent response is taking too long
**When** response time exceeds 2 seconds (NFR1)
**Then** "thinking" indicator appears automatically (FR52, NFR3)
**And** progressive feedback is displayed (NFR3)
**And** presenter sees that system is processing

**Given** agent response exceeds timeout threshold
**When** total response time exceeds 10 seconds (NFR2, NFR4)
**Then** timeout is handled gracefully (FR47)
**And** fallback response is activated (NFR31)
**And** error is logged for analysis (NFR34)
**And** presenter can continue presentation

**Given** timeout occurs
**When** fallback is activated
**Then** fallback feels seamless and intentional
**And** audience doesn't notice the failure
**And** presentation continues smoothly

**Technical Notes:**
- Timeout handling in FallbackService
- Progressive feedback via ProcessingIndicator
- Automatic fallback activation
- Error logging without disrupting presentation
- Configuration for timeout thresholds

**FRs covered:** FR47, FR52, NFR1, NFR2, NFR3, NFR4, NFR31, NFR34

---

### Story 5.3: Network Connectivity & Backup Systems

As a **presenter**,
I want **backup network connections and offline mode**,
So that **the presentation works even if primary network fails**.

**Acceptance Criteria:**

**Given** primary WiFi connection fails
**When** network connectivity is lost
**Then** system detects network failure (FR50)
**And** hotspot backup can be activated (FR48, NFR36)
**And** system switches to backup network seamlessly (NFR32)
**And** connection is restored when network returns (NFR12)

**Given** network is unavailable
**When** offline mode is needed
**Then** system operates in offline mode with pre-computed responses (FR54, NFR37)
**And** static command display fallback is available (FR49, NFR38)
**And** presentation can continue without network
**And** offline mode feels intentional, not broken

**Given** network connectivity is restored
**When** connection returns
**Then** system resumes normal operation gracefully (NFR12)
**And** connection state is updated
**And** presenter is notified of reconnection

**Technical Notes:**
- Network monitoring in RealtimeService
- Hotspot backup capability
- Offline mode with pre-computed responses
- Static fallback display
- Seamless switching between modes
- Configuration for network settings

**FRs covered:** FR48, FR49, FR50, FR54, NFR12, NFR32, NFR36, NFR37, NFR38

---

### Story 5.4: Agent Response Failure Handling

As a **presenter**,
I want **agent response failures to be handled without crashing**,
So that **the presentation continues even when agent fails**.

**Acceptance Criteria:**

**Given** agent response fails
**When** failure occurs
**Then** system handles failure without crashing (FR51)
**And** error is logged for analysis (NFR34)
**And** fallback response is activated if available
**And** error is displayed to presenter (NFR30)
**And** presenter can continue or skip the demonstration

**Given** agent response fails
**When** failure is handled
**Then** visual feedback shows error state (NFR30)
**And** error message is clear and helpful
**And** presenter knows what went wrong
**And** presenter can recover from error (FR29)

**Given** failed demonstration needs to be skipped
**When** presenter wants to skip
**Then** system allows skipping failed demonstrations (FR55, NFR33)
**And** presentation can continue
**And** state is updated appropriately

**Technical Notes:**
- Error handling in AgentCoreService and FallbackService
- Error logging without disrupting presentation
- Visual error feedback
- Skip/reset capability
- Error recovery mechanisms

**FRs covered:** FR29, FR51, FR55, NFR30, NFR33, NFR34

---

### Story 5.5: Recorded Backup Content

As a **presenter**,
I want **recorded backup video available for worst-case scenarios**,
So that **I have a fallback if everything else fails**.

**Acceptance Criteria:**

**Given** worst-case failure scenario occurs
**When** all other fallbacks fail
**Then** recorded backup video can be activated (FR53, NFR35)
**And** video plays smoothly
**And** video covers critical demonstrations
**And** activation feels intentional

**Given** recorded backup is needed
**When** backup is activated
**Then** video is loaded and played
**And** video quality is good
**And** video covers all 4 core component demos
**And** presenter can control video playback

**Technical Notes:**
- Recorded backup video in `public/assets/backup/` or similar
- Video player integration
- Manual activation by presenter
- Worst-case fallback option
- Covers critical demonstrations

**FRs covered:** FR53, NFR35

---

### Story 5.6: Manual Backup System Activation

As a **presenter**,
I want **to manually activate backup systems when needed**,
So that **I have control over fallback activation**.

**Acceptance Criteria:**

**Given** presenter wants to activate backup
**When** backup system activation is requested (FR26)
**Then** presenter can manually activate backup systems
**And** backup systems activate on command
**And** activation is immediate
**And** presenter maintains control

**Given** backup systems are available
**When** presenter activates backup
**Then** appropriate backup system is activated
**And** backup system works as expected
**And** presenter can continue presentation

**Technical Notes:**
- Manual backup activation controls
- Presenter can trigger fallbacks
- Control interface for backup systems
- Immediate activation on command

**FRs covered:** FR26

---

### Epic 6: Presentation Control & Polish

**Epic Goal:** Presenter has full control over presentation pace and navigation, and the presentation delivers a polished, professional visual experience.

**User Outcome:** Presenter feels confident and in control, and the presentation looks beautiful and well-crafted with attention to detail.

**FRs covered:** FR23, FR24, FR25

**Key Capabilities:**
- Control demonstration pace
- Pause/resume presentation
- Skip to specific component demonstrations

**Dependencies:** Requires Epic 1 (scene navigation foundation).
