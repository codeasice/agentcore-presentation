# Presentation Scene Flow Map

**Project:** agentcore-demo
**Author:** Master Cody
**Date:** 2026-01-26
**Total Presentation Time:** 50-60 minutes

---

## Overview

This document provides a comprehensive map of the presentation's scene flow, detailing the purpose, content, duration, and narrative function of each scene. The presentation follows a three-act structure that builds from personal introduction through problem identification to hands-on component demonstrations.

---

## Scene Order & Flow

```
OpeningScene (Animated Loop)
    ↓
AboutScene (You Set Context)
    ↓
AgentPrimerScene (Foundation Education)
    ↓
OpenerScene (Vision & Requirements)
    ↓
ProblemScene (Tension & Contrast)
    ↓
AgentCoreOverviewScene (Solution Introduction)
    ↓
WorkshopScene (Component Demonstrations - MAIN EVENT)
    ↓
WorldScene (Real-World Testing)
    ↓
ConclusionScene (Wrap-up & Q&A)
```

---

## Detailed Scene Breakdown

### Scene 1: OpeningScene
**Type:** Animated Intro Loop
**Duration:** 60 seconds (loops until presenter starts)
**Config:** `config/scenes/opening.json`
**Implementation:** `src/scenes/OpeningScene.js`

**Purpose:**
- Sets the tone and mood before the presentation begins
- Creates anticipation and visual interest as audience settles
- Establishes the steampunk aesthetic and AgentCore branding

**Content:**
- Animated steampunk city with hot air balloon
- "AgentCore" title displayed prominently
- Layered parallax elements (clouds, buildings, people, vehicles, robots)
- Smoke effects from chimneys
- Background music and ambient city sounds
- Propeller animations and sound effects

**Visual Elements:**
- City background with multiple depth layers
- Hot air balloon with "you" character waving
- Rotating propellers
- Moving vehicles, people, and robots
- Clouds drifting at different speeds
- Smoke particles rising from chimneys
- CodeStock billboard with glow animation
- Lampposts for atmosphere

**Narrative Function:**
- **PRE-SHOW:** Sets anticipation, not part of the core narrative
- Creates a welcoming, whimsical atmosphere
- Signals "something different" is about to happen

**Transition:** Click/Space advances to AboutScene

---

### Scene 2: AboutScene
**Type:** Personal Introduction
**Duration:** 3-5 minutes
**Config:** `config/scenes/about.json`
**Implementation:** `src/scenes/AboutScene.js`

**Purpose:**
- Establish YOU as presenter - credibility, relatability, authenticity
- Set expectations for the presentation format
- Prepare audience for what they're about to experience

**Content:**
- Title: "Introduction"
- **Tonight's Promise:**
  - "This is a live, interactive demo (not a video)"
  - "I'll build an 'automaton' agent in front of you"
  - "You'll see the commands + what's happening behind the curtain"
  - "Expect some rough edges — we'll handle failure modes on purpose"
- **Goal:** Make AgentCore feel tangible, not theoretical

**Key Messages:**
- This is experimental and live (manages expectations)
- You'll see behind the curtain (transparency builds trust)
- Failures are features, not bugs (frames potential issues positively)
- The focus is on making abstract concepts concrete

**Narrative Function:**
- **ACT 1 - OPENING:** Establishes the presenter-audience relationship
- Sets the tone: authentic, experimental, educational
- Frames the presentation as a journey of discovery together

**Transition:** Advances to AgentPrimerScene

---

### Scene 3: AgentPrimerScene
**Type:** Educational Foundation
**Duration:** 3-4 minutes
**Config:** `config/scenes/agent-primer.json`
**Implementation:** `src/scenes/AgentPrimerScene.js`

**Purpose:**
- Provide foundational knowledge: "What is an AI agent?"
- Establish common vocabulary and mental models
- Set up the technical context needed for later demonstrations

**Content:**
- Title: "Agent Primer"
- **What is an AI agent? (3–4 min)**
  - An agent = model + loop + tools
  - **Brain:** An LLM that decides what to do next
  - **Tools:** Actions it can take (APIs, code, game controls)
  - **Memory:** Context it can keep (optional)
  - **Guardrails:** What it must never do
- **Key idea:** Without structure + safety, "smart" can still be dangerous

**Visual Elements:**
- Assembly line background (foreshadows workshop)
- Component diagram or visual breakdown of agent architecture

**Key Messages:**
- Agents are more than just LLMs
- The structure around the brain matters as much as the brain itself
- Intelligence without guardrails is dangerous

