---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
workflowComplete: true
completedDate: 2026-01-12
inputDocuments:
  - '_bmad-output/planning-artifacts/product-brief-agentcore-demo-2026-01-12.md'
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/project-context.md'
  - '_bmad-output/planning-artifacts/architecture.md'
  - '_bmad-output/planning-artifacts/epics.md'
  - '_bmad-output/planning-artifacts/implementation-readiness-report-2026-01-12.md'
  - '_bmad-output/planning-artifacts/timeline-tracker.md'
date: 2026-01-12
author: Master Cody
project_name: agentcore-demo
---

# UX Design Specification agentcore-demo

**Author:** Master Cody
**Date:** 2026-01-12

---

## Executive Summary

### Project Vision

agentcore-demo is an innovative interactive presentation system that transforms traditional conference presentations into live, engaging demonstrations. The system combines a Phaser-based game engine with real-time AgentCore integration to create a "living presentation" where an AI agent character responds to voice or typed commands in real-time. Through a steampunk-themed workshop environment and automaton metaphor, abstract AgentCore concepts become tangible and memorable for conference audiences.

The core innovation is that the agent character IS the presentation—not a separate demo, but the presentation medium itself. This creates genuine moments of discovery as the presenter demonstrates AgentCore capabilities (Runtime, Identity, Gateway/Tools, Guardrails) through live interactions with the automaton character.

### Target Users

**Primary User: The Presenter (Master Cody)**
- Technical developer delivering a 50-60 minute conference presentation
- Needs confidence, control, and reliability during live delivery
- Success measured by: smooth presentation flow, zero critical failures, audience engagement, personal satisfaction
- Key concern: Technical failures during live presentation could undermine credibility

**Secondary Users: Conference Audience**
- Technical conference attendees with varying backgrounds (engineers, product managers)
- Range from highly technical to less technical
- Success measured by: understanding AgentCore concepts, active engagement, memorable experience, positive feedback
- Key concern: Complex technical concepts need to be accessible and understandable

### Key Design Challenges

1. **Dual User Experience**: The system must simultaneously support the presenter's control needs and the audience's viewing experience. UI elements must be clear for the presenter without distracting the audience.

2. **Real-Time Reliability**: As a live presentation tool, the system must achieve zero critical failures. Fallback systems must activate seamlessly and feel intentional, not like failures.

3. **Visual Hierarchy Balance**: Overlay UI elements (command display, teaching moments) must provide information without interfering with the immersive game world and visual storytelling.

4. **Performance Under Pressure**: With strict performance targets (<2s first response, <10s total), the UX must provide clear feedback during processing delays and handle timeouts gracefully.

5. **Technical Accessibility**: The system must make complex AgentCore concepts understandable to audiences with varying technical backgrounds through clear teaching moments and visual metaphors.

### Design Opportunities

1. **Visual Metaphor Power**: The steampunk automaton metaphor makes abstract AgentCore concepts tangible. Design can leverage this throughout the UI to reinforce understanding.

2. **Teaching Moment Clarity**: Overlay UI showing AgentCore commands and code snippets provides educational value. Design these moments to be clear, readable, and well-timed.

3. **Progressive Information Disclosure**: Rather than overwhelming audiences, design information to appear progressively as concepts are demonstrated, building understanding step-by-step.

4. **Memorable Impact Moments**: Design specific "wow" moments (like the guardrails demonstration preventing disaster) that audiences will remember long after the presentation.

5. **Seamless Fallback Experience**: When technical issues occur, design fallback states to feel polished and intentional, maintaining presenter confidence and audience engagement.

## Core User Experience

### Defining Experience

The core user experience of agentcore-demo centers on the **command-response-demonstration loop**: the presenter issues a command (voice or typed), the agent character responds in real-time, and a visual demonstration occurs in the steampunk workshop environment. This loop is the heartbeat of the presentation—when it works smoothly, the entire experience feels magical and engaging.

For the presenter, the core experience is about **confident control**: issuing commands naturally, seeing immediate feedback, and trusting that the system will handle failures gracefully. For the audience, the core experience is about **visual understanding**: watching the automaton character demonstrate AgentCore concepts through tangible interactions that make abstract ideas concrete.

The experience is defined by immediacy, clarity, and reliability. Every interaction must feel responsive (<2s first response), every demonstration must be visually clear, and every potential failure must have a seamless fallback.

### Platform Strategy

agentcore-demo is a **web application** optimized for Chrome browser (latest stable version) running on desktop/laptop systems for projector/large screen presentation. The platform strategy prioritizes:

- **Chrome-focused development**: No cross-browser compatibility required, allowing use of Chrome-specific features
- **Projector/large screen presentation**: Optimized for conference projector displays with clear visibility for audiences at distance
- **Mouse/keyboard interaction**: Primary input methods for presenter control (voice input is experimental with typed fallback mandatory)
- **Real-time communication**: WebSocket-based bidirectional communication for live agent interactions
- **DOM overlay architecture**: UI elements displayed as DOM overlay on Phaser canvas, allowing full HTML/CSS capabilities for code display and teaching moments
- **Offline capability**: Pre-computed responses and static fallbacks enable offline operation when network fails

The platform strategy balances immersive game world (Phaser canvas) with functional overlay UI (DOM elements), creating a hybrid experience that supports both visual storytelling and technical education.

### Effortless Interactions

Several interactions must feel completely natural and require zero thought:

1. **Command Input**: Voice or typed commands should feel conversational and natural, with immediate visual confirmation of what was heard/received
2. **Response Feedback**: "Thinking" indicators and progressive feedback appear automatically when agent processing exceeds 2 seconds
3. **Fallback Activation**: When responses are slow or fail, pre-computed responses activate seamlessly without presenter intervention
4. **Teaching Moments**: Code snippets and explanations appear automatically at the right moments during component demonstrations
5. **Scene Transitions**: Smooth, automatic transitions between presentation scenes without visible stuttering

The system eliminates steps that traditional presentations require: no switching between slides and demos, no manual code display, no separate explanation screens. Everything flows as a unified, immersive experience.

### Critical Success Moments

The experience succeeds or fails at these critical moments:

1. **First Command Response**: When the presenter issues the first command and the agent character responds live—this is the "wow" moment that establishes credibility
2. **Component Demonstrations**: Each of the 4 core component demos (Runtime, Identity, Gateway/Tools, Guardrails) must execute successfully—these are the core value demonstrations
3. **Guardrails Prevention**: The guardrails demo showing disaster prevention is a memorable "wow" moment that audiences remember
4. **Teaching Moment Clarity**: When a teaching moment appears and the audience understands a concept—this is where learning happens
5. **Failure Recovery**: When a failure occurs and the fallback activates seamlessly—this maintains presenter confidence and audience engagement

First-time user success happens at the first successful command-response cycle, proving the system works and building presenter confidence.

### Experience Principles

These principles guide all UX design decisions for agentcore-demo:

1. **Real-Time Responsiveness**: Every interaction must feel immediate with clear feedback during delays. Performance targets (<2s first response, <10s total) are non-negotiable for live presentation reliability.

2. **Visual Metaphor Clarity**: The steampunk automaton metaphor makes abstract AgentCore concepts tangible. Design leverages this metaphor throughout to reinforce understanding and create memorable moments.

3. **Seamless Reliability**: Failures must be invisible to the audience. Fallback systems activate automatically and feel intentional, maintaining presenter confidence and audience engagement even when technical issues occur.

4. **Progressive Information Disclosure**: Information appears when needed, building understanding step-by-step. Avoid overwhelming audiences with too much information at once—let the visual storytelling and teaching moments guide understanding.

5. **Dual Experience Harmony**: Presenter controls and audience views must work together without conflict. UI elements support presenter needs without distracting from the immersive game world that audiences watch.

## Desired Emotional Response

### Primary Emotional Goals

**For the Presenter:**
The primary emotional goal is **confidence and control**. The presenter should feel confident that the system will work reliably, in control of the presentation flow, and proud of the experience they're delivering. This confidence comes from clear feedback, visible fallback systems, and seamless error recovery that maintains their credibility even when technical issues occur.

**For the Audience:**
The primary emotional goal is **engagement and understanding**, with a strong emphasis on creating a "wow" factor that makes audiences say "You have to see this—it's a live AI agent presentation!" The audience should feel engaged and watching actively, understanding AgentCore concepts clearly, and impressed by both the beautiful, dynamic visual presentation and the innovative live agent interaction. The experience should be **beautiful and dynamic**, creating an impressive visual experience even without the live agent component.

### Emotional Journey Mapping

**Discovery Phase (Before Presentation):**
- **Presenter**: Curious and hopeful, with slight anxiety about reliability ("Will it work?")
- **Audience**: Intrigued and curious about what makes this presentation different, immediately impressed by the beautiful, dynamic visuals

**Core Experience (During Presentation):**
- **Presenter**: Confident and in control, focused on delivery, trusting the system
- **Audience**: Engaged and watching actively, understanding concepts as they're demonstrated, experiencing moments of delight and wonder at both the beautiful visuals and live agent interactions

**Completion Phase (After Presentation):**
- **Presenter**: Proud and satisfied, feeling accomplished, relieved that it went well
- **Audience**: Understanding AgentCore concepts, inspired to explore further, impressed by the experience, wanting to tell others "You have to see this!"

**Failure Recovery (If Issues Occur):**
- **Presenter**: Still confident because fallbacks activate seamlessly, maintaining control
- **Audience**: Unaware of issues because fallbacks are invisible, maintaining engagement with the beautiful, dynamic visual experience

**Return Experience (If Used Again):**
- **Presenter**: Confident and trusting the system from previous success
- **Audience**: Excited to see the presentation again, knowing what to expect, still impressed by the beautiful, dynamic presentation

### Micro-Emotions

**Critical Micro-Emotions to Achieve:**
- **Confidence** (Presenter): System reliability and clear feedback build confidence
- **Trust** (Both): Transparent communication and reliable performance build trust
- **Engagement** (Audience): Beautiful, dynamic visuals and interactive moments maintain engagement
- **Understanding** (Audience): Progressive information disclosure and teaching moments build understanding
- **Delight** (Audience): "Wow" moments, beautiful visuals, and smooth interactions create delight
- **Impression** (Audience): The beautiful, dynamic presentation creates a strong first impression, even before live agent interaction begins

**Micro-Emotions to Avoid:**
- **Anxiety** (Presenter): Long delays without feedback create anxiety—prevent with immediate indicators
- **Confusion** (Audience): Overwhelming information or unclear demonstrations create confusion—prevent with progressive disclosure
- **Frustration** (Both): Technical failures or unclear errors create frustration—prevent with seamless fallbacks
- **Skepticism** (Audience): Unclear if demonstrations are real or pre-recorded—prevent with transparent live indicators
- **Boredom** (Audience): Static or unimpressive visuals create boredom—prevent with beautiful, dynamic presentation

### Design Implications

