# Story 1.3: Interactive Component Card Reveal (v2)

Status: review

Epic: Epic 1 — Workshop Component Showcase (v2 4-week sprint)
Source: `_bmad-output/planning-artifacts/epics-v2.md`

## Story

As a presenter,
I want to click or toggle each component card to reveal its CLI commands, code snippet, sample output, and cost data,
So that I can walk the audience through the actual setup for each component.

## Acceptance Criteria

**Given** a component card is displayed in collapsed state
**When** the presenter clicks or toggles the card
**Then** the card expands to reveal: CLI commands section, Python code snippet section, sample output section, and cost information section
**And** code snippets have syntax highlighting or monospace formatting for readability
**And** the presenter can collapse the card to return to the overview
**And** only one card is expanded at a time (or configurable)
**And** keyboard navigation works (arrow keys, enter to toggle)
**And** the component data loads from the JSON configuration (Story 1.1)

*Covers: FR13, FR14, FR15, FR16*

## Tasks / Subtasks

- [x] Task 1: Implement expand/collapse mechanism
  - [x] Add `expandedIndex` tracking and `toggleCardExpand(index)` method
  - [x] Click on card toggles expand (replaces select-only behavior)
  - [x] Only one card expanded at a time — expanding one auto-collapses previous
  - [x] `collapseCard()` removes detail overlay and resets state
- [x] Task 2: Create detail overlay with tabbed sections
  - [x] DOM overlay positioned over Phaser canvas (for proper text formatting)
  - [x] Steampunk dark brass panel styling (gradient bg, brass border, box shadow)
  - [x] Component name, difficulty badge, local dev indicator in header
  - [x] Close button (✕) in top-right corner
  - [x] Tabbed interface: CLI Commands, Code Snippet, Sample Output, Cost
  - [x] Tab switching via click (active tab highlighted gold)
- [x] Task 3: Format code sections with monospace styling
  - [x] CLI commands: individual styled blocks with brass left-border
  - [x] Code snippet: `<pre>` block with monospace font, dark background, word-wrap
  - [x] Sample output: `<pre>` block with green-tinted text for terminal feel
  - [x] Cost info: styled panel with gold left-border accent
  - [x] All text HTML-escaped to prevent injection
- [x] Task 4: Add keyboard navigation
  - [x] Enter key toggles expand/collapse on selected card
  - [x] Escape key collapses any expanded card
  - [x] Arrow keys and Tab disabled while card is expanded (prevent grid nav while reading)
- [x] Task 5: Events and cleanup
  - [x] `workshop:card-expanded` event emitted on expand
  - [x] `workshop:card-collapsed` event emitted on collapse
  - [x] Click outside overlay collapses card
  - [x] Overlay cleaned up in `shutdown()`

## Dev Notes

### Architecture Compliance

- DOM overlay pattern matches existing codebase approach (AR5: DOM overlay on Phaser canvas)
- Overlay positioned relative to canvas bounding rect for correct alignment
- All content loaded from `6-workshop-components.json` via ConfigManager (Story 1.1)
- Events follow `{component}:{action}` naming convention

### Key Decisions

- DOM overlay chosen over Phaser text objects for code readability (monospace, scrolling, word-wrap)
- Tabbed interface chosen over single scrollable panel for better organization
- Arrow key nav disabled while expanded to avoid confusing card selection changes
- HTML content escaped to prevent XSS from JSON data

## Dev Agent Record

### Agent Model Used
Claude (Cursor AI Agent)

### Completion Notes List
- Added ~150 lines to WorkshopScene for expand/collapse + detail overlay
- DOM overlay with tabbed sections: CLI, Code, Output, Cost
- Steampunk brass styling consistent with game aesthetic
- Keyboard: Enter=toggle, Escape=close, arrows disabled while expanded
- Events: `workshop:card-expanded`, `workshop:card-collapsed`
- Overlay auto-cleaned on shutdown and scene transition
- No linter errors, Vite hot reload confirmed

## File List
- `src/scenes/6-WorkshopScene.js` (modified — added expand/collapse + detail overlay)

## Change Log
- 2026-03-18: Added interactive expand/collapse with tabbed detail overlay, monospace code formatting, keyboard navigation.

---

**Story Created:** 2026-03-18
**Epic:** Epic 1: Workshop Component Showcase (v2)
