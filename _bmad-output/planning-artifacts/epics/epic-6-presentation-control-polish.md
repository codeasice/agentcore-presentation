# Epic 6: Presentation Control & Polish

**Epic Goal:** Presenter has full control over presentation pace and navigation, and the presentation delivers a polished, professional visual experience.

### Story 6.1: Presentation Pace Control

As a **presenter**,
I want **to control the pace of component demonstrations**,
So that **I can adjust timing based on audience engagement and questions**.

**Acceptance Criteria:**

**Given** component demonstrations are in progress
**When** presenter wants to control pace (FR23)
**Then** presenter can slow down demonstrations
**And** presenter can speed up demonstrations
**And** pace control is smooth and responsive
**And** pace changes don't disrupt the presentation flow

**Given** pace is adjusted
**When** pace control is used
**Then** demonstration timing adjusts accordingly
**And** visual feedback shows pace adjustment
**And** presentation remains smooth

**Technical Notes:**
- Pace control in StateService and SceneManager
- Adjusts timing of component demonstrations
- Smooth transitions when pace changes
- Control interface for presenter

**FRs covered:** FR23

---

### Story 6.2: Pause & Resume Presentation

As a **presenter**,
I want **to pause and resume the presentation**,
So that **I can handle questions or unexpected interruptions**.

**Acceptance Criteria:**

**Given** presentation is running
**When** presenter pauses presentation (FR24)
**Then** presentation pauses immediately
**And** all animations and timers pause
**And** agent processing can be paused if safe
**And** pause state is clearly visible

**Given** presentation is paused
**When** presenter resumes presentation (FR24)
**Then** presentation resumes smoothly
**And** all animations and timers resume
**And** agent processing resumes if applicable
**And** presentation continues from pause point

**Given** presentation is paused
**When** pause state is active
**Then** pause indicator is visible
**And** presenter knows presentation is paused
**And** resume is clearly available

**Technical Notes:**
- Pause/resume in StateService and SceneManager
- Pauses Phaser timers and animations
- Pauses agent processing if safe
- Clear visual feedback for pause state
- Smooth resume functionality

**FRs covered:** FR24

---

### Story 6.3: Skip to Specific Demonstrations

As a **presenter**,
I want **to skip to specific component demonstrations**,
So that **I can jump to relevant sections or recover from issues**.

**Acceptance Criteria:**

**Given** presentation is running
**When** presenter wants to skip to specific demonstration (FR25)
**Then** presenter can skip to any component demonstration
**And** skip is immediate and smooth
**And** demonstration starts correctly
**And** state is updated appropriately

**Given** skip is requested
**When** skip occurs
**Then** current demonstration is stopped cleanly
**And** target demonstration is started
**And** transition is smooth
**And** no data is lost

**Technical Notes:**
- Skip functionality in SceneManager
- Allows jumping to specific component demos
- Clean stop of current demo
- Smooth start of target demo
- State management for skip operations

**FRs covered:** FR25

---

### Epic 7: Phase 2 Enhancements

**Epic Goal:** Additional AgentCore components (Memory, Observability, Browser/Code Interpreter) and advanced features (world testing environment, multi-player audience participation) are demonstrated if time permits.

**User Outcome:** Enhanced demonstrations and audience participation features that deepen understanding and engagement beyond the core MVP.

**FRs covered:** FR15, FR16, FR17, FR36, FR64, FR65, FR66, FR67, FR68

**Key Capabilities:**
- Memory component demonstration
- Observability component demonstration
- Browser/Code Interpreter tools demonstration
- World testing environment display
- Audience members join via URL
- Audience participant authentication and approval
- Audience participants interact with automatons
- Multi-participant interaction coordination
- Audience participants test guardrails

**Dependencies:** Requires Epic 1-6 (all MVP epics must be complete first).
