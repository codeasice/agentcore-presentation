---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - '_bmad-output/analysis/brainstorming-session-2026-01-30-204807.md'
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture/index.md'
workflowType: 'epic-creation'
workflow_completed: true
epic_number: 7
epic_title: 'Agent Primer Educational Scene'
total_stories: 8
---

# agentcore-demo - Agent Primer Scene Epic Breakdown

## Overview

This document provides the epic and story breakdown for the Agent Primer Scene feature, decomposing the design specifications from the brainstorming session into implementable stories with complete acceptance criteria.

## Requirements Inventory

### Functional Requirements

**FR1:** Scene must display projection screen that descends mechanically from top with visible rope/string

**FR2:** Scene must display brass steampunk projector with visible projection beam to screen

**FR3:** Scene must display humanoid automaton diagram (intact, front view) on projection screen

**FR4:** System must play saw blade cutting animation that vertically cuts automaton and reveals cross-section

**FR5:** Scene must display all 9 agent components mapped to anatomical locations on automaton cross-section

**FR6:** User must be able to manually advance through components using keyboard/click controls

**FR7:** System must highlight current component with warm amber glow when selected

**FR8:** System must display text blurb beside each component showing: Name, Anatomical Analogy, Key Function

**FR9:** System must fade out previous component highlight when advancing to next component

**FR10:** Scene must display components in logical groupings: Foundation (2), Input (2), Processing (2), Monitoring (3)

**FR11:** Scene must use blueprint/drafting paper aesthetic with aged parchment texture

**FR12:** Optional components (Code Interpreter, Browser) must be shown in side panels with dotted connection lines

**FR13:** Policy component must be shown via callout detail bubble (engineering drawing convention)

**FR14:** Scene must display title block with blueprint information (bottom right corner)

**FR15:** User must be able to navigate to previous/next scenes via bottom navigation (always visible)

### Non-Functional Requirements

**NFR1:** Visual design must match golden-hour steampunk aesthetic from intro scene (warm brass/amber tones)

**NFR2:** Scene must use dark workshop environment with all light/color from projection

**NFR3:** Animation timing: Screen descent 3-4 seconds, Saw blade 5-7 seconds, Component transitions 0.5 seconds

**NFR4:** Total scene duration must be 3-5 minutes with presenter-controlled pacing

**NFR5:** Component analogies must be technically accurate for tech conference audience

**NFR6:** Text must use Victorian serif font with elegant curved pointer lines to components

**NFR7:** Blueprint elements (grid, dimensions, callouts) must be authentic to period technical drawings

**NFR8:** Manual progression control must eliminate presenter timing pressure (no auto-advance)

**NFR9:** Diagram must be immediately recognizable as Victorian technical blueprint

**NFR10:** All 9 component analogies must land clearly and memorably for audience

### Additional Requirements

**Asset Creation Requirements:**
- Dark workshop background (realistic, workbenches/tools in shadows)
- Brass steampunk projector (static image or animated GIF)
- Humanoid automaton intact front view (brass/copper Victorian mechanical)
- Saw blade cutting video (5-7 seconds, user-created)
- Automaton cross-section diagram with 9 components mapped
- 9 component highlight overlays (warm amber glow effects)
- Side panel illustrations (Backpack, Telescope, Testing Device)
- Callout detail bubble for Governor
- 9 text blurbs (component labels with descriptions)
- Blueprint aesthetic elements (grid, title block, annotations, dotted lines)

**Audio Requirements:**
- Projection screen descent sound (mechanical ratcheting, canvas unfurling)
- Projector activation sound (warm clicking/humming)
- Saw blade cutting audio (included in video or separate)
- Optional: Component highlight sounds (mechanical click or chime)
- Optional: Quiet workshop ambience

**Component Specifications (9 Total):**
1. Runtime → Body/Chassis (entire form)
2. Memory → Brain/Hippocampus (head, visible through cranium)
3. Gateway → Neural Pathways (wiring to eyes/ears/hands)
4. Identity → Antenna + Cipher Wheel (top of head)
5. Code Interpreter → Analytical Engine Backpack (side panel, optional attachment)
6. Browser → Telescope/Spyglass (side panel, attachable tool)
7. Policy → Mechanical Governor (back of neck, callout detail)
8. Observability → Diagnostic Panel (chest center, 5-7 gauges)
9. Evaluations → External Testing Device (wheeled cart, reusable asset)

