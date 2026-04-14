# Story 1.4: Workshop Offline Verification & Presentation Fallback (v2)

Status: review

Epic: Epic 1 — Workshop Component Showcase (v2 4-week sprint)
Source: `_bmad-output/planning-artifacts/epics-v2.md`

## Story

As a presenter,
I want the Workshop scene to work entirely offline with no backend dependency,
So that I have a guaranteed-functional presentation even if all live integrations fail.

## Acceptance Criteria

**Given** the Workshop scene is loaded
**When** there is no network connectivity and no backend running
**Then** all 9 component cards display correctly with full data
**And** all interactions (expand, collapse, navigate) work without errors
**And** component cards show visual state (highlighted when active, dimmed when not)
**And** the scene can be navigated to and from adjacent scenes (Overview → Workshop → World)
**And** the presenter can deliver a complete presentation using only Overview + Workshop scenes

*Covers: FR20, FR37, FR38, FR80*

## Tasks / Subtasks

- [x] Task 1: Audit for backend dependencies
  - [x] Grep WorkshopScene for fetch/AgentCore/backend/WebSocket references
  - [x] Confirmed: zero backend calls — only comment-level reference to "AgentCore"
  - [x] ConfigManager loads `6-workshop-components.json` from static `public/` directory
  - [x] All card interactions (expand/collapse/navigate) are client-side only
- [x] Task 2: Add visual state dimming
  - [x] Non-selected cards dimmed (alpha 0.55-0.7 on text/graphics)
  - [x] Selected card at full opacity with gold highlight border
  - [x] Clear visual distinction between active and inactive cards
- [x] Task 3: Verify scene navigation
  - [x] Workshop in SceneManager.sceneOrder at index 6
  - [x] Transition config: nextScene → WorldScene
  - [x] Keyboard nav (arrows, Space, Enter, PageUp/PageDown) inherited from ConfigurableScene
  - [x] Nav menu inherited from BaseScene

## Dev Notes

### Offline Architecture

The Workshop scene is fully self-contained:
- **Data**: `public/config/scenes/6-workshop-components.json` — static JSON served by Vite/web server
- **Scene config**: `public/config/scenes/6-workshop.json` — static JSON
- **Assets**: `public/assets/scenes/6-workshop/` — static images
- **No imports from**: AgentCoreService, VoiceIOService, GameControlBridge, OverlayUIHelper
- **No network calls**: All interactions are DOM events + Phaser events

### Presentation Fallback

If all live integrations fail:
1. Navigate to Workshop scene via SceneManager or keyboard
2. All 9 components display with full CLI, code, output, cost data
3. Presenter walks through cards using click/Enter/arrows
4. Complete educational value delivered without any backend

## Dev Agent Record

### Agent Model Used
Claude (Cursor AI Agent)

### Completion Notes List
- Audited WorkshopScene: zero backend dependencies confirmed
- Added card dimming for non-selected cards (alpha-based visual state)
- Verified scene navigation: SceneManager index 6, nextScene=WorldScene
- All ACs satisfied — scene works fully offline

## File List
- `src/scenes/6-WorkshopScene.js` (modified — added card dimming in highlightCard)

## Change Log
- 2026-03-18: Added visual dimming for non-selected cards. Verified offline operation and scene navigation.

---

**Story Created:** 2026-03-18
**Epic:** Epic 1: Workshop Component Showcase (v2)
