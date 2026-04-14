---
stepsCompleted: ['step-01-init', 'step-02-discovery', 'step-03-success', 'step-04-journeys', 'step-06-innovation', 'step-07-project-type', 'step-08-scoping', 'step-09-functional', 'step-10-nonfunctional', 'step-11-complete']
inputDocuments:
  - '_bmad-output/index.md'
  - '_bmad-output/analysis/technical-research.md'
  - '_bmad-output/analysis/agentcore-commands-research.md'
  - '_bmad-output/analysis/brainstorming-summary.md'
  - '_bmad-output/analysis/brainstorming-session-2026-01-07-142311.md'
  - '_bmad-output/project-overview.md'
  - '_bmad-output/architecture.md'
  - '_bmad-output/source-tree-analysis.md'
  - '_bmad-output/development-guide-main.md'
  - '_bmad-output/deployment-guide.md'
  - '_bmad-output/ui-component-inventory-main.md'
  - '_bmad-output/api-contracts-main.md'
  - '_bmad-output/data-models-main.md'
  - '_bmad-output/analysis/presentation-mvp-and-planning.md'
  - '_bmad-output/analysis/next-steps-recommendations.md'
  - 'cowork/agentcore-demo-guide.md'
workflowType: 'prd'
lastStep: 11
briefCount: 0
researchCount: 2
brainstormingCount: 2
projectDocsCount: 9
revisionHistory:
  - date: '2026-03-16'
    description: 'Major scope revision: 3-scene narrative arc, 4-week timeline, Workshop checklist-first approach, component priority table, Manual/Agent toggle'
---

# Product Requirements Document - agentcore-demo

**Author:** Master Cody
**Date:** 2026-01-11
**Revised:** 2026-03-16 (Major scope revision — 4-week sprint, 3-scene narrative arc)

## Executive Summary

This PRD defines the interactive AgentCore demonstration built on the existing Phaser-based presentation system. The goal is a live conference presentation where an AI agent character demonstrates AgentCore capabilities in real-time through a steampunk-themed game world.

**Revised Vision (March 2026)**

The presentation follows a deliberate three-scene narrative arc — **Explain, Show, Do** — that progressively builds audience understanding:

1. **AgentCore Overview** (existing, educational): Walks through all 9 AgentCore components using the automaton cross-section metaphor. The audience learns *what* exists.
2. **Workshop Scene** (revised, showcase/checklist): Shows the actual CLI commands, code snippets, and sample output for setting up each component. The audience sees *how* you'd build with AgentCore. This is the **minimum viable presentation** — even if nothing else ships, this scene carries the talk.
3. **World Scene** (new, interactive): The automaton comes to life in a real environment. Real AgentCore integrations power the agent character. The audience experiences *AgentCore working live*.

Both Workshop and World scenes support UI commands to control the robot character. The World scene additionally supports real AgentCore backend integrations with a visible **Manual / Agent toggle** that lets the presenter switch between manual commands and live agent-driven actions.

**Key Enhancements:**

- **Three-Scene Arc**: Overview (learn) → Workshop (see the code) → World (experience it live)
- **Workshop as Safety Net**: Checklist-style showcase of all 9 components with real CLI commands and sample output — delivers a complete presentation even without live agent integration
- **Manual/Agent Toggle**: Visible mode switch in World scene — simulated commands for reliability, agent commands for live demo. Also serves as a teaching moment ("here's what the agent replaces")
- **Identity with Google Social Login**: Serves dual purpose as demo component AND security for the published application
- **Component Priority System**: Must-have (Runtime, Gateway/Tools, Identity), Should-have (Policy), Nice-to-have (Memory, Observability), Cut from live demo (Browser, Code Interpreter, Evaluations)
- **4-Week Sprint**: Workshop-first delivery ensures a shippable presentation at every stage

### What Makes This Special

This approach challenges conventional conference presentation formats by:

1. **"The Living Agent Presentation"**: The agent character IS the presentation—not controlled, but responding live to commands. This makes abstract AgentCore concepts tangible through the automaton metaphor.

2. **Real-Time Live Demonstrations**: Everything happens live, not pre-recorded. The audience sees actual AgentCore components working in real-time, including failures and guardrails preventing disasters.

3. **Memorable Visual Storytelling**: The steampunk workshop metaphor provides a consistent, memorable visual theme that makes technical concepts accessible and engaging.

4. **Interactive Engagement**: Audience participation is possible (Phase 2), and the presentation responds to real commands, creating genuine moments of discovery.

5. **Shows Real Behaviors**: Demonstrates both ideal scenarios and failure modes (guardrails preventing catastrophic failures), building trust through transparency.

6. **Movie-Level Impact**: Designed to create a "wow" moment that audiences remember, moving beyond traditional slide-based presentations.

The key insight: **People learn better when they see concepts in action, not just hear about them.** By making AgentCore components tangible through the automaton metaphor and demonstrating them live, the presentation becomes both educational and memorable.

## Project Classification

**Technical Type:** `web_app`
**Domain:** `general`
**Complexity:** `low`
**Project Context:** Brownfield - extending existing system

**Existing System:**
- **Tech Stack:** JavaScript (ES6+), Phaser 3.80.1, Vite 5.0.0
- **Architecture:** Scene-based game architecture with 14 scenes
- **Pattern:** Configuration-driven design with manager classes (SceneManager, ConfigManager)

**New Feature Type:** Workshop checklist scene, World interactive scene with AgentCore integration, Manual/Agent toggle, Identity with Google social login

**Integration Approach (Revised):**
- Rebuilds Workshop scene as data-driven component checklist (from `cowork/agentcore-demo-guide.md`)
- Builds World scene with real AgentCore backend integrations (Runtime, Gateway/Tools, Identity)
- Adds Manual/Agent toggle for reliable mode switching between simulated and live agent actions
- Adds Google social login via AWS Cognito for Identity demo + published app security
- Reuses existing GameControlBridge, character animation, and overlay UI infrastructure
- Maintains existing scene-based architecture and configuration patterns

## Success Criteria

### User Success

**Presenter Success:**
- Presenter feels confident, proud, and satisfied during and after the presentation
- Presentation runs smoothly with zero critical failures OR graceful recovery from minor issues
- Presenter can focus on delivery and engagement rather than troubleshooting technical problems
- Presentation feels beautiful, polished, and well-crafted with attention to detail

**Audience Success:**
- Audience is actively engaged: watching, smiling, showing positive real-time reactions
- Audience understands AgentCore concepts: material explained clearly while remaining technically accurate
- All 4 core AgentCore components (Runtime, Identity, Gateway/Tools, Guardrails) are successfully explained and demonstrated
- Audience remembers the presentation: beautiful, memorable, "movie experience" level impact
- Positive post-presentation feedback and social engagement (shares, mentions, follow-up conversations)

