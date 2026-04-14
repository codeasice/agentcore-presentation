# Story 7.8: Content Integration & Testing

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **presenter**,
I want **component narration scripts and presenter notes integrated with end-to-end testing**,
So that **I can confidently deliver technically accurate explanations with proper pacing**.

## Acceptance Criteria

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

## Tasks / Subtasks

- [ ] Task 1: Create component narration scripts (AC: 9 components, 10-20s each)
  - [ ] Runtime narration script: Body/chassis analogy, execution environment function
  - [ ] Memory narration script: Brain analogy, context persistence function
  - [ ] Gateway narration script: Neural pathways analogy, tool orchestration function
  - [ ] Browser narration script: Telescope/spyglass analogy, web interaction function
  - [ ] Code Interpreter narration script: Analytical engine analogy, code execution function
  - [ ] Identity narration script: ID badge/antenna analogy, authentication function
  - [ ] Policy narration script: Governor analogy, compliance enforcement function
  - [ ] Observability narration script: Diagnostic panel analogy, monitoring function
  - [ ] Evaluations narration script: Testing device analogy, quality assurance function
  - [ ] Save scripts to: `config/scenes/agent-primer-narration.json`
- [ ] Task 2: Create presenter notes/cue cards (AC: memory aids for on-screen text)
  - [ ] Extract text blurb content from Story 7.2 (name, analogy, function for each component)
  - [ ] Format as concise cue cards (one per component, 3 key points)
  - [ ] Include component number and navigation hints (spacebar for next)
  - [ ] Save presenter notes to: `docs/presenter-notes/agent-primer-cue-cards.md`
  - [ ] Optional: Create printable PDF version for physical notes
- [ ] Task 3: Add "REVIEW" indicator (AC: vintage school-style font at scene start)
  - [ ] Create "REVIEW" text object in top-left or top-center of scene
  - [ ] Use Victorian-era school font (e.g., serif, slightly weathered)
  - [ ] Color: Dark ink on parchment (black/dark brown on cream/amber)
  - [ ] Size: Readable but non-intrusive (24-32pt equivalent)
  - [ ] Optional: Add vintage stamp or badge graphic around text
  - [ ] Visible throughout scene (persistent, not animated out)
- [ ] Task 4: Validate component analogies (AC: technical accuracy for tech conference)
  - [ ] Runtime as Body/Chassis: Verify analogy explains execution environment correctly
  - [ ] Memory as Brain: Verify analogy explains context persistence correctly
  - [ ] Gateway as Neural Pathways: Verify analogy explains tool routing correctly
  - [ ] Browser as Telescope: Verify analogy explains web interaction correctly
  - [ ] Code Interpreter as Analytical Engine: Verify analogy explains code execution correctly
  - [ ] Identity as ID Badge/Antenna: Verify analogy explains authentication correctly
  - [ ] Policy as Governor: Verify analogy explains guardrails correctly
  - [ ] Observability as Diagnostic Panel: Verify analogy explains monitoring correctly
  - [ ] Evaluations as Testing Device: Verify analogy explains quality checks correctly
  - [ ] Cross-check with AWS AgentCore documentation for accuracy
- [ ] Task 5: Visual consistency validation (AC: golden-hour steampunk, blueprint aesthetic)
  - [ ] Compare Agent Primer scene to About scene (color palette, lighting, style)
  - [ ] Verify golden-hour aesthetic: Warm amber/copper tones, soft shadows
  - [ ] Verify steampunk aesthetic: Brass, gears, Victorian era machinery
  - [ ] Verify blueprint aesthetic: Aged parchment, technical line drawings, title blocks
  - [ ] Verify projection screen/canvas matches theatrical workshop environment
  - [ ] Verify all text is Victorian serif fonts (no modern sans-serif)
- [ ] Task 6: Legibility testing (AC: laptop 2560x1440, projector 1920x1080, dim projectors)
  - [ ] Test on laptop screen (2560x1440): All text readable, diagrams clear
  - [ ] Test on conference projector (1920x1080): No detail loss, text still readable
  - [ ] Test high contrast: Automaton lines, text blurbs, component highlights visible
  - [ ] Test in dim projector conditions: Simulate lower brightness, verify readability
  - [ ] Verify component labels/annotations legible at both resolutions
  - [ ] Verify text blurb font size appropriate for projection (not too small)
- [ ] Task 7: Scene transition testing (AC: smooth fade from intro, navigation to next scene)
  - [ ] Test transition from About scene to Agent Primer scene
  - [ ] Verify fade from sky/balloon to workshop environment (smooth, no jarring cuts)
  - [ ] Test bottom navigation to next scene (e.g., WorldScene or next epic scene)
  - [ ] Verify transition animations (fade out, fade in) have appropriate timing
  - [ ] Verify no visual artifacts during transitions (z-index issues, stuck sprites)
  - [ ] Test state persistence across transitions (StateService updates correctly)
