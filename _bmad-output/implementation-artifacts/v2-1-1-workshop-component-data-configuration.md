# Story 1.1: Workshop Component Data Configuration (v2)

Status: review

Epic: Epic 1 — Workshop Component Showcase (v2 4-week sprint)
Source: `_bmad-output/planning-artifacts/epics-v2.md`

## Story

As a presenter,
I want all 9 AgentCore component data (CLI commands, code, output, cost) stored in a structured JSON file,
So that the Workshop scene is data-driven and easy to update without code changes.

## Acceptance Criteria

**Given** the Workshop scene needs component data
**When** a JSON configuration file is created at `public/config/scenes/6-workshop-components.json`
**Then** it contains entries for all 9 components (Runtime, Identity, Policy, Observability, Evaluations, Memory, Gateway, Browser, Code Interpreter)
**And** each entry includes: name, description, demoDifficulty, localDev (boolean), cliCommands (array of strings), codeSnippet (string), sampleOutput (string), costInfo (string)
**And** all data is sourced from `cowork/agentcore-demo-guide.md`
**And** the file loads successfully via ConfigManager

*Covers: FR17, FR28-36*

## Tasks / Subtasks

- [x] Task 1: Create JSON configuration file with all 9 component entries
  - [x] Create `public/config/scenes/6-workshop-components.json`
  - [x] Add Runtime component data (Easy, local dev: yes)
  - [x] Add Identity component data (Hard, local dev: no)
  - [x] Add Policy component data (Medium, local dev: no)
  - [x] Add Observability component data (Easy, local dev: no)
  - [x] Add Evaluations component data (Medium, local dev: no)
  - [x] Add Memory component data (Medium, local dev: no)
  - [x] Add Gateway component data (Medium-Hard, local dev: no)
  - [x] Add Browser component data (Easy/Medium, local dev: no)
  - [x] Add Code Interpreter component data (Easy/Medium, local dev: no)
  - [x] All data sourced from `cowork/agentcore-demo-guide.md`
- [x] Task 2: Verify ConfigManager loads the file
  - [x] Confirm file is valid JSON (no parse errors)
  - [x] Confirm file loads via `ConfigManager.loadConfig('6-workshop-components')` — HTTP 200 from dev server
  - [x] Confirm all 9 entries present with required fields

## Dev Notes

### Architecture Compliance

- JSON config in `public/config/scenes/` follows existing convention
- ConfigManager.loadConfig() uses fetch → already supports any JSON in that directory
- No code changes to ConfigManager required
- Data sourced from `cowork/agentcore-demo-guide.md` (authoritative source)

### Schema

Each component entry:
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "demoDifficulty": "Easy|Medium|Hard",
  "localDev": true|false,
  "cliCommands": ["string", ...],
  "codeSnippet": "string (multiline)",
  "sampleOutput": "string (multiline)",
  "costInfo": "string"
}
```

### Testing

- JSON lint validation
- Load test via dev server fetch
- Field presence check for all 9 components

## Dev Agent Record

### Agent Model Used
Claude (Cursor AI Agent)

### Debug Log References
No debug issues encountered.

### Completion Notes List
- Created `public/config/scenes/6-workshop-components.json` with all 9 AgentCore components
- Each component has: id, name, description, demoDifficulty, localDev, cliCommands, codeSnippet, sampleOutput, costInfo
- All data sourced from `cowork/agentcore-demo-guide.md`
- JSON validated — parses correctly, all fields present
- Dev server serves file at HTTP 200 — ConfigManager.loadConfig('6-workshop-components') will work
- Components: Runtime (Easy/local), Identity (Hard), Policy (Medium), Observability (Easy), Evaluations (Medium), Memory (Medium), Gateway (Medium-Hard), Browser (Easy), Code Interpreter (Easy)

## File List
- `public/config/scenes/6-workshop-components.json` (new file)

## Change Log
- 2026-03-18: Story created and implemented. JSON config with 9 AgentCore components created and validated.

---

**Story Created:** 2026-03-18
**Epic:** Epic 1: Workshop Component Showcase (v2)
