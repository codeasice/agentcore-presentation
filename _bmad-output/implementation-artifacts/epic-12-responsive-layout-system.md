# Epic 12: Responsive Design-Resolution Layout System

**Epic Goal:** All scenes render correctly across varying screen resolutions and aspect ratios, with layered images maintaining precise alignment during window resize.

**Source:** Architectural analysis of scene rendering inconsistencies across resolutions. Scenes 5 (AgentCoreOverview) and 6 (WorkshopScene) exhibit misaligned overlays when resolution varies; Scene 1 (OpeningScene) letterboxes acceptably but uses a separate coordinate system.

**Core Problem:**
Three conflicting positioning strategies exist:
1. OpeningScene: FIT mode + world coordinate system (works, but isolated)
2. ConfigurableScene backgrounds: COVER mode, centered on camera (repositions on resize)
3. Scene overlays (automaton, sprites, screen, text): Absolute pixel positions from config (NOT updated on resize)

The overlay layer is the root cause — fixed pixel coordinates don't adapt to different screen sizes, causing layered images to drift apart from their backgrounds.

**Solution: Design-Resolution Coordinate System**
- Define a reference resolution (1920x1080) that all config coordinates are authored against
- Compute `fitScale`, `offsetX`, `offsetY` on every create + resize
- Backgrounds use COVER mode (fills viewport, may crop edges)
- Content/overlays use FIT mode with centering offset (always visible, proportionally positioned)
- UI elements remain edge-anchored (existing behavior)
- At 1920x1080, output is pixel-identical to current behavior (zero visual regression at design resolution)

---

## Story 12-1: Core Layout System in ConfigurableScene

**Priority:** 0 (All other stories depend on this)

**Story:**
As a developer, I need a unified design-resolution coordinate system in ConfigurableScene, so that all scenes have consistent, resolution-independent positioning for backgrounds, content overlays, and UI elements.

**Context:**
- ConfigurableScene is the base class for 9 scenes (AboutScene, AgentPrimerScene, VisionScene, AgentCoreOverviewScene, WorkshopScene, WorldScene, ConclusionScene, UtopiaScene, and others)
- Currently, backgrounds reposition on resize but overlay content does not
- Need a system where config coordinates (authored at 1920x1080) automatically map to any screen size
- Three pure ConfigurableScene scenes (WorldScene, ConclusionScene, UtopiaScene) should work without any scene-level changes after this lands

**Acceptance Criteria:**
- [ ] `designWidth` and `designHeight` properties configurable per scene (default 1920x1080)
- [ ] `updateLayoutMetrics()` computes `fitScale`, `offsetX`, `offsetY`, `coverScale` from current screen size and design resolution
- [ ] `designToScreen(designX, designY)` converts design-space coordinates to screen-space coordinates
- [ ] `designScaleToScreen(designScale)` converts design-space scale to screen-space scale
- [ ] Layout metrics recomputed on create and on every resize event
- [ ] Background image uses COVER mode with `coverScale` (existing behavior preserved)
- [ ] Text elements from scene config positioned via design-space coordinates
- [ ] `handleResizeConfigurable()` calls `repositionContent()` — a no-op hook that subclasses override
- [ ] Existing scenes render correctly at 1920x1080 (no visual regression at design resolution)
- [ ] Pure ConfigurableScene scenes (WorldScene, ConclusionScene, UtopiaScene) render correctly at 1280x720, 2560x1440, and 3440x1440 without scene-level changes
- [ ] UI elements (nav menu, settings menu) remain edge-anchored (no change to existing behavior)

**Technical Notes:**
- Layout math added to ConfigurableScene; subclasses inherit automatically
- `fitScale = Math.min(screenW / designWidth, screenH / designHeight)`
- `offsetX = (screenW - designWidth * fitScale) / 2`
- `offsetY = (screenH - designHeight * fitScale) / 2`
- `coverScale = Math.max(screenW / designWidth, screenH / designHeight)`
- At design resolution (1920x1080): `fitScale = 1.0`, `offsetX = 0`, `offsetY = 0` — pixel-identical output
- `repositionContent()` is the subclass hook; ConfigurableScene's default implementation repositions config-driven text elements
- Consider whether `addBackgroundImage()` should use `coverScale` directly instead of recomputing Math.max each time
- Do NOT change OpeningScene's existing world-coordinate system in this story

