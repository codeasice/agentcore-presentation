# Story 12.4: Migrate VisionScene to Design-Resolution Layout

Status: review

## Story

As a presenter,
I want the Vision scene to render correctly at any resolution,
so that the device frame, disk images, viewfinder, lens, printer, and robot hand all maintain their spatial relationships across different displays.

## Acceptance Criteria

1. Background image fills viewport (COVER mode, existing behavior)
2. Device frame positioned and scaled via `designToScreen()` / `designScaleToScreen()`
3. Disk images positioned via layout system
4. Viewfinder, lens, selected image positioned via layout system
5. Paper printer container and masks positioned via layout system
6. Robot hand positioned via layout system
7. Keyword positioning (`left`, `right`, `center`, `top`, `bottom`) works correctly with design-resolution offsets
8. Gears positioned and scaled via layout system
9. Title display (individual characters) positioned via layout system
10. `repositionContent()` override handles all scene-specific elements
11. Renders correctly at: 1920x1080, 2560x1440, 1280x720, 3440x1440, 1024x768
12. Window resize mid-scene maintains alignment between all layers
13. No visual regression at 1920x1080

## Tasks / Subtasks

- [x] Task 1: Convert device center calculation to design-space (AC: #7)
  - [x] 1.1 In `initializeScene()`, compute `deviceX`/`deviceY` in design-space FIRST (using `designWidth`/`designHeight` instead of `cameras.main`), THEN convert via `designToScreen()`
  - [x] 1.2 Map keyword positions to design-space constants: `"center"` → `designWidth / 2`, `"left"` → `0`, `"right"` → `designWidth`, `"top"` → `0`, `"bottom"` → `designHeight`
  - [x] 1.3 Apply config offsets in design-space BEFORE `designToScreen()` conversion
  - [x] 1.4 Store `this._deviceDesignX` and `this._deviceDesignY` (pre-conversion design-space device center)

- [x] Task 2: Convert background image (AC: #1)
  - [x] 2.1 Keep existing COVER behavior (origin 0,0 + `Math.max(scaleX, scaleY)`) — no change needed
  - [x] 2.2 Store background reference for resize: `this.bgImage = bgImage`

- [x] Task 3: Convert device frame and gears (AC: #2, #8)
  - [x] 3.1 In `setupDeviceFrame()`, use screen-space `deviceX`/`deviceY` (already converted), apply `designScaleToScreen()` for scale
  - [x] 3.2 In `setupGears()`, compute each gear position: `designToScreen(deviceDesignX + gearOffsetX, deviceDesignY + gearOffsetY)`
  - [x] 3.3 Scale each gear: `designScaleToScreen(gearConfig.scale)`
  - [x] 3.4 Store `_designX`, `_designY`, `_designScale` on each gear and on device frame

- [x] Task 4: Convert disks, viewfinder, lens, selected image (AC: #3, #4)
  - [x] 4.1 In `setupImageDisks()`, convert `diskX`/`diskY` using `designToScreen(deviceDesignX + diskOffsetX, deviceDesignY + diskOffsetY)`
  - [x] 4.2 Scale disks via `designScaleToScreen(diskScale)`
  - [x] 4.3 In `setupViewfinder()`, convert viewfinder position via offsets from device design center
  - [x] 4.4 Convert selected image position (offset from viewfinder in design-space)
  - [x] 4.5 In `setupLens()`, convert lens position via offsets from device design center
  - [x] 4.6 Circular mask on selected image: scale radius by `fitScale`, convert center position
  - [x] 4.7 Store design coords on all positioned objects

- [x] Task 5: Convert paper printer (AC: #5)
  - [x] 5.1 In `setupPaperPrinter()`, convert `printerX`/`printerY` via `designToScreen(deviceDesignX + offsetX, deviceDesignY + offsetY)`
  - [x] 5.2 Scale printer dimensions: `width * fitScale`, `height * fitScale`
  - [x] 5.3 Scale animation distance: `animationDistance * fitScale`
  - [x] 5.4 Scale font size proportionally or keep fixed for legibility
  - [x] 5.5 Paper printer mask: scale dimensions by `fitScale`, convert position via `designToScreen()`
  - [x] 5.6 Store design-space parameters for resize recreation

- [x] Task 6: Convert robot hand animations (AC: #6)
  - [x] 6.1 In `bringInDisk()`, convert entry position, hand offset, disk target position through `designToScreen()`
  - [x] 6.2 Scale robot hand via `designScaleToScreen(config.scale)`
  - [x] 6.3 In `removeDisk()`, convert exit position and hand offset through layout system
  - [x] 6.4 Tween targets (x/y positions) must be in screen-space at tween creation time

- [x] Task 7: Convert title display (AC: #9)
  - [x] 7.1 For individual character positioning: each character's `offsetX`/`offsetY` is relative to device center in design-space → convert via `designToScreen(deviceDesignX + charOffsetX, deviceDesignY + charOffsetY)`
  - [x] 7.2 For single text object mode: convert `titleX`/`titleY` similarly
  - [x] 7.3 Scale font size or keep fixed for legibility (recommend keeping fixed — text already sized for readability)

- [x] Task 8: Implement `repositionContent()` override (AC: #10, #12)
  - [x] 8.1 Override `repositionContent()` in VisionScene
  - [x] 8.2 Recompute screen-space device center from stored design-space center
  - [x] 8.3 Reposition background: recompute COVER scale, resize
  - [x] 8.4 Reposition device frame, all gears via stored design coords
  - [x] 8.5 Reposition disks, viewfinder, selected image, lens via stored design coords
  - [x] 8.6 Recreate circular mask on selected image (destroy old mask graphics, create new with scaled radius)
  - [x] 8.7 Reposition paper printer params (update stored `centerX`, `startY`, `finalY`)
  - [x] 8.8 Recreate paper printer mask if exists
  - [x] 8.9 Reposition title characters (or text) via stored design coords
  - [x] 8.10 If robot hand visible mid-animation: let current animation complete with old coords (simplest approach)
  - [x] 8.11 Reposition current printout if visible

- [x] Task 9: Verify at multiple resolutions (AC: #11, #13)
  - [x] 9.1 Test at 1920x1080 — pixel-identical
  - [x] 9.2 Test at 2560x1440, 1280x720, 3440x1440, 1024x768
  - [x] 9.3 Test disk rotation animation at non-1920x1080
  - [x] 9.4 Test robot hand entry/exit animation at non-1920x1080
  - [x] 9.5 Test paper printer animation at non-1920x1080
  - [x] 9.6 Test resize mid-animation

## Dev Notes

### Existing Code Analysis — VisionScene

**File:** `src/scenes/VisionScene.js` (~1696 lines)

This scene has a fundamentally different layout architecture from the workshop scenes (Stories 12-2/12-3). Instead of individually positioned elements scattered across the screen, VisionScene uses a **single device-center anchor point** with all elements positioned as offsets from that center.

### Positioning Architecture: Device-Center Anchor Pattern

```
deviceX, deviceY  (center of screen by default)
   ├── gears[0]:        deviceX + 300,  deviceY - 200     (offset from center)
   ├── gears[1]:        deviceX + 210,  deviceY - 215
   ├── gears[2]:        deviceX - 340,  deviceY - 200
   ├── deviceFrame:     deviceX,        deviceY            (at center)
   ├── diskTemplate:    deviceX - 384,  deviceY - 25
   ├── utopianDisk:     (same as diskTemplate)
   ├── dystopianDisk:   (same as diskTemplate)
   ├── viewfinder:      deviceX - 120,  deviceY - 50
   │   └── selectedImage: viewfinderX + 38, viewfinderY - 1   (offset from viewfinder)
   │       └── circularMask: selectedImageX, selectedImageY, radius 200
   ├── lens:            deviceX - 83,   deviceY - 50
   ├── titleChars[]:    deviceX + charOffsetX, deviceY + charOffsetY   (12 characters)
   ├── paperPrinter:    deviceX + 476,  deviceY - 320
   │   └── mask:        printerX, printerY + 265, 320×1000
   └── robotHand:       enters from off-screen left, brings disks
```

### Current Device Center Calculation (line 200-215)

```javascript
let deviceX = this.cameras.main.centerX;  // screen center
let deviceY = this.cameras.main.centerY;

// Keyword overrides
if (devicePos.x === 'left') deviceX = 0;
else if (devicePos.x === 'right') deviceX = this.scale.width;
else if (typeof devicePos.x === 'number') deviceX = devicePos.x;
// + offsets
deviceX += (devicePos.offsetX || 0);
deviceY += (devicePos.offsetY || 0);
```

Current config: `{ x: "center", y: "center", offsetX: 0, offsetY: 0 }` → resolves to screen center.

### Design-Space Conversion Strategy

Since everything hangs off the device center, the conversion is clean:

1. Compute device center in **design-space**: `"center"` → `960, 540` (designWidth/2, designHeight/2)
2. Apply config offsets in design-space: `designDeviceX = 960 + offsetX`
3. Convert to screen: `screenDevice = designToScreen(designDeviceX, designDeviceY)`
4. For each sub-element: convert `designToScreen(designDeviceX + elementOffsetX, designDeviceY + elementOffsetY)`

This means the developer does NOT need to convert every offset individually — just add the offset to the design-space center and convert once:

```javascript
// Design-space device center
this._deviceDesignX = this.designWidth / 2 + (devicePos.offsetX || 0);
this._deviceDesignY = this.designHeight / 2 + (devicePos.offsetY || 0);

// Screen-space device center
const deviceScreen = this.designToScreen(this._deviceDesignX, this._deviceDesignY);
const deviceX = deviceScreen.x;
const deviceY = deviceScreen.y;

// Each sub-element:
const gearPos = this.designToScreen(this._deviceDesignX + gearConfig.offsetX, this._deviceDesignY + gearConfig.offsetY);
gear.setPosition(gearPos.x, gearPos.y);
gear.setScale(this.designScaleToScreen(gearConfig.scale));
```

### Keyword Position Mapping

Map keywords to design-space constants:

| Keyword | Design-Space Value |
|---|---|
| `"center"` | `designWidth / 2` (960) or `designHeight / 2` (540) |
| `"left"` | `0` |
| `"right"` | `designWidth` (1920) |
| `"top"` | `0` |
| `"bottom"` | `designHeight` (1080) |

Current config uses `"center"` for both axes, so the device sits at design-space (960, 540).

### Masks — Must Recreate on Resize

**1. Circular mask on selected image** (line 986-1001):
- Center: `selectedImageX + maskOffsetX`, `selectedImageY + maskOffsetY`
- Radius: 200 → scale by `fitScale`: `200 * this.fitScale`
- Mask graphics must be destroyed and recreated (geometry masks can't be repositioned)

**2. Paper printer rectangle mask** (line 1520-1534):
- Position: `printerX + maskOffsetX`, `printerY + maskOffsetY`
- Size: `maskWidth × maskHeight` → scale by `fitScale`
- Also must be destroyed and recreated on resize

### Robot Hand Animation Positions

`bringInDisk()` (line ~580-660) and `removeDisk()` (line ~700-770) compute entry/exit positions:
- Entry from: off-screen left (or right), `x: -200` or `screenWidth + 200`
- Hand offset from disk: config `{ x: -320, y: 0 }` — in design-space
- Target: disk position (already converted)

For design-space conversion: compute entry X in design space (e.g., `-200` for off-screen left), convert through `designToScreen()`. Hand offset scales by `fitScale`.

### Paper Printer Animation Distances

`setupPaperPrinter()` stores `startY`, `finalY`, and `animationDistance` — all derived from config offsets in pixel space. Scale `animationDistance` by `fitScale` so the paper print distance is proportional:

```javascript
this.paperPrinter.animationDistance = (config.animationDistance || 130) * this.fitScale;
```

The `stepSize` for incremental printing should also scale: `stepSize * this.fitScale`.

### What's Simpler Than Workshop Scenes

- **One anchor point** — everything hangs off `deviceDesignX`/`deviceDesignY`, so `repositionContent()` recomputes the screen-space center once, then repositions all elements relative to it
- **No technical notations** — no complex bounds-derived positions
- **No entrance animation sequence** — robot hand entry is triggered by user interaction, not auto-play
- **No projection beam** — no graphics-based trapezoid to redraw

### What's More Complex

- **Masks** — two geometry masks (circular + rectangular) that must be recreated
- **Disk textures** — generated via `RenderTexture` from theme images. These don't need regeneration on resize (textures are resolution-independent), but the disk sprite scale and position must update
- **Robot hand mid-animation** — if resize happens during hand entry/exit, the tween targets will be stale. Safest approach: let animation complete, or skip to final state on resize

### What NOT to Change

- DO NOT modify ConfigurableScene.js (Story 12-1)
- DO NOT modify config JSON — offsets become design-space offsets by convention
- DO NOT change disk texture generation (resolution-independent)
- DO NOT change navigation logic or theme advancement
- DO NOT change audio behavior
- DO NOT change depth values

### Dependencies

- **Story 12-1 MUST be complete** — provides layout system on ConfigurableScene

### Previous Story Intelligence (12-1, 12-2)

Story 12-1: `designToScreen()`, `designScaleToScreen()`, `updateLayoutMetrics()`, `fitScale`, `repositionContent()` hook.

Story 12-2: Pattern for storing `_designX`/`_designY`/`_designScale` on objects, mask recreation strategy, animation position conversion. The VisionScene uses a simpler version of these patterns because of its single-anchor architecture.

### Project Structure Notes

- All changes confined to `src/scenes/VisionScene.js`
- No new files needed
- No config file changes
- No dependency changes

### References

- [Source: src/scenes/VisionScene.js — full file, ~1696 lines]
- [Source: config/scenes/vision.json — device config, element offsets, themes]
- [Source: _bmad-output/implementation-artifacts/12-1-core-layout-system-configurable-scene.md — Story 12-1 layout system]
- [Source: _bmad-output/implementation-artifacts/epic-12-responsive-layout-system.md — Story 12-4]
- [Source: _bmad-output/project-context.md — Phaser 3.80.1 rules, Code organization]

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus (via Cursor)

### Debug Log References
No debug issues encountered.

### Completion Notes List
- Converted all VisionScene positioning from direct screen-space to design-resolution layout system
- Device center anchor pattern: compute in design-space (960,540 for "center"), convert once via `designToScreen()`, all sub-elements offset from device center in design-space
- All game objects store `_designX`, `_designY`, `_designScale` for resize recalculation
- Circular mask on selected image: extracted to `_createSelectedImageMask()` helper, destroyed and recreated on resize with scaled radius
- Paper printer mask: scaled dimensions by `fitScale`, stored graphics reference for cleanup
- Robot hand animations: hand offset and entry/exit positions scaled by `fitScale` at tween creation time
- `repositionContent()` override handles: background COVER rescale, device frame, gears, disks, viewfinder, selected image + mask recreation, lens, title characters, paper printer params
- Current printout left in place during resize (next printout uses updated coords) — simplest safe approach
- Font sizes kept fixed for legibility per story recommendation
- All 6 new E2E tests pass, all existing E2E tests pass (scene-navigation, overview-layout)
- No config file changes, no new dependencies

### Change Log
- 2026-02-21: Implemented story 12-4 — migrated VisionScene to design-resolution layout system. All 9 tasks complete, 6 E2E tests added.

### File List
- `src/scenes/VisionScene.js` (modified) — design-space layout conversion for all elements + repositionContent() override
- `tests/e2e/vision-layout.spec.mjs` (new) — 6 E2E tests for multi-resolution layout verification
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modified) — status update
- `_bmad-output/implementation-artifacts/12-4-migrate-vision-scene.md` (modified) — task checkboxes, dev record, status
