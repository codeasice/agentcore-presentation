# Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
6 major areas where AI agents could make different choices that would cause conflicts

### Naming Patterns

**Class Naming Conventions:**
- **Pattern:** PascalCase for all class names
- **Examples:** `AgentCoreService`, `VoiceIOService`, `RealtimeService`, `StateService`
- **Existing Pattern:** Follows existing `SceneManager`, `ConfigManager`, `BaseScene` convention
- **Rule:** All service classes must end with "Service", all manager classes end with "Manager"

**File Naming Conventions:**
- **Pattern:** Match class name exactly, PascalCase
- **Examples:** `AgentCoreService.js`, `VoiceIOService.js`, `RealtimeService.js`
- **Existing Pattern:** Matches existing `SceneManager.js`, `ConfigManager.js` pattern
- **Rule:** One class per file, file name matches class name exactly

**Method Naming Conventions:**
- **Pattern:** camelCase for all methods
- **Examples:** `connectToAgentCore()`, `sendCommand()`, `handleResponse()`
- **Existing Pattern:** Follows existing `loadConfig()`, `setupBackground()` pattern
- **Rule:** Methods should be verbs describing actions

**Variable Naming Conventions:**
- **Pattern:** camelCase for variables and properties
- **Examples:** `agentCoreService`, `connectionState`, `sessionId`
- **Existing Pattern:** Matches existing `sceneConfig`, `currentSceneIndex` pattern
- **Rule:** Use descriptive names, avoid abbreviations

**Event Naming Conventions:**
- **Pattern:** kebab-case for Phaser event names, descriptive action names
- **Examples:** `agentcore:command-sent`, `agentcore:response-received`, `voice:command-heard`
- **Existing Pattern:** Extends Phaser event system
- **Rule:** Format: `{component}:{action}` (e.g., `agentcore:connected`, `voice:error`)

**Configuration File Naming:**
- **Pattern:** kebab-case for config file names
- **Examples:** `agentcore-config.json`, `voice-io-config.json`
- **Existing Pattern:** Matches existing `agent-primer.json`, `agentcore-overview.json` pattern
- **Rule:** Config files in `config/` directory, descriptive kebab-case names

### Structure Patterns

**Project Organization:**

**Service Classes Location:**
- **Pattern:** All service classes in `src/services/` directory
- **Examples:** `src/services/AgentCoreService.js`, `src/services/VoiceIOService.js`
- **Rule:** New `src/services/` directory, one service per file

**Manager Classes Location:**
- **Pattern:** Manager classes in `src/managers/` directory (existing)
- **Examples:** `src/managers/SceneManager.js`, `src/managers/ConfigManager.js`
- **Rule:** Extend existing manager pattern, no new managers needed initially

**Scene Classes Location:**
- **Pattern:** Scene classes in `src/scenes/` directory (existing)
- **Examples:** `src/scenes/WorkshopScene.js`, `src/scenes/BaseScene.js`
- **Rule:** New scenes extend existing scene hierarchy

**Overlay UI Components:**
- **Pattern:** Overlay UI components in `src/ui/` directory (new)
- **Examples:** `src/ui/CommandDisplay.js`, `src/ui/TeachingMoment.js`
- **Rule:** DOM-based UI components separate from Phaser scenes

**Configuration Files:**
- **Pattern:** Configuration files in `config/` directory (existing)
- **Examples:** `config/agentcore-config.json`, `config/voice-io-config.json`
- **Rule:** Extend existing `config/scenes/` pattern, add `config/services/` for service configs

**File Structure Patterns:**

**Service Class Structure:**
```javascript
// src/services/AgentCoreService.js
export class AgentCoreService {
    constructor() {
        // Initialization
    }

    // Public methods
    async connect() { }
    async sendCommand() { }

    // Private methods (prefixed with _)
    _handleError() { }
}
```

**Manager Class Structure:**
```javascript
// src/managers/SceneManager.js (existing pattern)
export class SceneManager {
    constructor(game) {
        // Initialization
    }

    // Public methods
    nextScene() { }
    previousScene() { }
}
```

