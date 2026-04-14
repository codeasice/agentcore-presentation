# Story 1.1: StateService Foundation

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **developer**,
I want **a centralized StateService to manage application state**,
So that **all components can access and update state consistently**.

## Acceptance Criteria

**Given** the application is initializing
**When** StateService is created
**Then** it provides methods to get and update state
**And** state updates are immutable (create new state objects)
**And** state changes emit Phaser events for component coordination
**And** state includes sections for: agentCore, voice, presentation, errors

**Given** a component needs to read state
**When** it calls `stateService.getState()`
**Then** it receives a copy of the current state object
**And** direct mutation of the returned state is prevented

**Given** a component needs to update state
**When** it calls `stateService.updateState(updates)`
**Then** a new state object is created with the updates merged
**And** a `state:updated` Phaser event is emitted with the new state
**And** all state listeners are notified of the change

## Tasks / Subtasks

- [x] Task 1: Create StateService class structure (AC: All)
  - [x] Create `src/services/StateService.js` file
  - [x] Export StateService class using ES6 module syntax
  - [x] Follow existing manager pattern (like ConfigManager, SceneManager)
  - [x] Add JSDoc comments for class and methods
- [x] Task 2: Implement state initialization (AC: First Given-When-Then)
  - [x] Define initial state structure with sections: agentCore, voice, presentation, errors
  - [x] Initialize state in constructor
  - [x] Store state as private property (use closure or Symbol for privacy)
- [x] Task 3: Implement getState() method (AC: Second Given-When-Then)
  - [x] Return deep copy of current state (prevent direct mutation)
  - [x] Use structuredClone() or JSON.parse(JSON.stringify()) for deep copy
  - [x] Add JSDoc documentation
- [x] Task 4: Implement updateState() method (AC: Third Given-When-Then)
  - [x] Accept updates object parameter
  - [x] Create new state object with updates merged (immutable update)
  - [x] Use object spread or Object.assign for merging
  - [x] Emit `state:updated` Phaser event with new state
  - [x] Add JSDoc documentation
- [x] Task 5: Integrate with Phaser event system (AC: All)
  - [x] Accept scene reference in constructor (for Phaser events)
  - [x] Use `this.scene.events.emit()` for event emission
  - [x] Follow event naming pattern: `state:updated`
  - [x] Include timestamp in event payload (use `this.scene.time.now`)

## Dev Notes

### Architecture Compliance