### Business Success

**Conference Presentation Goals:**
- Positive audience response and engagement (real-time reactions, post-presentation feedback, social engagement)
- Professional reputation and credibility: presenter is seen as knowledgeable and innovative
- Follow-up interest: audience members seek connections, ask questions, or express interest in AgentCore
- Social engagement: shares, mentions, discussions about the presentation on social media or conference channels
- Personal satisfaction: presenter feels the presentation achieved its goals and was worth the effort

### Technical Success

**Performance Targets:**
- Time to first response: < 2 seconds (with "thinking" indicator if exceeded)
- Total response time: < 10 seconds (with progressive updates and timeout fallback)
- CPU usage: < 80% (optimize, pre-compute, faster models if exceeded)
- Memory usage: < 4GB (optimize, reduce model size if exceeded)
- Game FPS: > 30 (optimize graphics if below)

**Reliability:**
- Zero critical failures during the 50-60 minute presentation
- All 4 core component demos execute successfully (Runtime, Identity, Gateway/Tools, Guardrails)
- Graceful recovery from minor issues: backup systems activate seamlessly when needed
- Risk mitigation systems work: hotspot backup, pre-computed responses, simulation mode, static fallbacks

**Quality:**
- Beautiful visual presentation: steampunk theme executed with polish and attention to detail
- Smooth scene transitions and animations
- Clear code/command display: AgentCore commands visible and understandable
- Teaching moments effective: prompts and explanations help audience understand technical concepts

### Measurable Outcomes

**During Presentation:**
- All 4 core component demos complete successfully
- Zero crashes or critical failures
- Performance metrics within targets (response times, CPU, memory, FPS)
- Audience engagement visible (watching, reactions, questions)

**Post-Presentation:**
- Presenter feels proud and satisfied with the presentation
- Positive audience feedback (verbal, written, social)
- Social engagement metrics (shares, mentions, discussions)
- Follow-up conversations or connections made

## Product Scope

### Revised Scope (March 2026 — 4-Week Sprint)

The original 14-week timeline has been compressed to 4 weeks. Scope is aggressively focused on the three-scene narrative arc with Workshop-first delivery to ensure a shippable presentation at every stage.

### Three-Scene Narrative Arc

| Scene | Role | Audience Takeaway |
|-------|------|-------------------|
| **AgentCore Overview** | Explain (educational) | "Here's what AgentCore offers — 9 components" |
| **Workshop** | Show (checklist/showcase) | "Here's the actual code to set each one up" |
| **World** | Do (live interactive) | "Here it is working — watch the agent in action" |

### Component Priority Table

| Component | Priority | Workshop | World | Rationale |
|-----------|----------|----------|-------|-----------|
| **Runtime** | Must-have | CLI + code + output | Real integration | Baseline — agent runs, invocations work |
| **Gateway/Tools** | Must-have | CLI + code + output | Real integration | Highest visual impact — robot does things when tools fire |
| **Identity** | Must-have | CLI + code + output | Google social login | Dual purpose: demo component + published app security |
| **Policy** | Should-have | Cedar policy + output | Real if time allows | Great audience moment: "Try to break it, watch it get blocked" |
| **Memory** | Nice-to-have | Code + output | Deferred | Hard to demo visually — "remember what I said" is subtle |
| **Observability** | Nice-to-have | Env vars + dashboard | Deferred | Could show trace panel, moderate effort, lower audience impact |
| **Browser** | Showcase only | Code + output | Cut | Mention in Overview, show code in Workshop, skip live demo |
| **Code Interpreter** | Showcase only | Code + output | Cut | Mention in Overview, show code in Workshop, skip live demo |
| **Evaluations** | Showcase only | Code + output | Cut | Mention in Overview, show code in Workshop, skip live demo |

### MVP Phase 1 — Workshop Checklist Scene (Week 1)

**This is the safety net. If nothing else ships, this scene carries the talk.**

The Workshop scene is rebuilt as a component checklist/showcase. For each of the 9 AgentCore components, the scene presents:
- Component name and description
- CLI commands to set it up
- Python code snippet (minimal working example)
- Sample output showing what you'd see
- Cost information (from feasibility analysis)

The robot character remains present and reacts to interactions, but the scene's primary job is "show the setup." The existing 3,053-line WorkshopScene is gutted and replaced with this simpler, data-driven checklist model.

**Workshop MVP Capabilities:**
1. Component cards/panels for all 9 AgentCore components
2. Click/toggle to reveal CLI commands, code, and sample output
3. Robot character with idle animations (existing spritesheets reused)
4. Conveyor belt visual (existing, reused)
5. Teaching moments explaining each component
6. Navigation to advance through components

**Workshop Data Source:** `cowork/agentcore-demo-guide.md` contains all CLI commands, code snippets, sample output, and cost data for each component.

**Success Criteria:**
- All 9 components have visible cards with real commands and output
- Presenter can walk through each component at their own pace
- Scene is simple, reliable, and visually clean
- Delivers a complete educational experience standalone

### MVP Phase 2 — World Scene with Live Integration (Weeks 2–3)

The World scene is the interactive showpiece where the robot character operates with real AgentCore backend integration.

**World Scene Capabilities:**
1. **Interactive Agent Character** with full animation set (walk, wave, powerup, idle)
2. **Command Input** (text box migrated from Workshop) for controlling the robot
3. **Manual / Agent Toggle** — visible mode switch:
   - **Manual Mode**: Typed commands directly control the robot (simulated)
   - **Agent Mode**: Commands routed to real AgentCore backend, agent calls tools that fire UI commands
   - Toggle serves as both a reliability fallback AND a demo teaching moment
4. **Real AgentCore Integrations** for must-have components:
   - **Runtime**: Agent invocation and response cycle
   - **Gateway/Tools**: Agent calls tools → tools fire game actions (move, gesture, interact)
   - **Identity**: Google social login via Cognito — authenticates users, protects published demo
5. **Policy Integration** (should-have): Cedar policies enforce rules on tool calls — demo "try to break it"
6. **Robot commands via UI**: Both Manual and Agent modes produce the same visual actions (move_character, perform_gesture, interact_object)
7. **GameControlBridge** (existing) translates tool outputs to game actions

**Identity Implementation Details:**
- Google social login via AWS Cognito (free tier: 10K MAU)
- Serves dual purpose: AgentCore Identity demo + security for published app
- Local dev bypass for development and presentation fallback
- Do this early (Week 2) — auth flows always take longer than expected

**Manual / Agent Toggle Design:**
- Visible toggle in the UI (not hidden)
- Manual mode: typed commands → direct game actions (simulation)
- Agent mode: typed commands → AgentCore backend → tool outputs → game actions
- If agent mode fails, toggle back to manual — no presentation disruption
- Teaching beat: "Here's me manually doing what the agent does. Now watch the agent do it."