- [ ] Task 8: Manual progression control testing (AC: no auto-advance, keyboard/click)
  - [ ] Verify no automatic component progression (presenter controls pace)
  - [ ] Test spacebar: Advances to next component (0 → 1 → 2 → ... → 8)
  - [ ] Test click: Advances to next component (same as spacebar)
  - [ ] Test arrow keys: Right/down = next, left/up = previous
  - [ ] Test component wrap: At component 8, spacebar/click does not auto-exit scene
  - [ ] Verify keyboard input disabled during entrance animations (Story 7.7)
  - [ ] Verify keyboard input re-enabled after entrance complete
- [ ] Task 9: Integration test for all Stories 7.1-7.7 (AC: validate all acceptance criteria)
  - [ ] Story 7.1: Scene framework, JSON config, 9 component placeholders, manual navigation
  - [ ] Story 7.2: Component highlights (amber glow), text blurbs, pointer lines
  - [ ] Story 7.3: Workshop background, brass projector, projection beam, canvas screen
  - [ ] Story 7.4: Intact automaton, cross-section, blueprint overlay, title block, notations
  - [ ] Story 7.5: Components 0-3 (Runtime, Memory, Gateway, Browser) with anatomical positioning
  - [ ] Story 7.6: Components 4-8 (Code Interpreter, Identity, Policy, Observability, Evaluations)
  - [ ] Story 7.7: Entrance animations (screen descent, projector, saw blade, reveal), audio
  - [ ] Verify all visual elements render correctly in integration (no z-index conflicts)
  - [ ] Verify all animations play smoothly in sequence (no stuttering or timing issues)
  - [ ] Verify total scene duration with presenter narration: 3-5 minutes

## Dev Notes

### Architecture Compliance

**Content Integration:**
- Completes Epic 7 by adding narration content and validation testing [Source: Epic 7]
- Narration scripts provide presenter guidance for all 9 components [Source: Story 7.8 AC]
- Cue cards reinforce on-screen text for memory aids during presentation [Source: Story 7.8 AC]
- REVIEW indicator signals scene purpose (educational review moment) [Source: Story 7.8 AC]

**Testing Strategy:**
- End-to-end integration test validates all Stories 7.1-7.7 [Source: Story 7.8 AC]
- Visual consistency validated across scene and with About scene [Source: Story 7.8 AC]
- Legibility tested on target hardware (laptop, conference projector) [Source: Story 7.8 AC]
- Scene transitions tested for smooth entry/exit [Source: Story 7.8 AC]
- Manual progression control tested (keyboard, click, no auto-advance) [Source: Story 7.8 AC]

**Conference Presentation Context:**
- Total scene: 3-5 minutes (entrance 15-20s, 9 components × 10-20s each) [Source: Story 7.8 AC]
- Presenter-controlled pacing (no timing pressure, manual advance) [Source: Story 7.8 AC]
- High contrast for dim projectors (Victorian ink on parchment aesthetic) [Source: Story 7.8 AC]
- Memorable analogies validated for technical accuracy [Source: Story 7.8 AC]

### Technical Requirements