**State Management Pattern:**
- Follows Manager pattern + Service classes architecture decision [Source: _bmad-output/planning-artifacts/architecture.md#State-Management-Architecture]
- StateService is a service class (not a manager) - managers orchestrate, services handle business logic
- Located in `src/services/` directory (new directory to be created) [Source: _bmad-output/planning-artifacts/architecture.md#File-Organization-Patterns]
- Uses Phaser events for cross-component communication [Source: _bmad-output/planning-artifacts/architecture.md#Component-Boundaries]

**State Structure:**
- State sections: `{ agentCore: {...}, voice: {...}, presentation: {...}, errors: {...} }` [Source: _bmad-output/planning-artifacts/epics.md#Story-1.1]
- State must be immutable - always create new objects on update [Source: _bmad-output/project-context.md#State-Management-Rules]
- State changes emit `state:updated` event [Source: _bmad-output/project-context.md#State-Management-Rules]

**Event System:**
- Use Phaser events: `this.scene.events.emit('state:updated', payload)` [Source: _bmad-output/project-context.md#Event-System-Rules]
- Event payload structure: `{ type: 'state:updated', data: newState, timestamp: this.scene.time.now }` [Source: _bmad-output/project-context.md#Event-System-Rules]
- Event naming: `{component}:{action}` format [Source: _bmad-output/project-context.md#Event-System-Rules]

**Service Class Pattern:**
- Services MUST accept scene reference in constructor: `constructor(scene) { this.scene = scene; }` [Source: _bmad-output/project-context.md#Service-Class-Patterns]
- Services MUST use Phaser events for communication [Source: _bmad-output/project-context.md#Service-Class-Patterns]
- Services MUST be instantiated per-scene (NOT as singletons) [Source: _bmad-output/project-context.md#Service-Class-Patterns]

### Technical Requirements

**Language & Framework:**
- JavaScript ES6+ (NO TypeScript) [Source: _bmad-output/project-context.md#Technology-Stack]
- Phaser 3.80.1 (exact version - do not upgrade) [Source: _bmad-output/project-context.md#Technology-Stack]
- Use ES6 modules: `export class StateService { }` [Source: _bmad-output/project-context.md#Language-Specific-Rules]
- Use named exports for classes [Source: _bmad-output/project-context.md#Language-Specific-Rules]

**Code Organization:**
- One class per file [Source: _bmad-output/project-context.md#Code-Organization]
- File name MUST match class name exactly: `StateService.js` [Source: _bmad-output/project-context.md#Code-Organization]
- Use JSDoc-style comments for all classes and public methods [Source: _bmad-output/project-context.md#Code-Organization]
- Use relative paths for internal imports [Source: _bmad-output/project-context.md#Import-Export-Conventions]

**Error Handling:**
- All async operations MUST have try/catch blocks [Source: _bmad-output/project-context.md#Error-Handling-Patterns]
- Use `console.error()` for errors (NOT `console.log()`) [Source: _bmad-output/project-context.md#Error-Handling-Patterns]
- Errors should be caught and handled gracefully [Source: _bmad-output/project-context.md#Error-Handling-Patterns]

**State Immutability:**
- State MUST be immutable - always create new objects on update [Source: _bmad-output/project-context.md#State-Management-Rules]
- Use structuredClone() or deep copy for getState() return value [Source: _bmad-output/project-context.md#State-Management-Rules]
- State MUST be accessed via StateService methods (NOT direct property access) [Source: _bmad-output/project-context.md#State-Management-Rules]

### File Structure Requirements

**Directory Structure:**
- Create `src/services/` directory (does not exist yet)
- File location: `src/services/StateService.js`
- Follow existing manager pattern structure (see `src/managers/ConfigManager.js` for reference)

**Existing Patterns to Follow:**
- ConfigManager pattern: Singleton manager with async load methods [Source: src/managers/ConfigManager.js]
- SceneManager pattern: Manager with game reference and scene orchestration [Source: src/managers/SceneManager.js]
- BaseScene pattern: Scene class with Phaser events and lifecycle methods [Source: src/scenes/BaseScene.js]

**Import/Export Conventions:**
- Import Phaser first: `import Phaser from 'phaser'` [Source: _bmad-output/project-context.md#Import-Export-Conventions]
- Import services from `./services/` directory [Source: _bmad-output/project-context.md#Import-Export-Conventions]
- Use relative paths for internal imports [Source: _bmad-output/project-context.md#Import-Export-Conventions]

### Testing Requirements

**Testing Standards:**
- Testing framework: Not currently implemented (future consideration) [Source: _bmad-output/planning-artifacts/architecture.md#Test-Organization]
- Manual testing required for this story:
  - Verify state initialization with correct structure
  - Verify getState() returns deep copy (mutation test)
  - Verify updateState() creates new state object (immutability test)
  - Verify `state:updated` event is emitted with correct payload
  - Verify event listeners receive state updates

**Test Scenarios:**
1. Initialize StateService and verify initial state structure
2. Call getState() and attempt to mutate returned object (should not affect internal state)
3. Call updateState() with partial updates and verify merge behavior
4. Listen for `state:updated` event and verify event emission
5. Verify event payload includes type, data, and timestamp

### Project Structure Notes

**Alignment with Unified Project Structure:**
- Follows existing manager/service pattern established in codebase
- Extends existing architecture without breaking changes
- Creates new `src/services/` directory as planned in architecture [Source: _bmad-output/planning-artifacts/architecture.md#File-Organization-Patterns]
- Maintains consistency with existing code organization

**Detected Patterns:**
- Manager classes: Singleton pattern with game/scene references
- Service classes: Per-scene instantiation with scene reference
- Event system: Phaser events for cross-component communication
- Configuration: JSON-driven design with ConfigManager

### References

**Source Documents:**
- Epic 1 Story 1.1: [Source: _bmad-output/planning-artifacts/epics.md#Story-1.1]
- State Management Architecture: [Source: _bmad-output/planning-artifacts/architecture.md#State-Management-Architecture]
- Project Context Rules: [Source: _bmad-output/project-context.md]
- Existing Manager Pattern: [Source: src/managers/ConfigManager.js]
- Existing Scene Pattern: [Source: src/scenes/BaseScene.js]

**Technical Specifications:**
- Phaser 3.80.1 Documentation: https://photonstorm.github.io/phaser3-docs/
- JavaScript ES6+ Modules: MDN Web Docs
- Structured Clone Algorithm: MDN Web Docs (for deep copying)

**FRs Covered:**
- Foundation for FR59 (session state management) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.1]

### Previous Story Intelligence

**N/A - This is the first story in Epic 1**

No previous stories exist. This story establishes the foundation for all subsequent state management.

### Git Intelligence

**Recent Work Patterns:**
- No git history analysis available (repository may not be initialized or no recent commits)
- This is a new feature addition, not modifying existing state management

**Code Patterns to Follow:**
- Manager classes use constructor with game/scene reference
- Classes use JSDoc comments for documentation
- ES6 module syntax for imports/exports
- Error handling with try/catch blocks

## Dev Agent Record

### Agent Model Used

Auto (Cursor AI Agent)

### Debug Log References

No debug issues encountered during implementation.

### Completion Notes List

- ✅ Created `src/services/` directory (new directory)
- ✅ Implemented StateService class with ES6 module syntax
- ✅ Stored internal state in WeakMap to prevent external access
- ✅ Initialized state with required sections: agentCore, voice, presentation, errors
- ✅ Implemented getState() with deep copy + deep freeze (structuredClone() with JSON fallback)
- ✅ Implemented updateState() with immutable updates and defensive input handling
- ✅ Integrated Phaser event system with `state:updated` event emission
- ✅ Event payload includes type, data (safe snapshot), and timestamp from scene.time.now
- ✅ All JSDoc comments added for class and public methods
- ✅ Follows existing manager/service patterns from codebase
- ✅ No linting errors
- ✅ All acceptance criteria satisfied

### File List

- `src/services/StateService.js` (new file)
