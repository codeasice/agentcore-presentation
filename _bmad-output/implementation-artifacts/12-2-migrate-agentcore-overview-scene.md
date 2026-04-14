# Story 12.2: Migrate AgentCoreOverviewScene to Design-Resolution Layout

Status: review

## Story

As a presenter,
I want the AgentCore Overview scene to render correctly at any resolution,
so that all layered elements maintain their spatial relationships when I resize the window or present on different displays.

## Acceptance Criteria

1. Workshop background fills viewport (COVER mode, existing behavior)
2. Projection screen positioned via `designToScreen()` using config x/y values
3. Projection screen scale converted via `designScaleToScreen()`
4. Automaton diagrams (intact + cross-section) positioned via `designToScreen()`
5. Blueprint overlay positioned and scaled via layout system
6. All component sprites (`anatomicalX`/`anatomicalY` from config) converted through `designToScreen()`
7. Component sprite scales converted via `designScaleToScreen()`
8. Connection lines (side panel, leader, probe) endpoints converted through `designToScreen()`
9. Connection lines redrawn on resize (not just repositioned — they use graphics paths)
10. Text blurb container positioned via `designToScreen()` with screen-bounds clamping
11. Pointer line (bezier curve) redrawn on resize
12. Title block positioned via `designToScreen()`
13. Technical notations recalculated from automaton bounds on resize
14. `repositionContent()` override handles all of the above
15. Entrance animations use design coords for start/end positions
16. Renders correctly at: 1920x1080, 2560x1440, 1280x720, 3440x1440 (21:9), 1024x768 (4:3)
17. Window resize mid-scene maintains alignment between all layers
18. No visual regression at 1920x1080

## Tasks / Subtasks

