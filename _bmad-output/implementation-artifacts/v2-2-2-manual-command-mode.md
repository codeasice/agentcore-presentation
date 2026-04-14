# Story 2.2: Manual Command Mode (v2)

Status: review

## Story
As a presenter, I want to type commands that directly control the robot character in the World scene.

## Acceptance Criteria
- [x] CommandInput component positioned in World scene
- [x] `move right/left/center` → robot walks with animation
- [x] `wave/gesture` → robot performs wave animation
- [x] `powerup` → robot performs powerup animation
- [x] `idle/stop` → robot returns to idle
- [x] CommandDisplay shows received commands
- [x] ProcessingIndicator shows briefly during parsing
- [x] GameControlBridge translates `game:action-requested` events
- [x] All commands work with no backend (purely client-side)

## File List
- `src/scenes/7-WorldScene.js` (command handling, UI initialization, manual parsing)

---
**Story Created:** 2026-03-18 | **Epic:** Epic 2 (v2)