**Success Criteria:**
- Robot character responds to commands in both Manual and Agent modes
- At least Runtime + Gateway/Tools working with real backend
- Identity login flow works with Google social login
- Toggle between modes is smooth and visible to audience
- Graceful degradation — Manual mode always works as fallback

### Growth Features (Deferred — Track but Don't Build)

| Feature | Priority | Notes |
|---------|----------|-------|
| **Chat Interface** | Deferred | Replace text box with proper chat UI. Nice polish but not needed for demo. |
| **Memory Demo (live)** | Nice-to-have | "Remember what I said earlier" in World scene. Only if easy to wire up. |
| **Observability Panel** | Nice-to-have | Show trace panel in World scene. Moderate effort. |
| **Policy (live)** | Should-have | Cedar policy enforcement in World scene. If time allows in Week 3. |
| **Voice I/O** | Deferred | Voice commands and TTS responses. High risk, defer unless trivial. |
| **Multi-Player** | Cut | Audience participation via URL. Very high effort, no time. |
| **Physics Engine** | Cut | Character falls, objects interact. Visual polish, no time. |
| **Physical World Integration** | Cut | Strobe, animatronics, lighting. Hardware integration, no time. |
| **Camera/Audience Description** | Cut | Agent describes audience via camera. Phase 2 at best. |

### Vision (Post-Conference)

Per original scope: no development continues after the conference. This is a one-shot project. All "Cut" and "Deferred" features are tracked for reference only.

## User Journeys

### Journey 1: The Presenter - Delivering a Confident, Memorable Presentation

**Opening Scene:**
Master Cody is preparing for a conference talk about AgentCore. He wants to create a memorable, interactive experience that demonstrates AgentCore capabilities live, not just describe them. He's not a confident speaker, so the presentation format and experience are critical.

**Rising Action:**
- **Before the talk:** Sets up the presentation system, tests all components, ensures backup systems are ready
- **During setup:** Verifies AgentCore integration is working, tests voice commands, confirms all 4 core component demos are ready
- **At the start:** Launches the presentation, the animated intro plays, setting the steampunk tone
- **During delivery:** Uses voice commands (or typed fallback) to interact with the agent character, demonstrates each AgentCore component through the automaton metaphor
- **Each component demo:** Shows the AgentCore command in the overlay UI, executes it, the automaton responds, teaching moment explains the concept

**Climax:**
The presentation runs smoothly. All 4 core component demos execute successfully. The audience is engaged—watching, smiling, understanding. Master Cody feels confident and proud, focusing on delivery rather than troubleshooting. The presentation feels beautiful and polished.

**Resolution:**
The presentation completes successfully. Master Cody feels satisfied and proud. The audience gives positive feedback, asks questions, and engages on social media. The presentation achieved its goal of demonstrating AgentCore capabilities in a memorable, interactive way.

### Journey 2: Conference Audience - Learning AgentCore Through Interactive Storytelling

**Opening Scene:**
Sarah, a software engineer, attends the conference talk. She's heard about AgentCore but hasn't used it. She's seen many slide-based presentations and hopes this one is different.

**Rising Action:**
- **Introduction:** The animated steampunk intro catches her attention. The presenter sets expectations: "This will be interactive and live."
- **Agent Primer:** She sees a clear visual explanation of agent components (brain, memory, tools, guardrails). The simple code example helps her understand the foundation.
- **Utopia Scene:** The beautiful steampunk world with automatons serving humans shows what's possible. She's engaged by the visual storytelling.
- **Problem Scene:** The catastrophic failure examples (Sora videos) make her understand why AgentCore matters. The broken robots visual reinforces the point.
- **Workshop Scene:** She watches as the presenter demonstrates each AgentCore component through the automaton:
  - **Runtime:** She sees the command, the blinking light, the character coming to life. The teaching moment explains what runtime means.
  - **Identity:** The login screen and "Welcome Cody" message show security in action. The live URL demonstration makes it tangible.
  - **Tools/Gateway:** The character moving in response to commands shows tool integration. She understands how agents connect to external systems.
  - **Guardrails:** The power-to-200% demonstration with the limiter preventing disaster shows safety mechanisms. She sees both failure and protection.

**Climax:**
Sarah understands AgentCore. The live demonstrations make abstract concepts concrete. The automaton metaphor helps her remember. She's smiling, engaged, and taking notes. The presentation feels different—memorable and educational.

**Resolution:**
After the presentation, Sarah approaches the presenter with questions. She's excited to try AgentCore. She shares the presentation on social media. The interactive format helped her learn better than traditional slides.

### Journey 3: Presenter - Graceful Failure Recovery

**Opening Scene:**
Master Cody is mid-presentation, demonstrating the Guardrails component. The audience is engaged, watching the automaton power up.

**Rising Action:**
- **Issue occurs:** The agent response is slow (>10 seconds). The "thinking" indicator appears, but the audience is waiting.
- **Presenter notices:** Master Cody sees the delay and activates the timeout fallback.
- **Recovery:** The system shows the pre-computed response. The command display shows what would have happened. Master Cody explains: "This is why we have fallbacks—reliability matters."
- **Continuation:** The presentation continues smoothly. The audience sees both the live demo and how failures are handled.

**Climax:**
The failure becomes a teaching moment. The audience sees that real systems need robust error handling. Master Cody remains confident because the backup systems worked.

**Resolution:**
The presentation continues successfully. The audience appreciates the transparency about failure handling. Master Cody feels proud that the system handled the issue gracefully.

### Journey 4: Conference Audience - Confused but Curious

**Opening Scene:**
Alex, a product manager with limited technical background, attends the talk. They're interested in AI agents but find technical presentations overwhelming.

**Rising Action:**
- **Initial confusion:** The technical terms (Runtime, Gateway, MCP) are unfamiliar. Alex starts to feel lost.
- **Visual rescue:** The steampunk automaton metaphor helps. Seeing the character come to life makes "Runtime" tangible.
- **Teaching moments:** The overlay UI showing commands and the teaching moment modals explain concepts in accessible language.
- **Progressive understanding:** Each component demo builds understanding. By the Guardrails demo, Alex understands the safety concept even if the technical details are complex.

**Climax:**
Alex realizes they understand the core concepts: agents need a brain (Runtime), security (Identity), tools (Gateway), and safety (Guardrails). The visual storytelling made it accessible.

**Resolution:**
Alex leaves with a conceptual understanding of AgentCore, even if they're not ready to code. The presentation succeeded in making complex concepts accessible.

### Journey 5: Audience Participant (Phase 2) - Joining the Interactive Experience

