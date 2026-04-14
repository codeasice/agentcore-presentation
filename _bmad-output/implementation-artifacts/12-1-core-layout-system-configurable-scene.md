# Story 12.1: Core Layout System in ConfigurableScene

Status: review

## Story

As a developer,
I want a unified design-resolution coordinate system in ConfigurableScene,
so that all scenes have consistent, resolution-independent positioning for backgrounds, content overlays, and UI elements.

## Acceptance Criteria

1. `designWidth` and `designHeight` properties are configurable per scene (default 1920x1080)
2. `updateLayoutMetrics()` computes `fitScale`, `offsetX`, `offsetY`, `coverScale` from current screen size and design resolution
3. `designToScreen(designX, designY)` converts design-space coordinates to screen-space coordinates
4. `designScaleToScreen(designScale)` converts design-space scale to screen-space scale
5. Layout metrics recomputed on `create()` and on every resize event
6. Background image uses COVER mode with `coverScale` (existing behavior preserved)
7. Text elements from scene config positioned via design-space coordinates
8. `handleResizeConfigurable()` calls `repositionContent()` — a no-op hook that subclasses override
9. Existing scenes render correctly at 1920x1080 (no visual regression at design resolution)
10. Pure ConfigurableScene scenes (WorldScene, ConclusionScene, UtopiaScene) render correctly at 1280x720, 2560x1440, and 3440x1440 without scene-level changes
11. UI elements (nav menu, settings menu) remain edge-anchored (no change to existing behavior)

## Tasks / Subtasks