**Presentation Narrative Requirements:**
- Component script/narration for each of 9 components (10-20 seconds each)
- Presenter notes/cue cards for on-screen text
- "REVIEW" indicator in vintage school-style font
- Logical grouping presentation sequence (Foundation → Input → Processing → Monitoring)

**Technical Integration Requirements:**
- Extends ConfigurableScene pattern from existing architecture
- JSON-driven scene configuration (consistent with SceneManager pattern)
- Phaser animation tweens for highlights and transitions
- Manual keyboard/click event handlers for progression
- Bottom navigation integration with existing scene navigation system

### FR Coverage Map

**FR1:** Epic 2 - Projection screen descent animation
**FR2:** Epic 2 - Brass projector with visible beam
**FR3:** Epic 1 - Humanoid automaton intact diagram
**FR4:** Epic 2 - Saw blade cutting animation
**FR5:** Epic 1 - 9 component cross-section mapping
**FR6:** Epic 3 - Manual keyboard/click controls
**FR7:** Epic 2 - Component highlight glow
**FR8:** Epic 3 - Text blurb display system
**FR9:** Epic 2 - Fade out previous highlight
**FR10:** Epic 3 - Logical grouping sequence
**FR11:** Epic 1 - Blueprint aesthetic
**FR12:** Epic 1 - Side panels with dotted lines
**FR13:** Epic 1 - Callout detail bubble
**FR14:** Epic 1 - Title block
**FR15:** Epic 3 - Bottom navigation

## Epic List

### Epic 7: Agent Primer Educational Scene
**User Outcome:** Presenter can display an educational scene that explains AI agent components using a theatrical Victorian blueprint diagram with anatomical analogies, ensuring audience baseline understanding before AgentCore deep-dive

**What users (presenter/audience) get:** A memorable, technically accurate educational moment using steampunk-themed anatomical metaphors, dramatic saw blade reveal, and manual progression through 9 agent components - creating "Victorian technical document" experience that sets foundation for understanding AgentCore

**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR9, FR10, FR11, FR12, FR13, FR14, FR15

**Key Capabilities:**
- Dark workshop environment with brass projector and projection screen
- Theatrical saw blade cutting animation revealing automaton cross-section
- 9 agent components mapped to anatomical locations (Runtime, Memory, Gateway, Identity, Code Interpreter, Browser, Observability, Evaluations, Policy)
- Blueprint/drafting paper aesthetic with Victorian engineering conventions
- Manual presenter-controlled progression through components
- Component grouping: Foundation → Input → Processing → Monitoring

**Dependencies:** None - Standalone educational scene, independent of AgentCore runtime

**Implementation Strategy:**
- Placeholder-first approach: Build scene framework with basic graphics, then layer in detailed assets
- Modular asset creation: Generate components individually for faster iteration
- Compositing layers: Phaser scene composition for flexible asset management
- Target resolution: Design 2560x1440, generate assets at 3840x2160

---

## Epic 7 Story Breakdown

(Detailed stories with acceptance criteria will be created in the next workflow step)

---

## Epic 7: Agent Primer Educational Scene

**Epic Goal:** Presenter can display an educational scene that explains AI agent components using a theatrical Victorian blueprint diagram with anatomical analogies, ensuring audience baseline understanding before AgentCore deep-dive

### Story 7.1: Scene Framework with Manual Progression

As a **presenter**,
I want to navigate through the Agent Primer scene using keyboard/click controls with placeholder graphics,
So that I can validate the interaction flow and pacing before final assets are ready.

**Acceptance Criteria:**

**Given** the presentation is running and Agent Primer scene is loaded
**When** I press spacebar or click
**Then** the scene advances to the next component in sequence (0 through 8)
**And** I can use arrow keys (left/right) to navigate backward/forward through components
**And** bottom navigation shows scene controls (previous scene, next scene)
**And** the scene uses ConfigurableScene pattern and loads from `config/scenes/agent-primer.json`
**And** placeholder graphics (colored rectangles) represent the 9 components
**And** current component index is tracked in scene state (0-8)

---

### Story 7.2: Component Display System

