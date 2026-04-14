# Ideas Parking Lot

Quick capture of ideas, considerations, and future improvements. This is a working document for capturing thoughts that pop up during development or planning that need to be addressed later.

## Usage

- Add ideas chronologically under the date they occur
- Tag with relevant epic/story if known
- Move to appropriate story files during implementation
- Review during retrospectives and sprint planning

---

## 2026-02-04

### Strands Framework Mention
**Related to:** Epic 3 - Runtime Component (3-1-runtime-component-demonstration)

**Idea:** Need to mention Strands framework when discussing the Runtime component. While Strands is not a critical part of AgentCore itself, it (or a similar framework) is CRUCIAL for building effective agents. This should be highlighted in the Runtime demonstration to give attendees the full picture.

**Potential actions:**
- Add Strands overview to Runtime teaching moments
- Consider showing how AgentCore Runtime works with frameworks like Strands
- Include in presentation script/talking points

### Interactive Audience Poll
**Related to:** Epic 6 - Presentation Control (6-1-presentation-pace-control)

**Idea:** Add a quick interactive moment where the audience can vote on which component demo to see next. Could use QR code + simple web form or show of hands. Would make the presentation more engaging and let audience prioritize what they're most interested in.

**Potential actions:**
- Create simple polling mechanism (QR code to Google Form?)
- Update scene navigation to support "audience choice" branches
- Add visual indicator in workshop scene showing poll results
- Consider as optional feature for Epic 6 stories

### Missing Projector Sprite in Agent Primer Scene
**Related to:** Epic 7 - Agent Primer Scene (Story 7.3)

**Issue:** The Agent Primer scene shows a projection screen with images BUT the brass steampunk projector sprite itself is not visible on screen. The scene was designed to have a visible projector that the beam comes from, but this was skipped/deferred during Story 7.3 implementation.

**Current Status:**
- ✅ Prototype images exist (not yet copied to project)
- ❌ Asset not in project: `public/images/agent-primer/brass-projector.png`
- ⚠️ Projection beam implemented but DISABLED in config (enabled: false) - waiting for projector asset
- ✅ Config placeholder ready: `agent-primer.json` has projector path/position defined

**Context from Story 7.3:**
- Task 2 (projector sprite) was marked "Skipped - No projector asset provided yet (deferred to future story)"

**Potential actions:**
- Copy prototype projector image to `public/images/agent-primer/brass-projector.png`
- Update config if needed (path, position, scale)
- Enable projector in `agent-primer.json` config
- Enable projection beam (already implemented, just needs projector to point from)
- Test projector activation animation (Story 7.7) with actual sprite
- Possibly relates to Story 8-1 (Agent Primer Visual Enhancements) backlog item

### Improve Transitions Between Slides
**Related to:** General / Scene Navigation (possibly Epic 1 or Epic 6)

**Idea:** Enhance the visual transitions when moving between scenes/slides in the presentation. Current transitions may need polish or more theatrical effects to match the steampunk aesthetic.

**Potential actions:**
- Document current transition behavior
- Identify specific transitions that need improvement
- Consider thematic transitions (mechanical shutters, steam clouds, gear rotations, etc.)
- Evaluate timing and smoothness
- [Expand with specific ideas later]

---

## 2026-02-19

### Admin Menu / Sound Button Issues
**Related to:** General / Scene Navigation / Epic 6

**Issue:** The admin menu needs thorough testing across all scenes. The sound/mute button does not appear to work consistently on every page. Sound state also needs to persist across scene transitions so the presenter doesn't have to re-toggle it each time.

**Potential actions:**
- Test admin menu functionality on every scene (OpeningScene, AboutScene, AgentPrimerScene, WorkshopScene, etc.)
- Debug sound button — identify which scenes it fails on and why (likely the audio context or sound manager reference is lost on scene transitions)
- Persist sound mute/unmute state across scenes (store in StateService or localStorage)
- Ensure admin menu itself renders consistently on all scene types (ConfigurableScene, custom scenes)
- Verify volume levels carry over correctly after scene transitions

---

## 2026-02-27

### BUG: Sound lost when leaving and returning to Scene 1
**Related to:** General / Audio / Scene Navigation

**Issue:** If you leave scene 1 (OpeningScene) and navigate back to it, the sound is gone. Audio does not resume or reinitialize on re-entry.

**Potential actions:**
- Investigate whether the sound manager or audio context is being destroyed on scene shutdown
- Check if `scene.sound` references are cleaned up but not recreated on `create()`
- Ensure background audio and SFX are properly restarted when revisiting a scene
- May relate to the existing admin menu / sound button issue logged on 2026-02-19

---

### Fundamental Agent – Anatomy Mapping
**Related to:** Epic 7 - Agent Primer Scene / General Design System

**Idea:** Establish a consistent body-part-to-component analogy that carries across all slides and scenes. This creates a unified visual language for explaining agent architecture.

**Base Agent Mapping:**

| Body Part | Component | Rationale |
|-----------|-----------|-----------|
| Heart | LLM | Core intelligence; generates reasoning and output |
| Brain | Memory | Holds context, short/long-term state, continuity |
| Genes | Prompt | The blueprint; defines intent, constraints, personality |
| Skeleton | Runtime | Where the agent exists and executes (process, infra) |
| Hands | Tools | How the agent acts on the world (APIs, functions) |
| Nervous System | Framework | Orchestration, routing, coordination between parts |

**AgentCore-Specific Refinements:**

| Body Part | Component | Rationale |
|-----------|-----------|-----------|
| Spine | Gateway | Specialized part of the nervous system; entry/exit point |
| Steampunk Key | Identity | Who the agent acts as/for; unlocks capabilities based on operator |

**Design Principles:**
- Keep one meaning per body part across slides
- Avoid splitting the brain — memory owns it
- AgentCore adds specialization without breaking the base analogy
- Visual clarity > biological perfection

**Potential actions:**
- Update Agent Primer scene component configs to align with this mapping
- Ensure anatomical analogies in `5-agentcore-overview.json` match these conventions
- Create a reference sheet for consistent use across all presentation materials
- Review existing `anatomicalAnalogy` fields on components and reconcile any conflicts

---

## 2026-02-28

### BUG: Cannot click menu in Workshop Scene
**Related to:** General / Scene Navigation / Workshop Scene

**Issue:** The menu is not clickable/responsive in the Workshop scene. Likely an input or depth issue where another element is intercepting clicks above the menu, or the menu's interactive zone is not properly configured for this scene.

**Potential actions:**
- Investigate whether an overlay or high-depth element is blocking input in WorkshopScene
- Check if the menu's `setInteractive()` or hit area is properly set up when entering the Workshop scene
- Verify depth ordering — menu buttons may be behind other game objects
- Test if the issue is specific to WorkshopScene or affects other scenes too

---

## Template for Future Ideas

### [Idea Title]
**Related to:** [Epic/Story ID or "General"]

**Idea:** [Description]

**Potential actions:**
- [Action item 1]
- [Action item 2]