**Dependencies:** None

**Estimated Effort:** 4-6 hours

---

## Story 12-2: Migrate AgentCoreOverviewScene

**Priority:** 0 (Most complex scene — validates the layout system)

**Story:**
As a presenter, I need the AgentCore Overview scene to render correctly at any resolution, with all layered elements (workshop background, projection screen, automaton diagrams, component sprites, connection lines, text blurbs, technical notations) maintaining their spatial relationships when I resize the window or present on different displays.

**Context:**
- AgentCoreOverviewScene has the most layered content of any scene
- Currently uses absolute pixel positions from config for all overlays
- Workshop background stretches via `setDisplaySize()` but overlays stay at fixed positions
- This is the hardest scene to migrate — if this works, the pattern is proven
- All overlay coordinates in the scene config are already authored for ~1920x1080

**Acceptance Criteria:**
- [ ] Workshop background fills viewport (COVER mode, existing behavior)
- [ ] Projection screen positioned via `designToScreen()` using config's x/y values
- [ ] Projection screen scale converted via `designScaleToScreen()`
- [ ] Automaton diagrams (intact + cross-section) positioned via `designToScreen()`
- [ ] Blueprint overlay positioned and scaled via layout system
- [ ] All component sprites (`anatomicalX`/`anatomicalY` from config) converted through `designToScreen()`
- [ ] Component sprite scales converted via `designScaleToScreen()`
- [ ] Connection lines (side panel, leader, probe) endpoints converted through `designToScreen()`
- [ ] Connection lines redrawn on resize (not just repositioned — they use graphics paths)
- [ ] Text blurb container positioned via `designToScreen()` with screen-bounds clamping
- [ ] Pointer line (bezier curve) redrawn on resize
- [ ] Title block positioned via `designToScreen()` (or anchored to bottom-right with design-space offsets)
- [ ] Technical notations (dimension markers) recalculated from automaton bounds on resize
- [ ] `repositionContent()` override handles all of the above
- [ ] Entrance animations (screen descent, saw blade, automaton reveal) use design coords for start/end positions
- [ ] Renders correctly at: 1920x1080, 2560x1440, 1280x720, 3440x1440 (21:9 ultrawide), 1024x768 (4:3)
- [ ] Window resize mid-scene maintains alignment between all layers
- [ ] No visual regression at 1920x1080

**Technical Notes:**
- Override `repositionContent()` to reposition all custom elements
- Graphics objects (connection lines, beam, dimension markers) need to be cleared and redrawn, not just repositioned
- Consider storing design-space positions alongside screen-space positions for efficient redraws
- Entrance animation targets (screen descent startY/endY, saw blade path) should use `designToScreen()` at animation start
- Title block and technical notations may need to reference automaton bounds after repositioning
- Component highlight tweens should use screen-space positions (computed from design coords at tween creation time)

**Dependencies:**
- Story 12-1 (requires layout system in ConfigurableScene)

**Estimated Effort:** 8-12 hours

---

## Story 12-3: Migrate AgentPrimerScene

**Priority:** 1

**Story:**
As a presenter, I need the Agent Primer scene to render correctly at any resolution, with all layered workshop elements maintaining alignment across different displays.

