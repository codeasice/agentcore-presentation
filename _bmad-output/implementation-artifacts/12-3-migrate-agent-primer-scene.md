# Story 12.3: Migrate AgentPrimerScene to Design-Resolution Layout

Status: review

## Story

As a presenter,
I want the Agent Primer scene to render correctly at any resolution,
so that all layered workshop elements maintain alignment across different displays.

## Acceptance Criteria

1. Workshop background fills viewport (COVER mode)
2. Projection screen, automaton diagrams, blueprint overlay positioned via `designToScreen()`
3. All component sprites positioned and scaled via layout system
4. Connection lines, leader lines, probe lines redrawn on resize
5. Text blurb, pointer line, title block, technical notations repositioned on resize
6. Entrance animations (screen descent, saw blade, front half falling, automaton reveal) use design coords
7. Saw blade animation path scales with layout metrics
8. Automaton geometry mask repositioned and resized on resize
9. `repositionContent()` override handles all scene-specific elements
10. Renders correctly at: 1920x1080, 2560x1440, 1280x720, 3440x1440, 1024x768
11. Window resize mid-scene maintains alignment between all layers
12. No visual regression at 1920x1080

## Tasks / Subtasks

- [x] Task 1: Apply Story 12-2 patterns to all shared elements (AC: #1-5, #9)
  - [x] 1.1 Convert `createWorkshopEnvironment()` — background stretch, projection screen via `designToScreen()`, projection beam coords via `designToScreen()`
  - [x] 1.2 Convert `createAutomatonDiagrams()` — intact, cross-section, blueprint overlay all via `designToScreen()` and `designScaleToScreen()`
  - [x] 1.3 Convert `createComponentSprites()` — all `anatomicalX`/`anatomicalY`/`anatomicalScale` through layout system
  - [x] 1.4 Convert connection line methods — `createSidePanelConnectionLine()`, `createPolicyCalloutLeaderLine()`, `createProbeLines()` all use `designToScreen()` for endpoints
  - [x] 1.5 Convert `createSidePanelLabel()` positions via layout system
  - [x] 1.6 Convert `createTitleBlock()` container position via `designToScreen()`
  - [x] 1.7 Convert `createTechnicalNotations()` — derived from automaton bounds (auto-correct after automaton repositioned)
  - [x] 1.8 Convert `positionTextBlurb()` and `drawPointerLine()` — use design coords with screen-bounds clamping
  - [x] 1.9 Store `_designX`, `_designY`, `_designScale` on all positioned objects for resize use

- [x] Task 2: Convert automaton geometry mask (AC: #8)
  - [x] 2.1 In `createAutomatonMask()`, convert mask rectangle position via `designToScreen()`
  - [x] 2.2 Scale mask width/height by `fitScale` — `maskW * this.fitScale`, `maskH * this.fitScale`
  - [x] 2.3 Store design-space mask params: `this._maskDesignX`, `_maskDesignY`, `_maskDesignW`, `_maskDesignH`
  - [x] 2.4 Create helper `recreateAutomatonMask()` that destroys and recreates the mask shape from design coords
  - [x] 2.5 If debug rectangle exists, also recreate it in `recreateAutomatonMask()`
  - [x] 2.6 After mask recreation, reapply to `automatonIntact` and any active saw blade object

- [x] Task 3: Convert entrance animations to design coords (AC: #6, #7)
  - [x] 3.1 `animateScreenDescent()` — convert `startY` (-800) via `designToScreen(960, -800).y`, final Y is stored `_designY`
  - [x] 3.2 `animateProjectorActivation()` — beam is graphics-based, draw with design-coord conversions
  - [x] 3.3 `animateAutomatonAppearance()` — no position change needed (automaton already at design coords from create)
  - [x] 3.4 `animateSawBladeCut()` — convert `imageConfig.x` (850), `startY` (-100), `endY` (1050) through `designToScreen()`; spinning image scale via `designScaleToScreen()`
  - [x] 3.5 Apply automaton mask to saw blade sprite after creation: `this.applyAutomatonMask(this.sawBladeSprite)`
  - [x] 3.6 `animateFrontHalfFalling()` — scale fall offset by `fitScale`: `y: '+=' + (400 * this.fitScale)`
  - [x] 3.7 `skipEntranceAnimation()` — set final positions using `designToScreen()` values

- [x] Task 4: Implement `repositionContent()` override (AC: #9, #11)
  - [x] 4.1 Override `repositionContent()` in AgentPrimerScene
  - [x] 4.2 Reposition workshop background: `setDisplaySize(vw, vh)`
  - [x] 4.3 Reposition all image objects (screen, automatons, blueprint) via stored `_designX`/`_designY`/`_designScale`
  - [x] 4.4 Reposition all component sprites via stored design coords
  - [x] 4.5 Redraw all connection line graphics (clear + redraw with converted coords)
  - [x] 4.6 Reposition side panel labels via design coords
  - [x] 4.7 Reposition title block container via design coords
  - [x] 4.8 Destroy and recreate technical notations from new automaton bounds
  - [x] 4.9 Call `recreateAutomatonMask()` to update mask bounds
  - [x] 4.10 If text blurb visible: reposition via `positionTextBlurb()`, redraw pointer line
  - [x] 4.11 If entrance animation is mid-flight during resize: active tweens continue to targets; repositionContent handles static elements; next step uses fresh designToScreen values

- [x] Task 5: Evaluate shared code extraction (AC: N/A — code quality)
  - [x] 5.1 After migration, compare `repositionContent()` body with Story 12-2's AgentCoreOverviewScene version
  - [x] 5.2 If >80% overlap, extract shared helpers to a mixin or utility (e.g., `repositionWorkshopElements(scene)`)
  - [x] 5.3 If overlap is superficial (different element lists, different mask handling), keep separate — document rationale

- [x] Task 6: Verify at multiple resolutions (AC: #10, #12)
  - [x] 6.1 Test at 1920x1080 — pixel-identical to current behavior
  - [x] 6.2 Test at 2560x1440, 1280x720, 3440x1440, 1024x768
  - [x] 6.3 Test entrance animation at non-1920x1080 — saw blade path, screen descent, front half fall all proportional
  - [x] 6.4 Test resize during entrance animation — verify graceful behavior
  - [x] 6.5 Test resize mid-component-display — all layers stay aligned

## Dev Notes

### Existing Code Analysis — AgentPrimerScene

**File:** `src/scenes/AgentPrimerScene.js` (~2466 lines)

This scene is structurally near-identical to AgentCoreOverviewScene (Story 12-2). Both share the same workshop layout pattern: background + projection screen + automaton diagrams + component sprites + connection lines + title block + technical notations + text blurb + pointer line.

### Key Differences from AgentCoreOverviewScene

| Feature | AgentPrimerScene | AgentCoreOverviewScene |
|---|---|---|
| Entrance animation | Full sequence (screen descent → projector → automaton → saw blade → front falls → reveal) | Skipped — robot pre-exposed |
| Automaton mask | Yes — `createAutomatonMask()` clips intact automaton + saw blade to rectangle | No mask |
| Saw blade `endY` | Config provides explicit `endY: 1050` | Computes from automaton height |
| Config key | `agent-primer` | `agentcore-overview` |

Everything else (components, connection lines, title block, notations, text blurb, pointer line) is identical in structure and positioning logic.

### Automaton Mask — Additional Element Not in Story 12-2

`createAutomatonMask()` (line 683-731) creates a geometry mask that clips the intact automaton and saw blade sprite to a rectangular region:

```javascript
// Current: absolute coords from automaton position + config offsets
const refX = this.automatonIntact ? this.automatonIntact.x : this.cameras.main.width / 2;
const refY = this.automatonIntact ? this.automatonIntact.y : config.assets.automatonIntact.y;
const rectX = refX + offsetX - maskW / 2;
const rectY = refY + offsetY - maskH / 2;
```

Config: `{ enabled: true, x: 0, y: 0, width: 1100, height: 708, debug: false }`

On resize, the mask MUST be destroyed and recreated:
1. `this.automatonMaskShape` (invisible graphics) — destroy, recreate with scaled dimensions
2. `this.automatonMask` (geometry mask) — recreate from new shape
3. Reapply mask to `automatonIntact` (and saw blade if mid-animation)
4. If debug: `this.automatonMaskDebug` — destroy and recreate stroke rectangle

**Mask dimension scaling:** The mask width/height should scale by `fitScale` (not coverScale) since it clips content-layer elements:

```javascript
const scaledW = maskConfig.width * this.fitScale;
const scaledH = maskConfig.height * this.fitScale;
const pos = this.designToScreen(refDesignX + offsetX, refDesignY + offsetY);
const rectX = pos.x - scaledW / 2;
const rectY = pos.y - scaledH / 2;
```

### Saw Blade Animation Path

AgentPrimerScene has explicit `startY` and `endY` in config:
- `sawBladeImage.x`: 850 (design-space)
- `sawBladeImage.startY`: -100 (design-space, above viewport)
- `sawBladeImage.endY`: 1050 (design-space, below automaton)

Convert both start and end Y through `designToScreen()`:

```javascript
const startPos = this.designToScreen(imageConfig.x, imageConfig.startY);
const endPos = this.designToScreen(imageConfig.x, imageConfig.endY);
this.sawBladeSprite.setPosition(startPos.x, startPos.y);
// Tween to endPos.y
```

### Entrance Animation During Resize

If the window is resized mid-entrance-animation, the safest approach is:
- **Active tweens** continue to their current targets (don't interrupt)
- **Next animation step** will use fresh `designToScreen()` values at that point
- The `repositionContent()` method repositions static elements; animating elements catch up when their tween completes and next step begins
- If visual glitch during resize-while-animating is unacceptable, an alternative is to `skipEntranceAnimation()` on resize

### Pattern Reuse from Story 12-2

Follow the exact same patterns established in Story 12-2 for:
- Storing `_designX`, `_designY`, `_designScale` on every positioned object
- `repositionContent()` structure (background → images → sprites → graphics-redraw → containers → text blurb)
- Connection line redraw helpers (clear + redraw with `designToScreen()`)
- Technical notations destroy + recreate from updated automaton bounds

The additional work beyond 12-2 is:
1. Automaton mask recreation
2. Entrance animation coord conversion
3. Saw blade path scaling

### What NOT to Change

- DO NOT modify ConfigurableScene.js or AgentCoreOverviewScene.js
- DO NOT modify config JSON — existing coords become design-space coords
- DO NOT change entrance animation sequence/timing/easing
- DO NOT change component navigation logic
- DO NOT change depth values or blend modes

### Dependencies

- **Story 12-1 MUST be complete** — provides layout system on ConfigurableScene
- **Story 12-2 benefits from** — patterns for workshop scene migration are established there. Not a hard dependency, but strongly recommended to complete 12-2 first.

### Previous Story Intelligence (12-1 and 12-2)

Story 12-1 provides: `designToScreen()`, `designScaleToScreen()`, `updateLayoutMetrics()`, `fitScale`, `offsetX`, `offsetY`, `repositionContent()` hook.

Story 12-2 establishes patterns for: storing `_designX`/`_designY` on objects, `repositionContent()` override structure, graphics redraw helpers, technical notations recreation, text blurb repositioning with screen-bounds clamping.

### Project Structure Notes

- All changes confined to `src/scenes/AgentPrimerScene.js`
- If shared code extracted (Task 5), may create utility in `src/utils/` or mixin — follow project conventions
- No config file changes
- No dependency changes

### References

- [Source: src/scenes/AgentPrimerScene.js — full file, ~2466 lines]
- [Source: config/scenes/agent-primer.json — element positions and config]
- [Source: _bmad-output/implementation-artifacts/12-2-migrate-agentcore-overview-scene.md — Story 12-2 patterns]
- [Source: _bmad-output/implementation-artifacts/12-1-core-layout-system-configurable-scene.md — Story 12-1 layout system]
- [Source: _bmad-output/implementation-artifacts/epic-12-responsive-layout-system.md — Story 12-3]
- [Source: _bmad-output/project-context.md — Phaser 3.80.1 rules, Code organization]

## Dev Agent Record

### Agent Model Used
claude-4.6-opus-high-thinking

### Debug Log References
- Initial test run: 3 failures from `game.scale.resize` access pattern — fixed by using `window.sceneManager?.getCurrentScene?.()?.game` pattern from Story 12-2

### Completion Notes List
- Applied all Story 12-2 patterns identically: `designToScreen()`, `designScaleToScreen()`, `_designX/_designY/_designScale` storage
- Extracted draw helpers (`_drawSidePanelLine`, `_drawPolicyLeaderLine`, `_drawProbeLines`) for connection line redraw on resize
- Implemented `createAutomatonMask()` with design-space params (`_maskDesignX/Y/W/H`) and `recreateAutomatonMask()` for resize
- `recreateAutomatonMask()` reapplies mask to `automatonIntact`, `sawBladeSprite`, and `sawBladeVideo`
- `animateSawBladeCut()` converts both `startY` (-100) and explicit `endY` (1050) through `designToScreen()`
- `animateFrontHalfFalling()` scales fall offset by `fitScale`
- Task 5 evaluation: ~90% overlap with 12-2 `repositionContent()` but mask handling is scene-specific — kept separate per story guidance
- All 9 E2E tests pass; 16 regression tests (Stories 12-1 + 12-2) pass with zero regressions

### File List
- `src/scenes/AgentPrimerScene.js` — all layout system migration changes
- `tests/e2e/primer-layout.spec.mjs` — new E2E test file (9 tests)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — status update
- `_bmad-output/implementation-artifacts/12-3-migrate-agent-primer-scene.md` — story completion