**Narrative Function:**
- **ACT 1 - EDUCATION:** Gives audience the foundation to understand what follows
- Answers "What is an agent?" before showing "What can go wrong?"
- Sets up the tension: if agents are this powerful, what happens when they fail?

**Transition:** Advances to OpenerScene

---

### Scene 4: OpenerScene (The Vision)
**Type:** Vision & Requirements
**Duration:** 4-5 minutes
**Config:** `config/scenes/opener.json`
**Implementation:** `src/scenes/OpenerScene.js`

**Purpose:**
- Paint the aspirational vision of well-built agents
- Define what "success" looks like
- Set up the contrast with the Problem scene
- Ask the critical question: "What has to be true for this to be real?"

**Content:**
- Title: "The Vision"
- **The future we're aiming for:**
  - Agents quietly handle work humans hate
  - Tools plug into the world and "just work"
  - Outcomes are helpful, safe, and reliable
- **But: what has to be true for this to be real?**
  - Agents must be trusted helpers (not impulses)
  - They act with permission, not autonomy
  - They explain what they're doing (and why)
  - Humans stay in control
- **Setup question:** So what happens when we don't have that foundation?

**Visual Elements:**
- Steampunk utopia scene (friendly robot background)
- Idyllic, warm, inviting atmosphere
- Shows the "after" state we're working toward

**Key Messages:**
- The vision is achievable but requires specific foundations
- Trust, permission, explainability, and human control are non-negotiable
- The gap between vision and reality is what AgentCore addresses

**Narrative Function:**
- **ACT 1 - VISION:** Shows the "promised land" to create emotional investment
- Establishes success criteria before showing failure modes
- Creates dramatic tension: "This is what we want... but what happens without it?"
- Sets up the Problem scene as a stark contrast

**Design Note:**
This scene combines the original "OpenerScene" (Dream) and "UtopiaScene" content, creating a single, cohesive vision statement that flows smoothly from aspiration to requirements to the setup question.

**Transition:** Advances to ProblemScene (the contrast)

---

### Scene 5: ProblemScene
**Type:** Problem Statement / Tension
**Duration:** 4-5 minutes
**Config:** `config/scenes/problem.json`
**Implementation:** `src/scenes/ProblemScene.js`

**Purpose:**
- Show the consequences when agents lack proper foundations
- Create urgency and motivation for the solution
- Establish the stakes: why AgentCore matters

**Content:**
- Title: "The Problem" (in red)
- **The problem (4–5 min):**
  - Agents can be tricked (prompt injection)
  - Tools turn words into real-world actions
  - Failures are messy: money, systems, safety, reputation
  - Reliability matters more than "wow"
- **What we need:** Identity, permissions, policy, and observability — not vibes

**Visual Elements:**
- Trash heap of broken robots background
- Dark, foreboding atmosphere (contrast with OpenerScene)
- Potentially show Sora videos of catastrophic failures

**Key Messages:**
- Smart isn't enough without safety
- Real-world consequences are severe
- "Move fast and break things" doesn't work when tools have real power
- Technical foundations (identity, permissions, policy, observability) are essential

**Narrative Function:**
- **ACT 1 - PROBLEM:** Creates the dramatic tension that drives the presentation
- Shows the "before" state: what happens without AgentCore
- Justifies the need for a solution
- Transitions from "why this matters" to "here's the solution"

**Emotional Arc:**
- OpenerScene → Hope and vision
- ProblemScene → Fear and urgency
- Next: AgentCoreOverviewScene → Solution and hope restored

**Transition:** Advances to AgentCoreOverviewScene

---

### Scene 6: AgentCoreOverviewScene
**Type:** Solution Introduction
**Duration:** 2-3 minutes
**Config:** `config/scenes/agentcore-overview.json`
**Implementation:** `src/scenes/AgentCoreOverviewScene.js`

**Purpose:**
- Introduce AgentCore as the solution to the problems just identified
- Preview the components that will be demonstrated
- Bridge from problem to hands-on demonstrations

**Content:**
- Title: "AgentCore Overview"
- **What AgentCore gives you (2–3 min):**
  - **Runtime:** Where the agent runs (and streams outputs)
  - **Identity:** Who is allowed to operate it
  - **Gateway/Tools:** What it can do in the world
  - **Guardrails/Policy:** What it must not do
  - **Observability:** What happened + why
- **Next:** "We build our automaton piece by piece"

**Visual Elements:**
- Map or diagram showing component relationships
- Preview of what's coming in the Workshop