### Format Patterns

**API Response Formats:**

**AgentCore Response Format:**
- **Pattern:** Standardize AgentCore API response handling
- **Structure:**
  ```javascript
  {
    success: boolean,
    data: {...}, // AgentCore response data
    error: {...}, // Error object if failed
    timestamp: ISO8601 string
  }
  ```
- **Rule:** All AgentCore responses wrapped in consistent format

**Error Response Format:**
- **Pattern:** Consistent error object structure
- **Structure:**
  ```javascript
  {
    code: string, // Error code (e.g., 'AGENTCORE_CONNECTION_FAILED')
    message: string, // Human-readable message
    details: {...}, // Additional error details
    timestamp: ISO8601 string
  }
  ```
- **Rule:** All errors follow this structure for consistent handling

**Event Payload Format:**
- **Pattern:** Phaser events with consistent payload structure
- **Structure:**
  ```javascript
  {
    type: string, // Event type
    data: {...}, // Event-specific data
    timestamp: number // Phaser time
  }
  ```
- **Rule:** All custom Phaser events use this payload structure

**Data Exchange Formats:**

**JSON Field Naming:**
- **Pattern:** camelCase for JavaScript objects, snake_case for API responses (if API requires it)
- **Examples:** `sessionId`, `agentRuntimeArn`, `runtimeSessionId`
- **Rule:** JavaScript code uses camelCase, convert to/from API format as needed

**Date/Time Formats:**
- **Pattern:** ISO 8601 strings for dates, Unix timestamps (milliseconds) for Phaser events
- **Examples:** `"2026-01-11T18:00:00.000Z"` for dates, `1234567890` for Phaser time
- **Rule:** ISO 8601 for API/storage, Unix timestamp for Phaser events

### Communication Patterns

**Event System Patterns:**

**Phaser Event Naming:**
- **Pattern:** `{component}:{action}` format
- **Examples:**
  - `agentcore:connected`
  - `agentcore:command-sent`
  - `agentcore:response-received`
  - `agentcore:error`
  - `voice:command-heard`
  - `voice:error`
  - `realtime:connected`
  - `realtime:disconnected`
- **Rule:** Component prefix, colon separator, kebab-case action name

**Event Emission Pattern:**
```javascript
// Emit event from service
this.scene.events.emit('agentcore:response-received', {
    type: 'agentcore:response-received',
    data: responseData,
    timestamp: this.scene.time.now
});
```

**Event Listener Pattern:**
```javascript
// Listen for event in scene
this.events.on('agentcore:response-received', (payload) => {
    // Handle event
});
```

**State Management Patterns:**

**State Update Pattern:**
- **Pattern:** Immutable state updates via getters/setters
- **Example:**
  ```javascript
  class StateService {
      constructor() {
          this._state = {
              agentCore: { connected: false },
              voice: { listening: false }
          };
      }

      getState() {
          return { ...this._state }; // Return copy
      }

      updateState(updates) {
          this._state = { ...this._state, ...updates };
          this._notifyStateChange();
      }
  }
  ```
- **Rule:** State is immutable, updates create new state objects

**State Access Pattern:**
- **Pattern:** Access state via service getters, not direct property access
- **Example:** `stateService.getAgentCoreState()` not `stateService._state.agentCore`
- **Rule:** Encapsulate state access through service methods

### Process Patterns

**Error Handling Patterns:**

**Global Error Handling:**
- **Pattern:** Centralized error handling in StateService
- **Structure:**
  ```javascript
  handleError(error, context) {
      const errorObj = {
          code: error.code || 'UNKNOWN_ERROR',
          message: error.message,
          details: { context, ...error },
          timestamp: new Date().toISOString()
      };

      // Log error
      console.error('Error:', errorObj);

      // Emit error event
      this.scene.events.emit('error:occurred', errorObj);

      // Activate fallback if needed
      this._checkFallbackActivation(errorObj);
  }
  ```