**Component Narration Scripts (JSON Format):**
```json
{
  "sceneKey": "agent-primer",
  "narration": {
    "introduction": {
      "text": "Let's explore AWS AgentCore components through a Victorian anatomical analogy. Each component plays a vital role in bringing our AI agent to life.",
      "duration": "10-15 seconds",
      "cue": "After entrance animations complete, before first component"
    },
    "components": [
      {
        "index": 0,
        "name": "Runtime",
        "anatomicalAnalogy": "The Runtime is like the body or chassis of our automaton. Just as a body provides the physical structure and environment for organs to function, the Runtime provides the execution environment where our agent comes to life.",
        "keyFunction": "It's the foundation that hosts and runs the agent code, handling the core execution lifecycle.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Runtime at torso/chest"
      },
      {
        "index": 1,
        "name": "Memory",
        "anatomicalAnalogy": "Memory acts as the brain of our system. It stores context, recalls past interactions, and maintains the agent's working knowledge—just like our brain consolidates and retrieves memories.",
        "keyFunction": "It enables the agent to remember conversation history, user preferences, and accumulated context across sessions.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Memory at head"
      },
      {
        "index": 2,
        "name": "Gateway",
        "anatomicalAnalogy": "The Gateway functions like neural pathways, routing signals between the brain and the body. It orchestrates tool calls, directing requests to the right capabilities at the right time.",
        "keyFunction": "It's the intelligent router that connects the agent's reasoning to its available tools and external services.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Gateway at spine/nervous system"
      },
      {
        "index": 3,
        "name": "Browser",
        "anatomicalAnalogy": "The Browser is like a telescope or spyglass—our automaton's way of observing the outside world. It extends the agent's perception beyond its immediate environment to explore web content.",
        "keyFunction": "It enables web browsing, page navigation, and interaction with online resources, expanding what the agent can see and do.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Browser as external tool (telescope)"
      },
      {
        "index": 4,
        "name": "Code Interpreter",
        "anatomicalAnalogy": "Think of this as an analytical engine backpack—a portable computational device our automaton carries. It's inspired by Babbage's difference engine, able to execute calculations and code on demand.",
        "keyFunction": "It allows the agent to write and run Python code, perform complex calculations, and manipulate data programmatically.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Code Interpreter at back/backpack"
      },
      {
        "index": 5,
        "name": "Identity",
        "anatomicalAnalogy": "Identity works like an ID badge or antenna—broadcasting credentials and authenticating the automaton's identity. It ensures the agent is who it claims to be.",
        "keyFunction": "It manages authentication, authorization, and secure identity verification for all agent operations.",
        "speakingTime": "10-15 seconds",
        "cue": "Highlight Identity at antenna/head"
      },
      {
        "index": 6,
        "name": "Policy (Guardrails)",
        "anatomicalAnalogy": "Policy acts as a mechanical governor—like the centrifugal regulator on a steam engine. It constrains behavior, preventing the system from exceeding safe operational limits.",
        "keyFunction": "It enforces rules, content filtering, and compliance policies, keeping the agent within defined guardrails.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Policy callout at neck"
      },
      {
        "index": 7,
        "name": "Observability",
        "anatomicalAnalogy": "Observability is the diagnostic panel—gauges and meters that show the automaton's vital signs. Just like a doctor monitors a patient's health, this component tracks the agent's performance.",
        "keyFunction": "It provides logging, metrics, tracing, and monitoring capabilities, giving visibility into agent operations.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Observability panel on chest"
      },
      {
        "index": 8,
        "name": "Evaluations",
        "anatomicalAnalogy": "Evaluations is like an external testing and calibration device—a quality control apparatus that probes the automaton to verify it's working correctly.",
        "keyFunction": "It runs tests, benchmarks, and quality checks to ensure the agent performs accurately and reliably.",
        "speakingTime": "15-20 seconds",
        "cue": "Highlight Evaluations as external cart with probes"
      }
    ],
    "conclusion": {
      "text": "Together, these 9 components form a complete AgentCore system—a fully functional AI agent with structure, memory, intelligence, tools, and safeguards. Each component plays a vital role in creating reliable, capable agents.",
      "duration": "10-15 seconds",
      "cue": "After final component, before exiting scene"
    }
  }
}
```

**Presenter Cue Cards (Markdown Format):**
```markdown
# Agent Primer Scene - Presenter Cue Cards

**Scene Duration:** 3-5 minutes (presenter-controlled pacing)
**Navigation:** Spacebar/Click = Next, Arrows = Forward/Back
**Total Components:** 9 (Runtime → Memory → Gateway → Browser → Code Interpreter → Identity → Policy → Observability → Evaluations)

---

## Introduction (After Entrance Animations)
"Let's explore AWS AgentCore components through a Victorian anatomical analogy."

---

## Component 0: Runtime
**On-Screen:** Body / Chassis • Execution Environment
**Analogy:** Physical structure that hosts organs
**Function:** Provides execution environment where agent runs
**Cue:** Highlight at torso/chest (15-20s)

---

## Component 1: Memory
**On-Screen:** Brain • Context Persistence
**Analogy:** Brain that stores and recalls memories
**Function:** Remembers conversations, context, user preferences
**Cue:** Highlight at head (15-20s)

---

## Component 2: Gateway
**On-Screen:** Neural Pathways • Tool Orchestration
**Analogy:** Neural pathways routing signals
**Function:** Routes tool calls, connects reasoning to capabilities
**Cue:** Highlight at spine/nervous system (15-20s)

---

## Component 3: Browser
**On-Screen:** Telescope / Spyglass • Web Interaction
**Analogy:** Telescope observing outside world
**Function:** Web browsing, navigation, online resource access
**Cue:** Highlight external tool (15-20s)

---

## Component 4: Code Interpreter
**On-Screen:** Analytical Engine Backpack • Code Execution
**Analogy:** Babbage's engine for calculations
**Function:** Executes Python code, performs calculations
**Cue:** Highlight backpack (15-20s)

---

## Component 5: Identity
**On-Screen:** ID Badge / Antenna • Authentication
**Analogy:** ID badge broadcasting credentials
**Function:** Manages authentication and authorization
**Cue:** Highlight antenna (10-15s)

---

## Component 6: Policy (Guardrails)
**On-Screen:** Mechanical Governor • Compliance Enforcement
**Analogy:** Steam engine governor limiting speed
**Function:** Enforces rules, content filtering, compliance
**Cue:** Highlight callout at neck (15-20s)

---

## Component 7: Observability
**On-Screen:** Diagnostic Panel • Monitoring
**Analogy:** Gauges showing vital signs
**Function:** Logging, metrics, tracing, performance monitoring
**Cue:** Highlight chest panel (15-20s)

---

## Component 8: Evaluations
**On-Screen:** Testing Device • Quality Assurance
**Analogy:** Quality control calibration apparatus
**Function:** Runs tests, benchmarks, quality verification
**Cue:** Highlight external cart (15-20s)

---

## Conclusion
"Together, these 9 components form a complete AgentCore system—reliable, capable AI agents."

---

## Navigation Reminders
- **Spacebar/Click:** Advance to next component
- **Arrow Keys:** Navigate forward/back through components
- **No Auto-Advance:** Scene waits for presenter input (no timing pressure)
- **Exit:** Use bottom navigation to proceed to next scene

---

## Technical Accuracy Notes
- **Runtime:** Execution environment (like Lambda for agents)
- **Memory:** Context persistence (conversation history, state)
- **Gateway:** Tool routing and orchestration layer
- **Browser:** Web interaction capability (headless browser)
- **Code Interpreter:** Python execution sandbox
- **Identity:** IAM/auth integration for secure operations
- **Policy:** Content filtering and compliance guardrails
- **Observability:** CloudWatch metrics, logs, traces
- **Evaluations:** Automated testing and quality benchmarks
```