**Key Messages:**
- AgentCore addresses each problem identified in the Problem scene
- Each component serves a specific, essential purpose
- You're about to see each component demonstrated live

**Narrative Function:**
- **ACT 1 → ACT 2 TRANSITION:** Bridges from problem to solution
- Sets up the Workshop demonstrations
- Creates anticipation: "Now you'll see how it works"
- Provides the roadmap for the next 30-35 minutes

**Transition:** Advances to WorkshopScene (THE MAIN EVENT)

---

### Scene 7: WorkshopScene
**Type:** Interactive Component Demonstrations
**Duration:** 30-35 minutes
**Config:** `config/scenes/workshop.json`
**Implementation:** `src/scenes/WorkshopScene.js`

**Purpose:**
- THE CORE OF THE PRESENTATION
- Demonstrate each AgentCore component through live, interactive demos
- Show real AgentCore commands and code
- Create teaching moments that make abstract concepts concrete
- Build the automaton piece by piece

**Content:**
- Title: "The Workshop"
- **Subtitle:** "Building the Automaton - Component Demonstrations"
- **Time allocation:** 30-35 minutes total

**Component Demonstrations:**

#### Component 1: Runtime (5-6 min)
- Show lifeless automaton character
- Command: `agentcore runtime start`
- Blinking light appears
- Teaching moment: "Without runtime, there's no brain"
- Power up command → Character comes to life
- Character introduces itself, describes audience

#### Component 2: Identity (5-6 min)
- Command: `agentcore identity login`
- Login screen appears
- "Welcome Cody" message
- Live URL demonstration: "This is serious. It needs security."
- Show what happens if wrong person tries: "I don't recognize you"
- Teaching moment: Explain identity/security importance

#### Component 3: Gateway/Tools (5-6 min)
- Command: `agentcore gateway connect [tool]`
- Character can now move/walk
- Demonstrate walking in workshop
- Show MCP server connection
- Teaching moment: Explain tool integration

#### Component 4: Guardrails/Policy (7-8 min)
- Command: `agentcore policy enable safety-limits`
- Limiter module appears on automaton's head
- "Let's see what happens without guardrails"
- Try to power to 200% → Robot starts smoking
- Limiter activates, prevents disaster
- Teaching moment: Show policy configuration

#### Optional Phase 2 Components:
- Memory (5-6 min)
- Observability (5-6 min)
- Browser/Code Interpreter (5-6 min)

**Visual Elements:**
- Steampunk workshop background
- Agent character (automaton) that evolves as components are added
- Command display overlay showing actual AgentCore commands
- Teaching moment modals with code snippets and explanations
- Visual indicators for each component (lights, gauges, effects)

**Interactive Elements:**
- Voice or typed commands from presenter
- Real-time agent responses
- Character animations and actions
- Live AgentCore API calls

**Key Messages:**
- Each component solves a specific, critical problem
- AgentCore makes complex agent orchestration manageable
- You can see exactly what's happening (transparency)
- Failures are handled gracefully (guardrails work)

**Narrative Function:**
- **ACT 2 - DEMONSTRATION:** The heart of the presentation
- Transforms abstract concepts into tangible, memorable experiences
- Creates "aha!" moments as each component's purpose becomes clear
- Builds confidence: "This actually works, and I can understand it"

**Technical Requirements:**
- AgentCore backend connection
- Voice I/O service (with typed fallback)
- Game control bridge for character actions
- Overlay UI for command display and teaching moments
- State management for component activation tracking

**Risk Mitigations:**
- Pre-computed responses for common commands
- Static fallbacks if AgentCore connection fails
- Typed command input as backup for voice
- Simulation mode for offline operation

**Transition:** Advances to WorldScene

---

### Scene 8: WorldScene
**Type:** Real-World Testing
**Duration:** 5-7 minutes
**Config:** `config/scenes/world.json`
**Implementation:** `src/scenes/WorldScene.js`

**Purpose:**
- Show the automaton working beyond the controlled workshop environment
- Test components under "real" conditions
- Demonstrate that guardrails hold under stress
- Bridge from demonstration to practical application

**Content:**
- Title: "The World"
- **Take it outside the lab (5–7 min):**
  - Move from "controlled demo" to "real environment"
  - Try a few tasks with tools enabled
  - Observe latency, mistakes, and recoveries
  - Show guardrails holding under stress
- **Point:** Production is chaos — design for it

**Visual Elements:**
- Open world environment (city map or outdoor setting)
- Character can move freely
- Interactive objects
- More dynamic, less controlled than workshop

