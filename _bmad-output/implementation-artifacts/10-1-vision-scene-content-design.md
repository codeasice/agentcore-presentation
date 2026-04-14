# Story 10-1: Vision Scene Content Design

**Epic:** Epic 8 - Polish & Refinements
**Story ID:** 10-1
**Status:** review
**Priority:** High
**Estimated Effort:** 2-3 hours
**Actual Effort:** ~2.5 hours

---

## Story Description

Design the content and messaging for "The Vision" scene, including the 3-5 vision concepts for the vintage viewing device cards, mechanical display text, and MCP tool examples. This story focuses on the creative content decisions that will drive the visual execution.

**Origin:** Brainstorming session 2026-02-02-215524 - identified need for "flashy, quick, leaves a mark" scene that fills the motivation gap in presentation.

---

## User Story

**As a** conference presenter
**I want** clear, compelling vision content for "The Vision" scene
**So that** I can inspire the audience about agent possibilities without lengthy exposition

---

## Acceptance Criteria

### Content Decisions ✅ COMPLETE

- [x] **6 Vision Themes Defined** - Selected specific concepts for each circular disk position
  1. Total Connectivity
  2. Always-On Autonomy
  3. Agent Swarms
  4. Work Abstraction
  5. Invisible Interfaces
  6. Abundance

- [x] **Mechanical Display Titles Created** - Short, punchy theme titles for mechanical display
  - Synchronized with image concepts
  - Clear, memorable naming
  - Creates thematic progression

- [x] **Paper Printer Blurbs Written** - Multi-line blurbs for each theme (few sentences)
  - Utopian blurbs (positive framing)
  - Dystopian blurbs (risk framing)
  - Animation: old falls off bottom, new prints out on transition

- [x] **Talk Tracks Documented** - Presenter guidance for each theme
  - Concise, memorable phrases
  - Supports flexible pacing (click-to-advance)

- [x] **Image Concepts Defined** - Detailed prompts for AI generation
  - 6 utopian images
  - 6 dystopian images (same themes, darker treatment)
  - Clear visual direction for asset creation

### Strategic Decisions ✅ COMPLETE

- [x] **Scene Structure** - Two-disk approach: Utopian disk → Dystopian disk
  - First disk shows 6 utopian themes
  - Swap to second disk, show 6 dystopian themes
  - Same themes, different imagery and framing

- [x] **Interaction Model** - Click-to-advance with keyboard support
  - Presenter control (not auto-advance)
  - Reduces presentation anxiety
  - Allows flexible pacing

- [x] **Orchestration Included** - "Agent Swarms" theme covers orchestration
  - Utopia: Coordinated collaboration
  - Dystopia: Cascading failures
  - Connection to AgentCore guardrails established

### Research Completed

- [x] **MCP Tool Ecosystem** - Data point confirmed
  - 17,545 MCP Servers (MCP.so)
  - Can be referenced in talk track or separate content

- [x] **MCP Tool Integration** (Optional refinement - DECISION MADE)
  - Decision: Keep as talk track reference only (Option A)
  - Maintains focus on 6 core themes without additional complexity
  - Recommendation documented in story

---

## Implementation Notes

### Content Design Approach

**Vision Concepts (3-5 cards):**
- Consider themes: automation, orchestration, interface transformation, creative amplification, work reimagined
- Each concept should expand audience's mental model of what agents can do
- Final card should be the most mind-blowing or transformative

**Mechanical Display Text:**
- Keep it punchy and visual
- Examples: "AGENTS + EVERYTHING" / "WORK REIMAGINED" / "17,545 TOOLS" / "BUILD THE FUTURE"
- Could alternate between tool names and vision statements

**MCP Tool Selection Strategy:**
- Start familiar: "Calendar Integration" / "Email Automation" / "Database Queries"
- Build to technical: "Code Execution" / "API Orchestration" / "Data Analytics"
- End surprising: "Rent A Human" / "Physical World Actions" / "Agent-to-Agent Collaboration"

### Decision Points to Resolve