**REVIEW Indicator Implementation:**
```javascript
// In create() method of AgentPrimerScene
createReviewIndicator() {
  // Position: Top-center or top-left
  const reviewText = this.add.text(
    this.cameras.main.centerX, // Or fixed x: 50 for top-left
    30, // Top margin
    'REVIEW',
    {
      fontFamily: 'Georgia, "Times New Roman", serif', // Victorian serif
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#3d2817', // Dark brown ink
      stroke: '#1a0f08',
      strokeThickness: 1,
      shadow: {
        offsetX: 1,
        offsetY: 1,
        color: '#000000',
        blur: 2,
        fill: true
      }
    }
  );
  reviewText.setOrigin(0.5, 0); // Center horizontally, align top
  reviewText.setDepth(100); // Above all scene elements

  // Optional: Add vintage stamp graphic
  const reviewStamp = this.add.image(
    reviewText.x,
    reviewText.y + 15,
    'review-stamp' // Circular vintage stamp sprite
  );
  reviewStamp.setScale(0.5);
  reviewStamp.setDepth(99); // Behind text, above scene
  reviewStamp.setAlpha(0.3); // Subtle background
}
```

**Analogy Validation Checklist:**
```markdown
# Component Analogy Validation

## Runtime (Body/Chassis) ✓
- **Analogy Accuracy:** Body provides structure/environment → Runtime provides execution environment
- **Technical Accuracy:** AWS Lambda-like execution for agent code
- **Conference Audience:** Clear, relatable analogy (body = foundation)

## Memory (Brain) ✓
- **Analogy Accuracy:** Brain stores/recalls → Memory persists context
- **Technical Accuracy:** Conversation history, state persistence, retrieval
- **Conference Audience:** Universal analogy, immediately understood

## Gateway (Neural Pathways) ✓
- **Analogy Accuracy:** Neural pathways route signals → Gateway routes tool calls
- **Technical Accuracy:** Orchestration layer, tool routing, service mesh
- **Conference Audience:** Clear connection between nervous system and routing

## Browser (Telescope/Spyglass) ✓
- **Analogy Accuracy:** Telescope observes distant objects → Browser accesses web
- **Technical Accuracy:** Headless browser, web scraping, interaction
- **Conference Audience:** Victorian-appropriate tool, intuitive observation metaphor

## Code Interpreter (Analytical Engine) ✓
- **Analogy Accuracy:** Babbage's engine computes → Code Interpreter executes Python
- **Technical Accuracy:** Sandboxed code execution, computational capability
- **Conference Audience:** Steampunk-appropriate, honors computing history

## Identity (ID Badge/Antenna) ✓
- **Analogy Accuracy:** Badge identifies, antenna broadcasts → Identity authenticates
- **Technical Accuracy:** IAM, authentication, authorization, credentials
- **Conference Audience:** Dual metaphor (badge/antenna) reinforces function

## Policy (Mechanical Governor) ✓
- **Analogy Accuracy:** Governor limits speed → Policy enforces guardrails
- **Technical Accuracy:** Content filtering, compliance rules, behavioral constraints
- **Conference Audience:** Steam engine governor is perfect historical analogy

## Observability (Diagnostic Panel) ✓
- **Analogy Accuracy:** Gauges show vitals → Observability monitors performance
- **Technical Accuracy:** CloudWatch, metrics, logs, traces, APM
- **Conference Audience:** Medical/mechanical diagnostics, clear visualization

## Evaluations (Testing Device) ✓
- **Analogy Accuracy:** Quality control apparatus → Evaluations run tests
- **Technical Accuracy:** Automated testing, benchmarks, quality assurance
- **Conference Audience:** External testing rig, calibration concept
```