**Opening Scene:**
Jordan, an audience member, sees a URL displayed on screen: "Join the workshop at [URL]". They're curious and open the link on their phone.

**Rising Action:**
- **Joining:** Jordan opens the URL, sees a simple interface to join the presentation.
- **Identity check:** The agent character (via Identity component) approves Jordan's request. They see "Welcome Jordan" on their screen.
- **Participation:** Jordan can now power up automatons in the background. They see their automaton appear in the workshop scene.
- **Interaction:** Jordan tries to break their automaton (testing guardrails), but the safety mechanisms prevent it. They see the limiter activate.

**Climax:**
Jordan feels part of the presentation. They're actively participating, not just watching. The interactive experience makes them remember the concepts.

**Resolution:**
Jordan shares the experience with colleagues. They understand AgentCore better because they interacted with it, not just watched.

### Journey Requirements Summary

These journeys reveal requirements for:

1. **Presenter Control System:**
   - Voice command input (with typed fallback)
   - Component demo execution controls
   - Backup system activation (timeout, pre-computed responses)
   - Presentation flow management (scene transitions, timing)

2. **Visual Presentation System:**
   - Animated intro scene
   - Steampunk workshop environment
   - Automaton character with animations
   - Overlay UI for command display
   - Teaching moment modals

3. **AgentCore Integration:**
   - Runtime component demo (power up, character activation)
   - Identity component demo (login, authentication)
   - Gateway/Tools component demo (character movement, tool connection)
   - Guardrails component demo (power limit, safety mechanisms)

4. **Audience Engagement:**
   - Clear visual storytelling
   - Accessible explanations (teaching moments)
   - Progressive information disclosure
   - Multi-player participation (Phase 2)

5. **Reliability & Risk Mitigation:**
   - Timeout handling
   - Pre-computed fallbacks
   - Graceful error recovery
   - Backup systems (hotspot, recorded video, static display)

6. **Performance:**
   - Fast response times (<2s first response, <10s total)
   - Smooth animations (>30 FPS)
   - Resource efficiency (CPU <80%, memory <4GB)

## Innovation & Novel Patterns

### Detected Innovation Areas

**1. Game-Presentation Hybrid Format**
This product innovates by combining game development techniques with conference presentation delivery. Unlike traditional slide-based presentations or even interactive demos, this creates a fully immersive game world where the presentation content lives. The steampunk workshop environment becomes the presentation canvas, making technical concepts tangible through visual storytelling and interactive gameplay elements.

**2. Live Agent Character as Presentation**
The most innovative aspect is the live AI agent character that IS the presentation itself. Rather than demonstrating AgentCore capabilities through slides or separate demos, the agent character responds to voice commands in real-time, controls game actions, and demonstrates AgentCore components through its own existence and behavior. This creates a "living presentation" where the subject matter (AgentCore) and the presentation medium (the agent character) are one and the same.

**Key Innovation Signals:**
- **New Interaction Pattern:** Live agent-driven presentation format (web_app innovation signal: "New interaction")
- **Novel Combination:** Game engine + AI agent + conference presentation = unique format
- **Tangible Metaphor:** Automaton character makes abstract AgentCore concepts concrete and memorable
- **Real-Time Demonstration:** Everything happens live, not pre-recorded, creating genuine moments of discovery

### Market Context & Competitive Landscape

**Existing Solutions:**
- Traditional slide presentations (PowerPoint, Keynote)
- Interactive demos (live coding, separate tool demonstrations)
- Video presentations (pre-recorded content)
- Game-based learning (educational games, but not for conference presentations)

**What Makes This Different:**
- **Integration:** Game world and presentation content are unified, not separate
- **Live Agent:** The agent character is the presentation, not a separate demo
- **Real-Time:** Everything happens live with actual AgentCore components, not simulations
- **Conference Format:** Specifically designed for conference talks, not general education

**Market Gap:**
There appears to be no existing solution that combines live AI agent demonstrations with game-based presentation delivery for conference talks. This represents a novel approach to technical education and product demonstration.

### Validation Approach

**Success Metrics for Innovation:**
- **Audience Engagement:** Measured through real-time reactions, post-presentation feedback, and social engagement
- **Learning Effectiveness:** Audience understanding of AgentCore concepts (qualitative feedback, questions asked)
- **Memorability:** Audience recall of presentation content and concepts after the conference
- **Presenter Confidence:** Presenter feels the innovative format enhances rather than hinders delivery

**Validation Methods:**
- **Conference Presentation:** Primary validation through live conference delivery
- **Practice Runs:** Test presentations with smaller audiences to refine the format
- **Feedback Collection:** Post-presentation surveys and conversations to assess effectiveness
- **Social Engagement:** Monitor shares, mentions, and discussions about the presentation format

**Fallback Strategy:**
If the innovative format doesn't work as expected:
- Pre-computed responses ensure reliability
- Backup video provides traditional fallback
- Static command display allows traditional presentation mode
- The game world can function as visual backdrop even if agent integration fails

### Risk Mitigation

**Innovation Risks:**
1. **Technical Complexity:** Live agent integration adds complexity and potential failure points
   - **Mitigation:** Robust backup systems, pre-computed responses, graceful degradation

2. **Audience Confusion:** Game format might distract from technical content
   - **Mitigation:** Clear teaching moments, overlay UI showing commands, accessible explanations

3. **Performance Issues:** Real-time agent responses might be too slow for live presentation
   - **Mitigation:** Performance targets (<2s first response), timeout handling, pre-computation

4. **Novelty Risk:** Audience might not understand or appreciate the innovative format
   - **Mitigation:** Clear introduction setting expectations, traditional elements (code display, explanations) alongside innovation

**Innovation Validation:**
- The innovative aspects are validated through the conference presentation itself
- Success criteria include both technical success (all demos work) and audience success (engagement, understanding)
- The format can be refined based on real-world feedback

## Web App Specific Requirements

### Project-Type Overview

This is a **Single Page Application (SPA)** built with Phaser 3 game engine, designed as an interactive presentation tool. The application is client-side only with real-time agent integration capabilities. While currently structured as an SPA, the architecture allows for potential migration to Multi-Page Application (MPA) format if needed in the future.

**Key Characteristics:**
- SPA architecture (with flexibility for future MPA migration)
- Chrome-focused browser support (not requiring broad compatibility)
- No SEO requirements (internal presentation tool)
- Real-time capabilities needed (implementation approach TBD)
- Accessibility not a priority (presentation-focused use case)

### Technical Architecture Considerations

**Application Structure:**
- **Type:** Single Page Application (SPA) using Phaser 3.80.1
- **Rendering:** Canvas-based via Phaser (not DOM-based)
- **State Management:** Phaser scene system with in-memory state
- **Navigation:** Scene-based transitions within single page
- **Future Flexibility:** Architecture allows potential migration to MPA if needed