- **Rule:** All errors go through centralized handler

**Error Recovery Pattern:**
- **Pattern:** Automatic fallback activation on timeout or critical errors
- **Rule:**
  - Timeout > 10s → Activate pre-computed response
  - Connection failure → Switch to offline mode
  - Critical error → Show static command display

**Loading State Patterns:**

**Loading State Naming:**
- **Pattern:** `{component}Loading` or `is{Component}Loading`
- **Examples:** `agentCoreLoading`, `isVoiceListening`, `isConnecting`
- **Rule:** Boolean flags, descriptive names

**Loading State Management:**
- **Pattern:** Loading states in StateService, exposed via getters
- **Example:**
  ```javascript
  setLoading(component, loading) {
      this._state[component] = { ...this._state[component], loading };
      this._notifyStateChange();
  }
  ```
- **Rule:** Centralized loading state management

**Loading UI Pattern:**
- **Pattern:** "Thinking" indicator when agent processing
- **Rule:** Show loading indicator after 2s delay (per NFR1)

### Enforcement Guidelines

**All AI Agents MUST:**

1. **Follow Naming Conventions:**
   - PascalCase for classes
   - camelCase for methods and variables
   - kebab-case for events and config files
   - Match file names to class names exactly

2. **Follow Directory Structure:**
   - Service classes in `src/services/`
   - Manager classes in `src/managers/`
   - Scene classes in `src/scenes/`
   - UI components in `src/ui/`
   - Config files in `config/`

3. **Use Event System Consistently:**
   - Emit events using `{component}:{action}` format
   - Use consistent payload structure
   - Listen for events in scenes, not services

4. **Handle Errors Consistently:**
   - All errors through centralized handler
   - Use consistent error object structure
   - Activate fallbacks on timeout/critical errors

5. **Manage State Immutably:**
   - State updates create new objects
   - Access state via service methods
   - Notify state changes via events

**Pattern Enforcement:**

- **Code Review:** Check for pattern compliance during code review
- **Documentation:** Document any pattern exceptions with rationale
- **Linting:** Consider ESLint rules for naming conventions
- **Examples:** Reference this document for pattern examples

### Pattern Examples

**Good Examples:**

**Service Class:**
```javascript
// src/services/AgentCoreService.js
export class AgentCoreService {
    constructor(scene) {
        this.scene = scene;
        this._connected = false;
        this._sessionId = null;
    }

    async connect() {
        try {
            // Connection logic
            this._connected = true;
            this.scene.events.emit('agentcore:connected', {
                type: 'agentcore:connected',
                data: { sessionId: this._sessionId },
                timestamp: this.scene.time.now
            });
        } catch (error) {
            this._handleError(error, 'connect');
        }
    }

    _handleError(error, context) {
        // Error handling
    }
}
```

**Event Emission:**
```javascript
// Correct event emission
this.scene.events.emit('agentcore:response-received', {
    type: 'agentcore:response-received',
    data: responseData,
    timestamp: this.scene.time.now
});
```

**State Update:**
```javascript
// Correct immutable state update
this._state = {
    ...this._state,
    agentCore: {
        ...this._state.agentCore,
        connected: true
    }
};
```

**Anti-Patterns:**

**❌ Direct State Mutation:**
```javascript
// WRONG - Direct mutation
this._state.agentCore.connected = true;
```

**❌ Inconsistent Event Naming:**
```javascript
// WRONG - Inconsistent format
this.scene.events.emit('agentCoreResponse'); // Missing component prefix
this.scene.events.emit('agentcore_response'); // Wrong separator
```

**❌ Wrong File Location:**
```javascript
// WRONG - Service in wrong directory
// src/managers/AgentCoreService.js ❌
// Should be: src/services/AgentCoreService.js ✅
```

**❌ Inconsistent Naming:**
```javascript
// WRONG - Inconsistent case
export class agentCoreService { } // Should be AgentCoreService
export class VoiceIOService { } // Correct
```