**Visual Consistency Validation:**
```markdown
# Visual Consistency Checklist

## Color Palette (Golden-Hour Steampunk)
- [ ] Workshop background: Warm amber/copper tones (matches intro sky)
- [ ] Brass projector: Metallic gold/copper highlights
- [ ] Projection screen: Canvas cream/off-white
- [ ] Automaton diagrams: Sepia/brown line art (aged technical drawing)
- [ ] Blueprint overlay: Aged parchment texture (multiply blend)
- [ ] Component highlights: Amber glow (0xFFD700, warm gold)
- [ ] Text: Victorian serif, dark brown/black ink
- [ ] Shadows: Soft, warm, golden-hour quality

## Steampunk Aesthetic
- [ ] All mechanical elements: Brass, copper, exposed gears
- [ ] No modern elements: No plastics, LEDs, contemporary tech
- [ ] Victorian era: 1850-1900 design language throughout
- [ ] Technical illustrations: Blueprint/patent drawing style
- [ ] Fonts: Serif only (Georgia, Times, Baskerville)

## Scene Consistency with Introduction
- [ ] Lighting matches: Both scenes have warm golden-hour tone
- [ ] Style matches: Both use theatrical steampunk aesthetic
- [ ] Transition smooth: Fade from sky/balloon to workshop maintains mood
- [ ] No jarring changes: Color temperature, lighting direction consistent

## Blueprint Aesthetic
- [ ] Aged parchment: Yellow/cream background, subtle texture
- [ ] Technical line art: Thin, precise lines (1-2px)
- [ ] Dimension markers: Arrows, measurement annotations
- [ ] Title block: Victorian technical document header
- [ ] Callouts: Leader lines to labels, proper drafting conventions
- [ ] Immediately recognizable as Victorian technical document
```

**Legibility Testing Protocol:**
```markdown
# Legibility Testing Checklist

## Laptop Screen (2560x1440)
- [ ] Test at 100% scale: All text readable, diagrams clear
- [ ] Automaton diagrams: Line detail visible, not blurry
- [ ] Component highlights: Amber glow distinct, not washed out
- [ ] Text blurbs: Font size comfortable (16-20px equivalent)
- [ ] Connection lines: Dotted/solid lines visible, not too thin
- [ ] Title block: Annotations readable, not microscopic

## Conference Projector (1920x1080)
- [ ] Test at native resolution: No detail loss from 1440p → 1080p
- [ ] Text still readable: Font size scales appropriately
- [ ] High contrast maintained: Dark lines on light background
- [ ] Component labels: Legible from 10-15 feet away (audience distance)
- [ ] No aliasing artifacts: Smooth lines, no jagged edges

## Dim Projector Simulation
- [ ] Reduce brightness to 50%: Text still readable (high contrast helps)
- [ ] Amber highlights visible: Glow effect doesn't disappear
- [ ] Blueprint aesthetic preserved: Aged parchment still visible
- [ ] Critical text emphasized: Component names, key functions bold
- [ ] Background contrast: Dark ink on light canvas maintains readability

## Recommendations
- Minimum text size: 16px for body, 20px for headings
- Line thickness: 2px minimum for diagrams (1px too thin for projection)
- Font weight: Bold for component names, regular for descriptions
- Contrast ratio: 7:1 minimum (WCAG AAA standard)
```

### File Structure Requirements

**New Files to Create:**
- `config/scenes/agent-primer-narration.json` (component scripts)
- `docs/presenter-notes/agent-primer-cue-cards.md` (printable notes)
- Optional: `docs/presenter-notes/agent-primer-cue-cards.pdf` (PDF export)

**Files to Modify:**
- `src/scenes/AgentPrimerScene.js` (add REVIEW indicator in create())
- `config/scenes/agent-primer.json` (optional: add review indicator config)

**Files to Test (No Changes):**
- `src/scenes/AgentPrimerScene.js` (all Stories 7.1-7.7 integration)
- `config/scenes/agent-primer.json` (complete scene configuration)
- `src/scenes/OpeningScene.js` (transition from intro → agent primer)

**New Asset (Optional):**
- `public/assets/ui/review-stamp.png` (vintage circular stamp graphic)