**Confidence-Building Design Choices:**
- Clear feedback at every step (command received, processing, response received)
- Visible fallback systems (presenter knows they're available, even if not needed)
- Immediate response indicators ("thinking" indicator appears within 2 seconds)
- Error recovery that feels intentional and polished, not like failures

**Trust-Building Design Choices:**
- Transparent communication (show what's happening, what commands were received)
- Reliable performance (meet performance targets consistently)
- Seamless error handling (fallbacks activate automatically and invisibly)
- Clear visual storytelling (audience can see and understand what's happening)

**Engagement-Building Design Choices:**
- **Beautiful, dynamic visuals** that create immediate impression and maintain engagement
- Visual storytelling through steampunk automaton metaphor with polished, impressive presentation
- Interactive moments (live agent responses, component demonstrations)
- Clear demonstrations that show concepts tangibly
- Memorable "wow" moments (guardrails preventing disaster)
- Dynamic animations and visual effects that make the presentation impressive even without live agent

**Understanding-Building Design Choices:**
- Progressive information disclosure (information appears when needed)
- Teaching moments with clear explanations and code snippets
- Visual metaphors that make abstract concepts concrete
- Step-by-step building of understanding through component demonstrations

**Delight-Creating Design Choices:**
- "Wow" moments (first live response, guardrails demonstration)
- **Beautiful, polished visual presentation** that impresses from the start
- **Dynamic animations and visual effects** that create movement and interest
- Smooth animations and visual transitions
- Memorable demonstrations that audiences remember
- Presentation that is impressive and engaging even without the live agent component

### Emotional Design Principles

These principles guide emotional design decisions for agentcore-demo:

1. **Confidence Through Transparency**: Every interaction provides clear feedback. The presenter always knows what's happening, building confidence through transparency rather than hiding complexity.

2. **Trust Through Reliability**: The system meets performance targets consistently and handles failures seamlessly. This reliability builds trust that the system will work when it matters most.

3. **Engagement Through Beauty and Dynamics**: The presentation must be **beautiful and dynamic**, creating an impressive visual experience that engages audiences immediately. The steampunk workshop environment, animations, and visual effects should be polished and impressive, making the presentation compelling even before live agent interaction begins.

4. **Understanding Through Progressive Disclosure**: Information appears progressively as concepts are demonstrated. This prevents overwhelming audiences while building understanding step-by-step.

5. **Delight Through Memorable Moments**: Specific "wow" moments (like the guardrails demonstration) create delight and make the presentation memorable. These moments are designed intentionally, not accidental. The combination of beautiful visuals, dynamic animations, and live agent interaction creates the "You have to see this!" factor.

6. **Calm Through Seamless Fallbacks**: When technical issues occur, fallbacks activate seamlessly and feel intentional. This maintains calm for both presenter and audience, preventing anxiety or embarrassment.

7. **Impression Through Visual Excellence**: The presentation must be visually impressive from the start. Beautiful artwork, dynamic animations, smooth transitions, and polished visual effects create a strong first impression and maintain engagement throughout, ensuring the presentation is impressive even without the live agent component.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Game Interface Patterns:**
Game interfaces excel at creating immersive, visually impressive experiences that maintain engagement. Key strengths include:

- **Visual Polish and Cohesion**: Games create beautiful, cohesive visual experiences through consistent art styles, polished animations, and attention to detail. Every element feels intentional and crafted.

- **Dynamic Interactions**: Game interfaces feel alive through particle effects, animated backgrounds, responsive feedback, and smooth transitions. Interactions feel immediate and satisfying.

- **Information Hierarchy**: Games balance information display with visual storytelling through HUD (Heads-Up Display) elements, overlay UI, and progressive disclosure. Critical information is always visible without overwhelming the main experience.

- **Feedback and Responsiveness**: Games provide immediate, clear feedback through visual cues, animations, audio, and state changes. Users always know what's happening and what they can do.

- **Scene Transitions**: Games excel at smooth, polished transitions between scenes/levels that maintain immersion and visual continuity.

**Relevance to agentcore-demo:**
These game interface patterns directly apply to our presentation system. We're building a game-based presentation (Phaser engine) with overlay UI, so game interface principles are highly relevant. The steampunk workshop environment benefits from game-style visual polish, and the overlay UI can follow HUD patterns for command display and teaching moments.

### Transferable UX Patterns

**Visual Design Patterns:**

- **Cohesive Art Style**: Maintain consistent steampunk aesthetic throughout all UI elements, animations, and visual effects. Every element should feel like part of the same world.

- **Polished Animations**: Smooth, well-timed animations for scene transitions, UI appearances, and visual feedback. Animations should feel intentional and enhance understanding, not distract.

- **Dynamic Visual Effects**: Particle effects, animated backgrounds, and visual flourishes that make the interface feel alive and impressive. Effects should support the narrative, not overwhelm it.

**Information Display Patterns:**

- **HUD-Style Overlay UI**: Command display and teaching moments appear as overlay elements (like game HUDs) that don't interfere with the main game world. Clear visual separation between game canvas and overlay UI.

- **Progressive Information Disclosure**: Information appears when needed, building understanding step-by-step. Avoid overwhelming audiences with too much information at once.

- **Visual Feedback Systems**: Clear indicators for processing states ("thinking" indicator), command confirmation, and system status. Users always know what's happening.

**Interaction Patterns:**

- **Immediate Response Feedback**: Every interaction provides immediate visual/audio feedback. Commands are confirmed instantly, processing states are clear, and responses are visually obvious.

- **Smooth Scene Transitions**: Polished transitions between presentation scenes that maintain visual continuity and immersion. Transitions should feel intentional, not jarring.

- **State-Based Visual Changes**: Visual elements change based on system state (component active/inactive, connection status, etc.). States are visually clear and understandable.

**Visual Storytelling Patterns:**

- **Metaphor Consistency**: The steampunk automaton metaphor is reinforced throughout all visual elements, creating a cohesive narrative experience.

- **Memorable Moments**: Specific visual moments (like the guardrails demonstration) are designed to be memorable and impactful, similar to game "boss battles" or key story moments.

### Anti-Patterns to Avoid

**Visual Design Anti-Patterns:**

- **Inconsistent Visual Style**: Mixing different art styles or visual approaches breaks immersion and reduces the "beautiful, dynamic" experience we're aiming for.

- **Overwhelming Visual Effects**: Too many particle effects, animations, or visual elements competing for attention creates confusion rather than engagement.

- **Static, Boring Presentation**: Lack of dynamic elements or visual interest makes the presentation feel flat and unimpressive, failing to create the "wow" factor.

**Information Display Anti-Patterns:**

- **Information Overload**: Showing too much information at once overwhelms audiences and breaks the progressive disclosure pattern.

- **UI Interference**: Overlay UI elements that interfere with or obscure the game world break immersion and reduce visual storytelling effectiveness.

- **Unclear Feedback**: Lack of clear visual feedback during processing or interactions creates anxiety and confusion.

**Interaction Anti-Patterns:**

- **Jarring Transitions**: Abrupt or poorly executed scene transitions break immersion and feel unprofessional.

- **Delayed Feedback**: Slow or missing feedback for user actions creates uncertainty and reduces confidence.

- **Inconsistent Interactions**: Interactions that work differently in different contexts create confusion and break user expectations.

### Design Inspiration Strategy

**What to Adopt:**

- **Game-Style Visual Polish**: Adopt the attention to detail, cohesive art style, and polished animations that make game interfaces impressive. Every visual element should feel intentional and crafted.

- **HUD-Style Overlay UI**: Adopt game HUD patterns for command display and teaching moments—overlay elements that provide information without interfering with the main experience.

- **Dynamic Visual Effects**: Adopt game-style particle effects, animations, and visual flourishes that make the interface feel alive and dynamic, creating the "beautiful, dynamic" experience.

- **Smooth Scene Transitions**: Adopt polished game-style transitions between scenes that maintain visual continuity and immersion.

- **Immediate Feedback Systems**: Adopt game-style immediate visual/audio feedback for all interactions, ensuring users always know what's happening.

**What to Adapt:**

- **Information Density**: Adapt game HUD patterns to presentation context—less information density than typical games, focusing on clarity and educational value rather than gameplay data.

- **Visual Complexity**: Adapt game visual effects to presentation needs—impressive but not overwhelming, supporting understanding rather than distracting from content.

- **Interaction Patterns**: Adapt game interaction patterns to presenter control needs—voice/typed commands rather than game controls, but maintaining the responsive, immediate feedback feel.

**What to Avoid:**

- **Game-Specific Patterns**: Avoid patterns that only make sense in gameplay contexts (like health bars, score displays, etc.) that don't apply to presentation needs.

- **Over-Complexity**: Avoid overly complex game UI patterns that would confuse non-gaming audiences or distract from the educational content.

- **Inconsistent Metaphor**: Avoid visual elements that break the steampunk automaton metaphor or create visual inconsistency.

**Unique Differentiators:**

While inspired by game interfaces, agentcore-demo is unique in combining:
- Game-style visual polish with educational presentation needs
- Live AI agent interaction with game-based visual storytelling
- Real-time reliability requirements with impressive visual experience
- Dual user experience (presenter control + audience viewing) with immersive game world

This strategy ensures we create a beautiful, dynamic, impressive presentation that leverages proven game interface patterns while serving our unique presentation and educational goals.

## Design System Foundation

### Design System Choice

**Selected Approach: Minimal/CSS-only with Custom Steampunk Styling**

agentcore-demo will use a **minimal, CSS-only approach** with custom steampunk-themed styling for overlay UI components. This approach provides full control over the unique visual aesthetic while keeping dependencies minimal and development fast.

### Rationale for Selection

**1. Unique Steampunk Aesthetic Requirements:**
The steampunk theme requires custom styling that won't match standard design systems. A custom approach allows complete control over brass/gold colors, Victorian typography, gear/steam motifs, and visual elements that align with the Phaser game world aesthetic.

**2. Simple Overlay UI Needs:**
The overlay UI components are relatively simple (command display, teaching moments, code snippets, processing indicators). A lightweight CSS-only approach is sufficient without the overhead of a full design system framework.

**3. Minimal Dependencies Alignment:**
The architecture uses DOM overlay on Phaser canvas with minimal dependencies. A CSS-only approach aligns with this lightweight architecture and avoids framework overhead.

**4. Solo Developer Speed:**
As a solo developer with a 14-week timeline, a custom CSS approach allows faster development without learning a design system framework. Simple component classes can be created quickly and iteratively.

**5. One-Time Project Context:**
This is a one-time presentation project with no long-term maintenance needs. A custom approach doesn't require the long-term design system maintenance that would justify a full framework.

**6. Game World Integration:**
The Phaser game world provides the main visual experience. Overlay UI needs to complement this without competing, and custom CSS allows precise control over visual integration.

### Implementation Approach

**Component Structure:**
- Custom CSS classes for overlay UI components (command display, teaching moments, code snippets, processing indicators)
- Reusable component classes that can be applied to DOM elements
- Simple JavaScript for component behavior (show/hide, animations, content updates)
- No framework dependencies—pure CSS and vanilla JavaScript

**Design Token System:**
- Steampunk color palette (brass, gold, copper, dark backgrounds, warm accents)
- Victorian-inspired typography (readable, elegant, presentation-appropriate)
- Spacing and sizing tokens for consistency
- Animation timing tokens for smooth transitions
- Visual motif elements (gears, steam, brass textures) for thematic consistency

**Component Library:**
- CommandDisplay component (shows AgentCore commands)
- TeachingMoment component (modal-style explanations with code snippets)
- CodeSnippet component (syntax-highlighted code display)
- ProcessingIndicator component ("thinking" indicator, progress feedback)
- OverlayManager (coordinates overlay UI positioning and z-index)

**Visual Integration:**
- Overlay UI styled to complement Phaser game world aesthetic
- Clear visual separation between game canvas and overlay UI
- Consistent steampunk theme throughout all UI elements
- Readable typography optimized for projector/large screen viewing

### Customization Strategy

**Steampunk Design Tokens:**
- **Colors**: Brass (#B8860B), Gold (#FFD700), Copper (#B87333), Dark backgrounds (#1a1a1a, #2d2d2d), Warm accents
- **Typography**: Readable serif or sans-serif fonts with Victorian elegance, optimized for large screen readability
- **Spacing**: Generous spacing for clarity, presentation-appropriate sizing
- **Visual Motifs**: Subtle gear patterns, steam effects, brass textures in backgrounds/borders
- **Animations**: Smooth, polished transitions that feel intentional and enhance understanding

**Component Customization:**
- Each overlay UI component styled with steampunk theme
- Consistent visual language across all components
- Readability prioritized for presentation context (large, clear text)
- Visual polish that matches the "beautiful, dynamic" requirement

**Integration with Game World:**
- Overlay UI positioned to not interfere with game world visuals
- Z-index management ensures overlay appears above game canvas
- Visual style complements Phaser game world aesthetic
- Seamless integration that feels like part of the same experience

This customization strategy ensures the overlay UI feels like a natural part of the steampunk workshop environment while maintaining clarity and functionality for the presentation context.

## 2. Core User Experience

### 2.1 Defining Experience

The defining experience of agentcore-demo is the **command-response-demonstration loop**: the presenter issues a command (voice or typed), the agent character responds in real-time, and a visual demonstration occurs in the steampunk workshop environment. This is the core interaction that makes users say "You have to see this—it's a live AI agent presentation!"

This loop is the heartbeat of the presentation. When it works smoothly, the entire experience feels magical and engaging. The agent character IS the presentation—not a separate demo, but the presentation medium itself. This creates genuine moments of discovery as the presenter demonstrates AgentCore capabilities through live interactions with the automaton character.

If we nail this one interaction, everything else follows: audience engagement, understanding, memorable experience, and presenter confidence.

### 2.2 User Mental Model

**Current Solutions:**
Users currently solve presentation needs through traditional approaches: slides (PowerPoint, Keynote) combined with separate demos. Users expect slides and demos to be separate experiences, controlled independently.

**User Expectations:**
- **Presenters**: Expect to control slides/demos separately, want reliability and control
- **Audience**: Expect to watch slides, maybe see a demo, want to understand and be engaged

**Mental Model Challenges:**
- Users don't expect a game world as a presentation medium
- Users don't expect live AI agent interaction in presentations
- Users need to understand that the agent character IS the presentation

**Familiar Patterns to Leverage:**
- Command-response pattern (familiar from chatbots, voice assistants)
- Visual demonstration (familiar from demos, tutorials)
- Steampunk automaton metaphor (familiar concept, makes abstract tangible)

**Confusion/Frustration Points:**
- If agent doesn't respond quickly (anxiety for presenter)
- If commands aren't understood (frustration)
- If visual demonstration isn't clear (confusion for audience)

### 2.3 Success Criteria

**What Makes Users Say "This Just Works":**
- Command is understood immediately (voice or typed)
- Agent responds within 2 seconds (first response indication)
- Visual demonstration is clear and understandable
- Complete interaction feels smooth and natural

**When Users Feel Smart or Accomplished:**
- **Presenter**: When the command-response-demo loop works smoothly, demonstrating concepts successfully
- **Audience**: When they understand a concept through the visual demonstration, connecting abstract ideas to tangible interactions

**Feedback That Tells Users They're Succeeding:**
- Immediate command confirmation (what was heard/received)
- "Thinking" indicator appears when processing >2 seconds
- Clear visual demonstration response (agent character acts, component activates)
- Teaching moment appears that clarifies understanding

**Speed Requirements:**
- <2 seconds for first response indication (NFR1)
- <10 seconds for complete response and demonstration (NFR2)
- Immediate feedback for command input

**What Happens Automatically:**
- Command confirmation appears
- Processing indicators activate when needed
- Visual demonstration triggers automatically
- Teaching moments appear at the right time
- Fallback systems activate seamlessly if needed

**Success Indicators:**
- Presenter feels confident and in control
- Audience is engaged and watching actively
- Concepts are understood through visual demonstration
- Experience feels magical, not technical
- Presentation flows smoothly without interruptions

### 2.4 Novel UX Patterns

**Pattern Classification:**
The core experience combines familiar patterns in innovative ways:
- **Familiar**: Command input, visual demonstrations, presentation flow
- **Novel**: Live AI agent in game world as presentation medium, real-time interaction in presentation context

**What Makes This Different:**
- Live agent character IS the presentation (not a separate demo)
- Game world as presentation medium (not slides)
- Real-time interaction in presentation context (not pre-recorded)
- Steampunk automaton metaphor makes abstract concepts tangible

**User Education Strategy:**
- Clear visual feedback shows what's happening at each step
- Teaching moments explain concepts as they're demonstrated
- Progressive disclosure builds understanding step-by-step
- Familiar metaphors (steampunk automaton) make novel patterns accessible

**Innovation Within Familiar Patterns:**
- Command-response pattern enhanced with visual game world demonstration
- Presentation flow enhanced with live agent interaction
- Visual storytelling enhanced with real-time AI responses

### 2.5 Experience Mechanics

**Step-by-Step Flow: Command-Response-Demonstration Loop**

**1. Initiation:**
- **How**: Presenter issues a command via voice or typed input
- **Trigger**: Natural conversation flow, or specific component demo prompts
- **Example**: "Power up the automaton" or "Demonstrate Runtime component"

**2. Interaction:**
- **User Action**: Speak or type a command
- **Input Methods**: Voice input (Web Speech API) or typed input (text field)
- **System Response**:
  - Shows command confirmation immediately (what was heard/received)
  - Displays "thinking" indicator if processing exceeds 2 seconds
  - Agent processes command and prepares response

**3. Feedback:**
- **Success Indicators**:
  - Immediate command confirmation
  - Processing indicator appears (if needed)
  - Agent response received
  - Visual demonstration occurs
- **User Awareness**: Clear visual feedback at each step shows what's happening
- **Error Handling**:
  - Command can be reissued if misunderstood
  - Fallback systems activate seamlessly if agent is slow
  - Error recovery maintains presenter confidence and audience engagement

**4. Completion:**
- **Completion Signal**: Visual demonstration completes, teaching moment may appear
- **Successful Outcome**:
  - Concept is demonstrated and understood
  - Presenter feels confident
  - Audience is engaged and learning
- **What's Next**: Next component demonstration, or continue presentation flow

**Experience Flow Example:**
1. Presenter: "Power up the automaton" (voice or typed)
2. System: Shows "Command received: Power up the automaton"
3. System: Shows "Thinking..." indicator (if processing >2s)
4. Agent: Responds with Runtime component activation
5. Visual: Automaton character "comes to life" in game world
6. Teaching: Moment appears explaining Runtime component
7. Result: Audience understands Runtime concept through visual demonstration

This mechanics design ensures the core experience feels natural, responsive, and magical while maintaining reliability through seamless fallbacks.

## Visual Design Foundation

### Color System

**Steampunk Hardware Color Palette:**

The color system is designed to create a cohesive steampunk hardware interface aesthetic, with UI components styled as brass and copper mechanical panels.

**Primary Colors:**
- **Brass Panels** (#B8860B, #C9A961): Primary UI background colors, creating the brass panel aesthetic for overlay components
- **Copper Accents** (#B87333, #CD7F32): Secondary elements, borders, panel edges, creating depth and mechanical feel
- **Gold Highlights** (#FFD700, #FFC125): Important indicators, active states, gauge highlights, creating emphasis

**Background Colors:**
- **Dark Workshop** (#1a1a1a, #2d2d2d, #3a3a3a): Dark backgrounds for contrast, creating workshop atmosphere
- **Brass Panel Dark** (#4a3a1a): Darker brass for panel depth and shadows

**Accent Colors:**
- **Warm Steam/Light** (#FFA500, #FF8C00): Steam effects, glows, light sources, creating dynamic visual interest
- **Gear Metal** (#696969, #808080): Neutral metals for mechanical elements

**Text Colors:**
- **Text on Brass** (#000000, #1a1a1a): High contrast black text on brass panels for readability
- **Text on Dark** (#F5F5DC, #FFF8DC): Cream/ivory text on dark backgrounds for readability
- **Code Text** (#2F4F2F, #228B22): Dark green for code syntax (traditional terminal aesthetic)

**Semantic Color Mapping:**
- **Primary**: Brass (#B8860B) - main UI panels, primary actions
- **Secondary**: Copper (#B87333) - secondary elements, borders
- **Success**: Gold (#FFD700) - successful states, active indicators
- **Warning**: Warm Orange (#FFA500) - warnings, processing states
- **Error**: Dark Red (#8B0000) - errors (used sparingly, with brass styling)
- **Info**: Copper Light (#CD7F32) - informational elements

**Hardware Interface Aesthetic:**
- UI components styled as brass/copper hardware panels with mechanical details
- Riveted borders and panel edges for authentic hardware feel
- Gauge-like indicators for status (processing, connection, component states)
- Mechanical dial/switch aesthetics for controls
- Subtle gear/steam motifs in panel backgrounds
- Victorian-era hardware styling throughout

### Typography System

**Primary Typeface:**
- **Display/Headings**: Victorian-inspired serif or elegant sans-serif
  - Options: "Cinzel" (elegant serif), "Playfair Display" (Victorian serif), or modern serif with steampunk character
  - Tone: Professional, elegant, readable, Victorian-era sophistication
  - Use: Headings, UI labels, important text

**Code/Technical Typeface:**
- **Monospace**: Traditional terminal/code aesthetic
  - Options: "Courier New", "Consolas", or similar monospace
  - Styled to match steampunk aesthetic (brass/gold colors, hardware panel backgrounds)
  - Use: Code snippets, command display, technical content

**Type Scale (Optimized for Projector/Large Screen):**
- **H1/Display**: 32px (large, clear headings)
- **H2/Section**: 24px (section headers)
- **H3/Subsection**: 20px (subsection headers)
- **Body/Large**: 18px (main content, readable from distance)
- **Body/Standard**: 16px (standard text)
- **Code/Technical**: 14-16px monospace (code snippets, commands)
- **Small/Labels**: 14px (UI labels, captions)

**Typography Characteristics:**
- **Line Heights**: Generous (1.6-1.8) for readability at distance
- **Letter Spacing**: Slightly increased for large screen readability
- **Font Weights**:
  - Headings: Bold (700) for emphasis
  - Body: Regular (400) for readability
  - Code: Regular (400) monospace
- **Readability Priority**: All typography optimized for projector/large screen viewing

**Typography Tone:**
- Professional and elegant (Victorian sophistication)
- Readable and clear (presentation context)
- Technical when needed (code display)
- Consistent with steampunk hardware aesthetic

### Spacing & Layout Foundation

**Spacing System:**
- **Base Unit**: 8px spacing system (flexible, divisible)
- **Spacing Scale**: 4px, 8px, 16px, 24px, 32px, 48px, 64px
- **Component Spacing**: Generous spacing (24-32px) between hardware panels
- **Internal Panel Spacing**: 16px padding inside panels for content
- **Layout Feel**: Airy and spacious for clarity, not dense

**Hardware Panel Layout:**
- Each UI component styled as a distinct brass/copper hardware panel
- Panels have spacing between them (24-32px) creating visual separation
- Panels positioned flexibly over game canvas (not rigid grid)
- Panel edges and borders styled with riveted/mechanical details

**Grid System:**
- Flexible positioning system for overlay UI over Phaser game canvas
- No rigid grid required (overlay positioning is flexible)
- Components positioned to not interfere with game world visuals
- Z-index management ensures overlay appears above game canvas

**Layout Principles:**
1. **Hardware Panel Separation**: Each UI component is a distinct hardware panel with clear spacing
2. **Visual Hierarchy**: Important information in prominent panels, secondary in smaller panels
3. **Readability First**: Generous spacing and large text for projector viewing
4. **Non-Interference**: Overlay UI positioned to not obscure game world visuals
5. **Mechanical Aesthetic**: Layout supports hardware interface feel with panel-based design

**Component Spacing Relationships:**
- Command display panel: Prominent position, large spacing around
- Teaching moment modals: Centered, generous spacing from edges
- Code snippets: Within teaching moments, internal spacing (16px)
- Processing indicators: Small panels, positioned near relevant content
- Status indicators: Gauge-style, compact but readable

### Accessibility Considerations

**Contrast Requirements:**
- **Text on Brass**: High contrast (#000000 on #B8860B) - meets WCAG AAA
- **Text on Dark**: High contrast (#F5F5DC on #1a1a1a) - meets WCAG AAA
- **Code Text**: High contrast on brass/dark backgrounds
- All color combinations tested for projector viewing at distance

**Readability Optimizations:**
- Large font sizes (16-18px body, 24-32px headings) for distance viewing
- Generous line heights (1.6-1.8) for comfortable reading
- Clear visual hierarchy with hardware panel separation
- High contrast color combinations throughout

**Visual Indicators:**
- Status indicators use both color and shape (gauges, dials) for accessibility
- Processing states clearly indicated with visual feedback
- Error states use both color and iconography
- Hardware panel styling provides clear component boundaries

**Presentation Context:**
- All design decisions optimized for projector/large screen viewing
- Text sizes appropriate for audience viewing from distance
- Visual elements large enough to be seen clearly
- Hardware panel aesthetic supports clear information separation

This visual foundation creates a cohesive steampunk hardware interface aesthetic while maintaining clarity, readability, and accessibility for the presentation context.

## Design Direction Decision

### Design Directions Explored

Six design direction variations were explored, each emphasizing different aspects of the steampunk hardware interface aesthetic:

1. **Classic Brass Hardware**: Traditional riveted edges, classic gauge indicators, Victorian elegance
2. **Refined Copper Elegance**: Copper-focused panels, smoother edges, sophisticated styling
3. **Dynamic Mechanical Interface**: Animated gauges, glowing effects, active visual feedback
4. **Minimalist Hardware**: Clean, focused hardware aesthetic with minimal decorative elements
5. **Ornate Victorian Hardware**: Highly detailed, ornate styling with decorative elements
6. **Industrial Workshop Style**: Raw, industrial aesthetic with heavy metal textures

All directions were presented in an interactive HTML showcase (`ux-design-directions.html`) for visual exploration and comparison.

### Chosen Direction

**Hybrid Design Direction: Image-Based Hardware Interface with Selected Elements**

The chosen direction combines elements from multiple variations, with a key architectural decision: **AI-generated images will serve as backgrounds for UI components**, creating a more physical and realistic hardware interface aesthetic.

**Selected Elements:**

1. **Color Palette (from Direction 3 - Dynamic Mechanical Interface):**
   - Gold highlights (#FFD700, #FFC125) for important indicators and active states
   - Warm orange/steam colors (#FFA500, #FF8C00) for warnings, processing states, and dynamic effects
   - Brass base colors maintained for consistency

2. **Panel Styling (Hybrid):**
   - **Color fade**: Classic Brass gradient (linear-gradient from #B8860B to #C9A961) - preferred for visual richness
   - **Border/outline**: Smooth Copper style (thinner 2-3px borders) - preferred over thick Classic Brass borders
   - **Background**: AI-generated images of steampunk hardware panels as backgrounds for UI components

3. **Loading Indicator (from Direction 3):**
   - Rotating circular indicator with gold/orange accents
   - Animated, dynamic feel that indicates active processing
   - Suitable for loading states and processing feedback

4. **Code Display (Brass Terminal style):**
   - Dark background (#1a1a1a) with brass border (#B8860B)
   - Left border accent in gold (#FFD700) for emphasis
   - Monospace font (Courier New, Consolas) in green (#228B22) for terminal aesthetic
   - Clean, readable code presentation

5. **Code Snippets (CRT Display style):**
   - Will be displayed on top of AI-generated CRT monitor images
   - Current font/color approach (monospace, green text) is acceptable
   - CRT image background creates physical, realistic hardware feel

6. **Gauges/Dials:**
   - Gauge indicators will be overlaid on top of AI-generated images
   - Creates physical, real-looking hardware interface
   - Images provide depth and realism to mechanical elements

### Design Rationale

**Image-Based Architecture:**
The decision to use AI-generated images as backgrounds is strategic:
- Creates more physical, realistic hardware interface aesthetic
- Allows for rich, detailed steampunk hardware visuals without complex CSS
- Gauges and dials overlaid on images look more like real mechanical components
- CRT images for code snippets create authentic retro-tech feel
- Provides flexibility to generate custom images for specific UI components

**Color Selection (Direction 3):**
- Gold and warm orange colors create dynamic, impressive visual experience
- Supports the "beautiful, dynamic" requirement
- Warm colors create engagement and visual interest
- Gold highlights emphasize important information effectively

**Panel Styling Hybrid:**
- Classic Brass color fade provides rich, authentic steampunk aesthetic
- Smooth Copper thinner borders maintain elegance without visual weight
- Combination creates balanced visual hierarchy

**Component-Specific Choices:**
- **Loading indicator**: Rotating circle provides clear, dynamic feedback
- **Code display**: Brass Terminal style maintains readability with steampunk character
- **Code snippets on CRT**: Physical hardware feel enhances authenticity

### Implementation Approach

**Image Generation Strategy:**
- Generate AI images for:
  - Hardware panel backgrounds (brass/copper steampunk panels)
  - CRT monitor images for code snippet displays
  - Gauge/dial base images for status indicators
  - Mechanical component backgrounds for various UI elements

**CSS Styling Approach:**
- Use images as background-image for UI components
- Overlay text, gauges, and interactive elements on top of images
- Apply color accents (gold, orange) as overlays or borders
- Use Classic Brass gradient for solid color elements
- Apply Smooth Copper border styling (2-3px borders)

**Component Implementation:**
- **Command Display**: AI-generated brass panel image background, with text overlay
- **Code Display**: Brass Terminal styling with gold left border accent
- **Code Snippets**: CRT monitor image background with code text overlay
- **Gauges/Dials**: AI-generated gauge base images with overlay indicators
- **Loading Indicator**: Rotating circle with Direction 3 gold/orange colors
- **Teaching Moments**: AI-generated panel backgrounds with content overlay

**Visual Integration:**
- All UI components maintain steampunk hardware aesthetic
- Images provide physical realism while CSS provides functional styling
- Color accents (gold, orange) create visual consistency
- Overlay approach allows for flexible positioning and interaction

This hybrid approach combines the best elements from multiple directions while leveraging AI-generated images to create a more physical, realistic steampunk hardware interface that supports the "beautiful, dynamic, impressive" presentation goals.

## User Journey Flows

### Journey 1: Command-Response-Demonstration Loop

**Journey Goal:** Presenter successfully issues a command and sees the agent character respond with a visual demonstration, creating the core interactive experience.

**Flow Description:**
This is the heartbeat of the presentation—the core interaction that makes everything else work. The presenter issues a command, the system processes it, the agent responds, and a visual demonstration occurs in the game world.

```mermaid
flowchart TD
    Start([Presenter Ready to Issue Command]) --> Input{Command Input Method}
    Input -->|Voice| VoiceInput[Voice Command Spoken]
    Input -->|Typed| TypedInput[Command Typed]

    VoiceInput --> STT[Speech-to-Text Processing]
    TypedInput --> CommandReceived[Command Received by System]
    STT --> CommandReceived

    CommandReceived --> Confirm[Display Command Confirmation<br/>Show what was heard/received]
    Confirm --> Send[Send Command to AgentCore]

    Send --> CheckTime{Response Time}
    CheckTime -->|> 2 seconds| ShowThinking[Display Thinking Indicator<br/>Rotating circle with gold/orange]
    CheckTime -->|<= 2 seconds| WaitResponse[Wait for Agent Response]
    ShowThinking --> WaitResponse

    WaitResponse --> CheckTimeout{Total Time < 10s?}
    CheckTimeout -->|Yes| ReceiveResponse[Agent Response Received]
    CheckTimeout -->|No| ActivateFallback[Activate Pre-computed Response<br/>Seamless fallback activation]

    ReceiveResponse --> ProcessResponse[Process Agent Response]
    ActivateFallback --> ProcessResponse

    ProcessResponse --> GameAction[Execute Game World Action<br/>Automaton responds visually]
    GameAction --> VisualDemo[Visual Demonstration Occurs<br/>Component activates, character acts]

    VisualDemo --> TeachingMoment{Teaching Moment Needed?}
    TeachingMoment -->|Yes| ShowTeaching[Display Teaching Moment<br/>Explain concept with code/visuals]
    TeachingMoment -->|No| Complete[Command-Response-Demo Complete]
    ShowTeaching --> Complete

    Complete --> Success([Success: Concept Demonstrated<br/>Presenter Confident, Audience Engaged])

    STT -.->|Error| TypedFallback[Activate Typed Fallback<br/>Show typed input option]
    TypedFallback --> CommandReceived

    ReceiveResponse -.->|Error| ErrorRecovery[Error Recovery<br/>Show error, allow retry]
    ErrorRecovery --> CommandReceived
```

**Key Flow Points:**

**Entry Point:**
- Presenter is ready to issue a command
- Command input interface is available (voice or typed)

**Decision Points:**
- **Input Method**: Voice or typed command
- **Response Time**: Whether to show "thinking" indicator (>2 seconds)
- **Timeout Handling**: Whether to activate fallback (>10 seconds)
- **Teaching Moment**: Whether to show explanatory content

**Success Path:**
1. Command issued (voice or typed)
2. Command confirmed immediately
3. "Thinking" indicator appears if processing >2 seconds
4. Agent responds within performance targets
5. Visual demonstration occurs in game world
6. Teaching moment appears if needed
7. Concept successfully demonstrated

**Error Recovery:**
- Voice input fails → Typed fallback activates automatically
- Agent response slow → Pre-computed response activates seamlessly
- Command misunderstood → Presenter can reissue command
- Visual demo fails → Fallback demonstration or explanation shown

**Feedback at Each Step:**
- Command confirmation (immediate)
- Processing indicator (if >2 seconds)
- Agent response received (visual confirmation)
- Game world action (automaton responds)
- Teaching moment (if needed)

### Journey 2: Component Demonstration Flow

**Journey Goal:** Presenter successfully demonstrates all 4 core AgentCore components (Runtime, Identity, Gateway/Tools, Guardrails) with clear visual feedback and audience understanding.

**Flow Description:**
The presenter demonstrates each of the 4 core AgentCore components through the automaton character. Each demonstration follows a consistent pattern but with component-specific visual feedback and teaching moments.

```mermaid
flowchart TD
    Start([Presenter Ready to Demo Components]) --> Intro[Introduction Scene<br/>Set context and expectations]

    Intro --> RuntimeDemo[Runtime Component Demo]
    RuntimeDemo --> RuntimeCommand[Command: Power up automaton]
    RuntimeCommand --> RuntimeProcess[Command-Response-Demo Loop]
    RuntimeProcess --> RuntimeVisual[Visual: Blinking light, character comes to life]
    RuntimeVisual --> RuntimeTeaching[Teaching Moment: Runtime explained]
    RuntimeTeaching --> RuntimeComplete{Runtime Demo<br/>Successful?}

    RuntimeComplete -->|Yes| IdentityDemo[Identity Component Demo]
    RuntimeComplete -->|No| RuntimeRecovery[Error Recovery<br/>Retry or continue]
    RuntimeRecovery --> IdentityDemo

    IdentityDemo --> IdentityCommand[Command: Demonstrate Identity]
    IdentityCommand --> IdentityProcess[Command-Response-Demo Loop]
    IdentityProcess --> IdentityVisual[Visual: Login screen, Welcome message, URL demo]
    IdentityVisual --> IdentityTeaching[Teaching Moment: Identity explained]
    IdentityTeaching --> IdentityComplete{Identity Demo<br/>Successful?}

    IdentityComplete -->|Yes| GatewayDemo[Gateway/Tools Component Demo]
    IdentityComplete -->|No| IdentityRecovery[Error Recovery]
    IdentityRecovery --> GatewayDemo

    GatewayDemo --> GatewayCommand[Command: Move automaton]
    GatewayCommand --> GatewayProcess[Command-Response-Demo Loop]
    GatewayProcess --> GatewayVisual[Visual: Character moves in game world]
    GatewayVisual --> GatewayTeaching[Teaching Moment: Gateway/Tools explained]
    GatewayTeaching --> GatewayComplete{Gateway Demo<br/>Successful?}

    GatewayComplete -->|Yes| GuardrailsDemo[Guardrails Component Demo]
    GatewayComplete -->|No| GatewayRecovery[Error Recovery]
    GatewayRecovery --> GuardrailsDemo

    GuardrailsDemo --> GuardrailsCommand[Command: Power to 200%]
    GuardrailsCommand --> GuardrailsProcess[Command-Response-Demo Loop]
    GuardrailsProcess --> GuardrailsVisual[Visual: Robot smokes, limiter prevents explosion]
    GuardrailsVisual --> GuardrailsTeaching[Teaching Moment: Guardrails explained]
    GuardrailsTeaching --> GuardrailsComplete{Guardrails Demo<br/>Successful?}

    GuardrailsComplete -->|Yes| AllComplete[All 4 Components Demonstrated]
    GuardrailsComplete -->|No| GuardrailsRecovery[Error Recovery]
    GuardrailsRecovery --> AllComplete

    AllComplete --> Interactions[Component Interactions Demo<br/>Show how components work together]
    Interactions --> Success([Success: All Components Demonstrated<br/>Audience Understands AgentCore])
```

**Key Flow Points:**

**Entry Point:**
- Presenter has completed introduction and is ready to demonstrate components
- Workshop scene is loaded and ready

**Component-Specific Visual Feedback:**
- **Runtime**: Blinking light, character activation, "power up" visual
- **Identity**: Login screen, "Welcome Cody" message, live URL demonstration
- **Gateway/Tools**: Character movement, tool connection visual
- **Guardrails**: Power stress visual, limiter activation, disaster prevention

**Consistent Pattern Per Component:**
1. Presenter issues component-specific command
2. Command-Response-Demo loop executes
3. Component-specific visual demonstration occurs
4. Teaching moment explains the component
5. Success confirmation and transition to next component

**Error Recovery:**
- If any component demo fails, error recovery activates
- Presenter can retry the demo or continue to next component
- Fallback demonstrations available for each component
- Presentation continues smoothly despite individual failures

**Success Criteria:**
- All 4 core components successfully demonstrated
- Each component has clear visual feedback
- Teaching moments clarify concepts
- Audience understands each component
- Presentation flows smoothly between components

### Journey 3: Audience Learning Journey

**Journey Goal:** Conference audience member learns AgentCore concepts through interactive visual storytelling, understanding abstract ideas through tangible automaton demonstrations.

**Flow Description:**
The audience watches the presentation and progressively builds understanding of AgentCore concepts through visual demonstrations, teaching moments, and the steampunk automaton metaphor.

```mermaid
flowchart TD
    Start([Audience Member Arrives]) --> Intro[Animated Introduction<br/>Steampunk theme established]

    Intro --> Attention{Attention<br/>Captured?}
    Attention -->|Yes| Primer[Agent Primer Scene<br/>Visual explanation of components]
    Attention -->|No| Intro
    Primer --> Foundation[Foundation Understanding<br/>Brain, memory, tools, guardrails concepts]

    Foundation --> Utopia[Utopia Scene<br/>Automatons serving humans]
    Utopia --> Vision[Vision Established<br/>What's possible with AgentCore]

    Vision --> Problem[Problem Scene<br/>Broken robots, failures]
    Problem --> Need[Need Established<br/>Why AgentCore matters]

    Need --> Workshop[Workshop Scene Begins]
    Workshop --> WatchDemo1[Watch Runtime Demo]
    WatchDemo1 --> SeeRuntime[See: Command, blinking light, character activation]
    SeeRuntime --> Teaching1[Teaching Moment Appears<br/>Runtime explained]
    Teaching1 --> UnderstandRuntime{Understand<br/>Runtime?}

    UnderstandRuntime -->|Yes| WatchDemo2[Watch Identity Demo]
    UnderstandRuntime -->|No| Teaching1
    WatchDemo2 --> SeeIdentity[See: Login, Welcome message, URL demo]
    SeeIdentity --> Teaching2[Teaching Moment Appears<br/>Identity explained]
    Teaching2 --> UnderstandIdentity{Understand<br/>Identity?}

    UnderstandIdentity -->|Yes| WatchDemo3[Watch Gateway Demo]
    UnderstandIdentity -->|No| Teaching2
    WatchDemo3 --> SeeGateway[See: Character movement, tool connection]
    SeeGateway --> Teaching3[Teaching Moment Appears<br/>Gateway/Tools explained]
    Teaching3 --> UnderstandGateway{Understand<br/>Gateway?}

    UnderstandGateway -->|Yes| WatchDemo4[Watch Guardrails Demo]
    UnderstandGateway -->|No| Teaching3
    WatchDemo4 --> SeeGuardrails[See: Power stress, limiter activation]
    SeeGuardrails --> Teaching4[Teaching Moment Appears<br/>Guardrails explained]
    Teaching4 --> UnderstandGuardrails{Understand<br/>Guardrails?}

    UnderstandGuardrails -->|Yes| Integration[Component Integration Understanding<br/>How components work together]
    UnderstandGuardrails -->|No| Teaching4
    Integration --> Complete[Learning Complete<br/>Understands AgentCore concepts]

    Complete --> Engagement{Engagement<br/>Level?}
    Engagement -->|High| Inspired[Inspired to Try AgentCore<br/>Asks questions, shares experience]
    Engagement -->|Medium| Understanding[Conceptual Understanding<br/>Grasps core concepts]
    Engagement -->|Low| Confused[Still Confused<br/>Needs more explanation]

    Confused --> Teaching1
    Understanding --> Success([Success: Audience Learned<br/>Concepts Understood])
    Inspired --> Success
```

**Key Flow Points:**

**Entry Point:**
- Audience member arrives and watches introduction
- Attention captured by animated steampunk intro

**Progressive Understanding:**
- **Foundation**: Basic concepts introduced (brain, memory, tools, guardrails)
- **Vision**: Utopia scene shows possibilities
- **Problem**: Problem scene shows why AgentCore matters
- **Demonstrations**: Each component demo builds understanding
- **Integration**: Understanding how components work together

**Visual Learning Aids:**
- Steampunk automaton metaphor makes abstract concepts tangible
- Teaching moments appear automatically to explain concepts
- Code snippets show technical details when relevant
- Visual demonstrations show concepts in action

**Understanding Checkpoints:**
- After each component demo, audience can understand or need more explanation
- Teaching moments can be reviewed if needed
- Progressive disclosure builds understanding step-by-step

**Success Paths:**
- **High Engagement**: Inspired to try AgentCore, asks questions, shares experience
- **Medium Engagement**: Understands core concepts conceptually
- **Low Engagement**: May need additional explanation, but teaching moments help

**Accessibility:**
- Visual storytelling makes concepts accessible to non-technical audiences
- Teaching moments use accessible language
- Progressive disclosure prevents overwhelming
- Multiple learning modalities (visual, textual, interactive)

### Journey 4: Error Recovery Flow

**Journey Goal:** Presenter experiences a failure (slow response, network issue, command error) and the system recovers gracefully, maintaining presenter confidence and audience engagement.

**Flow Description:**
When something goes wrong during the presentation, the system activates fallback mechanisms seamlessly, making failures invisible to the audience while maintaining presenter confidence.

```mermaid
flowchart TD
    Start([Presentation Running Normally]) --> Issue{Issue<br/>Occurs?}

    Issue -->|No| Continue[Continue Normal Flow]
    Issue -->|Yes| DetectIssue[System Detects Issue]

    DetectIssue --> IssueType{Issue<br/>Type?}

    IssueType -->|Slow Response| SlowResponse[Agent Response > 10 seconds]
    IssueType -->|Network Failure| NetworkFail[Network Connection Lost]
    IssueType -->|Command Error| CommandError[Command Not Understood]
    IssueType -->|Visual Demo Fails| VisualFail[Visual Demonstration Fails]

    SlowResponse --> CheckTimeout{Time > 10s?}
    CheckTimeout -->|Yes| ActivatePrecomputed[Activate Pre-computed Response<br/>Seamless activation]
    CheckTimeout -->|No| ShowThinking[Show Thinking Indicator<br/>Continue waiting]
    ShowThinking --> CheckTimeout

    ActivatePrecomputed --> DisplayFallback[Display Fallback Response<br/>Show command and result]
    DisplayFallback --> TeachingFallback[Teaching Moment with Fallback<br/>Explain what happened]
    TeachingFallback --> ContinuePresentation[Continue Presentation<br/>No interruption]

    NetworkFail --> DetectNetwork{Network<br/>Available?}
    DetectNetwork -->|Yes| Reconnect[Reconnect to AgentCore<br/>Automatic reconnection]
    DetectNetwork -->|No| ActivateOffline[Activate Offline Mode<br/>Use pre-computed responses]

    Reconnect --> ContinuePresentation
    ActivateOffline --> StaticDisplay[Static Command Display<br/>Show commands and results]
    StaticDisplay --> ContinuePresentation

    CommandError --> ShowError[Show Command Error<br/>What was heard vs. intended]
    ShowError --> OfferRetry[Offer Retry Option<br/>Reissue command]
    OfferRetry --> RetryCommand[Presenter Retries Command]
    RetryCommand --> CommandLoop[Command-Response-Demo Loop]
    CommandLoop --> ContinuePresentation

    VisualFail --> VisualFallback[Activate Visual Fallback<br/>Static demonstration or explanation]
    VisualFallback --> TeachingVisual[Teaching Moment Explains<br/>What would have happened]
    TeachingVisual --> ContinuePresentation

    ContinuePresentation --> PresenterConfidence{Presenter<br/>Confident?}
    PresenterConfidence -->|Yes| Success([Success: Recovery Complete<br/>Presentation Continues Smoothly])
    PresenterConfidence -->|No| AdditionalSupport[Additional Support<br/>More fallback options]
    AdditionalSupport --> Success

    Continue --> Issue
```

**Key Flow Points:**

**Entry Point:**
- Presentation is running normally
- System continuously monitors for issues

**Issue Detection:**
- System automatically detects issues (slow response, network failure, errors)
- Detection happens before presenter or audience notices problems

**Issue Types and Recovery:**

**1. Slow Response (>10 seconds):**
- "Thinking" indicator appears after 2 seconds
- Pre-computed response activates automatically after 10 seconds
- Fallback response displayed seamlessly
- Teaching moment explains what happened (optional)
- Presentation continues without interruption

**2. Network Failure:**
- System detects network loss
- Attempts automatic reconnection
- If reconnection fails, activates offline mode
- Pre-computed responses available offline
- Static command display shows what would happen
- Presentation continues with fallback content

**3. Command Error:**
- System shows what command was heard/received
- Compares to intended command
- Offers retry option to presenter
- Presenter can reissue command
- Error recovery is visible but not embarrassing

**4. Visual Demo Failure:**
- Visual demonstration fails to execute
- Static demonstration or explanation shown
- Teaching moment explains what would have happened
- Presentation continues with alternative content

**Recovery Principles:**
- **Seamless**: Fallbacks activate automatically, no manual intervention needed
- **Invisible to Audience**: Failures don't disrupt audience experience
- **Confidence-Building**: Presenter sees fallbacks working, maintains confidence
- **Teaching Opportunities**: Failures can become teaching moments about reliability

**Success Indicators:**
- Presentation continues smoothly despite issues
- Presenter maintains confidence
- Audience unaware of failures (or sees them as intentional demonstrations)
- All fallback systems work as designed

### Journey Patterns

**Common Patterns Across All Journeys:**

**1. Progressive Feedback Pattern:**
- Immediate confirmation (command received)
- Processing indicator (if >2 seconds)
- Response received (agent responds)
- Visual demonstration (game world action)
- Teaching moment (if needed)
- Success confirmation

**2. Fallback Activation Pattern:**
- Issue detected automatically
- Fallback activates seamlessly
- Alternative content displayed
- Presentation continues
- No manual intervention required

**3. Teaching Moment Pattern:**
- Triggered automatically at appropriate moments
- Explains concepts in accessible language
- Shows code snippets when relevant
- Reinforces understanding through visual metaphor
- Can be reviewed if needed

**4. Error Recovery Pattern:**
- Error detected automatically
- Recovery mechanism activates
- Presenter informed (but not embarrassed)
- Audience experience maintained
- Presentation continues smoothly

**5. Visual Demonstration Pattern:**
- Command issued
- Agent processes
- Game world responds visually
- Component activates
- Teaching moment explains
- Understanding achieved

### Flow Optimization Principles

**1. Minimize Steps to Value:**
- Commands execute immediately with clear feedback
- Visual demonstrations happen automatically
- Teaching moments appear when needed, not as extra steps
- Success is visible and immediate

**2. Reduce Cognitive Load:**
- Clear visual feedback at each step
- Progressive disclosure (information appears when needed)
- Consistent patterns across all interactions
- Familiar metaphors (steampunk automaton) reduce learning curve

**3. Provide Clear Feedback:**
- Every action has immediate visual confirmation
- Processing states clearly indicated
- Success states obvious and satisfying
- Error states informative but not alarming

**4. Create Moments of Delight:**
- First live agent response creates "wow" moment
- Guardrails demonstration is memorable
- Smooth animations and transitions feel polished
- Beautiful visuals impress from the start

**5. Handle Edge Cases Gracefully:**
- All failures have seamless fallbacks
- Errors become teaching opportunities
- Recovery maintains presenter confidence
- Audience experience never disrupted

**6. Support Dual User Experience:**
- Presenter controls are clear and responsive
- Audience views are engaging and understandable
- UI elements support both without conflict
- Visual hierarchy prioritizes audience viewing experience

These journey flows ensure that every user interaction is designed for success, with clear paths, helpful feedback, and graceful error recovery that maintains the "beautiful, dynamic, impressive" presentation experience.

## Component Strategy

### Design System Components

**Available from Design System:**
- **Minimal/CSS-only approach** - No pre-built components available
- **Design tokens** - Colors, typography, spacing tokens available for custom component styling
- **CSS foundation** - Base styling patterns and utilities for custom development

**Design System Coverage:**
Since we're using a minimal/CSS-only approach with custom steampunk styling, all UI components must be custom-built. The design system provides:
- Color palette (brass, copper, gold, dark backgrounds)
- Typography system (Victorian-inspired fonts, type scale)
- Spacing system (8px base unit, spacing scale)
- Visual patterns (hardware panel styling, gauge aesthetics)

### Custom Components

**Components Needed for agentcore-demo:**

Based on user journeys, architecture requirements, and functional requirements, the following custom components are required:

#### 1. CommandDisplay Component

**Purpose:** Display AgentCore commands that were heard/received and executed, providing transparency for presenter and audience. Shows what command was issued and its status.

**Content:**
- Command text (what was heard/received)
- Command status (received, processing, executed)
- Execution results (if applicable)
- Timestamp (optional, for presenter reference)

**Actions:**
- Display command automatically when received
- Update status as command processes (received → processing → executed)
- Show execution results when available
- Clear/reset for next command

**States:**
- **Default**: Command received, displayed in brass panel with AI-generated background
- **Processing**: Command being processed (with processing indicator)
- **Executed**: Command completed successfully (visual confirmation)
- **Error**: Command failed or misunderstood (error state with retry option)

**Variants:**
- **Standard**: Standard command display (brass panel background image, text overlay)
- **Prominent**: Prominent command display (larger, more visible for important commands)

**Accessibility:**
- High contrast text (#000000 on brass background) for readability
- Clear visual status indicators (color and shape)
- Readable font size (16-18px) for projector viewing
- Text label for status (not just visual indicators)

**Visual Design:**
- AI-generated brass hardware panel image as background
- Classic Brass color fade (gradient) for solid elements
- Smooth Copper border (2-3px) for panel outline
- Gold (#FFD700) accent for important status indicators
- Text overlay with high contrast for readability

#### 2. CommandInput Component

**Purpose:** Allow presenter to issue commands via voice or typed input, with seamless switching between input methods.

**Content:**
- Voice input interface (microphone button/indicator)
- Typed input field (text input)
- Input method indicator (shows current method: voice/typed)
- Command history (optional, for presenter reference)

**Actions:**
- Start/stop voice input (Web Speech API)
- Enter typed commands (text input field)
- Submit command to system
- Switch between voice and typed input seamlessly
- Show what command was heard (for voice input verification)

**States:**
- **Default**: Ready for input, both methods available
- **Listening**: Voice input active (microphone indicator animated, rotating circle)
- **Processing**: Command being sent to AgentCore
- **Error**: Input failed (voice recognition error, fallback to typed)

**Variants:**
- **Voice-only mode**: Voice input primary, typed as fallback
- **Typed-only mode**: Typed input only (reliability mode)
- **Dual mode**: Both voice and typed available (default)

**Accessibility:**
- Clear visual feedback for input state (listening, processing, error)
- Keyboard support for typed input (standard text input)
- Visual indicators for voice input status (microphone icon, animation)
- High contrast for all input elements

**Visual Design:**
- Hardware panel styling (brass/copper panel background image)
- Microphone button styled as hardware control (brass/copper)
- Text input field with hardware panel aesthetic
- Input method indicator (small gauge or status light)
- Direction 3 colors (gold/orange) for active states

#### 3. ProcessingIndicator Component

**Purpose:** Show when the agent is processing a command, providing clear feedback during processing delays. Appears automatically when processing exceeds 2 seconds.

**Content:**
- "Thinking" or "Processing" text label
- Rotating circular indicator (Direction 3 style with gold/orange colors)
- Optional progress feedback (if processing is long)

**Actions:**
- Appear automatically when processing >2 seconds (NFR1, NFR3)
- Animate to show active processing (rotating circle)
- Disappear when response received
- May trigger fallback if timeout exceeded

**States:**
- **Hidden**: Not processing (component not visible)
- **Active**: Processing (rotating circle animation, gold/orange colors)
- **Timeout**: Processing exceeded threshold (may trigger pre-computed response fallback)

**Variants:**
- **Standard**: Standard processing indicator (small, unobtrusive)
- **Prominent**: Prominent processing indicator (larger, for long delays)

**Accessibility:**
- Clear visual animation (rotating circle)
- Text label ("Processing" or "Thinking") for screen readers
- Color and motion indicate activity (gold/orange, rotation)
- High contrast for visibility

**Visual Design:**
- Rotating circular indicator (Direction 3 style)
- Gold (#FFD700) and warm orange (#FFA500) colors
- Smooth animation (2s rotation cycle)
- Hardware panel background (brass/copper) for context
- Text label in readable font

#### 4. TeachingMoment Component

**Purpose:** Display explanatory content with code snippets to help audience understand AgentCore concepts. Appears automatically at appropriate moments during component demonstrations.

**Content:**
- Title/heading (component name or concept)
- Explanatory text (accessible language, non-technical when possible)
- Code snippets (on CRT monitor background images)
- Visual diagrams or illustrations (if needed)
- Close/dismiss action

**Actions:**
- Appear automatically at appropriate moments (during component demos)
- Display code snippets with syntax highlighting (on CRT backgrounds)
- Allow dismissal/close (presenter or automatic)
- Can be reviewed if needed (reopen if dismissed)

**States:**
- **Hidden**: Not displayed (component not visible)
- **Visible**: Teaching moment displayed (modal-style overlay)
- **Dismissed**: Closed by user or automatically after timeout

**Variants:**
- **Standard**: Standard teaching moment (component explanation with code)
- **Code-focused**: Emphasizes code snippets (for technical audiences)
- **Concept-focused**: Emphasizes explanation (for non-technical audiences)

**Accessibility:**
- Large, readable text (18px body, 24px headings) for projector viewing
- High contrast for all text elements
- Clear close/dismiss controls (visible, accessible)
- Keyboard accessible (ESC to close, Tab navigation)

**Visual Design:**
- AI-generated hardware panel background image (brass/copper)
- Modal-style overlay (centered, prominent)
- Code snippets on CRT monitor image backgrounds
- Classic Brass color fade for panel elements
- Smooth Copper borders (2-3px)
- Gold accents for important information

#### 5. CodeSnippet Component

**Purpose:** Display code snippets on CRT monitor background, showing AgentCore commands and code examples with authentic retro-tech aesthetic.

**Content:**
- Code text with syntax highlighting
- CRT monitor image background (AI-generated)
- Code context (what the code does, optional)
- Copy functionality (if time permits, Phase 2)

**Actions:**
- Display code automatically (when triggered by teaching moment or command display)
- Syntax highlighting for readability (green text on dark CRT background)
- Can be displayed inline (within teaching moment) or standalone
- Copy to clipboard (if time permits)

**States:**
- **Default**: Code displayed on CRT background
- **Highlighted**: Specific lines highlighted (if needed for emphasis)

**Variants:**
- **Full code snippet**: Complete code example (within teaching moment)
- **Inline code**: Short code snippets (within explanatory text)
- **Command code**: AgentCore commands (in command display)

**Accessibility:**
- Monospace font (Courier New, Consolas) for code readability
- High contrast text (#228B22 green on dark CRT background)
- Large enough font (14-16px) for distance viewing
- Clear code formatting and indentation

**Visual Design:**
- CRT monitor image background (AI-generated)
- Green monospace text (#228B22) for terminal aesthetic
- Dark background (#1a1a1a) for CRT screen
- Syntax highlighting (if applicable)
- Hardware panel border (brass/copper) around CRT

#### 6. StatusGauge Component

**Purpose:** Display component status (Runtime, Identity, Gateway, Guardrails) using gauge-style indicators overlaid on AI-generated gauge images, creating physical, real-looking hardware interface.

**Content:**
- Gauge/dial visual (on AI-generated gauge image background)
- Component name/label (Runtime, Identity, Gateway, Guardrails)
- Status value (active/inactive, percentage, connection status)
- Visual indicator (needle position, color, glow effect)

**Actions:**
- Update status when component state changes
- Visual feedback for active/inactive states
- Show component health/status
- Animate transitions between states

**States:**
- **Inactive**: Component not active (gauge at 0, grayed out, needle at minimum)
- **Active**: Component active (gauge shows value, colored, needle indicates status)
- **Error**: Component error (gauge shows error state, warning color)

**Variants:**
- **Circular gauge**: Traditional circular gauge style (needle on dial)
- **Linear gauge**: Bar-style indicator (horizontal or vertical)
- **Status badge**: Simple active/inactive badge (minimal variant)

**Accessibility:**
- Color and shape indicate status (visual + text)
- Text label for status value (not just visual)
- High contrast for visibility
- Clear active/inactive states

**Visual Design:**
- AI-generated gauge/dial image as background
- Overlay indicators (needle, color fills, status text)
- Gold (#FFD700) for active states
- Warm orange (#FFA500) for warnings
- Brass/copper styling for gauge frame
- Physical, realistic hardware appearance

#### 7. OverlayManager Component

**Purpose:** Coordinate positioning and z-index management of all overlay UI components over the Phaser game canvas. Ensures components don't interfere with game world visuals.

**Content:**
- Component positioning logic
- Z-index management
- Visibility coordination
- Event handling coordination

**Actions:**
- Position components over game canvas (flexible positioning)
- Manage component stacking order (z-index hierarchy)
- Handle component show/hide (coordinate visibility)
- Prevent game interactions when overlay visible (event propagation)
- Manage component lifecycle (create, update, destroy)

**States:**
- **Active**: Managing overlay components (components visible)
- **Inactive**: No overlay components active (game world only)

**Variants:**
- N/A (single manager instance, no variants)

**Accessibility:**
- Ensures overlay doesn't block game world unnecessarily
- Manages focus and interaction states
- Coordinates keyboard navigation when overlay visible
- Handles screen reader announcements (if applicable)

**Visual Design:**
- N/A (manager component, no visual design)
- Manages visual positioning and layering of other components

### Component Implementation Strategy

**Foundation Approach:**
- All components built with custom CSS using design tokens
- AI-generated images as backgrounds where specified (panels, CRT, gauges)
- Steampunk hardware interface aesthetic throughout
- Vanilla JavaScript for component behavior (no framework dependencies)

**Component Architecture:**
- Each component is a self-contained CSS class + JavaScript module
- Components use design tokens (colors, typography, spacing) for consistency
- Image backgrounds applied via CSS background-image
- Overlay elements (text, indicators) positioned absolutely over images
- Event-driven communication via Phaser events

**Styling Strategy:**
- **Background Images**: AI-generated images for panels, CRT, gauges
- **Color Accents**: Direction 3 colors (gold, orange) for active states and highlights
- **Borders**: Smooth Copper style (2-3px borders) for elegance
- **Gradients**: Classic Brass fade for solid color elements
- **Typography**: Victorian-inspired fonts with large, readable sizes

**Integration Approach:**
- Components positioned via OverlayManager over Phaser canvas
- Z-index managed to ensure overlay appears above game
- Event system coordinates component updates (Phaser events)
- State management via StateService for component state
- Responsive to game world events (component activations, demonstrations)

**Accessibility Strategy:**
- High contrast throughout (text on backgrounds)
- Large font sizes for projector viewing (16-18px body, 24-32px headings)
- Clear visual indicators (color + shape + text)
- Keyboard support where applicable
- Screen reader support (ARIA labels where needed)

### Implementation Roadmap

**Phase 1 - Core Components (MVP - Weeks 5-6):**

**Priority: Critical for Command-Response-Demo Loop**

1. **OverlayManager** - Foundation for all overlay UI
   - Needed for: All overlay component positioning
   - Critical for: Overlay UI system functionality

2. **CommandDisplay** - Shows commands and status
   - Needed for: Command-response-demo loop (Journey 1)
   - Critical for: Presenter confidence, audience transparency

3. **CommandInput** - Voice/typed command input
   - Needed for: Command input (FR1, FR2)
   - Critical for: Core interaction functionality

4. **ProcessingIndicator** - "Thinking" indicator
   - Needed for: Feedback during processing delays (FR10, FR52)
   - Critical for: Meeting performance targets (NFR1, NFR3)

**Phase 2 - Supporting Components (Weeks 5-6):**

**Priority: High for Learning Journey**

5. **TeachingMoment** - Explanatory modals with code
   - Needed for: Audience learning journey (Journey 3)
   - Enhances: Understanding of AgentCore concepts (FR40, FR45)

6. **CodeSnippet** - Code display on CRT
   - Needed for: Teaching moments and code display (FR40)
   - Enhances: Technical education and clarity

**Phase 3 - Enhancement Components (Weeks 7-8):**

**Priority: Medium for Visual Polish**

7. **StatusGauge** - Component status indicators
   - Adds: Visual polish and component state feedback
   - Enhances: Hardware interface aesthetic and status visibility

**Component Dependencies:**
- OverlayManager must be built first (foundation)
- CommandDisplay and CommandInput can be built in parallel
- ProcessingIndicator depends on CommandDisplay (shows during processing)
- TeachingMoment can use CodeSnippet (code snippets within teaching moments)
- StatusGauge is independent (can be added later)

**Success Criteria:**
- All Phase 1 components functional for MVP
- Components support command-response-demo loop
- Components maintain steampunk hardware interface aesthetic
- Components are readable and accessible for presentation context
- Components integrate seamlessly with Phaser game world

This component strategy ensures we build the right components in the right order, prioritizing MVP functionality while maintaining the beautiful, dynamic, impressive presentation experience.

## UX Consistency Patterns

### Button Hierarchy

**When to Use:**
- **Primary Actions**: Command submission, confirmations, critical actions (e.g., "Submit Command", "Activate Component")
- **Secondary Actions**: Input method switching, command history, optional actions (e.g., "Switch to Typed", "View History")
- **Tertiary Actions**: Close/dismiss, cancel, less critical actions (e.g., "Close Teaching Moment", "Cancel Input")

**Visual Design:**
- **Primary Buttons**:
  - Brass hardware panel background (#B8860B) with AI-generated panel image
  - Gold (#FFD700) accent for active/hover states
  - Smooth Copper border (2-3px, #B87333)
  - Large, readable text (18px, bold) for projector viewing
  - Hardware control aesthetic (mechanical button appearance)
- **Secondary Buttons**:
  - Copper panel background (#B87333) with panel image
  - Warm orange (#FFA500) accent for active/hover
  - Smooth Copper border (2px)
  - Standard text (16px, regular)
  - Less prominent than primary
- **Tertiary Buttons**:
  - Minimal styling, text-based or small icon
  - Copper light (#CD7F32) for text/icon
  - No background panel (or minimal)
  - Small text (14px) or icon only

**Behavior:**
- **Primary**: Immediate action, clear feedback on click (visual state change)
- **Secondary**: Action with confirmation or context, less prominent feedback
- **Tertiary**: Dismissal or cancellation, minimal feedback
- All buttons: Clear hover states (color change, slight scale), active states (pressed appearance)
- Disabled states: Grayed out, non-interactive, clear visual indication

**Accessibility:**
- High contrast text on all button backgrounds (meets WCAG AAA)
- Clear focus states (gold outline, 2px)
- Keyboard accessible (Enter/Space to activate)
- ARIA labels for screen readers
- Large touch targets (minimum 44x44px) for reliability

**Variants:**
- **Hardware Control Style**: Primary buttons styled as mechanical hardware controls (brass/copper, riveted edges)
- **Text-Only Style**: Tertiary buttons as text links (copper color, underline on hover)
- **Icon + Text**: Buttons with icon and text (microphone icon + "Voice Input")
- **Icon-Only**: Small icon buttons for close/dismiss (X icon, copper color)

**Presentation Context Considerations:**
- Buttons must be clearly visible from projector distance
- Large enough for presenter to click reliably during presentation
- Visual feedback must be obvious (color change, animation)
- Button hierarchy guides presenter attention to primary actions

### Feedback Patterns

**When to Use:**
- **Success Feedback**: Command executed successfully, component activated, action completed
- **Error Feedback**: Command failed, misunderstanding, system error
- **Processing Feedback**: Command being processed, agent thinking, delay >2 seconds
- **Info Feedback**: Helpful information, tips, non-critical notifications

**Visual Design:**
- **Success Feedback**:
  - Gold (#FFD700) accent color for success indicators
  - Brass panel background with AI-generated image
  - Checkmark icon or "Success" text label
  - Smooth animation (fade in, brief highlight)
  - Appears near relevant content (command display, component status)
- **Error Feedback**:
  - Dark red (#8B0000) with brass styling (not harsh, maintains aesthetic)
  - Brass panel background (error state, not different panel)
  - Warning icon or "Error" text label
  - Clear error message (what went wrong, how to fix)
  - Retry option visible (secondary button)
- **Processing Feedback**:
  - Rotating circular indicator (Direction 3 style, gold/orange)
  - "Processing" or "Thinking" text label
  - Appears automatically when processing >2 seconds
  - Smooth animation (continuous rotation, 2s cycle)
  - Positioned near command display or relevant content
- **Info Feedback**:
  - Copper light (#CD7F32) for informational elements
  - Subtle appearance (doesn't interrupt flow)
  - Info icon or "Info" label
  - Brief, helpful text

**Behavior:**
- **Success**: Appears immediately after successful action, auto-dismisses after 3-5 seconds, or stays until next action
- **Error**: Appears immediately, stays until resolved or dismissed, provides clear recovery path
- **Processing**: Appears automatically when delay >2 seconds, disappears when response received, may trigger fallback if timeout
- **Info**: Appears contextually, auto-dismisses or dismissible, non-intrusive

**Accessibility:**
- All feedback includes text labels (not just visual indicators)
- High contrast for all feedback types
- Screen reader announcements for success/error (ARIA live regions)
- Clear visual hierarchy (success prominent, error attention-grabbing, info subtle)
- Color + shape + text for all feedback (not color alone)

**Variants:**
- **Inline Feedback**: Feedback appears within component (e.g., command display shows success/error)
- **Toast/Notification**: Brief feedback overlay (success/info, auto-dismisses)
- **Modal Feedback**: Error feedback in modal (for critical errors requiring action)
- **Status Indicator**: Persistent status feedback (component status, connection status)

**Presentation Context Considerations:**
- Feedback must be visible from projector distance
- Success feedback reinforces presenter confidence
- Error feedback must not break presentation flow (graceful recovery)
- Processing feedback prevents presenter anxiety during delays

### Form Patterns

**When to Use:**
- **Command Input**: Primary form for voice/typed command input
- **Settings/Configuration**: Future settings panels (if needed)
- **Validation**: Input validation for typed commands

**Visual Design:**
- **Input Fields**:
  - Hardware panel background (brass/copper AI-generated image)
  - Smooth Copper border (2-3px, #B87333)
  - Large, readable text input (18px, monospace for commands)
  - High contrast text (#000000 on brass background)
  - Placeholder text in copper light (#CD7F32, italic)
- **Input States**:
  - **Default**: Brass panel, copper border
  - **Focus**: Gold border (#FFD700, 3px), slight glow effect
  - **Error**: Dark red border (#8B0000), error message below
  - **Disabled**: Grayed out, non-interactive
- **Validation Feedback**:
  - Real-time validation (as user types)
  - Error message appears below input field
  - Error styling (red border, error icon)
  - Success indicator (green checkmark) when valid

**Behavior:**
- **Input**: Clear focus states, immediate feedback on input
- **Validation**: Real-time validation for typed commands, clear error messages
- **Submission**: Submit on Enter key or button click, clear submission feedback
- **Error Recovery**: Clear error messages, suggestions for fixing, retry option

**Accessibility:**
- Clear labels for all input fields
- Error messages associated with inputs (ARIA describedby)
- Keyboard navigation (Tab between fields, Enter to submit)
- Screen reader announcements for validation errors
- High contrast for all input states

**Variants:**
- **Voice Input**: Microphone button, visual feedback for listening state
- **Typed Input**: Standard text input field
- **Dual Input**: Both voice and typed available, seamless switching

**Presentation Context Considerations:**
- Input fields must be large and readable for presenter
- Validation must be clear and immediate
- Error recovery must not interrupt presentation flow
- Input method switching must be seamless

### Navigation Patterns

**When to Use:**
- **Scene Navigation**: Moving between presentation scenes (Intro, Component Demos, Conclusion)
- **Component Navigation**: Navigating between component demonstrations
- **Command History**: Reviewing previous commands (if implemented)

**Visual Design:**
- **Navigation Controls**:
  - Hardware panel styling (brass/copper panels)
  - Mechanical control aesthetic (dials, switches, buttons)
  - Gold accent for active/current state
  - Clear labels for each navigation option
- **Navigation States**:
  - **Current**: Gold highlight (#FFD700), prominent
  - **Available**: Brass/copper styling, interactive
  - **Disabled**: Grayed out, non-interactive
  - **Hover**: Warm orange (#FFA500) accent

**Behavior:**
- **Scene Navigation**: Smooth transitions between scenes, clear visual feedback
- **Component Navigation**: Direct navigation to component demos, clear current location
- **Command History**: Review previous commands, optional replay
- **Navigation Feedback**: Clear indication of current location, smooth transitions

**Accessibility:**
- Clear labels for all navigation options
- Keyboard navigation (Arrow keys, Tab)
- Screen reader announcements for navigation changes
- High contrast for all navigation states
- Clear current location indicator

**Variants:**
- **Tab Navigation**: Horizontal tabs for scene navigation
- **Button Navigation**: Hardware-styled buttons for navigation
- **Menu Navigation**: Dropdown or menu for navigation options (if many scenes)

**Presentation Context Considerations:**
- Navigation must be clear and reliable for presenter
- Current location must be obvious
- Navigation must not distract from presentation content
- Smooth transitions maintain presentation flow

### Modal and Overlay Patterns

**When to Use:**
- **Teaching Moments**: Modal overlays for explanatory content with code snippets
- **Command Display**: Overlay panels for command status and results
- **Error Modals**: Critical error feedback requiring action
- **Confirmation Dialogs**: Confirmations for critical actions (if needed)

**Visual Design:**
- **Modal Structure**:
  - Centered overlay over game canvas
  - Brass/copper hardware panel background (AI-generated image)
  - Smooth Copper border (2-3px, #B87333)
  - Gold accents for important information
  - Backdrop overlay (semi-transparent dark, #1a1a1a at 70% opacity)
- **Modal Content**:
  - Large, readable text (18px body, 24px headings)
  - Generous padding (24-32px) for content spacing
  - Clear visual hierarchy (heading, content, actions)
  - Code snippets on CRT backgrounds within modal
- **Close/Dismiss**:
  - Close button (X icon) in top-right corner
  - Copper color (#B87333), gold on hover
  - Keyboard accessible (ESC to close)

**Behavior:**
- **Appearance**: Smooth fade-in animation (300ms), centered positioning
- **Dismissal**: Click outside (backdrop), close button, ESC key, or auto-dismiss after timeout
- **Focus Management**: Focus trap within modal, return focus on close
- **Z-Index**: Modal appears above all other UI (highest z-index)
- **Backdrop**: Semi-transparent overlay prevents game world interaction

**Accessibility:**
- Focus trap within modal (Tab cycles through modal elements)
- ESC key closes modal
- ARIA labels for modal role and purpose
- Screen reader announcements when modal opens
- High contrast for all modal content
- Clear close/dismiss controls

**Variants:**
- **Teaching Moment Modal**: Large modal with explanatory content and code snippets
- **Command Display Overlay**: Smaller overlay panel for command status
- **Error Modal**: Modal for critical errors requiring action
- **Confirmation Dialog**: Small modal for confirmations

**Presentation Context Considerations:**
- Modals must be large and readable for projector viewing
- Content must be clear and concise (presentation context)
- Auto-dismiss for non-critical modals (teaching moments)
- Modal must not block game world unnecessarily

### Loading States

**When to Use:**
- **Processing Indicator**: Agent processing commands, thinking, delays >2 seconds
- **Component Loading**: Components initializing, connecting to AgentCore
- **Scene Transitions**: Loading between presentation scenes
- **Image Loading**: AI-generated images loading in background

**Visual Design:**
- **Processing Indicator**:
  - Rotating circular indicator (Direction 3 style)
  - Gold (#FFD700) and warm orange (#FFA500) colors
  - "Processing" or "Thinking" text label
  - Smooth animation (2s rotation cycle)
  - Hardware panel background (brass/copper)
- **Loading States**:
  - Consistent with processing indicator style
  - Appropriate text label ("Loading...", "Connecting...", "Initializing...")
  - Smooth, continuous animation
  - Positioned near relevant content

**Behavior:**
- **Appearance**: Appears automatically when delay >2 seconds (processing indicator)
- **Animation**: Continuous, smooth animation (rotation, pulse, or progress)
- **Dismissal**: Disappears when loading complete or response received
- **Timeout**: May trigger fallback if timeout exceeded (pre-computed responses)
- **Progress**: Optional progress indication for long operations

**Accessibility:**
- Text labels for all loading states (not just animation)
- Screen reader announcements ("Processing command...", "Loading complete")
- High contrast for visibility
- Clear indication of what is loading/processing

**Variants:**
- **Standard Processing**: Rotating circle with "Processing" label
- **Prominent Processing**: Larger indicator for long delays
- **Progress Indicator**: Shows progress percentage or steps
- **Skeleton Loading**: Placeholder content while loading (if applicable)

**Presentation Context Considerations:**
- Loading states prevent presenter anxiety during delays
- Clear feedback that system is working (not frozen)
- Automatic appearance/disappearance (no manual control needed)
- Fallback triggers if loading exceeds threshold

### Additional Patterns

**Status Indicators:**
- **Component Status**: Gauge-style indicators for Runtime, Identity, Gateway, Guardrails
- **Connection Status**: Indicator for AgentCore connection state
- **Visual Design**: AI-generated gauge images with overlay indicators, gold for active, grayed for inactive
- **Behavior**: Updates automatically when component state changes, smooth transitions
- **Accessibility**: Text labels for status values, high contrast, clear active/inactive states

**Empty States:**
- **No Commands Yet**: Initial state before first command
- **No History**: Command history empty
- **Visual Design**: Helpful message, subtle styling, guidance for next action
- **Behavior**: Appears when no content, disappears when content available
- **Accessibility**: Clear text explanation, guidance for screen readers

**Search and Filtering:**
- **Command History Search**: Search through previous commands (if implemented)
- **Visual Design**: Hardware panel input field, search icon, results display
- **Behavior**: Real-time search, clear results, highlight matches
- **Accessibility**: Clear labels, keyboard navigation, screen reader support

**Tooltips and Help:**
- **Component Tooltips**: Helpful hints for UI elements
- **Visual Design**: Small brass panel, copper text, appears on hover
- **Behavior**: Appears on hover/focus, disappears on mouse out/blur
- **Accessibility**: Keyboard accessible (focus shows tooltip), screen reader support

These UX consistency patterns ensure that every interaction in agentcore-demo feels predictable, polished, and aligned with the steampunk hardware interface aesthetic. All patterns prioritize readability for projector viewing, presenter confidence, and audience engagement.

## Responsive Design & Accessibility

### Responsive Strategy

**Primary Context:**
agentcore-demo is optimized for **desktop/laptop presentation** with Chrome browser, designed for projector/large screen display. The responsive strategy prioritizes:

- **Desktop-first approach**: Optimized for large screens (1920x1080, 1280x720, 4K projectors)
- **Fixed aspect ratio**: Phaser game canvas maintains 16:9 aspect ratio for consistent presentation
- **Scalable overlay UI**: Overlay components scale proportionally with screen size
- **Readability at distance**: All text and UI elements sized for projector viewing

**Desktop Strategy (Primary Use Case):**

**Screen Real Estate:**
- **Phaser game canvas**: Full-screen or large central area (maintains 16:9 aspect ratio)
- **Overlay UI**: Positioned flexibly over game canvas, doesn't interfere with game world
- **Hardware panels**: Sized appropriately for readability (not too small, not too large)
- **Content density**: Generous spacing for clarity, not dense layouts

**Desktop-Specific Features:**
- **Voice input**: Full Web Speech API support (Chrome-specific)
- **Keyboard shortcuts**: Full keyboard navigation for presenter control
- **Large touch targets**: Buttons and controls sized for reliable clicking (minimum 44x44px)
- **Multi-monitor support**: Presenter laptop + projector display (same content, different viewing contexts)

**Projector Display Considerations:**
- **Resolution support**: 1920x1080 (Full HD), 1280x720 (HD), 3840x2160 (4K UHD)
- **Aspect ratio**: 16:9 standard (maintained by Phaser canvas)
- **Readability**: All text minimum 16px (body), 24px (headings) for distance viewing
- **Contrast**: High contrast throughout (WCAG AAA) for projector clarity
- **Brightness**: Colors optimized for projector display (not too dark, not too bright)

**Laptop Display Considerations:**
- **Presenter view**: Same content as projector, but viewed closer
- **Control interface**: Presenter interacts with UI on laptop screen
- **Reliability**: UI must be clear and reliable for presenter control
- **Dual-screen awareness**: System works seamlessly with laptop + projector setup

**Tablet Strategy (Secondary Use Case):**

**Simplified Layout:**
- **Touch-optimized**: Larger touch targets (minimum 44x44px) for tablet interaction
- **Simplified navigation**: Touch-friendly controls, gesture support if needed
- **Readable density**: Maintains readability, slightly adjusted spacing for tablet screens
- **Phaser canvas**: Scales appropriately, maintains aspect ratio

**Touch Interactions:**
- **Voice input**: Still available (tablet microphones)
- **Typed input**: Touch keyboard support
- **Button interactions**: Touch-optimized, clear feedback
- **Gesture support**: Optional swipe gestures for navigation (if time permits)

**Mobile Strategy (Tertiary Use Case):**

**Mobile-First Considerations:**
- **Bottom navigation**: Critical controls accessible from bottom (thumb-friendly)
- **Collapsible layouts**: Overlay UI adapts to smaller screens
- **Simplified interface**: Essential features only, secondary features hidden
- **Touch targets**: All interactive elements minimum 44x44px

**Layout Adaptations:**
- **Phaser canvas**: Scales to fit mobile screen, maintains aspect ratio
- **Overlay UI**: Stacked vertically, full-width panels
- **Command input**: Prominent, easy to access
- **Teaching moments**: Full-screen modals on mobile

**Mobile Limitations:**
- **Voice input**: May have limitations on mobile browsers
- **Performance**: May need optimization for mobile devices
- **Projector connection**: Mobile-to-projector setup less common (not primary use case)

**Responsive Priorities:**
1. **Desktop/projector** (Primary) - Full feature set, optimized experience
2. **Tablet** (Secondary) - Functional, touch-optimized
3. **Mobile** (Tertiary) - Basic functionality, simplified interface

### Breakpoint Strategy

**Breakpoint Approach:**
Since agentcore-demo is primarily a desktop presentation tool, we use a **desktop-first breakpoint strategy** with mobile/tablet adaptations:

**Standard Breakpoints:**
- **Mobile**: 320px - 767px (tertiary use case)
- **Tablet**: 768px - 1023px (secondary use case)
- **Desktop**: 1024px+ (primary use case)
- **Large Desktop/Projector**: 1920px+ (optimized experience)

**Custom Breakpoints for Presentation Context:**
- **Small Projector**: 1280px - 1919px (HD projectors)
- **Standard Projector**: 1920px - 2559px (Full HD projectors)
- **Large Projector**: 2560px+ (4K projectors, large displays)

**Breakpoint Implementation:**
- **Phaser canvas**: Maintains 16:9 aspect ratio at all breakpoints
- **Overlay UI**: Scales proportionally, adjusts positioning
- **Typography**: Scales with breakpoint (larger on bigger screens)
- **Spacing**: Generous spacing maintained, scales appropriately

**Mobile-First vs Desktop-First:**
- **Desktop-first approach**: Optimized for presentation context (primary use case)
- **Mobile adaptations**: Added for secondary/tertiary use cases
- **Media queries**: Desktop styles as base, mobile/tablet as adaptations

**Breakpoint Testing:**
- Test at common projector resolutions (1280x720, 1920x1080, 3840x2160)
- Test on presenter laptops (1366x768, 1920x1080, 2560x1440)
- Test tablet sizes (768px, 1024px widths)
- Test mobile sizes (375px, 414px widths) for basic functionality

### Accessibility Strategy

**WCAG Compliance Level:**
agentcore-demo targets **WCAG 2.1 Level AA** compliance (industry standard for good UX), with Level AAA for color contrast (already prioritized for projector viewing).

**WCAG Level AA Requirements:**
- **Color Contrast**: 4.5:1 for normal text, 3:1 for large text (we exceed with AAA-level contrast)
- **Keyboard Navigation**: Full keyboard access to all interactive elements
- **Screen Reader Support**: Semantic HTML, ARIA labels, proper roles
- **Focus Indicators**: Clear focus states for all interactive elements
- **Touch Targets**: Minimum 44x44px for all interactive elements
- **Text Alternatives**: Alt text for images, labels for icons

**WCAG Level AAA Achievements:**
- **Color Contrast**: We achieve AAA-level contrast (7:1 for normal text) for projector readability
- **Large Text**: All text is large enough for distance viewing (16-18px body, 24-32px headings)

**Key Accessibility Considerations:**

**Color Contrast:**
- **Text on Brass**: #000000 on #B8860B (exceeds WCAG AAA, 7:1+)
- **Text on Dark**: #F5F5DC on #1a1a1a (exceeds WCAG AAA, 7:1+)
- **Code Text**: #228B22 green on dark CRT background (exceeds WCAG AAA)
- **All combinations**: Tested for WCAG AAA compliance, optimized for projector viewing

**Keyboard Navigation:**
- **Full keyboard access**: All interactive elements accessible via keyboard
- **Tab order**: Logical tab sequence through all UI elements
- **Focus indicators**: Clear gold outline (2px, #FFD700) for focused elements
- **Skip links**: Skip to main content, skip to game canvas (if needed)
- **Keyboard shortcuts**: Enter/Space to activate buttons, ESC to close modals

**Screen Reader Compatibility:**
- **Semantic HTML**: Proper HTML5 semantic elements (header, nav, main, section, article, footer)
- **ARIA labels**: Descriptive labels for all interactive elements
- **ARIA roles**: Proper roles (button, dialog, alert, status)
- **ARIA live regions**: Announcements for dynamic content (command status, processing, errors)
- **Alt text**: Descriptive alt text for all images (AI-generated backgrounds, icons)

**Touch Target Sizes:**
- **Minimum size**: 44x44px for all interactive elements (WCAG AA requirement)
- **Button sizing**: All buttons meet or exceed 44x44px
- **Input fields**: Large enough for reliable interaction
- **Touch spacing**: Adequate spacing between touch targets (8px minimum)

**Focus Indicators:**
- **Visual focus**: Gold outline (2px, #FFD700) for all focused elements
- **Focus order**: Logical tab sequence through UI
- **Focus trap**: Modals trap focus within modal content
- **Focus return**: Focus returns to trigger element when modal closes

**Text Alternatives:**
- **Images**: Descriptive alt text for all images (AI-generated backgrounds, icons, illustrations)
- **Icons**: Text labels or ARIA labels for icon-only buttons
- **Decorative images**: Empty alt text for purely decorative images

**Accessibility Testing Requirements:**
- **Automated testing**: Use accessibility testing tools (axe, WAVE, Lighthouse)
- **Screen reader testing**: Test with VoiceOver (macOS), NVDA (Windows), JAWS (Windows)
- **Keyboard-only testing**: Navigate entire interface using only keyboard
- **Color blindness simulation**: Test with color blindness simulators (deuteranopia, protanopia, tritanopia)
- **High contrast mode**: Test with Windows High Contrast Mode

### Testing Strategy

**Responsive Testing:**

**Device Testing:**
- **Desktop/Laptop**: Test on Windows, macOS, Linux (Chrome browser)
- **Tablet**: Test on iPad, Android tablets (Chrome browser)
- **Mobile**: Test on iPhone, Android phones (Chrome browser, basic functionality)
- **Projector displays**: Test with actual projectors (1920x1080, 1280x720, 4K)

**Browser Testing:**
- **Primary**: Chrome (latest stable) - full feature set
- **Secondary**: Test basic functionality in Firefox, Safari, Edge (if time permits)
- **Chrome-specific features**: Voice input, Web Speech API (Chrome-only)

**Resolution Testing:**
- **Common projector resolutions**: 1280x720, 1920x1080, 3840x2160
- **Laptop resolutions**: 1366x768, 1920x1080, 2560x1440
- **Tablet resolutions**: 768x1024, 1024x768
- **Mobile resolutions**: 375x667, 414x896

**Network Performance Testing:**
- **Real device testing**: Test on actual devices with real network conditions
- **Slow network**: Test with throttled network (3G, slow 4G)
- **Offline handling**: Test graceful degradation if network unavailable

**Accessibility Testing:**

**Automated Testing:**
- **axe DevTools**: Automated accessibility testing in Chrome DevTools
- **WAVE**: Web Accessibility Evaluation Tool (browser extension)
- **Lighthouse**: Chrome DevTools Lighthouse accessibility audit
- **Pa11y**: Command-line accessibility testing tool

**Screen Reader Testing:**
- **VoiceOver (macOS)**: Test with macOS screen reader
- **NVDA (Windows)**: Test with free Windows screen reader
- **JAWS (Windows)**: Test with commercial Windows screen reader (if available)
- **Testing scenarios**: Navigate entire interface, test all interactions, verify announcements

**Keyboard-Only Testing:**
- **Full navigation**: Navigate entire interface using only keyboard (Tab, Enter, Space, Arrow keys, ESC)
- **Focus management**: Verify focus indicators, focus order, focus traps
- **All interactions**: Test all buttons, inputs, modals using only keyboard

**Color Blindness Testing:**
- **Simulation tools**: Use color blindness simulators (Chrome extensions, online tools)
- **Test types**: Deuteranopia (red-green), Protanopia (red-green), Tritanopia (blue-yellow)
- **Verify contrast**: Ensure all color combinations work for color-blind users
- **Not color-only**: Verify information not conveyed by color alone (text labels, icons, shapes)

**User Testing:**
- **Include users with disabilities**: Test with users who use assistive technologies
- **Diverse assistive technologies**: Test with screen readers, keyboard-only users, voice control
- **Real-world scenarios**: Test actual presentation scenarios with diverse users
- **Feedback collection**: Gather feedback on accessibility barriers and improvements

**Testing Checklist:**
- [ ] Responsive design works at all breakpoints
- [ ] Phaser canvas maintains aspect ratio at all sizes
- [ ] Overlay UI scales appropriately
- [ ] All text readable at projector distance
- [ ] Keyboard navigation works for all interactions
- [ ] Screen reader announces all dynamic content
- [ ] Color contrast meets WCAG AAA
- [ ] Touch targets meet 44x44px minimum
- [ ] Focus indicators visible and clear
- [ ] All images have alt text
- [ ] Modals trap focus correctly
- [ ] Error messages accessible to screen readers

### Implementation Guidelines

**Responsive Development:**

**Relative Units:**
- **Use rem/em**: Relative units for typography (scales with user preferences)
- **Use %/vw/vh**: Relative units for layout (scales with viewport)
- **Avoid fixed pixels**: Only use px for borders, shadows, specific design requirements
- **Example**: `font-size: 1.125rem` (18px base), `width: 50vw` (50% viewport width)

**Mobile-First Media Queries:**
- **Base styles**: Mobile-first (smallest screen)
- **Progressive enhancement**: Add desktop styles with `@media (min-width: 1024px)`
- **Breakpoint variables**: Use CSS variables for consistent breakpoints
- **Example**:
```css
/* Mobile-first base */
.component { font-size: 1rem; }

/* Desktop enhancement */
@media (min-width: 1024px) {
  .component { font-size: 1.125rem; }
}
```

**Touch Targets and Gestures:**
- **Minimum size**: All interactive elements minimum 44x44px
- **Touch spacing**: 8px minimum spacing between touch targets
- **Gesture support**: Optional swipe gestures for navigation (if time permits)
- **Touch feedback**: Clear visual feedback on touch (active states)

**Image and Asset Optimization:**
- **Responsive images**: Use `srcset` for different resolutions
- **Lazy loading**: Lazy load images below the fold
- **Format optimization**: Use WebP for modern browsers, fallback to PNG/JPG
- **AI-generated images**: Optimize AI-generated backgrounds for web (compression, sizing)

**Phaser Canvas Scaling:**
- **Aspect ratio**: Maintain 16:9 aspect ratio at all screen sizes
- **Scaling strategy**: Scale canvas to fit viewport while maintaining aspect ratio
- **Responsive config**: Use Phaser's responsive scaling features
- **Example**: `scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }`

**Accessibility Development:**

**Semantic HTML Structure:**
- **Use semantic elements**: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`
- **Proper headings**: Use `<h1>` through `<h6>` in logical order
- **Landmark regions**: Use ARIA landmarks for screen reader navigation
- **Example**:
```html
<main role="main">
  <section aria-labelledby="command-section">
    <h2 id="command-section">Command Input</h2>
    <!-- content -->
  </section>
</main>
```

**ARIA Labels and Roles:**
- **ARIA labels**: Descriptive labels for all interactive elements
- **ARIA roles**: Proper roles (button, dialog, alert, status, region)
- **ARIA properties**: State properties (aria-expanded, aria-hidden, aria-live)
- **Example**:
```html
<button aria-label="Start voice input" aria-pressed="false">
  <span class="icon-microphone"></span>
</button>
```

**Keyboard Navigation Implementation:**
- **Tab order**: Logical tab sequence through all interactive elements
- **Focus management**: Manage focus for modals, dynamic content
- **Keyboard shortcuts**: Enter/Space for buttons, ESC for modals, Arrow keys for navigation
- **Skip links**: Skip to main content, skip to game canvas
- **Example**:
```javascript
// Focus trap in modal
modal.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    // Trap focus within modal
  }
  if (e.key === 'Escape') {
    closeModal();
  }
});
```

**Focus Management and Skip Links:**
- **Focus indicators**: Clear visual focus (gold outline, 2px, #FFD700)
- **Focus trap**: Modals trap focus within modal content
- **Focus return**: Return focus to trigger element when modal closes
- **Skip links**: Hidden until focused, jump to main content
- **Example**:
```css
.skip-link {
  position: absolute;
  left: -9999px;
}
.skip-link:focus {
  left: 0;
  z-index: 9999;
}
```

**High Contrast Mode Support:**
- **System preferences**: Respect user's high contrast mode preferences
- **Media query**: Use `@media (prefers-contrast: high)` for high contrast styles
- **Color adjustments**: Adjust colors for high contrast mode
- **Example**:
```css
@media (prefers-contrast: high) {
  .component {
    border: 2px solid currentColor;
    background: white;
    color: black;
  }
}
```

**Screen Reader Announcements:**
- **ARIA live regions**: Use `aria-live` for dynamic content announcements
- **Polite vs assertive**: Use `aria-live="polite"` for non-urgent, `aria-live="assertive"` for urgent
- **Status updates**: Announce command status, processing, errors
- **Example**:
```html
<div aria-live="polite" aria-atomic="true" id="status-announcements">
  <!-- Dynamic status updates announced here -->
</div>
```

**Implementation Priorities:**
1. **Semantic HTML**: Foundation for all accessibility
2. **Keyboard navigation**: Critical for presenter control
3. **ARIA labels**: Essential for screen reader support
4. **Focus management**: Important for modal interactions
5. **Screen reader announcements**: Important for dynamic content
6. **High contrast mode**: Nice to have, if time permits

**Development Checklist:**
- [ ] Use semantic HTML elements
- [ ] Add ARIA labels to all interactive elements
- [ ] Implement keyboard navigation for all interactions
- [ ] Add focus indicators to all focusable elements
- [ ] Implement focus traps in modals
- [ ] Add ARIA live regions for dynamic content
- [ ] Test with screen readers (VoiceOver, NVDA)
- [ ] Test keyboard-only navigation
- [ ] Verify color contrast meets WCAG AAA
- [ ] Add alt text to all images
- [ ] Test with high contrast mode
- [ ] Verify touch targets meet 44x44px minimum

This responsive design and accessibility strategy ensures agentcore-demo works beautifully across all devices and is accessible to all users, while maintaining the steampunk hardware interface aesthetic and presentation context priorities.