- [x] Task 1: Convert workshop background to use layout system (AC: #1)
  - [x] 1.1 In `createWorkshopEnvironment()`, keep `setDisplaySize(viewportWidth, viewportHeight)` for background — this IS the COVER behavior. No change needed for the background itself.
  - [x] 1.2 Verify background still fills viewport after Story 12-1's layout changes are in place

- [x] Task 2: Convert projection screen to design-space coords (AC: #2, #3)
  - [x] 2.1 In `createWorkshopEnvironment()`, replace `this.cameras.main.width / 2` with `this.designToScreen(config x, config y)` for projection screen position
  - [x] 2.2 Replace `screenConfig.scale || 0.7` with `this.designScaleToScreen(screenConfig.scale || 0.7)`
  - [x] 2.3 Store design-space position on the object: `this.projectionScreen._designX`, `_designY`, `_designScale`

- [x] Task 3: Convert automaton diagrams to design-space coords (AC: #4, #5)
  - [x] 3.1 In `createAutomatonDiagrams()`, replace `this.cameras.main.width / 2` centerX with `this.designToScreen()` using config coords
  - [x] 3.2 Convert intact automaton scale via `designScaleToScreen()`
  - [x] 3.3 Convert cross-section automaton scale via `designScaleToScreen()`
  - [x] 3.4 Convert blueprint overlay position and scale via layout system
  - [x] 3.5 Store `_designX`, `_designY`, `_designScale` on each object for resize

- [x] Task 4: Convert component sprites to design-space coords (AC: #6, #7)
  - [x] 4.1 In `createComponentSprites()`, convert `component.anatomicalX`/`anatomicalY` through `designToScreen()` for sprite position
  - [x] 4.2 Convert `component.anatomicalScale` through `designScaleToScreen()` for sprite scale
  - [x] 4.3 Store original design-space coords on sprite: `sprite._designX = component.anatomicalX`, etc.

- [x] Task 5: Convert connection lines to design-space coords (AC: #8, #9)
  - [x] 5.1 In `createSidePanelConnectionLine()`, convert all start/end coords through `designToScreen()`
  - [x] 5.2 In `createPolicyCalloutLeaderLine()`, convert calloutX/Y and neckX/Y through `designToScreen()`
  - [x] 5.3 In `createProbeLines()`, convert all probe start/end coords through `designToScreen()`
  - [x] 5.4 Create helper `redrawConnectionLines()` that clears and redraws ALL connection line graphics using stored design coords
  - [x] 5.5 Side panel labels: convert position through `designToScreen()`, store design coords

- [x] Task 6: Convert text blurb positioning (AC: #10, #11)
  - [x] 6.1 In `positionTextBlurb()`, convert blurbX/blurbY (or computed position) through `designToScreen()` before screen-bounds clamping
  - [x] 6.2 In `drawPointerLine()`, use design-space component positions converted to screen-space at draw time
  - [x] 6.3 Create helper `redrawPointerLine()` for resize that redraws the bezier from current positions

- [x] Task 7: Convert title block and technical notations (AC: #12, #13)
  - [x] 7.1 In `createTitleBlock()`, convert x/y from config through `designToScreen()`
  - [x] 7.2 Scale title block text sizes via `designScaleToScreen()` (or keep fixed if legibility is more important)
  - [x] 7.3 In `createTechnicalNotations()`, positions are derived from `automatonIntact.getBounds()` — after repositioning automaton, notations will auto-derive correct bounds
  - [x] 7.4 Create helper `redrawTechnicalNotations()` that destroys and recreates notations container from current automaton bounds

- [x] Task 8: Implement `repositionContent()` override (AC: #14, #17)
  - [x] 8.1 Override `repositionContent()` in AgentCoreOverviewScene
  - [x] 8.2 Reposition workshop background: `setDisplaySize(viewportWidth, viewportHeight)`
  - [x] 8.3 Reposition projection screen via stored `_designX`/`_designY`/`_designScale`
  - [x] 8.4 Reposition automaton images via stored design coords
  - [x] 8.5 Reposition blueprint overlay via stored design coords
  - [x] 8.6 Reposition all component sprites via stored design coords
  - [x] 8.7 Call `redrawConnectionLines()` to clear and redraw all graphics-based lines
  - [x] 8.8 Reposition title block container via stored design coords
  - [x] 8.9 Call `redrawTechnicalNotations()` to recreate notation graphics from new automaton bounds
  - [x] 8.10 If text blurb is visible, reposition via `positionTextBlurb()` and call `redrawPointerLine()`

- [x] Task 9: Convert entrance animations (AC: #15)
  - [x] 9.1 In `animateScreenDescent()`, convert `startY` and final `y` through `designToScreen()` at animation start
  - [x] 9.2 In `animateSawBladeCut()`, convert start position and end position through design coords
  - [x] 9.3 In `animateFrontHalfFalling()`, convert fall offset through `fitScale` (relative movement scales)
  - [x] 9.4 In `skipEntranceAnimation()`, use design coords for final state positions

- [x] Task 10: Verify at multiple resolutions (AC: #16, #18)
  - [x] 10.1 Test at 1920x1080 — pixel-identical to current behavior
  - [x] 10.2 Test at 2560x1440 — proportionally scaled
  - [x] 10.3 Test at 1280x720 — proportionally smaller
  - [x] 10.4 Test at 3440x1440 (ultrawide) — content centered with side margins
  - [x] 10.5 Test at 1024x768 (4:3) — content centered with top/bottom margins
  - [x] 10.6 Test resize mid-scene with component displayed — all layers stay aligned

## Dev Notes

### Existing Code Analysis — AgentCoreOverviewScene

**File:** `src/scenes/AgentCoreOverviewScene.js` (~2444 lines)

This is the most complex scene in the project. It has **9 distinct element layers**, all positioned with absolute pixel coordinates from config. Here is a complete inventory of every positioned element and how it currently gets its coordinates.

### Element Positioning Inventory

**1. Workshop Background** (line 572-585, `createWorkshopEnvironment()`):
- Position: origin `(0, 0)` with `setDisplaySize(viewportWidth, viewportHeight)` — stretches to fill
- This is NOT using ConfigurableScene's `addBackgroundImage()` — it has its own stretch logic
- On resize: must call `setDisplaySize()` with new viewport dimensions

**2. Projection Screen** (line 594-610):
- Position: `screenX = this.cameras.main.width / 2`, `screenY = screenConfig.y` (config value: 520)
- Scale: `screenConfig.scale` (config value: 1.1)
- Design-space coords: center horizontally at designWidth/2 = 960, y = 520

**3. Automaton Intact** (line 679-691):
- Position: `centerX = this.cameras.main.width / 2`, `centerY = config y` (config value: 450)
- Scale: config value 0.80465
- Design-space coords: x = 960 (or use camera center), y = 450

**4. Automaton Cross-Section** (line 695-706):
- Same position and scale as Automaton Intact (same centerX/centerY)
- Config scale: 0.80465

**5. Blueprint Overlay** (line 710-723):
- Position: `centerX`, `centerY` (same as automatons)
- Scale: config value 0.69445, alpha 0.4

**6. Component Sprites** (line 930-948, 9 sprites):
- Each positioned at `component.anatomicalX`, `component.anatomicalY` (absolute design-space coords)
- Each scaled at `component.anatomicalScale`
- Example: Runtime at (856, 450), Memory at (856, 200), Browser at (1050, 200), etc.

**7. Connection Lines** (lines 991-1123, graphics objects):
- **Side panel lines** (Browser idx 3, Code Interpreter idx 4): dotted lines from `anatomicalX/Y` to `attachmentX/Y`
- **Leader line** (Policy idx 6): solid line from `calloutX/Y` to `neckX/Y`
- **Probe lines** (Evaluations idx 8): from `anatomicalX + probeOffsets` to `probeTargets`
- All coordinates are absolute from config — must all go through `designToScreen()`
- These are `Phaser.GameObjects.Graphics` — MUST be `.clear()` and redrawn, not repositioned

**8. Side Panel Labels** (line 1027-1051):
- Position: `anatomicalX`, `anatomicalY + labelOffsetY`
- Stored in `this.componentSidePanelLabels[]`

**9. Title Block** (line 736-793):
- Container at `(titleBlockConfig.x, titleBlockConfig.y)` (config: 360, 600)
- Contains: panel graphics, 4 text objects at relative offsets inside container
- Repositioning the container moves all children

**10. Technical Notations** (line 801-903):
- Container at `(0, 0)` with children positioned from `automatonIntact.getBounds()`
- Height line, width line, labels — all derived from automaton bounds + config offsets
- MUST be destroyed and recreated after automaton is repositioned (bounds change)

**11. Text Blurb** (line 1421-1536):
- Container positioned dynamically in `positionTextBlurb()` based on component blurbX/blurbY + screen-bounds clamping
- Clamped to `Math.max(20, Math.min(screenWidth - 320, blurbX))` — clamping uses screen dimensions

**12. Pointer Line** (line 1590-1637):
- Bezier curve from text blurb edge to component edge
- `Phaser.GameObjects.Graphics` — must be `.clear()` and redrawn on resize

### Pattern for Element Conversion

For each positioned element, the conversion pattern is:

```javascript
// BEFORE (absolute coords):
const x = config.assets.screen.y;  // e.g., 520

// AFTER (design-space):
const pos = this.designToScreen(960, config.assets.screen.y);
this.projectionScreen.setPosition(pos.x, pos.y);
this.projectionScreen.setScale(this.designScaleToScreen(config.assets.screen.scale));
this.projectionScreen._designX = 960;
this.projectionScreen._designY = config.assets.screen.y;
this.projectionScreen._designScale = config.assets.screen.scale;
```

### Pattern for Graphics Redraw on Resize

Graphics objects (connection lines, pointer line, technical notations) cannot be repositioned — they must be cleared and redrawn:

```javascript
redrawConnectionLines() {
    this.components.forEach((component, index) => {
        const line = this.componentConnectionLines[index];
        if (!line) return;
        line.clear();
        // Redraw using designToScreen() for all endpoints
        // ...same drawing logic but with converted coords
    });
}
```

### Pattern for `repositionContent()` Override

```javascript
repositionContent() {
    const vw = this.cameras.main.width;
    const vh = this.cameras.main.height;
    
    // 1. Background: stretch to viewport
    if (this.workshopBackground) {
        this.workshopBackground.setDisplaySize(vw, vh);
    }
    
    // 2. Reposition images via stored design coords
    [this.projectionScreen, this.automatonIntact, this.automatonCrossSection, this.blueprintOverlay].forEach(obj => {
        if (obj && obj._designX !== undefined) {
            const pos = this.designToScreen(obj._designX, obj._designY);
            obj.setPosition(pos.x, pos.y);
            if (obj._designScale !== undefined) {
                obj.setScale(this.designScaleToScreen(obj._designScale));
            }
        }
    });
    
    // 3. Reposition component sprites
    this.componentSprites.forEach((sprite, i) => {
        if (sprite && sprite._designX !== undefined) {
            const pos = this.designToScreen(sprite._designX, sprite._designY);
            sprite.setPosition(pos.x, pos.y);
            sprite.setScale(this.designScaleToScreen(sprite._designScale));
        }
    });
    
    // 4. Redraw graphics (lines, notations) — clear + redraw
    this.redrawConnectionLines();
    this.redrawTechnicalNotations();
    
    // 5. Reposition title block container
    if (this.titleBlock && this.titleBlock._designX !== undefined) {
        const pos = this.designToScreen(this.titleBlock._designX, this.titleBlock._designY);
        this.titleBlock.setPosition(pos.x, pos.y);
    }
    
    // 6. Reposition text blurb + pointer if visible
    if (this.textBlurb && this.textBlurb.alpha > 0) {
        this.positionTextBlurb(this.currentComponentIndex);
        // Redraw pointer line
    }
}
```

### Automaton centerX: Use Design Center, Not Camera Center

Currently the automaton uses `this.cameras.main.width / 2` as centerX. The config doesn't specify an x for automatons — they're always horizontally centered. In the design-resolution system, "horizontally centered" means `designWidth / 2 = 960`. Use `this.designToScreen(960, configY)` instead of camera center.

### Entrance Animation Design Coords

Entrance animations reference positions like `startY: -800` (above screen) and use `this.cameras.main.height * 0.5` for targets. Convert these:

- Screen descent startY: use design-space Y (e.g. -800 in design space → `designToScreen(960, -800).y`)
- Saw blade startY/endY: compute from automaton design-space bounds
- Front half fall offset `+=400`: scale by fitScale → `+= 400 * this.fitScale`

### Text Blurb Screen-Bounds Clamping

`positionTextBlurb()` clamps to screen bounds using `screenWidth - 320`. After conversion, this clamping should still use screen dimensions (not design dimensions) since the blurb needs to stay within the actual viewport.

### What NOT to Change

- DO NOT modify ConfigurableScene.js (that's Story 12-1)
- DO NOT modify the config JSON file — existing coordinates become design-space coordinates
- DO NOT change the component navigation logic (keyboard/click handlers)
- DO NOT change the tween/animation easing or durations
- DO NOT change depth values
- DO NOT change the OpeningScene or BaseScene

### Dependencies

- **Story 12-1 MUST be complete first** — provides `designToScreen()`, `designScaleToScreen()`, `updateLayoutMetrics()`, `fitScale`, `offsetX`, `offsetY`, `coverScale`, and the `repositionContent()` hook

### Previous Story Intelligence (12-1)

Story 12-1 establishes:
- `this.designWidth = 1920`, `this.designHeight = 1080` on ConfigurableScene
- `this.fitScale`, `this.offsetX`, `this.offsetY`, `this.coverScale` computed by `updateLayoutMetrics()`
- `this.designToScreen(designX, designY)` → returns `{ x, y }` in screen space
- `this.designScaleToScreen(designScale)` → returns screen-space scale
- `repositionContent()` called at end of `handleResizeConfigurable()` — override in subclasses
- Text elements with config-driven positions store `_designX`/`_designY` and get repositioned

### Project Structure Notes

- All changes confined to `src/scenes/AgentCoreOverviewScene.js`
- No new files needed
- No config file changes needed
- No dependency changes

### References

- [Source: src/scenes/AgentCoreOverviewScene.js — full file, 2444 lines]
- [Source: config/scenes/agentcore-overview.json — element positions and config]
- [Source: src/scenes/ConfigurableScene.js — parent class, layout system from Story 12-1]
- [Source: _bmad-output/implementation-artifacts/epic-12-responsive-layout-system.md — Story 12-2]
- [Source: _bmad-output/implementation-artifacts/12-1-core-layout-system-configurable-scene.md — Story 12-1 context]
- [Source: _bmad-output/project-context.md — Phaser 3.80.1 rules, Event system, Code organization]

## Dev Agent Record

### Agent Model Used
claude-4.6-opus-high-thinking

### Debug Log References
- Fixed `x is not defined` ReferenceError in createTitleBlock() — renamed vars to dX/dY but console.log still referenced old names

### Completion Notes List
- All 12 positioned element layers converted to design-resolution coords via designToScreen()/designScaleToScreen()
- All objects store _designX/_designY/_designScale for resize repositioning
- Connection line drawing extracted into _drawSidePanelLine, _drawPolicyLeaderLine, _drawProbeLines helpers for reuse in redrawConnectionLines()
- repositionContent() override handles: background stretch, image repositioning, sprite repositioning, connection line redraw, label repositioning, title block repositioning, technical notation recreation, text blurb + pointer line redraw
- Entrance animations (screenDescent startY, sawBlade position/scale, frontHalf fall offset) scaled through designToScreen/fitScale
- hideComponentHighlight targetScale now uses designScaleToScreen()
- Text blurb positioning converts design-space blurbX/blurbY through designToScreen before screen-bounds clamping
- updateComponentDisplay pointer line uses designToScreen for component positions
- 6 new E2E tests: design-space properties, positioned elements verification, resize repositioning, 2560x1440 scaling, ultrawide offset, 4:3 aspect
- Zero regressions: all 10 Story 12-1 tests still pass

### File List
- src/scenes/AgentCoreOverviewScene.js (modified — all positioned elements converted)
- tests/e2e/overview-layout.spec.mjs (new — 6 E2E tests for Story 12-2)