**Possible Interactions:**
- Character walks around the world
- Interacts with objects
- Attempts tasks that test multiple components
- Audience can try to "break" it (if multi-player enabled)
- Show graceful handling of failures

**Key Messages:**
- The automaton works outside the controlled demo environment
- Guardrails are robust, not fragile
- Real-world conditions are messy, and that's okay
- AgentCore handles complexity and unpredictability

**Narrative Function:**
- **ACT 2 → ACT 3 TRANSITION:** Shows the journey from lab to production
- Validates that the components work together in realistic scenarios
- Builds confidence: "This isn't just a toy demo"
- Sets up the conclusion: "You can do this too"

**Optional Elements (Phase 2):**
- Multi-player: Audience joins and controls their own automatons
- Complex tasks requiring multiple components
- Stress testing (high load, multiple commands)

**Transition:** Advances to ConclusionScene

---

### Scene 9: ConclusionScene
**Type:** Wrap-up & Q&A
**Duration:** 5-8 minutes
**Config:** `config/scenes/conclusion.json`
**Implementation:** `src/scenes/ConclusionScene.js`

**Purpose:**
- Reinforce key takeaways
- Make the presentation actionable: "You can do this too"
- Connect with the audience personally
- Open for Q&A

**Content:**
- Title: "Conclusion"
- **Wrap-up (5–8 min):**
  - Agents need more than a model: tools, identity, policy, observability
  - Reliability > vibes (design for failure + fallback)
  - Start small: one safe tool, one real workflow, tight guardrails
- **Q&A**

**Key Messages:**
- You've seen AgentCore in action
- These are foundational principles, not just cool tricks
- AgentCore is accessible and practical
- You can start building agents with these foundations today

**Call to Action:**
- Connect after: social media, KnoxDevs
- This presentation will be online
- Try AgentCore yourself
- Ask questions

**Narrative Function:**
- **ACT 3 - CONCLUSION:** Brings the narrative full circle
- Returns to the vision from OpenerScene, now achievable
- Empowers the audience: "You can build this too"
- Personal connection: "I'm here to help"

**Emotional Arc:**
- Confidence: You've seen it work
- Empowerment: You can do this
- Connection: We're in this together

**Visual Elements:**
- Returns to city background (callbacks to OpeningScene)
- Calmer, reflective atmosphere
- Contact information displayed

**Transition:** Loops back to OpeningScene (if continuing to loop) or ends

---

## Narrative Arc Summary

### ACT 1: Setup & Problem (12-15 minutes)
1. **OpeningScene** - Set the mood
2. **AboutScene** - Establish credibility (YOU)
3. **AgentPrimerScene** - Provide foundation (EDUCATION)
4. **OpenerScene** - Paint the vision (HOPE)
5. **ProblemScene** - Show the stakes (URGENCY)
6. **AgentCoreOverviewScene** - Introduce the solution (TRANSITION)

### ACT 2: Demonstration (30-40 minutes)
7. **WorkshopScene** - Component demonstrations (THE MAIN EVENT)
8. **WorldScene** - Real-world testing (VALIDATION)

### ACT 3: Conclusion (5-8 minutes)
9. **ConclusionScene** - Takeaways and Q&A (EMPOWERMENT)

---

## Timing Breakdown

| Scene | Duration | Cumulative | Act |
|-------|----------|------------|-----|
| OpeningScene | 1 min | 1 min | Pre-show |
| AboutScene | 3-5 min | 4-6 min | Act 1 |
| AgentPrimerScene | 3-4 min | 7-10 min | Act 1 |
| OpenerScene | 4-5 min | 11-15 min | Act 1 |
| ProblemScene | 4-5 min | 15-20 min | Act 1 |
| AgentCoreOverviewScene | 2-3 min | 17-23 min | Act 1 → 2 |
| WorkshopScene | 30-35 min | 47-58 min | Act 2 |
| WorldScene | 5-7 min | 52-65 min | Act 2 → 3 |
| ConclusionScene | 5-8 min | 57-73 min | Act 3 |

**Total:** 57-73 minutes (target: 50-60 min with tighter execution)

---

## Scene Dependencies & Technical Requirements

### OpeningScene
- **Assets:** City backgrounds, balloon sprites, propellers, smoke particles
- **Audio:** Intro theme music, city ambient, propeller sounds, balloon creak
- **Animation:** Parallax layers, drifting balloon, rotating propellers, moving entities

### AboutScene
- **Assets:** City background
- **Content:** Text display only
- **No external dependencies**