**Real-Time Architecture:**
- **Requirement:** Real-time agent responses and live demonstrations
- **Implementation Approach:** TBD - Options include:
  - WebSocket connections for bidirectional communication
  - Server-Sent Events (SSE) for server-to-client updates
  - HTTP polling for agent status updates
  - Hybrid approach combining multiple methods
- **AgentCore Integration:** Real-time communication with AgentCore runtime for live agent responses
- **Game Control:** Real-time commands from agent to game world

### Browser Matrix

**Primary Target:**
- **Chrome (Latest):** Primary browser for conference presentation
- **Chrome Compatibility:** Focus development and testing on Chrome
- **Version Support:** Latest stable Chrome version at time of conference

**Secondary Support (Optional):**
- Other modern browsers (Firefox, Edge, Safari) may work but not guaranteed
- No requirement for broad browser compatibility
- Testing priority: Chrome only

**Browser Features Required:**
- Canvas API (for Phaser rendering)
- Web Audio API (for audio playback)
- ES6+ JavaScript support
- WebSocket or Fetch API (for real-time communication)
- WebRTC/getUserMedia (for camera input in Phase 2)

### Responsive Design

**Display Requirements:**
- **Primary Use Case:** Conference presentation on projector/large screen
- **Resolution:** Optimized for presentation display resolutions (1920x1080, 4K)
- **Aspect Ratio:** Standard presentation aspect ratios (16:9)
- **Responsive Considerations:** Not required for mobile devices
- **Viewport:** Fixed viewport optimized for presentation viewing

**Layout Strategy:**
- Full-screen canvas presentation
- Overlay UI elements positioned for presentation visibility
- No responsive breakpoints needed
- Fixed layout optimized for conference display

### Performance Targets

**Core Performance Metrics:**
- **Time to First Response:** < 2 seconds (agent response)
- **Total Response Time:** < 10 seconds (complete agent interaction)
- **Game FPS:** > 30 frames per second (smooth animations)
- **CPU Usage:** < 80% (prevent system overload)
- **Memory Usage:** < 4GB (reasonable resource consumption)

**Loading Performance:**
- **Initial Load:** Fast scene loading and initialization
- **Asset Loading:** On-demand per scene (not all at once)
- **Network Performance:** Optimize for conference WiFi (variable quality)

**Real-Time Performance:**
- **Latency:** Minimize delay between command and response
- **Throughput:** Handle real-time agent communication efficiently
- **Connection Stability:** Graceful handling of network interruptions

### SEO Strategy

**SEO Requirements:**
- **Not Required:** This is an internal presentation tool, not a public-facing website
- **No Search Engine Indexing:** No need for search engine optimization
- **No Meta Tags:** SEO meta tags not necessary
- **No Sitemap:** Sitemap generation not needed

**Focus Instead:**
- Performance optimization for presentation delivery
- User experience for presenter and audience
- Technical reliability for live demonstrations

### Accessibility Level

**Accessibility Requirements:**
- **Not a Priority:** Accessibility features not required for this use case
- **Use Case:** Conference presentation with live presenter
- **Audience:** Technical conference attendees (not requiring accessibility features)

**Current Implementation:**
- Canvas-based rendering (not inherently accessible)
- No screen reader support required
- No keyboard-only navigation requirements
- Visual presentation optimized for sighted audience

**Future Considerations:**
- If presentation format evolves, accessibility may become relevant
- Current architecture doesn't preclude future accessibility enhancements

### Implementation Considerations

**SPA Architecture:**
- **Current:** Single page with scene-based navigation
- **State Management:** Phaser scene system handles application state
- **Routing:** Scene transitions replace traditional routing
- **Future Flexibility:** Architecture allows migration to MPA if needed

**Real-Time Implementation:**
- **AgentCore Integration:** Real-time communication layer needed
- **WebSocket/SSE:** Determine best approach for real-time agent responses
- **Fallback Strategy:** HTTP polling or pre-computed responses as backup
- **Connection Management:** Handle connection drops gracefully

**Chrome-Specific Optimizations:**
- **Development:** Develop and test primarily in Chrome
- **Features:** Can use Chrome-specific features if beneficial
- **Performance:** Optimize for Chrome's JavaScript engine (V8)
- **Debugging:** Chrome DevTools as primary debugging tool

**Deployment Considerations:**
- **Static Hosting:** Deploy as static files (no server required)
- **CDN:** Use CDN for fast asset delivery
- **Caching:** Browser caching for assets
- **HTTPS:** Use HTTPS for WebSocket/real-time connections

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Safety-net-first delivery — build the Workshop checklist scene first so there is always a shippable presentation, then layer on interactive World scene capabilities.

**Timeline Constraint:** 4 weeks to conference deadline. Workshop-first ensures a usable presentation exists after Week 1.

**Post-Conference Reality:** No development continues after the conference. One-shot project. Every feature must earn its place.

**Resource Requirements:**
- **Team Size:** Solo developer (Master Cody)
- **Skills Needed:** JavaScript/Phaser development, AgentCore CLI/SDK, AWS Cognito/Google OAuth, game development
- **Time Allocation:** 4 weeks with strict phase gates

### Risk Mitigation Strategy (Revised for 4-Week Sprint)

**Key Risk Changes from Original Plan:**
- Voice I/O deferred entirely — no longer a risk factor
- Manual/Agent toggle is THE primary risk mitigation for live demos
- Workshop checklist is THE primary risk mitigation for the overall presentation
- 4-week timeline means aggressive cut decisions, not "if time permits"

**Technical Risks:**

1. **Identity/Auth Complexity - HIGH RISK**
   - **Risk:** Cognito + Google social login redirect URIs, token refresh, CORS, "works on localhost, breaks on deployed URL"
   - **Impact:** Blocks both the Identity demo and published app security
   - **Mitigation:**
     - Do Identity early (Week 2) — if it goes sideways, there's time to course-correct
     - Build a local dev bypass so development and presentation never depend on auth working
     - Test on deployed URL early, not just localhost
   - **Contingency:** If Identity breaks, use the bypass for live demo. Show Identity setup code in Workshop only.

2. **Real-Time Agent Control - Timing/Slowness - HIGH RISK**
   - **Risk:** Agent responses too slow for live demo, creating awkward pauses
   - **Impact:** World scene feels broken, presenter loses confidence
   - **Mitigation:**
     - Manual/Agent toggle — flip to Manual if Agent is slow
     - Performance targets: <2s first response, <10s total
     - Processing indicator visible during agent thinking
     - Pre-computed fallback responses for critical demo moments
   - **Contingency:** Run the entire World demo in Manual mode. The audience still sees the robot working. Explain: "And when connected to the real agent, these same actions happen automatically."

