# Story 12.6: Align OpeningScene Coordinate System (Optional)

Status: review

## Story

As a developer,
I want to evaluate whether OpeningScene's existing world-coordinate system should be migrated to the shared design-resolution system, or documented as a deliberate exception,
so that the project has a clear, documented rationale for its coordinate system architecture.

## Acceptance Criteria

1. Decision documented: migrate or keep separate (with rationale)
2. If migrated: parallax layers use design-resolution system, letterbox behavior preserved
3. If migrated: all parallax elements (balloon, city, smoke, foreground) reposition correctly
4. If kept: document in code comments and development guide why two systems coexist
5. No visual regression at 1920x1080 regardless of decision

## Tasks / Subtasks

- [x] Task 1: Analyze and document the two coordinate systems (AC: #1)
  - [x] 1.1 Compare OpeningScene's `worldToScreen()`/`worldScale` with ConfigurableScene's `designToScreen()`/`fitScale` — document mathematical equivalence
  - [x] 1.2 Identify the one material difference: `worldWidth`/`worldHeight` derived from background image vs fixed 1920x1080
  - [x] 1.3 Assess letterbox behavior: OpeningScene uses FIT mode for the background (letterbox bars visible when aspect ratio differs) vs ConfigurableScene uses COVER for background + FIT for content overlay
  - [x] 1.4 Evaluate whether letterbox bars on OpeningScene are acceptable, desirable, or problematic for the presentation
  - [x] 1.5 Write decision document with recommendation (see Decision Framework below)

- [x] Task 2A: If decision is KEEP SEPARATE (recommended path)
  - [x] 2A.1 Add code comment block at top of `worldToScreen()` in OpeningScene explaining the relationship to the design-resolution system
  - [x] 2A.2 Add code comment block in ConfigurableScene near `designToScreen()` noting that OpeningScene uses a parallel system
  - [x] 2A.3 Update development guide (`_bmad-output/development-guide-main.md`) with a "Coordinate Systems" section documenting both systems
  - [x] 2A.4 Verify no regression at 1920x1080

- N/A Task 2B: If decision is MIGRATE (decision was KEEP SEPARATE)
  - [ ] 2B.1 Make OpeningScene's `worldWidth`/`worldHeight` feed into ConfigurableScene's `designWidth`/`designHeight`
  - [ ] 2B.2 Replace `worldToScreen()` calls with `designToScreen()` (or alias one to the other)
  - [ ] 2B.3 Replace `worldScale` usage with `fitScale`
  - [ ] 2B.4 Preserve FIT-mode background scaling (letterbox bars) — this is the OpeningScene's intended behavior
  - [ ] 2B.5 Update `handleResize()` to call `updateLayoutMetrics()` instead of recomputing inline
  - [ ] 2B.6 Verify all parallax elements reposition correctly
  - [ ] 2B.7 Verify balloon, city elements, smoke, foreground layers still work
  - [ ] 2B.8 Verify no regression at 1920x1080, 1280x720, 3440x1440

## Dev Notes

### The Two Coordinate Systems — Side-by-Side Comparison

| Property | OpeningScene | ConfigurableScene (Story 12-1) |
|---|---|---|
| Design dimensions | `worldWidth`, `worldHeight` (from bg image) | `designWidth`, `designHeight` (fixed 1920x1080) |
| Scale factor | `worldScale = Math.min(scaleX, scaleY)` | `fitScale = Math.min(scaleX, scaleY)` |
| Coord conversion | `worldToScreen(worldX, worldY)` | `designToScreen(designX, designY)` |
| Inverse conversion | `screenToWorld(screenX, screenY)` | (not yet implemented) |
| Background mode | FIT — letterbox bars visible | COVER for bg, FIT for overlay content |
| Resize handler | `handleResize()` → recomputes `worldScale` | `handleResizeConfigurable()` → calls `updateLayoutMetrics()` |
| Centering math | `centerX + (worldX - worldWidth/2) * worldScale` | `designX * fitScale + offsetX` |

**Mathematical equivalence proof:**

OpeningScene: `screenX = centerX + (worldX - worldWidth/2) * worldScale`

Expanding: `screenX = screenW/2 + worldX * worldScale - worldWidth/2 * worldScale`

ConfigurableScene: `screenX = designX * fitScale + offsetX` where `offsetX = (screenW - designWidth * fitScale) / 2`

Expanding: `screenX = designX * fitScale + screenW/2 - designWidth/2 * fitScale`

These are **identical** when `worldScale = fitScale` and `worldWidth = designWidth`. The two systems produce the same screen coordinates given the same inputs.

### Why They're Currently Separate

1. **OpeningScene came first** — the world-coordinate system was built before the design-resolution system was conceived
2. **Dimensions come from the image** — OpeningScene derives `worldWidth`/`worldHeight` from the actual background image dimensions, which may not be exactly 1920x1080
3. **FIT vs COVER** — OpeningScene uses FIT for the background (letterbox bars acceptable for the parallax intro scene), while ConfigurableScene uses COVER for backgrounds (no bars) and FIT for content overlay

### Decision Framework

**Recommend KEEP SEPARATE if:**
- The OpeningScene background image is not 1920x1080 (different aspect ratio creates different FIT behavior)
- Letterbox bars on the opening scene are acceptable/desirable
- The cost of migration outweighs the benefit (OpeningScene's resize already works correctly)
- The risk of breaking the parallax scene's complex animation system is unacceptable

**Recommend MIGRATE if:**
- Maintaining two coordinate systems causes confusion for developers
- Future scenes will need both parallax AND design-resolution features
- The background image IS 1920x1080 (making dimensions identical, migration trivial)
- A unified API (`designToScreen()` everywhere) simplifies the codebase

### Current OpeningScene Background

The background image is loaded from config as `scene-bg` texture. If the image is 1920x1080, then `worldWidth = 1920`, `worldHeight = 1080`, making the systems numerically identical at all resolutions.

Check the actual image dimensions before deciding:
```javascript
// In browser console or test:
const tex = scene.textures.get('scene-bg');
console.log(tex.source[0].width, tex.source[0].height);
```

### Migration Path (if chosen)

The simplest migration would be to **alias** rather than replace:

```javascript
// In OpeningScene, after createParallaxLayers sets worldWidth/worldHeight:
this.designWidth = this.worldWidth;
this.designHeight = this.worldHeight;
this.updateLayoutMetrics(); // Now fitScale, offsetX, offsetY are set

// Alias for backward compatibility:
get worldScale() { return this.fitScale; }
worldToScreen(worldX, worldY) { return this.designToScreen(worldX, worldY); }
```

This preserves all existing code while unifying the underlying system. The `worldToScreen()` method becomes a thin wrapper.

### Risk Assessment

| Approach | Risk | Effort | Benefit |
|---|---|---|---|
| Keep separate | Low (no changes) | 1-2 hours (docs only) | Clear documentation |
| Migrate (alias) | Medium (could break parallax) | 3-4 hours | Unified API |
| Migrate (full) | High (rewrite resize logic) | 6-8 hours | Clean architecture |

**Recommendation from epic:** Defer migration unless letterbox bars are a problem. The alias approach is the safest migration path if unification is desired later.

### OpeningScene Resize Handler (line 878-992)

Already comprehensive — handles:
- Background rescale + recenter
- Settings menu repositioning (edge-anchored)
- Mute button repositioning
- `worldScale` recomputation
- `updateSpritesForResize()` → balloon, smoke, city elements, details, foreground layers

All element repositioning uses `worldToScreen()` → the system works correctly. Migration adds no functional benefit — only API consistency.

### What NOT to Change

- DO NOT break the parallax animation system
- DO NOT change the FIT-mode background behavior (letterbox bars are by design)
- DO NOT remove `worldToScreen()`/`screenToWorld()` — even if migrating, keep as aliases for backward compatibility
- DO NOT change city element path-based animations
- DO NOT change smoke emitter positioning logic

### Dependencies

- **Story 12-1 MUST be complete** — provides the design-resolution system to compare/align with
- No dependency on Stories 12-2 through 12-5

### Previous Story Intelligence

Story 12-1 establishes `designToScreen()`, `fitScale`, `updateLayoutMetrics()` on ConfigurableScene. The key insight from 12-1 is that text elements store `_designX`/`_designY` — OpeningScene's elements already store world coords in a similar pattern (`balloonWorld.x`, `worldX`/`worldY` on smoke emitters).

### Project Structure Notes

- If keeping separate: only documentation changes
- If migrating: changes to `src/scenes/OpeningScene.js` only (aliases, no functional changes)
- No config file changes
- No dependency changes

### References

- [Source: src/scenes/OpeningScene.js — worldToScreen() at lines 769-789, handleResize() at lines 878-992, createParallaxLayers() at line 1092]
- [Source: src/scenes/ConfigurableScene.js — designToScreen() and layout system from Story 12-1]
- [Source: _bmad-output/implementation-artifacts/12-1-core-layout-system-configurable-scene.md — layout math]
- [Source: _bmad-output/implementation-artifacts/epic-12-responsive-layout-system.md — Story 12-6]
- [Source: _bmad-output/project-context.md — Scene inheritance hierarchy]

## Decision Document

### Decision: KEEP SEPARATE

**Date:** 2026-02-21

#### Analysis Summary

| Finding | Detail |
|---|---|
| Background image dimensions | 1920x1080 (confirmed via JPEG SOF marker at offset 17244) |
| worldWidth/designWidth | Both 1920 — numerically identical |
| worldHeight/designHeight | Both 1080 — numerically identical |
| worldScale vs fitScale | Both `Math.min(screenW/1920, screenH/1080)` — identical formula |
| worldToScreen vs designToScreen | Mathematically equivalent (proven: both expand to `coord * scale + (screenDim/2 - 960 * scale)`) |
| Background scaling | OpeningScene: FIT (letterbox bars). ConfigurableScene: COVER (no bars) + FIT for content overlay |

#### Rationale

1. **Systems are numerically identical.** Since the background image is 1920x1080, `worldWidth = designWidth` and `worldScale = fitScale` at all resolutions. Both coordinate conversion functions produce the same screen coordinates for the same inputs.

2. **The one real difference is intentional.** OpeningScene uses FIT for its background (letterbox bars visible at non-16:9 ratios), while ConfigurableScene uses COVER for backgrounds. This is by design — the parallax intro scene's FIT behavior preserves the full background image, which is correct for a cinematic opening.

3. **Migration risk outweighs benefit.** OpeningScene has a complex parallax animation system (balloon, city elements, smoke emitters, foreground layers) all using `worldToScreen()`. Changing the underlying system risks breaking these interconnected animations. Since the math is already identical, the only gain would be API naming consistency.

4. **Cost-benefit analysis:**
   - Migration cost: 3-4 hours minimum, risk of parallax breakage
   - Migration benefit: API naming consistency only (no functional improvement)
   - Keep separate cost: 1-2 hours (documentation only)
   - Keep separate benefit: Zero risk, clear documentation of architectural intent

#### Letterbox Assessment

Letterbox bars on OpeningScene are **acceptable and desirable**:
- The opening is a cinematic parallax scene, not a UI layout
- FIT mode ensures the full artistic composition is always visible
- Bars only appear at non-16:9 ratios (the target presentation display is 16:9)
- ConfigurableScene's COVER mode is correct for content scenes (no wasted space)

## Dev Agent Record

### Agent Model Used

Claude claude-4.6-opus (via Cursor)

### Debug Log References

- Verified background image dimensions via JPEG SOF marker parsing (3 SOF markers found: 160x90 thumbnail, 160x90 thumbnail, 1920x1080 full image)
- Confirmed mathematical equivalence of coordinate systems by algebraic expansion

### Completion Notes List

- Task 1: Analyzed both coordinate systems, confirmed numerical equivalence, decision is KEEP SEPARATE
- Task 2A: Added cross-reference JSDoc comments to worldToScreen() and designToScreen(), added Coordinate Systems section to development guide
- Task 2B: Skipped — decision was KEEP SEPARATE
- Regression check: Full E2E suite run (42 passed, 65 pre-existing failures unrelated to this story, 4 skipped). No new failures introduced. Navigation through all scenes confirmed working.

### Change Log

- 2026-02-21: Story 12-6 implemented — decision KEEP SEPARATE, documentation added

### File List

- `src/scenes/OpeningScene.js` — Updated JSDoc on `worldToScreen()` with cross-reference to design-resolution system
- `src/scenes/ConfigurableScene.js` — Updated JSDoc on `designToScreen()` with cross-reference to world coordinate system
- `_bmad-output/development-guide-main.md` — Added "Coordinate Systems" section documenting both systems
- `_bmad-output/implementation-artifacts/12-6-align-opening-scene-optional.md` — Story file with decision document