As a **presenter**,
I want each component to highlight with amber glow and display descriptive text when selected,
So that the audience can clearly see which component is being explained.

**Acceptance Criteria:**

**Given** the Agent Primer scene is active with a current component selected
**When** the current component is displayed
**Then** a warm amber glow overlay appears on that component (fade in 0.5 seconds)
**And** the previous component's highlight fades out (0.5 seconds)
**And** a text blurb appears beside the component showing: Component Name (large), Anatomical Analogy (medium), Key Function (small)
**And** text blurb has Victorian serif font on semi-transparent dark panel
**And** elegant curved pointer line connects text to component
**And** components are presented in logical grouping sequence:
  - Group 1: Runtime (0), Memory (1)
  - Group 2: Gateway (2), Browser (3)
  - Group 3: Code Interpreter (4), Identity (5)
  - Group 4: Policy (6), Observability (7), Evaluations (8)
**And** text blurb fades out when advancing to next component

---

### Story 7.3: Workshop Environment Assets

As a **presenter**,
I want the scene to display a dark workshop environment with brass projector and projection screen,
So that the steampunk aesthetic creates the proper atmospheric foundation.

**Acceptance Criteria:**

**Given** the Agent Primer scene loads
**When** the scene initializes
**Then** a dark workshop background is displayed (realistic, workbenches/tools in shadows)
**And** a brass steampunk projector sprite appears positioned to the side
**And** a projection beam (light ray with dust particles) extends from projector to screen area
**And** projection beam uses warm amber/yellow light color
**And** an old-fashioned canvas projection screen sprite is visible
**And** all assets match golden-hour steampunk aesthetic from intro scene
**And** assets are designed for 2560x1440 display, generated at 3840x2160 for scaling
**And** high contrast: bright projection content against dark room background

---

### Story 7.4: Automaton Base Diagrams

As a **presenter**,
I want to display both intact and cross-section automaton diagrams with blueprint aesthetic,
So that the saw blade reveal can dramatically show the anatomical components inside.

**Acceptance Criteria:**

**Given** the Agent Primer scene is displaying projection content
**When** the automaton diagram phase begins
**Then** an intact humanoid automaton diagram appears (front view, brass/copper Victorian mechanical style)
**And** the automaton has fully mechanical construction with visible gears at joints, riveted plates
**And** automaton is ~2700px wide (sized for projection screen area)
**And** after saw blade animation, cross-section automaton replaces intact version
**And** cross-section shows same automaton outline with dark interior (deep brown/black background)
**And** cross-section has interior cavity exposed where 9 components will be positioned
**And** blueprint aesthetic overlay includes: aged parchment texture, subtle grid lines, border frame
**And** title block appears in bottom right corner with:
  ```
  ANATOMICAL DIAGRAM
  AI AGENT COMPONENTS
  SCALE: NOT TO SCALE
  WORKSHOP: AGENTCORE LABORATORY
  ```
**And** technical notations and dimension markers appear in margins

---

### Story 7.5: Component Illustrations - Foundation & Input Groups

As a **presenter**,
I want Foundation and Input group component sprites displayed with proper anatomical positioning,
So that the first half of the component explanation is visually complete.

**Acceptance Criteria:**

**Given** the cross-section automaton is displayed
**When** Foundation and Input group components are loaded
**Then** Runtime (Body/Chassis) sprite covers entire automaton form outline
**And** Memory (Brain) sprite appears in head region, visible through transparent cranium panel
**And** Memory shows brass/copper brain mechanism with hippocampus region highlighted
**And** Gateway (Neural Pathways) sprite shows fine copper wire/tube bundles from brain to eyes, ears, hands
**And** Gateway uses Victorian electrical wiring aesthetic with elegant routing
**And** Browser (Telescope/Spyglass) appears in RIGHT side panel with dotted connection lines to hand
**And** Browser shows brass telescope with leather grip, multi-segment collapsible design
**And** Side panel label reads: "ATTACHABLE TOOL - External Navigation"
**And** dotted lines use brass/gold color matching blueprint aesthetic
**And** all sprites use warm brass/copper/bronze tones
**And** components glow warm amber when highlighted

---

### Story 7.6: Component Illustrations - Processing & Monitoring Groups

