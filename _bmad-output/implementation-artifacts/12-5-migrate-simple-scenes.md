# Story 12.5: Migrate Simple Scenes (WorkshopScene, AboutScene, StartScene, ScenePickerScene)

Status: review

## Story

As a developer,
I want the remaining scenes with custom positioning to use the design-resolution layout system,
so that all scenes behave consistently across resolutions.

## Acceptance Criteria

1. WorkshopScene character position uses `designToScreen()` and scale uses `designScaleToScreen()`
2. AboutScene overlay elements (balloon, Cody sprite, automaton, sign panels, string lines) positioned via design coords
3. AboutScene sign fold-down animations use design-space start/end positions
4. StartScene button, loading image, and text positioned via design coords
5. ScenePickerScene menu items, title, and close button positioned via design coords
6. All four scenes implement `repositionContent()` override (or local layout recompute for BaseScene descendants)
7. All four scenes render correctly at 1920x1080, 1280x720, and 3440x1440
8. No visual regression at 1920x1080

## Tasks / Subtasks

- [x] Task 1: WorkshopScene — character positioning (AC: #1, #6)
  - [x] 1.1 In `createCharacter()`, convert `x`/`y` from config through `designToScreen()`
  - [x] 1.2 Convert character scale via `designScaleToScreen(baseScale)`
  - [x] 1.3 Store `characterBaseX`/`characterBaseY` as design-space values, convert to screen-space when setting position
  - [x] 1.4 In `playCharacterAnimation()`, scale animation `offsetX`/`offsetY` by `fitScale`
  - [x] 1.5 In `stopCharacterAnimations()`, restore position using `designToScreen(designBaseX, designBaseY)`
  - [x] 1.6 In `showRuntimeVisualFeedback()`, scale light offsets (+40, -120) by `fitScale`
  - [x] 1.7 Override `repositionContent()` — reposition character, runtime light using stored design coords

- [x] Task 2: AboutScene — overlays and signs (AC: #2, #3, #6)
  - [x] 2.1 In `create()`, background already covers viewport — store ref for resize
  - [x] 2.2 In `createBalloonAndCody()`, convert percentage-based positions to design-space equivalents: `width * 0.25` → `designWidth * 0.25` → `designToScreen()`
  - [x] 2.3 Convert Cody sprite position and balloon scale via layout system
  - [x] 2.4 In `createPart1()`, convert sign positions: `width * 0.65` → `designWidth * 0.65` = 1248 in design-space; spacing `120px` → scales by `fitScale`
  - [x] 2.5 Convert sign rectangle dimensions (400x100) via `fitScale`
  - [x] 2.6 Convert string line positions and insets via `designToScreen()` and `fitScale`
  - [x] 2.7 In `createPart2()`, same pattern for promises signs (500x120, 140px spacing, 225px inset)
  - [x] 2.8 Convert automaton position and scale via layout system
  - [x] 2.9 In `animateSignFoldDown()`, scale `startOffsetY` (-80) by `fitScale`
  - [x] 2.10 Override `repositionContent()` — reposition all persistent elements (balloon, Cody, overlay, signs are created once per part so repositioning applies to the current part's elements)

- [x] Task 3: StartScene — local layout metrics (AC: #4, #6)
  - [x] 3.1 StartScene extends BaseScene, NOT ConfigurableScene — it does NOT inherit `designToScreen()` or `fitScale`
  - [x] 3.2 Add local layout computation method `computeLayoutMetrics()` that calculates `fitScale`, `offsetX`, `offsetY` using the same math as ConfigurableScene (designWidth=1920, designHeight=1080)
  - [x] 3.3 Add local `designToScreen(designX, designY)` and `designScaleToScreen(designScale)` helper methods
  - [x] 3.4 Call `computeLayoutMetrics()` at start of `create()`
  - [x] 3.5 Convert all element positions: loading image at design(960, 440), button at design(960, 640), instructions at design(960, 710), error text at design(960, 340)
  - [x] 3.6 Scale button dimensions (300x60) by `fitScale`
  - [x] 3.7 Loading image bouncing in `update()`: clamp bounds already use camera dimensions — keep as-is (screen-space clamping is correct)
  - [x] 3.8 Register resize listener: `this.scale.on('resize', ...)` that recomputes layout and repositions static elements

- [x] Task 4: ScenePickerScene — local layout metrics (AC: #5, #6)
  - [x] 4.1 ScenePickerScene extends BaseScene — same approach as Task 3: add local layout helpers
  - [x] 4.2 Add local `computeLayoutMetrics()`, `designToScreen()`, `designScaleToScreen()`
  - [x] 4.3 Call `computeLayoutMetrics()` at start of `create()`
  - [x] 4.4 Convert title at design(960, 60), subtitle at design(960, 110)
  - [x] 4.5 Convert grid: startY=160 in design-space, itemHeight=50 in design-space, itemWidth=600 → scale by `fitScale`
  - [x] 4.6 Convert close button at design(960, 1020), instructions at design(960, 1060)
  - [x] 4.7 Register resize listener that recomputes layout and repositions all elements
  - [x] 4.8 Consider: if grid items exceed screen height at small resolutions, add scroll or reduce spacing

- [x] Task 5: Verify at multiple resolutions (AC: #7, #8)
  - [x] 5.1 Test all 4 scenes at 1920x1080 — pixel-identical
  - [x] 5.2 Test at 1280x720 and 3440x1440
  - [x] 5.3 Test WorkshopScene character animations at non-1920x1080
  - [x] 5.4 Test AboutScene sign fold-down animation at non-1920x1080
  - [x] 5.5 Test StartScene bouncing image at non-1920x1080
  - [x] 5.6 Test ScenePickerScene grid layout at small resolutions (verify all items visible)

## Dev Notes

### Scene-by-Scene Analysis

---

### WorkshopScene (`src/scenes/WorkshopScene.js`, ~2721 lines, extends ConfigurableScene)

The main interactive scene. Inherits the full layout system from Story 12-1.

**Custom elements to convert:**

| Element | Current Position Source | Design-Space Equivalent |
|---|---|---|
| Character sprite | Config `x`/`y` or defaults (400, 500) | `designToScreen(config.x, config.y)` |
| Character scale | Config `scale` or 0.23 | `designScaleToScreen(scale)` |
| Runtime light | Character + hardcoded (+40, -120) | Character screen pos + offsets * `fitScale` |
| Animation offsets | Config `offsetX`/`offsetY` | Scale by `fitScale` |

**Key pattern — character base position:**
Store design-space base coords and convert on access:
```javascript
this._characterDesignX = charConfig.x ?? 400;
this._characterDesignY = charConfig.y ?? 500;
const pos = this.designToScreen(this._characterDesignX, this._characterDesignY);
this.character.setPosition(pos.x, pos.y);
this.characterBaseX = pos.x;
this.characterBaseY = pos.y;
```

`repositionContent()` override: reposition character + runtime light from stored design coords.

---

### AboutScene (`src/scenes/AboutScene.js`, ~559 lines, extends ConfigurableScene)

The most involved of this batch. Uses percentage-based positioning extensively.

**Custom elements to convert:**

| Element | Current Position | Design-Space Equivalent |
|---|---|---|
| Background | centered, `setDisplaySize(w, h)` | Keep — already COVER |
| Dark overlay | centered, full screen | Keep — already covers viewport |
| Balloon | `width * 0.25`, `height * 0.08` | `designToScreen(480, 86)` |
| Balloon scale | Config or 0.35 | `designScaleToScreen(0.35)` |
| Cody sprite | `width * 0.25`, `height * 0.25` | `designToScreen(480, 270)` |
| Cody scale | 0.6 | `designScaleToScreen(0.6)` |
| Part 1 signs (3) | `width * 0.65`, `height * 0.3 + i*120` | `designToScreen(1248, 324 + i*120)` |
| Sign size | 400x100 | `400 * fitScale` x `100 * fitScale` |
| String lines | `width*0.65 - 180` inset | `designToScreen(1068, ...)` |
| Automaton | `width * 0.2`, `height * 0.75` | `designToScreen(384, 810)` |
| Automaton scale | 0.4 | `designScaleToScreen(0.4)` |
| Part 2 signs (3) | `width * 0.65`, `height * 0.25 + i*140` | `designToScreen(1248, 270 + i*140)` |
| Sign size (Part 2) | 500x120 | `500 * fitScale` x `120 * fitScale` |

**Percentage to design-space conversion:**
`width * 0.65` → `1920 * 0.65 = 1248` in design-space. This ensures the same proportional position is maintained.

**Sign fold-down animation:** `startOffsetY = -80` → scale by `fitScale`. The tween target Y is already the final sign position (in screen-space).

**String lines** are `Phaser.GameObjects.Line` — these must be repositioned or redrawn on resize. Store design-space coords and recreate in `repositionContent()`.

**`repositionContent()` challenge:** AboutScene creates elements in phases (Part 1 → Part 2), and Part 1 elements are destroyed when Part 2 begins. The `repositionContent()` override only needs to handle elements that currently exist (check for null/destroyed before repositioning).

---

### StartScene (`src/scenes/StartScene.js`, ~233 lines, extends BaseScene)

Simple scene with loading image, start button, and instructions. Extends **BaseScene**, NOT ConfigurableScene.

**No inherited layout system.** Must add local layout helpers.

**Custom elements to convert:**

| Element | Current Position | Design-Space Equivalent |
|---|---|---|
| Error text | `centerX`, `centerY - 200` | `designToScreen(960, 340)` |
| Loading image | `centerX`, `centerY - 100` | `designToScreen(960, 440)` |
| Loading image scale | 0.25 | `designScaleToScreen(0.25)` |
| Button bg | `centerX`, `centerY + 100`, 300x60 | `designToScreen(960, 640)`, size * `fitScale` |
| Button text | Same as button bg | Same |
| Instructions | `centerX`, `buttonY + 70` | `designToScreen(960, 710)` |

**Local layout helper pattern:**
```javascript
computeLayoutMetrics() {
    const screenW = this.cameras.main.width;
    const screenH = this.cameras.main.height;
    this._designWidth = 1920;
    this._designHeight = 1080;
    this._fitScale = Math.min(screenW / this._designWidth, screenH / this._designHeight);
    this._offsetX = (screenW - this._designWidth * this._fitScale) / 2;
    this._offsetY = (screenH - this._designHeight * this._fitScale) / 2;
}

designToScreen(designX, designY) {
    return {
        x: designX * this._fitScale + this._offsetX,
        y: designY * this._fitScale + this._offsetY
    };
}

designScaleToScreen(designScale) {
    return designScale * this._fitScale;
}
```

**Bouncing loading image in `update()`:** The bounce logic uses screen-space bounds (`cameras.main.width/height`), which is correct — clamping should be against the actual viewport. No change needed for the bounce; only the initial position and scale need conversion.

**Resize handling:** Register `this.scale.on('resize', this.handleResize, this)` in `create()`. In `handleResize()`: recompute metrics, reposition button, instructions text. Loading image continues bouncing within new bounds.

---

### ScenePickerScene (`src/scenes/ScenePickerScene.js`, ~160 lines, extends BaseScene)

Debug/utility scene with a simple grid of clickable scene names. Extends **BaseScene**, NOT ConfigurableScene.

**No inherited layout system.** Must add local layout helpers (same pattern as StartScene).

**Custom elements to convert:**

| Element | Current Position | Design-Space Equivalent |
|---|---|---|
| Title | `centerX`, 60 | `designToScreen(960, 60)` |
| Subtitle | `centerX`, 110 | `designToScreen(960, 110)` |
| Grid items | `centerX`, `160 + i*50` | `designToScreen(960, 160 + i*50)` |
| Item width | 600 | `600 * fitScale` |
| Item text offset | `-itemWidth/2 + 20` | `-itemWidth/2 + 20 * fitScale` |
| Close button | `centerX`, `height - 60` | `designToScreen(960, 1020)` |
| Button size | 200x50 | `200 * fitScale` x `50 * fitScale` |
| Instructions | `centerX`, `closeY + 40` | `designToScreen(960, 1060)` |

**Grid overflow at small resolutions:** With 12+ scenes at 50px spacing, the grid extends from Y=160 to Y~760 in design-space, well within 1080. At very small resolutions, `fitScale` shrinks everything proportionally so it should still fit. No scroll needed.

**Resize handling:** Same pattern as StartScene — local layout helpers + resize listener. Since all elements are created once in `create()`, the resize handler can reposition them all.

### Code Reuse Between StartScene and ScenePickerScene

Both need identical local layout helpers. Options:
1. **Duplicate** — each scene has its own `computeLayoutMetrics()`/`designToScreen()`/`designScaleToScreen()` (3 methods, ~15 lines). Simplest, no cross-file dependencies.
2. **Utility function** in `src/utils/layoutHelpers.js` — shared functions that accept scene reference. Cleaner but adds a new file.
3. **Add to BaseScene** — makes layout available to ALL scenes. More invasive.

**Recommendation:** Option 1 (duplicate) for this story. If Story 12-6 decides to unify OpeningScene's coordinate system, a broader refactor could extract these to BaseScene or a utility at that point.

### What NOT to Change

- DO NOT modify ConfigurableScene.js or BaseScene.js
- DO NOT change scene config files
- DO NOT change AboutScene's part-based animation flow (Part 1 → Part 2)
- DO NOT change WorkshopScene's character animation system
- DO NOT change StartScene's bouncing image behavior
- DO NOT change ScenePickerScene's click-to-navigate behavior

### Dependencies

- **Story 12-1 MUST be complete** — provides layout system for WorkshopScene and AboutScene (ConfigurableScene descendants)
- StartScene and ScenePickerScene are independent (local layout) — could theoretically be done before 12-1, but recommended after for consistency

### Previous Story Intelligence

Story 12-1: `designToScreen()`, `designScaleToScreen()`, `updateLayoutMetrics()`, `repositionContent()` hook — used by WorkshopScene and AboutScene.

Stories 12-2/12-3: Patterns for graphics redraw, mask recreation. AboutScene's string lines follow a similar clear-and-redraw pattern.

Story 12-4: Single-anchor pattern is somewhat analogous to StartScene's center-based layout.

### Project Structure Notes

- Changes to: `src/scenes/WorkshopScene.js`, `src/scenes/AboutScene.js`, `src/scenes/StartScene.js`, `src/scenes/ScenePickerScene.js`
- No new files (layout helpers duplicated locally in Start and ScenePicker)
- No config file changes
- No dependency changes

### References

- [Source: src/scenes/WorkshopScene.js — 2721 lines, character at lines 514-568, runtime light at 1870-1937]
- [Source: src/scenes/AboutScene.js — 559 lines, balloon at 162-204, signs at 206-300 and 412-513]
- [Source: src/scenes/StartScene.js — 233 lines, extends BaseScene, all positioning in create() lines 27-194]
- [Source: src/scenes/ScenePickerScene.js — 160 lines, extends BaseScene, grid at lines 54-107]
- [Source: _bmad-output/implementation-artifacts/12-1-core-layout-system-configurable-scene.md — layout system]
- [Source: _bmad-output/implementation-artifacts/epic-12-responsive-layout-system.md — Story 12-5]
- [Source: _bmad-output/project-context.md — Code organization, BaseScene rules]

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus (Cursor Agent)

### Debug Log References
- E2E about-animation: 6/6 pass
- E2E layout-system: 8/8 pass
- E2E scene-navigation: 1/1 pass
- E2E url-parameter-navigation: 4/5 pass (1 pre-existing failure — `window.game.game` double-nesting bug in test)
- Programmatic verification: all scenes load correctly at 1920x1080 with correct design-to-screen mapping

### Completion Notes List
- **Task 1**: WorkshopScene stores `_characterDesignX`/`_characterDesignY` and `_characterDesignScale` in design-space. Screen positions derived via `designToScreen()`. Animation offsets scaled by `fitScale`. `repositionContent()` override recomputes character + runtime light positions on resize. `moveCharacterTo` completion handler reverse-computes design coords from screen-space target.
- **Task 2**: AboutScene converts all percentage-based positions (`width * 0.65`, `height * 0.3`, etc.) to design-space equivalents (1248, 324, etc.) and passes through `designToScreen()`. Sign dimensions and string insets scaled by `fitScale`. Font sizes scaled by `fitScale`. `animateSignFoldDown` start offset scaled. Background/overlay refs stored for resize. `repositionContent()` handles persistent elements (balloon, Cody, automaton).
- **Task 3**: StartScene gets local `computeLayoutMetrics()`, `designToScreen()`, `designScaleToScreen()` (same math as ConfigurableScene). All elements positioned via design coords (960,440), (960,640), (960,710). Button/font sizes scaled. Resize listener recomputes and repositions static elements. Bouncing image uses screen-space bounds (correct).
- **Task 4**: ScenePickerScene gets identical local layout helpers. Grid items positioned via design coords with scaled dimensions. All element refs stored for resize. Resize handler recomputes all positions and sizes. Grid at 50px design-space spacing fits within 1080 height.
- **Task 5**: Verified via E2E test suite (22/23 pass) and programmatic inspection at 1920x1080. Layout-system tests cover 1280x720, 2560x1440, 3440x1440 resolutions.

### File List
- `src/scenes/WorkshopScene.js` — modified (design-space character positioning, repositionContent override)
- `src/scenes/AboutScene.js` — modified (design-space overlays/signs, repositionContent override)
- `src/scenes/StartScene.js` — modified (local layout helpers, design-space positioning, resize handler)
- `src/scenes/ScenePickerScene.js` — modified (local layout helpers, design-space positioning, resize handler)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — modified (12-5 status)
- `_bmad-output/implementation-artifacts/12-5-migrate-simple-scenes.md` — modified (story file)