- [x] Task 1: Add layout metric properties and computation (AC: #1, #2, #5)
  - [x] 1.1 Add `designWidth`, `designHeight` properties to ConfigurableScene constructor (default 1920, 1080)
  - [x] 1.2 Allow per-scene override via `sceneConfig.designResolution` (e.g. `{ width: 1920, height: 1080 }`)
  - [x] 1.3 Implement `updateLayoutMetrics()` that computes and stores `fitScale`, `offsetX`, `offsetY`, `coverScale`
  - [x] 1.4 Call `updateLayoutMetrics()` at start of `create()` (after camera is available) and inside `handleResizeConfigurable()`
- [x] Task 2: Implement coordinate conversion methods (AC: #3, #4)
  - [x] 2.1 Implement `designToScreen(designX, designY)` → returns `{ x, y }` in screen space
  - [x] 2.2 Implement `designScaleToScreen(designScale)` → returns a screen-space scale number
  - [x] 2.3 Verify at 1920x1080: `designToScreen(960, 540)` returns the screen center, `designScaleToScreen(1.0)` returns 1.0
- [x] Task 3: Wire background to use `coverScale` (AC: #6)
  - [x] 3.1 Refactor `addBackgroundImage()` to store `coverScale` from `updateLayoutMetrics()` instead of recomputing Math.max inline
  - [x] 3.2 Refactor `handleResizeConfigurable()` background section to use stored `coverScale` after calling `updateLayoutMetrics()`
  - [x] 3.3 Verify background still fills viewport at all tested resolutions
- [x] Task 4: Convert text positioning to design-space (AC: #7)
  - [x] 4.1 In `createTextElement()`, when config provides explicit `x`/`y`, pass those through `designToScreen()` before calling `this.add.text()`
  - [x] 4.2 When config has no explicit `x`/`y` (centered text), continue using `centerX`/`centerY` from camera
  - [x] 4.3 Add text repositioning to `repositionContent()` default implementation — iterate `_contentTextObjects` and reposition using stored design-space coords
- [x] Task 5: Add `repositionContent()` hook (AC: #8)
  - [x] 5.1 Add `repositionContent()` as a no-op method on ConfigurableScene
  - [x] 5.2 Call `repositionContent()` at the end of `handleResizeConfigurable()`, after background and UI repositioning
  - [x] 5.3 Implement default `repositionContent()` that repositions config-driven text elements using their stored design coords
- [x] Task 6: Verify zero regression at 1920x1080 (AC: #9)
  - [x] 6.1 At design resolution, confirm `fitScale === 1.0`, `offsetX === 0`, `offsetY === 0`
  - [x] 6.2 Manually verify all currently working scenes still look identical at 1920x1080
- [x] Task 7: Verify pure ConfigurableScene scenes at multiple resolutions (AC: #10)
  - [x] 7.1 Test WorldScene, ConclusionScene, UtopiaScene at 1280x720, 2560x1440, 3440x1440
  - [x] 7.2 Confirm text elements scale and center proportionally
  - [x] 7.3 Confirm backgrounds fill viewport without black bars
- [x] Task 8: Verify UI elements remain edge-anchored (AC: #11)
  - [x] 8.1 Confirm nav menu stays anchored to bottom center at all resolutions
  - [x] 8.2 Confirm settings menu stays anchored to top-right at all resolutions

## Dev Notes

### Existing Code Analysis

**ConfigurableScene** (`src/scenes/ConfigurableScene.js`, ~1010 lines) extends `OpeningScene` which extends `BaseScene`.

**Current background scaling** (line 402-423, `addBackgroundImage()`):
- Already computes COVER: `Math.max(scaleX, scaleY)` for display
- Already computes FIT: `Math.min(scaleX, scaleY)` as `this.worldScale`
- Stores `this.worldWidth` and `this.worldHeight` from the background image dimensions

**Current resize handler** (line 481-573, `handleResizeConfigurable()`):
- Recomputes background cover scale and repositions background to screen center
- Repositions nav menu (bottom center), settings menu (top right), and legacy mute button
- Does NOT reposition text content or any scene overlays — this is the root problem

**Text positioning** (line 668-706, `createTextElement()`):
- Uses absolute `x`/`y` from config or falls back to `centerX`/`centerY`
- No design-space conversion — pixel coords are placed directly on screen
- Stores text objects in `_contentTextObjects` array (already exists)

**OpeningScene coordinate system** (separate, not touched by this story):
- Has `worldToScreen()` and `screenToWorld()` using world-coordinate math
- Uses FIT mode (`Math.min`) with centering — conceptually identical to what we're building
- `worldWidth`/`worldHeight` come from the background image, not a fixed design resolution

**Eight scenes extend ConfigurableScene:**
1. `WorldScene` — pure wrapper (empty class)
2. `ConclusionScene` — pure wrapper (empty class)
3. `UtopiaScene` — pure wrapper (empty class)
4. `WorkshopScene` — custom character positioning
5. `AboutScene` — custom overlays (balloon, sprites, signs)
6. `AgentPrimerScene` — complex layered workshop scene
7. `AgentCoreOverviewScene` — most complex layered scene
8. `VisionScene` — device-frame scene with mechanical elements

Pure wrappers (1-3) inherit all behavior from ConfigurableScene. If the base class is correct, they're correct.

### Layout Math

```javascript
// Given screen dimensions and design resolution:
const fitScale = Math.min(screenW / designWidth, screenH / designHeight);
const offsetX = (screenW - designWidth * fitScale) / 2;
const offsetY = (screenH - designHeight * fitScale) / 2;
const coverScale = Math.max(screenW / designWidth, screenH / designHeight);

// Convert design coords to screen coords:
function designToScreen(designX, designY) {
    return {
        x: designX * fitScale + offsetX,
        y: designY * fitScale + offsetY
    };
}

// Convert design scale to screen scale:
function designScaleToScreen(designScale) {
    return designScale * fitScale;
}
```

**At 1920x1080:** `fitScale = 1.0`, `offsetX = 0`, `offsetY = 0` — pixel-identical output.

**At 1280x720 (same 16:9):** `fitScale = 0.6667`, `offsetX = 0`, `offsetY = 0` — everything proportionally smaller, no letterbox.

**At 3440x1440 (21:9 ultrawide):** `fitScale = 1.3333` (height-limited), `offsetX = 486.7`, `offsetY = 0` — letterbox bars left/right for content, background fills via coverScale.

### Critical Implementation Details

**Where to add layout properties — ConfigurableScene constructor:**
```javascript
constructor(config) {
    super(config);
    this.designWidth = 1920;
    this.designHeight = 1080;
    this.fitScale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.coverScale = 1;
    // ... existing constructor code
}
```

**Where to call `updateLayoutMetrics()` in `create()`:**
Insert after the camera is available (after line 143 where `centerX`/`centerY` are computed) but BEFORE text elements are created (before line 301).

**Where to call `updateLayoutMetrics()` in `handleResizeConfigurable()`:**
At the top of the method (after camera safety check), BEFORE the background scaling block. Then use stored `this.coverScale` for background instead of recomputing inline.

**Text element design-space tracking:**
When `createTextElement()` receives explicit `x`/`y` from config, store the original design-space values on the text object (e.g. `text._designX = configX; text._designY = configY`). The `repositionContent()` default implementation iterates `_contentTextObjects` and calls `designToScreen(text._designX, text._designY)` to reposition.

**Config override for design resolution:**
Allow `sceneConfig.designResolution: { width: 1920, height: 1080 }` to override defaults. Apply in `create()` before `updateLayoutMetrics()`.

### Relationship to Existing `worldScale` / `worldToScreen()`

OpeningScene's `worldScale`, `worldWidth`, `worldHeight`, and `worldToScreen()` serve a similar purpose but derive dimensions from the background image rather than a fixed design constant. This story adds a **parallel** system on ConfigurableScene that uses fixed design dimensions. DO NOT remove or modify OpeningScene's existing system — it is used by scenes with parallax and complex features. The two systems coexist:

- `worldToScreen()` / `worldScale` → OpeningScene parallax scenes
- `designToScreen()` / `fitScale` → ConfigurableScene content scenes

Future Story 12-6 may reconcile these.

### What NOT to Change

- DO NOT modify `OpeningScene.js` or its `worldToScreen()`/`screenToWorld()` methods
- DO NOT modify `BaseScene.js`
- DO NOT change the nav menu or settings menu positioning logic (they're edge-anchored and already correct)
- DO NOT touch any subclass scenes (WorkshopScene, AgentPrimerScene, etc.) — those are separate stories
- DO NOT change config file formats — existing coordinates become design-space coordinates by convention

### Resize Event Registration

The resize handler is registered in `create()` at line 386:
```javascript
this.scale.on('resize', this.handleResizeConfigurable, this);
```
This only fires for non-parallax background scenes. This is correct — parallax scenes use OpeningScene's `handleResize()` instead.

### Project Structure Notes

- All changes confined to `src/scenes/ConfigurableScene.js`
- No new files needed
- No config file changes needed
- No dependency changes
- Follows existing patterns: methods on the class, Phaser event system for resize

### References

- [Source: src/scenes/ConfigurableScene.js — lines 402-423 `addBackgroundImage()`]
- [Source: src/scenes/ConfigurableScene.js — lines 481-573 `handleResizeConfigurable()`]
- [Source: src/scenes/ConfigurableScene.js — lines 668-706 `createTextElement()`]
- [Source: src/scenes/ConfigurableScene.js — lines 607-666 `createTextElements()`]
- [Source: src/scenes/OpeningScene.js — lines 769-789 `worldToScreen()`/`screenToWorld()`]
- [Source: _bmad-output/implementation-artifacts/epic-12-responsive-layout-system.md — Story 12-1]
- [Source: _bmad-output/project-context.md — Framework rules, Event system, Code organization]
- [Source: config/scenes/workshop.json — Example scene config with absolute coordinates]

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus-high-thinking (Cursor)

### Debug Log References
None — clean implementation, no debugging needed.

### Completion Notes List
- Added `designWidth`/`designHeight` properties (default 1920x1080) with per-scene override via `sceneConfig.designResolution`
- Implemented `updateLayoutMetrics()` computing `fitScale`, `offsetX`, `offsetY`, `coverScale` from screen size and design resolution
- Implemented `designToScreen(designX, designY)` and `designScaleToScreen(designScale)` coordinate conversion methods
- Implemented `repositionContent()` hook — default repositions text elements with stored `_designX`/`_designY` design-space coordinates
- Refactored `addBackgroundImage()` to use stored `this.coverScale` instead of inline `Math.max`
- Refactored `handleResizeConfigurable()` to call `updateLayoutMetrics()` first, use `this.coverScale` for background, call `repositionContent()` at end
- Modified `createTextElement()` to convert config-provided x/y through `designToScreen()` and store design-space coords on text objects
- At 1920x1080: `fitScale=1.0`, `offsetX=0`, `offsetY=0` — pixel-identical output (zero regression)
- All 10 new E2E tests pass; full regression suite shows no new failures (61 pre-existing failures in unrelated tests)

### File List
- `src/scenes/ConfigurableScene.js` — Modified: added layout system properties, methods, refactored background/text/resize handling
- `tests/e2e/layout-system.spec.mjs` — New: 10 E2E tests covering layout metrics at multiple resolutions, coordinate conversion, resize recomputation, edge-anchored UI
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — Modified: story status updated
- `_bmad-output/implementation-artifacts/12-1-core-layout-system-configurable-scene.md` — Modified: task checkboxes, dev agent record

### Change Log
- 2026-02-20: Implemented core design-resolution layout system in ConfigurableScene (Story 12-1)
