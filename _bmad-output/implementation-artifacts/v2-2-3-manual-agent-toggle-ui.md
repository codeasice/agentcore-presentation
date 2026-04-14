# Story 2.3: Manual/Agent Toggle UI (v2)

Status: review

## Story
As a presenter, I want a visible toggle in the World scene that switches between Manual and Agent mode.

## Acceptance Criteria
- [x] Steampunk-styled toggle switch displayed, defaults to Manual
- [x] Toggle clearly labels "Manual" and "Agent" modes
- [x] Manual mode: typed commands → direct game actions (client-side)
- [x] Agent mode: typed commands → AgentCoreService → backend
- [x] Connection status indicator when in Agent mode
- [x] Mode switches instantly with no delay
- [x] Both modes produce same visual game actions (move, gesture, powerup)
- [x] Manual mode always works as fallback — if Agent fails, toggle to Manual recovers
- [x] GameControlBridge tool system enabled/disabled with mode
- [x] `world:mode-changed` event emitted on toggle
- [x] Toggle cleaned up on scene shutdown

## File List
- `src/scenes/7-WorldScene.js` (toggle UI, mode switching, AgentCoreService integration)

---
**Story Created:** 2026-03-18 | **Epic:** Epic 2 (v2)