3. **Workshop Scene Rebuild Scope - MEDIUM RISK**
   - **Risk:** Gutting 3,053 lines and rebuilding as checklist takes longer than expected
   - **Impact:** Week 1 deliverable slips, safety net delayed
   - **Mitigation:**
     - Use data-driven approach (JSON config for component cards)
     - Keep existing scene infrastructure (ConfigurableScene, navigation, conveyor belt)
     - Don't over-engineer the UI — clean cards with code blocks are sufficient
   - **Contingency:** If rebuild takes too long, keep existing Workshop scene as-is and add component cards as an overlay

4. **Network/Connectivity at Conference - MEDIUM RISK**
   - **Risk:** Conference WiFi unreliable, agent backend can't connect
   - **Impact:** Agent mode in World scene fails
   - **Mitigation:**
     - Manual/Agent toggle — Manual mode works offline
     - Hotspot backup capability
     - Workshop scene works entirely offline (static content)
   - **Contingency:** Present Workshop scene + World in Manual mode. Still a complete demo.

5. **AgentCore SDK/API Integration - MEDIUM RISK**
   - **Risk:** AgentCore integration more complex than feasibility guide suggests
   - **Impact:** Fewer components work in live World scene
   - **Mitigation:**
     - Feasibility data from `cowork/agentcore-demo-guide.md` already validated
     - Runtime runs locally ($0, easy). Gateway/Tools are pennies. Start with these.
     - Policy can be simulated if Cedar policy enforcement is complex
   - **Contingency:** Reduce live components to Runtime + Gateway/Tools only. Other components shown in Workshop.

6. **Agent Misbehavior - LOW-MEDIUM RISK**
   - **Risk:** Agent says inappropriate things, ignores commands, gets confused
   - **Impact:** Live demo derails
   - **Mitigation:**
     - Manual/Agent toggle — instant recovery by switching to Manual
     - Prompt engineering and guardrails in agent configuration
     - If things don't work perfectly at the end, the audience gets the gist regardless
   - **Contingency:** Toggle to Manual. The "failure" itself becomes a teaching moment about why Policy/Guardrails matter.

**Mitigated from Original Plan (No Longer Risks):**
- TTS/STT — deferred entirely, typed commands only
- Voice command accuracy — not applicable
- Camera/audience description — cut from scope

**Risk Mitigation Priority:**
1. **Critical:** Workshop ships Week 1 (safety net), Manual/Agent toggle works (live demo fallback)
2. **High:** Identity auth flow tested early (Week 2), network backup ready
3. **Medium:** AgentCore integration validated, game performance
4. **Low:** Audience confusion (Workshop explains everything clearly)

### Development Timeline (4-Week Sprint)

**Week 1: Workshop Checklist Scene (Safety Net)**
- Gut the existing 3,053-line WorkshopScene
- Build checklist/showcase model: component cards with CLI commands, code, sample output
- Data source: `cowork/agentcore-demo-guide.md` (all 9 components)
- Keep robot character with idle animations, conveyor belt
- Test: complete presentation works with Overview + Workshop only
- **Gate:** After Week 1, there is a shippable presentation regardless of what happens next

**Week 2: Identity + World Scene Foundation**
- Identity: Cognito + Google social login + local dev bypass
- World scene: migrate character animation system from existing Workshop code
- World scene: command input (text box)
- World scene: Manual / Agent toggle (visible in UI)
- World scene: Manual mode working (typed commands → game actions)
- Test: Identity login works on deployed URL, Manual mode works end-to-end

**Week 3: Real AgentCore Integrations**
- Runtime integration in World scene (agent invocation and response)
- Gateway/Tools integration (agent tool calls → game actions via GameControlBridge)
- Policy integration if time allows (Cedar policy enforcement on tool calls)
- Simulated fallback paths for every real integration
- Test: Agent mode works for at least Runtime + Gateway/Tools

**Week 4: Buffer — No New Features**
- End-to-end run-throughs of full presentation
- Bug fixes and edge case handling
- Polish toggle UX, transitions, visual feedback
- Test on presentation hardware and network
- Backup materials (hotspot, pre-computed responses)
- Practice runs and presentation rehearsal
- **Non-negotiable:** No new features. This is buffer time.

**Cut-Off Decisions:**
- **End of Week 1:** If Workshop not done, it becomes sole focus until complete
- **End of Week 2:** If Identity not working, add local bypass and move on. Show Identity code in Workshop only.
- **End of Week 3:** If Agent mode not working, present World in Manual mode. Still a complete demo with toggle as teaching moment.

## Functional Requirements

> Legend: **[EXISTING]** = already implemented, **[REVISED]** = scope changed from original, **[NEW]** = added in March 2026 revision, **[DEFERRED]** = removed from 4-week sprint

### Agent Character Interaction

- FR1: **[DEFERRED]** ~~Presenter can issue commands to the agent character via voice input~~ (Voice I/O deferred)
- FR2: **[EXISTING]** Presenter can issue commands to the agent character via typed input
- FR3: **[EXISTING]** Agent character can respond to commands with visible actions in the game world
- FR4: **[DEFERRED]** ~~Agent character can speak responses with audio output~~ (TTS deferred)
- FR5: **[EXISTING]** Agent character can display text responses visually
- FR6: **[EXISTING]** Agent character can perform basic animations (stand, move, gesture, powerup)
- FR7: **[DEFERRED]** ~~Agent character can describe the audience using camera input~~ (Camera cut from scope)
- FR8: **[DEFERRED]** ~~Agent character can synchronize mouth movements with speech~~ (TTS deferred)
- FR9: **[EXISTING]** System can display what command the agent character heard or received
- FR10: **[EXISTING]** System can show when the agent character is processing a command

### Workshop Scene — Component Checklist/Showcase

- FR11: **[NEW]** Workshop displays a card/panel for each of the 9 AgentCore components
- FR12: **[NEW]** Each component card shows: name, description, demo difficulty, and local dev availability
- FR13: **[NEW]** Each component card reveals CLI commands on click/toggle interaction
- FR14: **[NEW]** Each component card reveals Python code snippets (minimal working examples)
- FR15: **[NEW]** Each component card reveals sample terminal/API output
- FR16: **[NEW]** Each component card shows cost information for the component
- FR17: **[NEW]** Workshop scene data is driven by JSON configuration (not hardcoded)
- FR18: **[REVISED]** Robot character is present with idle animations during Workshop (character moves from interactive role to ambient role)
- FR19: **[REVISED]** Presenter can advance through components at their own pace (replaces old interactive demo pacing)
- FR20: **[NEW]** Workshop scene functions entirely offline (no backend dependency)

### World Scene — Manual / Agent Toggle