As a **presenter**,
I want Processing and Monitoring group component sprites displayed with proper positioning,
So that the second half of the component explanation is visually complete.

**Acceptance Criteria:**

**Given** the cross-section automaton is displayed
**When** Processing and Monitoring group components are loaded
**Then** Code Interpreter (Analytical Engine Backpack) appears in LEFT side panel with dotted lines to shoulder mounts
**And** Backpack shows compact brass mechanism with visible gears, calculation wheels, steam vents, ticker tape
**And** Side panel label reads: "OPTIONAL ATTACHMENT - Computational Processing"
**And** Identity (Antenna + Cipher Wheel) sprite appears on top of head, extending upward
**And** Identity shows brass antenna with 3-4 ring cipher wheel at base, visible symbols/letters on rings
**And** Policy (Mechanical Governor) appears in callout detail bubble showing side view of neck area
**And** Governor shows traditional flyball design with spinning weighted balls, brass arms
**And** Callout has leader line pointing to neck location on main diagram
**And** Observability (Diagnostic Panel) sprite appears on chest center
**And** Panel shows brass plate with 5-7 analog gauges, needle displays, warning lights (amber/red), ornate frame
**And** Evaluations (External Testing Device) appears beside automaton as wheeled brass cart
**And** Testing device shows multiple gauges, 2-3 probes extending toward automaton, paper tape printout, dotted probe lines
**And** all sprites maintain Victorian technical illustration style
**And** External Testing Device asset is reusable for workshop demonstration scenes

---

### Story 7.7: Theatrical Animation Sequences

As a **presenter**,
I want dramatic theatrical animations (screen descent, saw blade cut, highlights) to create memorable visual impact,
So that the educational moment feels cinematic and engaging.

**Acceptance Criteria:**

**Given** the Agent Primer scene begins
**When** the scene entrance animation plays
**Then** projection screen descends mechanically from top with visible rope/string (3-4 seconds)
**And** mechanical ratcheting and canvas unfurling sound plays during descent
**And** projector activates with warm clicking/humming sound
**And** intact automaton diagram appears on screen
**And** after brief pause, saw blade cutting video plays (5-7 seconds, user-created)
**And** saw blade descends from top, cuts vertically through center of automaton
**And** front half of automaton drops away with dramatic sound effects
**And** cross-section is revealed showing interior components
**And** component highlight system uses Phaser tween animations
**And** highlight glow fades in smoothly (0.5 seconds) with warm amber effect
**And** previous highlight fades out as new component activates
**And** text blurbs fade in/out smoothly (0.5 seconds)
**And** optional subtle component highlight sound (mechanical click or chime)
**And** optional quiet workshop ambience plays in background
**And** all audio assets maintain appropriate volume levels (voice-first priority)

---

### Story 7.8: Content Integration & Testing

As a **presenter**,
I want component narration scripts and presenter notes integrated with end-to-end testing,
So that I can confidently deliver technically accurate explanations with proper pacing.

**Acceptance Criteria:**

**Given** all Agent Primer scene assets and animations are complete
**When** the scene is tested end-to-end
**Then** component narration script exists for all 9 components (10-20 seconds speaking time each)
**And** scripts include: Component Name, Anatomical Analogy explanation, Key Function description
**And** presenter notes/cue cards are created showing on-screen text content for memory aids
**And** "REVIEW" indicator appears in vintage school-style font at scene start
**And** total scene duration is 3-5 minutes with presenter-controlled pacing
**And** scene transitions smoothly from introduction scene (fade from sky/balloon)
**And** scene transitions smoothly to next scene via bottom navigation
**And** all 9 component analogies are validated for technical accuracy by tech conference standards
**And** visual consistency is validated: golden-hour steampunk aesthetic matches intro scene
**And** blueprint aesthetic is immediately recognizable as Victorian technical document
**And** diagram is legible on both laptop screen (2560x1440) and conference projector (1920x1080)
**And** high contrast projection content reads well on potentially dim projectors
**And** manual progression control eliminates timing pressure (no auto-advance)
**And** keyboard handlers work correctly: spacebar/click = next, arrows = forward/back
**And** all acceptance criteria from Stories 7.1-7.7 are validated in integration test

### FR Coverage Map

{{requirements_coverage_map}}

## Epic List

{{epics_list}}