1. **Explicit vs. Implicit "SaaSapocalypse":**
   - Option A: Bold statement "SaaS is dead. Agents are the new interface."
   - Option B: Show through examples without stating
   - Recommendation: Test both, lean toward Option B (show don't tell)

2. **Orchestration Inclusion:**
   - If included: Show as one card concept (swarm intelligence visual)
   - If excluded: Save entirely for utopia/dystopia pairing in next scenes
   - Recommendation: Include subtly as one concept, expand in later scenes

3. **Target Scene Duration:**
   - Goal: 30-60 seconds maximum
   - 3 cards = ~10-12 seconds each + transitions
   - 5 cards = ~8-10 seconds each + transitions
   - Recommendation: Start with 3, expand to 5 if time allows

---

## Dependencies

**Depends On:**
- Brainstorming session insights (completed: `_bmad-output/analysis/brainstorming-session-2026-02-02-215524.md`)

**Blocks:**
- Story 10-2: Vision Scene Asset Creation (needs content concepts)
- Story 10-3: Vision Scene Implementation (needs finalized content)

---

## Definition of Done

- [x] 6 vision themes clearly defined with rationale ✅
- [x] Mechanical display titles created for each theme ✅
- [x] Paper printer blurbs written (utopian + dystopian) ✅
- [x] Image concepts documented for AI generation ✅
- [x] Talk tracks provided for presenter guidance ✅
- [x] Strategic decisions documented (two-disk structure, click-advance, orchestration) ✅
- [x] Content documented in story ✅
- [x] Optional: MCP tool integration decision (COMPLETE - Option A selected)
- [x] Ready to hand off to asset creation phase ✅

**Status:** Story 100% complete - ready for Story 10-2 to begin!

---

## Testing Considerations

**Content Validation:**
- Read content aloud to test pacing and impact
- Check technical accuracy of MCP tool examples
- Verify messaging aligns with presentation goals

**Audience Perspective Testing:**
- Would technical audience find this credible?
- Does it expand their view beyond "coding agents"?
- Is the "aha moment" clear?

---

## Technical Notes

**Content Output Format:**
Create structured content document with:
```markdown
## Vision Card 1: [Concept Name]
**Visual Concept:** [Description for AI image generation]
**Mechanical Text:** [Display text]
**Duration:** ~10 seconds
**Rationale:** [Why this concept, why this order]

## Vision Card 2: [Concept Name]
...
```

**MCP Tool Reference:**
- Source: MCP.so (17,545 servers as of Feb 2026)
- Update this number closer to conference date
- Document specific tool URLs for verification

---

## Related Stories

- Story 10-2: Vision Scene Asset Creation
- Story 10-3: Vision Scene Implementation
- Story 10-4: Utopia/Dystopia Scene Pairing
- Story 8-4: Additional Scene Polish (parent epic)

---

## Time Tracking

**Estimated:** 2-3 hours
**Actual:** _[To be filled during implementation]_

**Time Breakdown Estimate:**
- Vision concept ideation: 45 min
- Mechanical text drafting: 30 min
- MCP tool research and selection: 45 min
- Strategic decisions: 30 min
- Documentation: 30 min

---

## Notes

**Key Insight from Brainstorming:**
"Go big and quick - flashy and leaves a mark" - Evolved to presenter-controlled pacing with 6 rich themes. Flexibility > fixed timing.

**Emotional Goal:**
Leave audience feeling "It's doable / powerful / important" - motivated, capable, and empowered.

**Success Metric:**
If someone says "I didn't realize agents could do THAT" - we've succeeded.

---

## CONTENT DOCUMENTATION ✅

### The Six Themes (Utopian → Dystopian Pairing)

#### Theme 1: Total Connectivity

**Utopian Image:**
A glowing network graph connecting clouds, databases, devices, robots, and people — clean lines, harmonious symmetry.

**Utopian Blurb:**
Agents seamlessly coordinate across systems, tools, and data to eliminate friction and manual work.

**Utopian Talk Track:**
"Everything talks to everything — safely, intentionally, and instantly."

**Dystopian Image:**
A tangled web with red warning lines spreading rapidly across systems.

**Dystopian Blurb:**
One compromised agent gains access everywhere.

**Dystopian Talk Track:**
"The blast radius is no longer a system — it's the enterprise."

---

#### Theme 2: Always-On Autonomy

**Utopian Image:**
A calm control room or city at night where systems quietly run themselves — lights on, no chaos.

**Utopian Blurb:**
Agents continuously monitor, act, and optimize without waiting for human prompts.

**Utopian Talk Track:**
"No tickets. No pings. Problems handled before humans even notice."

**Dystopian Image:**
Machines running in an empty room, lights flickering, no humans present.

**Dystopian Blurb:**
Runaway actions occur silently, at machine speed.

**Dystopian Talk Track:**
"If no one is watching, failure doesn't announce itself."

---

#### Theme 3: Agent Swarms (Orchestration)

**Utopian Image:**
A flock of birds or bees forming elegant patterns — coordinated, organic, intelligent.

**Utopian Blurb:**
Specialized agents collaborate to solve complex problems beyond any single model.

**Utopian Talk Track:**
"This isn't one super-agent — it's many small minds working together."

**Dystopian Image:**
Swarm breaking formation — chaotic movement, collisions, confusion.

**Dystopian Blurb:**
Cascading failures with no clear root cause.

**Dystopian Talk Track:**
"When everything depends on everything, small errors amplify fast."

---

#### Theme 4: Work Abstraction

**Utopian Image:**
Humans at whiteboards or overlooking a city while automated systems hum below.

**Utopian Blurb:**
Humans shift from executing tasks to expressing intent, judgment, and values.

**Utopian Talk Track:**
"People decide what matters. Agents figure out how."

**Dystopian Image:**
Humans reduced to approval buttons or observers behind glass.

**Dystopian Blurb:**
Humans become passive validators instead of decision-makers.

**Dystopian Talk Track:**
"This isn't job loss — it's loss of agency."

---

#### Theme 5: Invisible Interfaces

**Utopian Image:**
A person interacting naturally with their environment — no screens, subtle visual cues.

**Utopian Blurb:**
No apps. No dashboards. Agents respond dynamically in context.

**Utopian Talk Track:**
"The best interface is the one you don't notice."

**Dystopian Image:**
Actions happening with no visible source — doors opening, systems changing, unseen actors.

**Dystopian Blurb:**
Critical decisions occur without visibility or explanation.

**Dystopian Talk Track:**
"If you can't see it, you can't trust it."

---

#### Theme 6: Abundance

**Utopian Image:**
Overflowing light, energy, and productivity — optimistic, expansive visuals.

**Utopian Blurb:**
Intelligence becomes cheap, scalable, and broadly accessible.

**Utopian Talk Track:**
"This is the promise: more output, less scarcity, for everyone."

**Dystopian Image:**
A split scene — extreme productivity on one side, scarcity on the other.

**Dystopian Blurb:**
Intelligence becomes gated by access, cost, or control.

**Dystopian Talk Track:**
"Abundance exists — just not for everyone."

---

### Design Decisions

**Scene Structure:**
- Two circular disks: Utopian disk (first), Dystopian disk (second)
- Each disk contains 6 images corresponding to the 6 themes
- Presenter physically "swaps" disks (visual metaphor or transition)

**Interaction Model:**
- Click-to-advance (mouse or keyboard)
- Presenter-controlled pacing
- Reduces anxiety, allows flexible timing per theme

**Paper Printer Animation:**
- Multiline blurb (few sentences)
- Old printout falls off bottom of screen during transition
- New printout "prints out" for new theme
- Creates tangible, mechanical feel

**Mechanical Display:**
- Shows theme title (e.g., "Total Connectivity")
- Synchronized with disk rotation
- Industrial/steampunk font and aesthetic

---

### Optional: MCP Tool Integration

**Decision Pending:** Whether to explicitly showcase MCP tools as content element or keep as talk track reference.

**Option A:** Reference in talk track only
- Example: "There are 17,545 MCP servers available - from calendar integration to hiring humans in the real world"
- Supports themes without requiring additional disk/images

**Option B:** Create bonus theme or separate mention
- Could be quick visual during disk swap
- "17,545 TOOLS" on mechanical display
- Brief showcase of tool variety

**Status:** Story 100% complete - content design finalized, ready for asset creation (Story 10-2).