- FR21: **[NEW]** World scene displays a visible toggle between Manual mode and Agent mode
- FR22: **[NEW]** In Manual mode, typed commands directly trigger game actions (simulated, no backend)
- FR23: **[NEW]** In Agent mode, typed commands are routed to AgentCore backend
- FR24: **[NEW]** In Agent mode, AgentCore tool outputs are translated to game actions via GameControlBridge
- FR25: **[NEW]** Toggle switch is instant — no delay or loading when switching modes
- FR26: **[NEW]** Both modes produce the same visual game actions (move_character, perform_gesture, interact_object)
- FR27: **[NEW]** Manual mode always works as fallback when Agent mode fails

### Component Demonstrations — Workshop (Showcase)

- FR28: **[REVISED]** System showcases AgentCore Runtime component with CLI commands, code, and sample output
- FR29: **[REVISED]** System showcases AgentCore Identity component with setup commands and auth flow
- FR30: **[REVISED]** System showcases AgentCore Gateway/Tools component with code and MCP tool output
- FR31: **[REVISED]** System showcases AgentCore Policy component with Cedar policy and sample allow/deny output
- FR32: **[NEW]** System showcases AgentCore Memory component with code and sample output
- FR33: **[NEW]** System showcases AgentCore Observability component with env vars and dashboard output
- FR34: **[NEW]** System showcases AgentCore Browser component with code and sample output
- FR35: **[NEW]** System showcases AgentCore Code Interpreter component with code and sample output
- FR36: **[NEW]** System showcases AgentCore Evaluations component with code and sample output
- FR37: **[EXISTING]** System can show visual feedback when each component is activated
- FR38: **[EXISTING]** System can show visual feedback when each component fails or is disabled

### Component Demonstrations — World (Live Integration)

- FR39: **[NEW]** System connects to AgentCore Runtime for agent invocation (World scene, Agent mode)
- FR40: **[NEW]** System routes commands through AgentCore Gateway with MCP-compatible tool definitions
- FR41: **[NEW]** AgentCore tool outputs (move_character, perform_gesture, interact_object) trigger game actions
- FR42: **[NEW]** System authenticates users via Google social login (AWS Cognito + Identity component)
- FR43: **[NEW]** Authenticated user identity is passed to AgentCore agent context
- FR44: **[NEW]** Local dev bypass allows skipping authentication for development and presentation fallback
- FR45: **[NEW]** System enforces Cedar policies on agent tool calls via Policy component (should-have, if time allows)
- FR46: **[NEW]** Policy violations display visible feedback (blocked action, reason shown)
- FR47: **[DEFERRED]** ~~System demonstrates Memory component live — agent remembers across conversation turns~~ (nice-to-have)
- FR48: **[DEFERRED]** ~~System shows Observability trace panel live — invocations, tool calls, response times~~ (nice-to-have)

### Presentation Control & Navigation

- FR49: **[EXISTING]** Presenter can start the presentation
- FR50: **[EXISTING]** Presenter can navigate between presentation scenes
- FR51: **[EXISTING]** Presenter can control the pace of component demonstrations
- FR52: **[EXISTING]** Presenter can pause or resume the presentation
- FR53: **[EXISTING]** Presenter can skip to specific component demonstrations
- FR54: **[EXISTING]** Presenter can activate backup systems when needed
- FR55: **[EXISTING]** System can transition between presentation scenes smoothly
- FR56: **[EXISTING]** System can manage presentation timing and flow
- FR57: **[EXISTING]** Presenter can recover from errors and continue the presentation

### Visual Presentation & Environment

- FR58: **[EXISTING]** System can display a steampunk-themed workshop environment
- FR59: **[EXISTING]** System can display an animated introduction scene
- FR60: **[EXISTING]** System can display assembly line and conveyor belt elements
- FR61: **[REVISED]** System can display a world environment for live agent interaction (was "Phase 2", now core)
- FR62: **[EXISTING]** System can render smooth animations and visual effects
- FR63: **[EXISTING]** Both Workshop and World scenes support the robot character with existing spritesheets

### Code & Command Display

- FR64: **[EXISTING]** System can display AgentCore commands in a visible overlay
- FR65: **[EXISTING]** System can display code snippets and prompts in teaching moments
- FR66: **[EXISTING]** System can show what commands are being executed
- FR67: **[EXISTING]** System can display command execution results
- FR68: **[EXISTING]** System can show AgentCore configuration and setup information
- FR69: **[EXISTING]** System can present teaching moments with explanatory content

### Risk Mitigation & Reliability

- FR70: **[EXISTING]** System can activate pre-computed responses when agent is slow
- FR71: **[EXISTING]** System can handle timeout scenarios gracefully
- FR72: **[EXISTING]** System can switch to backup network connection (hotspot)
- FR73: **[EXISTING]** System can display static command information when agent fails
- FR74: **[EXISTING]** System can recover from network connectivity issues
- FR75: **[EXISTING]** System can handle agent response failures without crashing
- FR76: **[EXISTING]** System can provide visual feedback during processing delays
- FR77: **[EXISTING]** System can operate in offline mode with pre-computed responses
- FR78: **[EXISTING]** System can skip or reset failed demonstrations
- FR79: **[NEW]** Manual/Agent toggle is the primary fallback mechanism for live demo failures
- FR80: **[NEW]** Workshop checklist scene is the primary fallback for the overall presentation (works standalone)

### AgentCore Integration

- FR81: **[EXISTING]** System can connect to AgentCore runtime
- FR82: **[EXISTING]** System can send commands to AgentCore agent
- FR83: **[EXISTING]** System can receive responses from AgentCore agent
- FR84: **[EXISTING]** System can manage AgentCore session state
- FR85: **[NEW]** System can handle AgentCore authentication via Google social login (Cognito)
- FR86: **[EXISTING]** System can connect AgentCore tools to game world actions
- FR87: **[EXISTING]** System can enable and disable AgentCore components programmatically

### Audience Engagement (Deferred)

- FR88: **[DEFERRED]** ~~Audience members can join the presentation via URL~~ (cut from 4-week sprint)
- FR89: **[DEFERRED]** ~~System can authenticate and approve audience participants~~ (cut)
- FR90: **[DEFERRED]** ~~Audience participants can interact with their own automatons~~ (cut)
- FR91: **[DEFERRED]** ~~System can coordinate multiple participant interactions~~ (cut)

### Chat Interface (Deferred)

- FR92: **[DEFERRED]** ~~Text box replaced with full chat interface in World scene~~ (tracked, build later if time)

## Non-Functional Requirements

### Performance

