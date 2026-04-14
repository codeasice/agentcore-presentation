# Epic List

### Epic 1: Foundation & AgentCore Connection

**Epic Goal:** Presenter can start the presentation, see all presentation scenes rendered smoothly, and the system successfully connects to AgentCore runtime with authentication and session management.

**User Outcome:** The presentation infrastructure is operational with AgentCore connectivity established, enabling all subsequent interactive features.

**FRs covered:** FR3, FR6, FR21, FR22, FR27, FR28, FR30, FR31, FR32, FR33, FR34, FR35, FR37, FR38, FR43, FR56, FR57, FR58, FR59, FR60, FR62, FR63

**Key Capabilities:**
- Presentation startup and scene navigation
- All visual scenes (intro, utopia, problem, workshop) rendered with smooth transitions
- AgentCore runtime connection with authentication
- Session state management
- Component configuration and enable/disable capabilities

**Dependencies:** None - This is the foundation epic that enables all others.

---

### Epic 8: Polish & Refinements

**Epic Goal:** All scenes, assets, and interactions are polished to professional quality with refined animations, high-quality assets, and attention to visual details.

**User Outcome:** The presentation delivers a highly polished, visually impressive experience that reinforces the professional quality of the AgentCore platform.

**FRs covered:** No specific FRs - Quality improvements across all implemented features

**Key Capabilities:**
- Enhanced animation details (projector mechanics, saw blade effects, sparks)
- High-quality asset refinements (image cleanup, resolution upgrades)
- Component display optimizations (scaling, highlighting, positioning)
- Scene-specific visual polish across all scenes

**Dependencies:** Requires Epic 1-7 stories to be substantially complete before polish work begins.

---

### Epic 10: Vision Scene - Motivation & Inspiration

**Epic Goal:** Create and integrate "The Vision" scene that provides motivation and inspiration about agent possibilities, filling the strategic gap between technical mechanics and practical implementation.

**User Outcome:** Technical audience leaves inspired and motivated with expanded mental models of what agents can do, positioned with "It's doable / powerful / important" mindset before entering workshop section.

**Origin:** Brainstorming session 2026-02-02-215524 identified strategic gap in presentation flow - other scenes cover HOW (mechanics) but this scene covers WHY (motivation).

**Key Capabilities:**
- Vintage viewing device visual metaphor (old tech viewing new futures)
- 3-5 vision concept cards showing agent possibilities for work
- Mechanical text display synchronized with card rotation
- Quick, flashy execution (30-60 seconds) that "leaves a mark"
- Utopia/dystopia pairing with "What Could Go Wrong" scene for credibility
- Reference to 17,545 MCP Servers demonstrating ecosystem scale

**Strategic Value:**
- Fills the WHY gap (motivation) vs. other scenes' focus on WHAT/HOW (capability)
- Expands narrow view of "agents = coding tools" to broader possibilities
- Establishes presenter credibility by pairing vision with risks
- Natural segway into AgentCore value proposition (solutions to identified risks)

**Dependencies:**
- Epic 1 (scene navigation infrastructure)
- Epic 8 (polish standards and patterns)

**Stories:**
- Story 10-1: Vision Scene Content Design (2-3 hours)
- Story 10-2: Vision Scene Asset Creation (3-4 hours)
- Story 10-3: Vision Scene Implementation (3-4 hours)
- Story 10-4: Utopia/Dystopia Scene Pairing (2-3 hours)
- Story 10-5: Vision Scene Enhanced Animation Sequence (16-22 hours)

**Total Estimated Effort:** 26-36 hours

---

### Epic 12: Responsive Design-Resolution Layout System

**Epic Goal:** All scenes render correctly across varying screen resolutions and aspect ratios, with layered images maintaining precise alignment during window resize.

**User Outcome:** The presentation works seamlessly on any display — projectors, ultrawide monitors, laptops, and 4:3 screens — without misaligned overlays or broken layouts.

**FRs covered:** Cross-cutting quality/reliability concern affecting all visual scenes

**Key Capabilities:**
- Unified design-resolution coordinate system (1920x1080 reference)
- Backgrounds fill viewport (COVER mode), content proportionally scaled (FIT mode with centering)
- All layered images maintain spatial relationships across resolutions
- Window resize mid-scene maintains alignment between all layers
- Scene config coordinates require no changes (existing values become design-space coordinates)

**Dependencies:**
- None (can be started at any time; benefits all other epics)

**Stories:**
- Story 12-1: Core Layout System in ConfigurableScene (4-6 hours)
- Story 12-2: Migrate AgentCoreOverviewScene (8-12 hours)
- Story 12-3: Migrate AgentPrimerScene (6-8 hours)
- Story 12-4: Migrate VisionScene (6-8 hours)
- Story 12-5: Migrate Simple Scenes (4-6 hours)
- Story 12-6: Align OpeningScene - Optional (2-4 hours)

**Total Estimated Effort:** 30-44 hours