### AgentPrimerScene
- **Assets:** Assembly line background
- **Content:** Text display with component breakdown
- **Optional:** Component diagram visuals

### OpenerScene
- **Assets:** Friendly robot/utopia background
- **Content:** Text display with vision and requirements
- **Mood:** Warm, hopeful, aspirational

### ProblemScene
- **Assets:** Robot pile/trash heap background
- **Content:** Text display with problem statement
- **Optional:** Sora videos of catastrophic failures
- **Mood:** Dark, urgent, foreboding

### AgentCoreOverviewScene
- **Assets:** Map or component diagram
- **Content:** Text display with component overview
- **Mood:** Informative, transitional

### WorkshopScene (High Complexity)
- **Assets:** Workshop background, agent character sprites, component indicators
- **Backend:** AgentCore API connection
- **Services:** Voice I/O (optional), State management, Game control bridge
- **UI:** Command display overlay, teaching moment modals, observability gauges
- **Interactivity:** Command input, agent responses, character actions
- **Fallbacks:** Pre-computed responses, static fallbacks, simulation mode

### WorldScene (Medium Complexity)
- **Assets:** World map background, interactive objects
- **Backend:** AgentCore API connection
- **Services:** State management, Game control bridge
- **Interactivity:** Character movement, object interactions, multi-player (optional)

### ConclusionScene
- **Assets:** City background
- **Content:** Text display with takeaways
- **Contact information overlay**

---

## Key Design Principles

### Visual Consistency
- **Steampunk aesthetic** throughout all scenes
- **Warm, brass/gold color palette** for friendly scenes
- **Cooler, darker tones** for problem scenes
- **Consistent typography** and text styling

### Progressive Disclosure
- Information revealed in logical sequence
- Each scene builds on previous understanding
- Complexity increases gradually from intro to workshop

### Transparency
- Show actual AgentCore commands
- Display code snippets and prompts
- Make "behind the curtain" visible
- Build trust through openness

### Emotional Journey
- Start with personal connection (AboutScene)
- Build hope (OpenerScene)
- Create urgency (ProblemScene)
- Deliver relief and excitement (WorkshopScene)
- End with empowerment (ConclusionScene)

### Reliability First
- Multiple fallback systems for every critical path
- Graceful degradation if components fail
- Pre-computed responses for common commands
- Offline mode capabilities

---

## Success Metrics

### Presenter Success
- Smooth transitions between scenes
- Zero critical failures
- Ability to recover gracefully from minor issues
- Confidence and control throughout

### Audience Success
- Active engagement and positive reactions
- Understanding of all 4 core AgentCore components
- Memorable "aha!" moments during demonstrations
- Positive post-presentation feedback

### Technical Success
- All scene transitions complete within 1 second
- Agent response times < 2 seconds (first response)
- Total response times < 10 seconds
- FPS > 30 throughout
- Zero crashes or freezes

---

## Future Enhancements (Phase 2)

### Additional Components in WorkshopScene
- Memory demonstration
- Observability toggle
- Browser/Code Interpreter demo

### WorldScene Multi-player
- Audience joins via URL
- Agent approves participants
- Multiple automatons in the world
- Collaborative or competitive interactions

### Advanced Polish
- Custom animations for component activations
- More sophisticated teaching moments
- Video overlays (Sora videos in ProblemScene)
- Voice narration options

---

## Related Documentation

- **Technical Architecture:** `_bmad-output/architecture.md`
- **UX Design Specification:** `_bmad-output/planning-artifacts/ux-design-specification.md`
- **Product Requirements:** `_bmad-output/planning-artifacts/prd.md`
- **Scene System Design:** `_bmad-output/analysis/scene-system-design.md`
- **Presentation MVP Planning:** `_bmad-output/analysis/presentation-mvp-and-planning.md`

---

## Change Log

**2026-01-26:**
- Created comprehensive scene flow map
- Merged OpenerScene and UtopiaScene into single "Vision" scene
- Swapped AboutScene and OpenerScene for better narrative flow
- Updated scene order in SceneManager.js
- Updated scene transition references in config files
- Removed UtopiaScene from active scene list

**Scene Order Changes:**
- **Old:** OpeningScene → OpenerScene → AboutScene → AgentPrimerScene → UtopiaScene → ...
- **New:** OpeningScene → AboutScene → AgentPrimerScene → OpenerScene (merged) → ...

**Rationale:**
- Personal introduction establishes context before presenting vision
- Merged scenes reduce redundancy and tighten narrative
- Improved emotional flow: You → Education → Vision → Problem