**Agent Response Performance:**
- NFR1: Agent character must provide first response indication within 2 seconds of command receipt
- NFR2: Agent character must complete full response (including game world action) within 10 seconds of command receipt
- NFR3: System must display progressive feedback ("thinking" indicator, partial responses) when response time exceeds 2 seconds
- NFR4: System must handle timeout scenarios gracefully with fallback responses when total response time exceeds 10 seconds

**Game Performance:**
- NFR5: Game world must maintain frame rate of at least 30 frames per second during all presentation scenes
- NFR6: Scene transitions must complete within 1 second without visible stuttering
- NFR7: Animations must play smoothly without frame drops that distract from presentation content

**System Resource Performance:**
- NFR8: System must operate with CPU usage below 80% during normal presentation operation
- NFR9: System must operate with memory usage below 4GB during normal presentation operation
- NFR10: System must optimize resource usage to prevent system overload that could impact presentation delivery

**Network Performance:**
- NFR11: Real-time agent communication must handle network latency up to 500ms without degrading user experience
- NFR12: System must gracefully handle network interruptions and resume operation when connectivity is restored

### Integration

**AgentCore Integration:**
- NFR13: System must successfully connect to AgentCore runtime with connection establishment within 5 seconds
- NFR14: System must maintain stable connection to AgentCore runtime throughout the 50-60 minute presentation
- NFR15: System must handle AgentCore authentication and identity verification reliably
- NFR16: System must support reconnection to AgentCore runtime if connection is lost during presentation

**Voice I/O Integration (Deferred):**
- ~~NFR17-20: Voice I/O deferred from current sprint. Typed commands only.~~

**Real-Time Communication:**
- NFR21: Real-time communication layer must support bidirectional communication between game world and AgentCore agent
- NFR22: System must handle real-time command execution with minimal latency between command and game world response
- NFR23: Real-time communication must support graceful degradation when network conditions are poor

**Browser Integration:**
- NFR24: System must work reliably in Chrome browser (latest stable version)
- NFR25: System must support WebSocket or Server-Sent Events for real-time communication
- ~~NFR26: WebRTC/getUserMedia deferred (camera input cut from scope)~~

### Reliability

**Presentation Reliability:**
- NFR27: System must achieve zero critical failures during the 50-60 minute presentation
- NFR28: All 9 components showcased in Workshop; at least Runtime + Gateway/Tools working live in World scene
- NFR29: System must recover gracefully from minor failures without interrupting presentation flow
- NFR30: System must provide visual feedback when errors occur to allow presenter awareness

**Error Recovery:**
- NFR31: System must activate pre-computed responses automatically when agent response time exceeds thresholds
- NFR32: System must switch to backup systems (hotspot, offline mode, recorded content) seamlessly when primary systems fail
- NFR33: System must allow presenter to skip or reset failed demonstrations without restarting entire presentation
- NFR34: System must log errors and failures for post-presentation analysis without disrupting presentation

**Backup Systems:**
- NFR35: System must have recorded backup video available for worst-case failure scenarios
- NFR36: System must support hotspot network backup when primary WiFi connection fails
- NFR37: System must support offline mode with pre-computed responses when network connectivity is unavailable
- NFR38: System must provide static command display fallback when agent integration fails

**Data Persistence:**
- NFR39: System must maintain presentation state during scene transitions without data loss
- NFR40: System must handle browser refresh gracefully (though state may be lost, system must restart cleanly)

### Security

**Authentication & Identity:**
- NFR41: System must securely handle AgentCore authentication credentials
- NFR42: System must validate presenter identity through AgentCore Identity component
- NFR43: System must prevent unauthorized access to presentation controls during live demonstration

**Data Protection:**
- NFR44: System must use HTTPS for all network communications with AgentCore
- NFR45: System must not store sensitive authentication data in browser storage
- NFR46: System must handle authentication token expiration and refresh gracefully

---

## Appendix A: Component Feasibility Reference

Source: `cowork/agentcore-demo-guide.md`

**Universal Prerequisites:**
```bash
pip install bedrock-agentcore bedrock-agentcore-starter-toolkit
# Python 3.10+, AWS account with credentials configured
```

### Component Summary for Workshop Checklist

| # | Component | Demo Difficulty | Local Dev? | Code Lines | Demo Cost | Workshop Priority |
|---|-----------|----------------|------------|------------|-----------|-------------------|
| 1 | **Runtime** | Easy | Yes | ~10 | $0 local | Must show first |
| 2 | **Identity** | Hard | No | Config-heavy | $0 (Cognito free tier) | Must show (security + demo) |
| 3 | **Policy** | Medium | No | Cedar file | Free (included with AgentCore) | Should show |
| 4 | **Observability** | Easy (automatic) | No | 0 (auto) | Cents | Free win — automatic |
| 5 | **Evaluations** | Medium | No | ~8 | Cents | Showcase code + output |
| 6 | **Memory** | Medium | No | ~15 | <$1 | Showcase code + output |
| 7 | **Gateway** | Medium-Hard | No | ~15 | Pennies | Must show (tools integration) |
| 8 | **Browser** | Easy (code) / Medium (infra) | No | ~10 | ~$0.01/run | Showcase code + output |
| 9 | **Code Interpreter** | Easy (code) / Medium (infra) | No | ~8 | ~$0.01/run | Showcase code + output |

### Workshop Component Order (Recommended)

1. **Runtime** — "10 lines of code and you have a running agent"
2. **Identity** — "Who's allowed to talk to your agent?"
3. **Gateway/Tools** — "Connect external APIs as MCP-compatible tools"
4. **Policy** — "Enforce rules with Cedar language — it's not a suggestion, it's enforcement"
5. **Observability** — "Automatic tracing — zero code changes"
6. **Memory** — "Short-term and long-term — the agent remembers"
7. **Browser** — "The agent can see the outside world"
8. **Code Interpreter** — "Execute code safely in an isolated sandbox"
9. **Evaluations** — "Auto-score quality — 'seems to work' isn't good enough"

### World Scene Implementation Order (Recommended)

1. **Runtime** — Baseline: agent runs, invocations work
2. **Gateway/Tools** — Highest visual impact: agent calls tools → robot moves
3. **Identity** — Google social login: auth + security for published app
4. **Policy** — (If time): Cedar policies block unauthorized tool calls

Full CLI commands, code snippets, and sample output for each component are maintained in `cowork/agentcore-demo-guide.md` and will drive the Workshop checklist scene data.

---

## Appendix B: Revision History

| Date | Change | Rationale |
|------|--------|-----------|
| 2026-01-11 | Original PRD created | 14-week sprint, 4-component focus |
| 2026-03-16 | Major scope revision | 4-week sprint, 3-scene narrative arc (Overview → Workshop checklist → World interactive), all 9 components in Workshop, component priority table, Manual/Agent toggle, Identity with Google social login, chat interface deferred, Voice I/O deferred |