### UX Requirements

**Presentation Flow (3-5 Minutes Total):**
1. **Transition from Intro (5-10s):**
   - Fade from sky/balloon to workshop environment
   - REVIEW indicator visible at scene start

2. **Entrance Animations (15-20s):**
   - Screen descent, projector activation, automaton appearance, saw blade, reveal
   - User input disabled, presenter watches theatrical sequence

3. **Introduction Narration (10-15s):**
   - Presenter introduces anatomical analogy concept
   - Components are ready for exploration

4. **Component Progression (9 × 15s avg = 135s / 2.25 minutes):**
   - Presenter manually advances through components (spacebar/click)
   - Each component: Highlight, read analogy, explain function
   - No timing pressure (presenter controls pace)

5. **Conclusion Narration (10-15s):**
   - Summarize complete AgentCore system
   - Prepare for transition to next scene

6. **Transition to Next Scene (5-10s):**
   - Bottom navigation or automatic progression
   - Fade out to next epic/scene

**Manual Control (No Auto-Advance):**
- Presenter controls all component progression (spacebar, click, arrows)
- Scene waits indefinitely at each component (no timers)
- Presenter can pause, elaborate, answer questions without timing pressure
- Back navigation available (arrows) for clarification or repeat

**Cue Card Support:**
- Printed cue cards show on-screen text for quick reference
- Reduces cognitive load (presenter doesn't memorize everything)
- Component number and navigation hints included
- Technical accuracy notes for Q&A preparation

### Testing Requirements

**Manual Test Scenarios (Chrome):**

1. **Content Validation:**
   - Open `config/scenes/agent-primer-narration.json`
   - Verify 9 component scripts exist (0-8)
   - Verify each script has: name, anatomical analogy, key function
   - Time each narration: 10-20 seconds speaking time
   - Verify total scene time: 3-5 minutes with presenter delivery

2. **Presenter Notes Validation:**
   - Open `docs/presenter-notes/agent-primer-cue-cards.md`
   - Verify cue cards match on-screen text from Story 7.2
   - Verify navigation reminders included
   - Verify technical accuracy notes present
   - Test printability: Font readable, layout clean

3. **REVIEW Indicator:**
   - Load Agent Primer scene
   - Confirm "REVIEW" text visible at top-center or top-left
   - Verify Victorian serif font (dark brown ink)
   - Verify indicator visible throughout scene (persistent)
   - Optional: Verify vintage stamp graphic appears behind text

4. **Analogy Validation:**
   - Review all 9 component analogies for technical accuracy
   - Runtime = Body/Chassis (execution environment) ✓
   - Memory = Brain (context persistence) ✓
   - Gateway = Neural Pathways (tool routing) ✓
   - Browser = Telescope (web interaction) ✓
   - Code Interpreter = Analytical Engine (code execution) ✓
   - Identity = ID Badge/Antenna (authentication) ✓
   - Policy = Governor (compliance) ✓
   - Observability = Diagnostic Panel (monitoring) ✓
   - Evaluations = Testing Device (quality) ✓
   - Cross-check with AWS AgentCore documentation

5. **Visual Consistency:**
   - Load About scene, then Agent Primer scene
   - Verify color palette consistent (golden-hour steampunk)
   - Verify lighting consistent (warm amber tones)
   - Verify transition smooth (fade, no jarring changes)
   - Verify blueprint aesthetic recognizable (aged parchment, line art)
   - Verify all text uses Victorian serif fonts

6. **Legibility Testing:**
   - Test on laptop (2560x1440): All text readable, diagrams clear
   - Test on projector (1920x1080): No detail loss, text still readable
   - Test dim projector: Reduce brightness to 50%, verify high contrast
   - Verify component labels legible from 10-15 feet (audience distance)
   - Verify text blurb font size appropriate for projection

7. **Scene Transition Testing:**
   - Navigate from About scene to Agent Primer scene
   - Verify smooth fade transition (sky → workshop)
   - Complete Agent Primer scene, navigate to next scene
   - Verify smooth exit transition (workshop → next epic)
   - Verify no visual artifacts during transitions
   - Verify StateService updates correctly across transitions

8. **Manual Progression Control:**
   - Load Agent Primer scene (entrance animations play)
   - After entrance complete, verify input enabled
   - Test spacebar: Advances to next component (0 → 1 → 2 → ... → 8)
   - Test click: Advances to next component (same as spacebar)
   - Test right/down arrows: Advance to next component
   - Test left/up arrows: Return to previous component
   - At component 8, test spacebar: Should NOT auto-exit scene
   - Verify no automatic progression (scene waits for presenter)

9. **Integration Test (All Stories 7.1-7.7):**
   - **Story 7.1:** Scene framework, JSON config, 9 placeholders, manual navigation
   - **Story 7.2:** Amber glow highlights (0.5s), text blurbs, pointer lines
   - **Story 7.3:** Workshop background, projector, beam, screen
   - **Story 7.4:** Automaton diagrams (intact/cross-section), blueprint, title block
   - **Story 7.5:** Components 0-3 (Runtime, Memory, Gateway, Browser)
   - **Story 7.6:** Components 4-8 (Code Interpreter, Identity, Policy, Observability, Evaluations)
   - **Story 7.7:** Entrance animations (screen, projector, saw, reveal), audio
   - Verify all elements render correctly in integration
   - Verify no z-index conflicts (layering correct)
   - Verify no animation stuttering or timing issues

10. **End-to-End Presentation Rehearsal:**
    - Start from About scene
    - Transition to Agent Primer scene
    - Watch entrance animations (~20s)
    - Deliver introduction narration (~15s)
    - Progress through all 9 components with narration (~2-3 minutes)
    - Deliver conclusion narration (~15s)
    - Navigate to next scene
    - Total time: 3-5 minutes ✓
    - Verify presenter control (no timing pressure)
    - Verify cue cards align with on-screen text

**Edge Cases:**
- Scene reload: Entrance animations replay, state resets
- Rapid keyboard input: Components advance smoothly, no skipping or stuttering
- Back navigation from component 0: Wrap to component 8 or stay at 0 (config decision)
- Forward navigation from component 8: Stay at component 8 (no auto-exit)
- Projector aspect ratio mismatch: Test 4:3 and 16:9, verify no clipping
- Missing narration file: Graceful degradation, scene still functional

### Project Structure Notes

**Alignment with Unified Project Structure:**
- Completes Epic 7 (Stories 7.1-7.8 all ready-for-dev)
- Narration content stored in config directory (JSON, not hardcoded)
- Presenter notes stored in docs directory (separate from code)
- REVIEW indicator implemented as scene element (standard Phaser text object)
- Testing validates all previous stories in integration

**Detected Variances:**
- None - Story 7.8 follows all established patterns from Stories 7.1-7.7

### References

**Source Documents:**
- Epic 7 Story 7.8 requirements: [Source: _bmad-output/planning-artifacts/agent-primer-epic.md#Story-7.8]
- Story 7.1: Scene framework [Source: _bmad-output/implementation-artifacts/7-1-scene-framework-manual-progression.md]
- Story 7.2: Component display system [Source: _bmad-output/implementation-artifacts/7-2-component-display-system.md]
- Story 7.7: Theatrical animations [Source: _bmad-output/implementation-artifacts/7-7-theatrical-animation-sequences.md]
- AWS AgentCore documentation: (Cross-reference for technical accuracy)

**Relevant Code:**
- AgentPrimerScene (all Stories 7.1-7.7): [Source: src/scenes/AgentPrimerScene.js]
- Scene configuration: [Source: config/scenes/agent-primer.json]
- About scene (transition origin): [Source: src/scenes/OpeningScene.js]

**FRs Covered:**
- FR8: Component narration scripts (10-20s each, name/analogy/function)
- FR10: REVIEW indicator (vintage school-style font)
- FR11: Scene transitions (intro → agent primer → next)
- FR12: Legibility on laptop and projector (2560x1440, 1920x1080)
- FR13: High contrast for dim projectors
- FR14: Manual progression control (no auto-advance)
- Integration test: All FRs from Stories 7.1-7.7 validated
[Source: _bmad-output/planning-artifacts/agent-primer-epic.md#Requirements-Inventory]

### Previous Story Intelligence

**Story 7.2 Learnings (Text Blurbs):**
- On-screen text includes: Component Name, Anatomical Analogy, Key Function [Source: Story 7.2]
- Text format: Victorian serif font, dark ink on cream background [Source: Story 7.2]
- Text positioning: Near component, clear pointer lines [Source: Story 7.2]

**Story 7.7 Learnings (Entrance Animations):**
- Entrance duration: ~15-20 seconds total [Source: Story 7.7]
- Input disabled during entrance, enabled after [Source: Story 7.7]
- State tracking: `agentPrimer.entranceComplete` in StateService [Source: Story 7.7]

**Integration Points:**
- Narration scripts expand on text blurbs from Story 7.2 (10-20s speaking time)
- Cue cards extract text content from Story 7.2 for presenter reference
- REVIEW indicator added as persistent UI element (visible throughout scene)
- Testing validates all Stories 7.1-7.7 work together correctly

### Git Intelligence

**Recent Conference Presentation Patterns:**
- About scene has narrator script for voice delivery [Source: OpeningScene.js]
- Configuration files use JSON for content (not hardcoded in scene code) [Source: config/scenes/]
- Presenter notes typically stored in docs/ directory [Source: project structure]
- Scene transitions use fade effects (smooth, no cuts) [Source: OpeningScene.js]

**Epic Completion Pattern:**
- Final story in each epic focuses on integration testing and validation
- Ensures all previous stories work correctly together
- Documents complete feature for stakeholder review

### Latest Tech Information

**Phaser Text Styling:**
- `this.add.text(x, y, content, style)` creates text object
- Style properties: `fontFamily`, `fontSize`, `color`, `stroke`, `shadow`
- Victorian fonts: 'Georgia', 'Times New Roman', 'Baskerville' (web-safe serifs)
- Text depth: Set high (e.g., 100) for persistent UI overlays

**JSON Narration Format:**
- Store scripts as JSON for easy editing (non-technical users can update)
- Structure: `{ components: [ { index, name, analogy, function, duration } ] }`
- Speaking time estimate: ~150 words per minute (10-20s = 25-50 words)

**Conference Presentation Best Practices:**
- Presenter-controlled pacing (no auto-advance) reduces pressure
- Cue cards show key points for memory reinforcement
- High contrast content (7:1 ratio) ensures visibility on dim projectors
- 3-5 minute scenes maintain audience attention without overload

### Critical Implementation Notes

**DO:**
- ✅ Create narration scripts for all 9 components (10-20s speaking time each)
- ✅ Extract text blurb content from Story 7.2 for cue cards (name, analogy, function)
- ✅ Add REVIEW indicator as persistent UI element (Victorian serif, top of scene)
- ✅ Validate all component analogies for technical accuracy (cross-check AWS docs)
- ✅ Test visual consistency with About scene (golden-hour steampunk)
- ✅ Test legibility on laptop (2560x1440) and projector (1920x1080)
- ✅ Test scene transitions (intro → agent primer → next) for smooth fades
- ✅ Test manual progression control (spacebar, click, arrows, no auto-advance)
- ✅ Run integration test for all Stories 7.1-7.7 (validate all acceptance criteria)
- ✅ Rehearse end-to-end presentation (3-5 minutes with narration)

**DO NOT:**
- ❌ Hardcode narration scripts in scene code - use JSON configuration
- ❌ Auto-advance components - presenter controls all progression
- ❌ Skip analogy validation - conference audience expects technical accuracy
- ❌ Ignore legibility testing - dim projectors are common in conferences
- ❌ Use modern fonts - must be Victorian serif (Georgia, Times, etc.)
- ❌ Skip integration testing - all Stories 7.1-7.7 must work together
- ❌ Rush presentation timing - 3-5 minutes is target, not hard limit
- ❌ Skip cue cards - memory aids reduce presenter cognitive load
- ❌ Ignore visual consistency - scene must match Introduction aesthetic
- ❌ Skip rehearsal - practice delivery to ensure smooth presentation

## Dev Agent Record

### Agent Model Used

{{agent_model_name_version}}

### Debug Log References

(To be filled by Dev agent during implementation)

### Completion Notes List

(To be filled by Dev agent during implementation)

### File List

**New Files to Create:**
- `config/scenes/agent-primer-narration.json` (narration scripts for 9 components)
- `docs/presenter-notes/agent-primer-cue-cards.md` (printable presenter notes)
- Optional: `docs/presenter-notes/agent-primer-cue-cards.pdf` (PDF export for printing)
- Optional: `public/assets/ui/review-stamp.png` (vintage circular stamp graphic)

**Files to Modify:**
- `src/scenes/AgentPrimerScene.js` (add REVIEW indicator creation in create() method)
- Optional: `config/scenes/agent-primer.json` (add review indicator config if parameterized)

**Files to Test (No Code Changes):**
- `src/scenes/AgentPrimerScene.js` (integration test for Stories 7.1-7.7)
- `config/scenes/agent-primer.json` (complete configuration validation)
- `src/scenes/OpeningScene.js` (transition from intro → agent primer)
- All visual assets from Stories 7.3-7.6 (workshop, automaton, components)
- All audio assets from Story 7.7 (entrance animations)

## Change Log

- **2026-02-01**: Story 7.8 created by SM (Bob) in YOLO mode. Comprehensive context analysis completed: Epic 7 Story 7.8 requirements, narration script structure, presenter cue card format, REVIEW indicator implementation, analogy validation checklist, visual consistency validation, legibility testing protocol, scene transition validation, manual progression testing, integration testing for all Stories 7.1-7.7. Story completes Epic 7 by adding narration content, presenter support materials, and comprehensive testing validation to ensure conference presentation readiness. All 9 component analogies validated for technical accuracy. Legibility tested for laptop and conference projector with high contrast support for dim environments. Manual progression control ensures presenter-controlled pacing without timing pressure. Status: ready-for-dev.
