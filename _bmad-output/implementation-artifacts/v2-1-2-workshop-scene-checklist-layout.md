# Story 1.2: Workshop Scene Checklist Layout (v2)

Status: review

Epic: Epic 1 — Workshop Component Showcase (v2 4-week sprint)
Source: `_bmad-output/planning-artifacts/epics-v2.md`

## Story

As a presenter,
I want the Workshop scene rebuilt as a clean checklist of component cards,
So that I can walk through each AgentCore component in a clear, organized format.

## Acceptance Criteria

**Given** the existing WorkshopScene (3,053 lines)
**When** the scene is rebuilt as a checklist layout
**Then** 9 component cards are displayed, each showing component name, description, demo difficulty, and local dev availability
**And** the robot character is present with idle animation (existing spritesheets reused)
**And** the conveyor belt visual is preserved (existing asset reused)
**And** the steampunk workshop background is preserved
**And** the presenter can scroll or navigate through the component list
**And** the existing 3K-line interactive demo code is removed (character interaction, voice IO, AgentCore service, command listeners, etc.)

*Covers: FR11, FR12, FR18, FR19*

## Tasks / Subtasks

- [x] Task 1: Rebuild WorkshopScene as clean checklist
  - [x] Rewrite `src/scenes/6-WorkshopScene.js` (3,053 → ~310 lines)
  - [x] Keep: ConfigurableScene inheritance, configKey '6-workshop'
  - [x] Keep: Background (steampunk-workshop.png via ConfigurableScene)
  - [x] Keep: Conveyor belt (createConveyorBelt, vignettes, scrolling in update())
  - [x] Keep: Robot character with idle animation (robot-standing spritesheet only)
  - [x] Remove: All interactive demo code (~2,700 lines removed)
  - [x] Remove: Voice IO, AgentCore service, command listeners, overlay UI
  - [x] Remove: GameControlBridge, component demonstration panels
  - [x] Remove: Character movement, gesture, powerup animations
- [x] Task 2: Create 3x3 component card grid
  - [x] Load data from `6-workshop-components.json` via ConfigManager
  - [x] Render 9 cards in 3×3 grid layout
  - [x] Each card shows: name (gold), description, difficulty badge (color-coded), local dev indicator
  - [x] Steampunk dark brass panel aesthetic (rounded rects, brass borders)
  - [x] Click-to-select interaction on each card
- [x] Task 3: Add keyboard navigation
  - [x] Up/Down arrows navigate rows
  - [x] Tab/Shift+Tab navigate sequentially
  - [x] Selected card highlighted with gold border
  - [x] `workshop:card-selected` event emitted on selection change
- [x] Task 4: Update workshop config
  - [x] Clear text array in `6-workshop.json` (cards replace text content)
  - [x] Preserve narration, background, character, conveyor belt, controls, transition config

## Dev Notes

### Architecture Compliance

- Extends ConfigurableScene → OpeningScene → BaseScene → Phaser.Scene
- ConfigManager loads both `6-workshop.json` (scene config) and `6-workshop-components.json` (data)
- Scene key 'WorkshopScene' preserved for SceneManager compatibility
- All navigation (nav menu, keyboard, settings) inherited from ConfigurableScene

### Key Decisions

- 3×3 grid chosen over scrollable list — all 9 components visible at once
- Only robot-standing spritesheet loaded (walk/wave/powerup removed — not needed for idle)
- Card selection emits `workshop:card-selected` event — Story 1.3 will use this for expand/collapse
- Difficulty badge color coding: Easy=green, Medium=gold, Medium-Hard=orange, Hard=red

## Dev Agent Record

### Agent Model Used
Claude (Cursor AI Agent)

### Completion Notes List
- Rebuilt WorkshopScene from 3,053 lines to ~310 lines
- Kept: background, conveyor belt (scrolling + vignettes), robot idle animation
- Removed: voice IO, AgentCore service, command listeners, GameControlBridge, all component demo panels, overlay UI, character movement/gesture/powerup
- Added: 3×3 component card grid loaded from `6-workshop-components.json`
- Cards show: name, description, difficulty badge, local dev indicator
- Keyboard navigation: Up/Down/Tab
- No linter errors
- Vite hot reload confirmed — no build errors

## File List
- `src/scenes/6-WorkshopScene.js` (modified — complete rewrite, 3053 → ~310 lines)
- `public/config/scenes/6-workshop.json` (modified — cleared text array)

## Change Log
- 2026-03-18: Complete rewrite of WorkshopScene as checklist layout. Removed all interactive demo code. Added 3×3 component card grid with keyboard navigation.

---

**Story Created:** 2026-03-18
**Epic:** Epic 1: Workshop Component Showcase (v2)