**Context:**
- AgentPrimerScene has nearly identical structure to AgentCoreOverviewScene (workshop background, projection screen, automaton diagrams, component sprites, connection lines, text blurbs, technical notations)
- Patterns established in Story 12-2 should transfer directly
- If significant code duplication exists between AgentPrimerScene and AgentCoreOverviewScene after migration, consider extracting a shared base class or mixin (but don't force it if overlap is superficial)

**Acceptance Criteria:**
- [ ] Workshop background fills viewport (COVER mode)
- [ ] Projection screen, automaton diagrams, blueprint overlay positioned via `designToScreen()`
- [ ] All component sprites positioned and scaled via layout system
- [ ] Connection lines, leader lines, probe lines redrawn on resize
- [ ] Text blurb, pointer line, title block, technical notations repositioned on resize
- [ ] Entrance animations (screen descent, saw blade, front half falling, automaton reveal) use design coords
- [ ] Saw blade animation path scales with layout metrics
- [ ] `repositionContent()` override handles all scene-specific elements
- [ ] Renders correctly at: 1920x1080, 2560x1440, 1280x720, 3440x1440, 1024x768
- [ ] Window resize mid-scene maintains alignment between all layers
- [ ] No visual regression at 1920x1080

**Technical Notes:**
- Follow patterns from Story 12-2
- If extracting shared code, create a mixin or intermediate class (e.g., WorkshopLayoutMixin) rather than deepening the inheritance chain further
- AgentPrimerScene has entrance animations that AgentCoreOverviewScene skips — ensure animation positions are computed from design coords at animation start time

**Dependencies:**
- Story 12-1 (requires layout system)
- Story 12-2 (benefits from established patterns, not a hard dependency)

**Estimated Effort:** 6-8 hours

---

## Story 12-4: Migrate VisionScene

**Priority:** 1

**Story:**
As a presenter, I need the Vision scene to render correctly at any resolution, with the device frame, disk images, viewfinder, lens, printer, and robot hand all maintaining their spatial relationships across different displays.

**Context:**
- VisionScene has a different layout pattern than the workshop scenes — device-centric with mechanical sub-elements
- Already supports keyword positioning (`left`, `right`, `top`, `bottom`) for some elements — this may need to coexist with the design-resolution system
- Multiple mask/crop operations that may need position updates on resize

**Acceptance Criteria:**
- [ ] Background image fills viewport (COVER mode, existing behavior)
- [ ] Device frame positioned and scaled via `designToScreen()` / `designScaleToScreen()`
- [ ] Disk images positioned via layout system
- [ ] Viewfinder, lens, selected image positioned via layout system
- [ ] Paper printer container and masks positioned via layout system
- [ ] Robot hand positioned via layout system
- [ ] Keyword positioning (`left`, `right`, etc.) works correctly with design-resolution offsets
- [ ] `repositionContent()` override handles all scene-specific elements
- [ ] Renders correctly at: 1920x1080, 2560x1440, 1280x720, 3440x1440, 1024x768
- [ ] Window resize mid-scene maintains alignment between all layers
- [ ] No visual regression at 1920x1080

**Technical Notes:**
- Keyword positioning can be implemented as design-space constants (e.g., `left` = designWidth * 0.15)
- Masks may need to be recreated on resize rather than just repositioned
- Device frame sub-elements have relative positioning — convert the device frame origin via `designToScreen()`, then apply relative offsets scaled by `fitScale`

**Dependencies:**
- Story 12-1 (requires layout system)

**Estimated Effort:** 6-8 hours

---

## Story 12-5: Migrate Simple Scenes

**Priority:** 2

**Story:**
As a developer, I need the remaining scenes with custom positioning (WorkshopScene, AboutScene, StartScene, ScenePickerScene) to use the design-resolution layout system, so that all scenes behave consistently across resolutions.

**Context:**
- These scenes each have a small number of custom-positioned elements
- WorkshopScene: character sprite positioning
- AboutScene: balloon, Cody sprite, automaton, wooden sign panels, string lines
- StartScene: loading image, button, instructional text
- ScenePickerScene: title, scene item grid, close button, instructions
- AboutScene is the most involved of this batch; the others are straightforward

**Acceptance Criteria:**
- [ ] WorkshopScene character position uses `designToScreen()` and scale uses `designScaleToScreen()`
- [ ] AboutScene overlay elements (balloon, Cody sprite, automaton, sign panels, string lines) positioned via design coords
- [ ] AboutScene sign fold-down animations use design-space start/end positions
- [ ] StartScene button, loading image, and text positioned via design coords
- [ ] ScenePickerScene menu items, title, and close button positioned via design coords
- [ ] All four scenes implement `repositionContent()` override
- [ ] All four scenes render correctly at 1920x1080, 1280x720, and 3440x1440
- [ ] No visual regression at 1920x1080

**Technical Notes:**
- These can likely be done in a single pass
- AboutScene's sequential sign animation positions should use design coords computed at animation start time
- ScenePickerScene extends BaseScene, not ConfigurableScene — may need the layout helpers added to BaseScene, or simply compute layout metrics locally since it's a simple UI scene
- StartScene also extends BaseScene — same consideration

**Dependencies:**
- Story 12-1 (requires layout system)

**Estimated Effort:** 4-6 hours

---

## Story 12-6: Align OpeningScene (Optional)

**Priority:** 3 (Consistency/maintainability, not a bug fix)

**Story:**
As a developer, I want to evaluate whether OpeningScene's existing world-coordinate system should be migrated to the shared design-resolution system, or documented as a deliberate exception.

**Context:**
- OpeningScene already has a working world-coordinate system with its own resize handler
- It uses FIT mode (Math.min) which produces letterbox bars — this may be the desired behavior for the parallax scene
- Migrating would give a single coordinate system across all scenes but adds risk to a working scene
- Not migrating means two coordinate systems coexist — acceptable if documented

**Acceptance Criteria:**
- [ ] Decision documented: migrate or keep separate (with rationale)
- [ ] If migrated: parallax layers use design-resolution system, letterbox behavior preserved
- [ ] If migrated: all parallax elements (balloon, city, smoke, foreground) reposition correctly
- [ ] If kept: document in code comments and development guide why two systems coexist
- [ ] No visual regression at 1920x1080 regardless of decision

**Technical Notes:**
- OpeningScene's world coordinate system is essentially a design-resolution system already — `worldWidth`/`worldHeight` serve the same role as `designWidth`/`designHeight`, and `worldScale` is equivalent to `fitScale`
- The main difference is that OpeningScene derives its design dimensions from the background image size, not a fixed constant
- If migrating, the simplest path is to make OpeningScene's `worldWidth`/`worldHeight` feed into the shared layout system
- Recommend deferring this story unless the letterbox bars are a problem

**Dependencies:**
- Story 12-1 (requires layout system to exist for comparison)

**Estimated Effort:** 2-4 hours (mostly analysis; implementation is small if migrating)

---

## Epic Success Criteria

When this epic is complete:
- [ ] All ConfigurableScene-based scenes render correctly at 1920x1080, 2560x1440, 1280x720, 3440x1440 (ultrawide), and 1024x768 (4:3)
- [ ] Window resize at any point during any scene maintains layer alignment
- [ ] Backgrounds fill the viewport (no black bars behind content)
- [ ] Content is proportionally scaled and centered within the viewport
- [ ] No visual regression at the design resolution (1920x1080)
- [ ] Scene config files require no coordinate changes (existing values become design-space coordinates)
- [ ] Layout system is documented in development guide

---

## Dependency Graph

```
Story 12-1 (Core Layout System)
  ├── Story 12-2 (AgentCoreOverviewScene) ← validates the system
  ├── Story 12-3 (AgentPrimerScene) ← benefits from 12-2 patterns
  ├── Story 12-4 (VisionScene)
  ├── Story 12-5 (Simple Scenes batch)
  └── Story 12-6 (OpeningScene, optional)
```

Stories 12-2 through 12-5 are independent of each other after 12-1 lands. Recommend completing 12-2 first to validate the system before applying to other scenes.

---

## Timeline Estimate

- **Story 12-1:** 1 day (core layout system)
- **Story 12-2:** 1-2 days (AgentCoreOverviewScene, most complex)
- **Story 12-3:** 1 day (AgentPrimerScene, similar patterns)
- **Story 12-4:** 1 day (VisionScene)
- **Story 12-5:** 0.5-1 day (simple scenes batch)
- **Story 12-6:** 0.5 day (optional, mostly analysis)

**Total: 4-6 days** for Stories 12-1 through 12-5 (core deliverable)
