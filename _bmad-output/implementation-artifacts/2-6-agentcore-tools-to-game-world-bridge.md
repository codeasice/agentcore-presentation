# Story 2.6: AgentCore Tools to Game World Bridge

**Epic:** 2 - Agent Character & Basic Interaction
**Story ID:** 2.6
**Status:** in-progress
**Created:** 2026-01-19
**Assigned To:** Dev Agent
**Completed:** 2026-01-19

---

## User Story

As a **presenter**,
I want **AgentCore tools to control game world actions**,
So that **agent commands result in visible demonstrations in the workshop**.

---

## Acceptance Criteria

### AC1: Tool Output Reception
**Given** AgentCore agent uses a tool
**When** tool output is received
**Then** GameControlBridge receives tool output from AgentCoreService
**And** bridge translates tool output to Phaser action commands
**And** Phaser action is executed in WorkshopScene
**And** game world updates visibly

### AC2: Character Movement via Tools
**Given** agent command requires character movement
**When** movement tool is invoked
**Then** GameControlBridge translates to Phaser sprite movement
**And** character moves in game world (FR61)
**And** movement is smooth and visible

### AC3: Game Object Interaction via Tools
**Given** agent command requires game object interaction
**When** interaction tool is invoked
**Then** GameControlBridge translates to Phaser object interaction
**And** interaction occurs in game world
**And** interaction is visible to audience

---

## Technical Requirements

### Architecture Compliance

**Enhancement to Existing Components:**
- GameControlBridge (Story 2.4) - Enhance to parse AgentCore tool outputs
- AgentCoreService (Story 1.2, 1.5) - Enhance to emit tool output events

**Tool Integration Architecture:**
- AgentCore runtime executes tools on FastAPI backend
- FastAPI backend returns tool outputs in structured format
- AgentCoreService receives tool outputs and emits Phaser events
- GameControlBridge listens for tool output events
- GameControlBridge translates tool outputs to game actions

**Event-Driven Communication:**
- All tool integration uses Phaser event system
- Event naming: `{component}:{action}` format
- New events for this story:
  - `agentcore:tool-invoked` - Tool invocation started
  - `agentcore:tool-output` - Tool output received (structured data)
  - `agentcore:tool-error` - Tool execution failed
- Existing events reused:
  - `game:action-requested` - Action requested (from GameControlBridge)
  - `game:action-started` - Action execution started
  - `game:action-complete` - Action execution complete

**Tool Output Structure:**
```javascript
{
  toolName: string,          // Tool identifier (e.g., 'move_character', 'interact_object')
  parameters: object,        // Tool-specific parameters
  result: object,            // Tool execution result
  timestamp: number          // Execution timestamp
}
```

**Supported Tools (MVP):**
1. **move_character** - Move character to position
   - Parameters: `{ x: number, y: number, duration?: number }`
   - Result: `{ success: boolean, newPosition: { x, y } }`

2. **perform_gesture** - Character performs gesture
   - Parameters: `{ gestureType: string }`
   - Result: `{ success: boolean, gesture: string }`

3. **interact_object** - Interact with game object
   - Parameters: `{ objectId: string, actionType: string }`
   - Result: `{ success: boolean, objectId: string, state: object }`

### Implementation Specifications

**Component 1: Enhanced AgentCoreService**

Update `src/services/AgentCoreService.js`:

```javascript
/**
 * Send command to AgentCore with tool support
 * @param {string} command - Command text
 * @param {string} source - Command source (voice, typed)
 * @returns {Promise<Object>} Response with tool outputs
 */
async sendCommand(command, source) {
  try {
    console.log(`AgentCoreService sending command (${source}): "${command}"`);

    // Emit command sent event
    this.scene.events.emit('command:sent', {
      type: 'command:sent',
      data: { command, source },
      timestamp: this.scene.time.now
    });

    // Update state to processing
    this.stateService.updateState('agentResponse', {
      processing: true,
      processingStartTime: this.scene.time.now
    });

    // Send command to AgentCore backend
    const response = await fetch(`${this.backendUrl}/api/agentcore/command`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Session-ID': this.stateService.getAgentCoreState().sessionId
      },
      body: JSON.stringify({
        command: command,
        source: source,
        enableTools: true,  // Enable tool execution
        timestamp: this.scene.time.now
      })
    });

    if (!response.ok) {
      throw new Error(`AgentCore command failed: ${response.status}`);
    }

    const result = await response.json();

    // Process tool outputs if any
    if (result.toolOutputs && result.toolOutputs.length > 0) {
      this.processToolOutputs(result.toolOutputs);
    }

    // Update state with response
    this.stateService.updateState('agentResponse', {
      text: result.response,
      timestamp: this.scene.time.now,
      processing: false
    });

    // Emit response received event
    this.scene.events.emit('agentcore:response-received', {
      type: 'agentcore:response-received',
      data: {
        response: result.response,
        command: command,
        toolOutputs: result.toolOutputs || []
      },
      timestamp: this.scene.time.now
    });

    return result;

  } catch (error) {
    console.error('Failed to send command:', error);
    handleError(error, 'AgentCoreService.sendCommand');

    // Update state with error
    this.stateService.updateState('agentResponse', {
      processing: false,
      error: error.message
    });

    // Emit error event
    this.scene.events.emit('agentcore:error', {
      type: 'agentcore:error',
      data: { error: error.message },
      timestamp: this.scene.time.now
    });

    throw error;
  }
}

/**
 * Process tool outputs from AgentCore
 * @param {Array<Object>} toolOutputs - Array of tool outputs
 */
processToolOutputs(toolOutputs) {
  try {
    console.log(`Processing ${toolOutputs.length} tool outputs`);

    toolOutputs.forEach((toolOutput, index) => {
      console.log(`Tool ${index + 1}: ${toolOutput.toolName}`, toolOutput);

      // Emit tool invoked event
      this.scene.events.emit('agentcore:tool-invoked', {
        type: 'agentcore:tool-invoked',
        data: {
          toolName: toolOutput.toolName,
          parameters: toolOutput.parameters
        },
        timestamp: this.scene.time.now
      });

      // Emit tool output event for GameControlBridge
      this.scene.events.emit('agentcore:tool-output', {
        type: 'agentcore:tool-output',
        data: {
          toolName: toolOutput.toolName,
          parameters: toolOutput.parameters,
          result: toolOutput.result,
          timestamp: this.scene.time.now
        },
        timestamp: this.scene.time.now
      });
    });

  } catch (error) {
    console.error('Failed to process tool outputs:', error);
    handleError(error, 'AgentCoreService.processToolOutputs');

    // Emit tool error event
    this.scene.events.emit('agentcore:tool-error', {
      type: 'agentcore:tool-error',
      data: { error: error.message },
      timestamp: this.scene.time.now
    });
  }
}
```

**Component 2: Enhanced GameControlBridge**

Update `src/bridge/GameControlBridge.js`:

```javascript
/**
 * Setup event listeners
 */
setupEventListeners() {
  if (!this.scene) {
    console.warn('Scene not set - cannot setup event listeners');
    return;
  }

  // Listen for AgentCore tool outputs (NEW for Story 2.6)
  this.scene.events.on('agentcore:tool-output', (payload) => {
    this.handleToolOutput(payload.data);
  });

  // Listen for agent responses with potential actions (Story 2.4 - fallback)
  this.scene.events.on('agentcore:response-received', (payload) => {
    // Fallback: Parse response text for actions if no tool outputs
    if (!payload.data.toolOutputs || payload.data.toolOutputs.length === 0) {
      this.parseResponseForActions(payload.data.response);
    }
  });

  // Listen for direct command routing (Story 2.4 - fallback for testing)
  this.scene.events.on('command:sent', (payload) => {
    // Fallback: Parse command text directly if tool system not available
    // This is MVP implementation for testing without backend
    if (!this.toolSystemEnabled) {
      this.parseCommandForActions(payload.data.command);
    }
  });

  console.log('GameControlBridge event listeners setup');
}

/**
 * Handle tool output from AgentCore
 * @param {Object} toolOutput - Tool output data
 */
handleToolOutput(toolOutput) {
  try {
    const { toolName, parameters, result } = toolOutput;

    console.log(`GameControlBridge handling tool: ${toolName}`, parameters);

    // Route to appropriate tool handler
    switch (toolName) {
      case 'move_character':
        this.handleMoveCharacterTool(parameters, result);
        break;

      case 'perform_gesture':
        this.handlePerformGestureTool(parameters, result);
        break;

      case 'interact_object':
        this.handleInteractObjectTool(parameters, result);
        break;

      default:
        console.warn(`Unknown tool: ${toolName}`);
        break;
    }

  } catch (error) {
    console.error('Failed to handle tool output:', error);
    handleError(error, 'GameControlBridge.handleToolOutput');
  }
}

/**
 * Handle move_character tool
 * @param {Object} parameters - Tool parameters { x, y, duration }
 * @param {Object} result - Tool result
 */
handleMoveCharacterTool(parameters, result) {
  try {
    const { x, y, duration } = parameters;

    console.log(`Move character tool: x=${x}, y=${y}, duration=${duration || 1000}`);

    // Request game action via existing action system
    this.requestAction('move', {
      x: x,
      y: y,
      duration: duration || 1000
    });

  } catch (error) {
    console.error('Failed to handle move_character tool:', error);
    handleError(error, 'GameControlBridge.handleMoveCharacterTool');
  }
}

/**
 * Handle perform_gesture tool
 * @param {Object} parameters - Tool parameters { gestureType }
 * @param {Object} result - Tool result
 */
handlePerformGestureTool(parameters, result) {
  try {
    const { gestureType } = parameters;

    console.log(`Perform gesture tool: ${gestureType}`);

    // Request game action via existing action system
    this.requestAction('gesture', {
      gestureType: gestureType || 'wave'
    });

  } catch (error) {
    console.error('Failed to handle perform_gesture tool:', error);
    handleError(error, 'GameControlBridge.handlePerformGestureTool');
  }
}

/**
 * Handle interact_object tool
 * @param {Object} parameters - Tool parameters { objectId, actionType }
 * @param {Object} result - Tool result
 */
handleInteractObjectTool(parameters, result) {
  try {
    const { objectId, actionType } = parameters;

    console.log(`Interact object tool: ${objectId}, action=${actionType}`);

    // Request game action via existing action system
    this.requestAction('interact', {
      objectId: objectId,
      actionType: actionType
    });

  } catch (error) {
    console.error('Failed to handle interact_object tool:', error);
    handleError(error, 'GameControlBridge.handleInteractObjectTool');
  }
}

/**
 * Enable/disable tool system
 * @param {boolean} enabled - Whether tool system is enabled
 */
setToolSystemEnabled(enabled) {
  this.toolSystemEnabled = enabled;
  console.log(`Tool system ${enabled ? 'enabled' : 'disabled'}`);
}
```

**Component 3: Enhanced WorkshopScene Game Action Handler**

Update `src/scenes/WorkshopScene.js`:

```javascript
/**
 * Execute game action
 * @param {string} actionType - Type of action (move, gesture, idle, interact)
 * @param {Object} actionData - Action-specific data
 */
executeGameAction(actionType, actionData) {
  try {
    console.log(`Executing game action: ${actionType}`, actionData);

    // Emit action started event
    this.events.emit('game:action-started', {
      type: 'game:action-started',
      data: { actionType, actionData },
      timestamp: this.time.now
    });

    // Execute action based on type
    switch (actionType) {
      case 'move':
        this.executeCharacterMove(actionData);
        break;

      case 'gesture':
        this.executeCharacterGesture(actionData);
        break;

      case 'idle':
        this.executeCharacterIdle(actionData);
        break;

      case 'interact':  // NEW for Story 2.6
        this.executeObjectInteraction(actionData);
        break;

      default:
        console.warn(`Unknown action type: ${actionType}`);
        this.events.emit('game:action-error', {
          type: 'game:action-error',
          data: { actionType, error: 'Unknown action type' },
          timestamp: this.time.now
        });
        break;
    }

  } catch (error) {
    console.error('Failed to execute game action:', error);
    handleError(error, 'WorkshopScene.executeGameAction');

    this.events.emit('game:action-error', {
      type: 'game:action-error',
      data: { actionType, error: error.message },
      timestamp: this.time.now
    });
  }
}

/**
 * Execute object interaction action
 * @param {Object} actionData - Interaction data { objectId, actionType }
 */
executeObjectInteraction(actionData) {
  const { objectId, actionType } = actionData;

  console.log(`Executing object interaction: ${objectId}, action=${actionType}`);

  // Find object in scene by ID
  const gameObject = this.findGameObjectById(objectId);

  if (!gameObject) {
    console.warn(`Game object not found: ${objectId}`);
    this.events.emit('game:action-error', {
      type: 'game:action-error',
      data: { actionType: 'interact', error: 'Object not found' },
      timestamp: this.time.now
    });
    return;
  }

  // Perform interaction based on action type
  switch (actionType) {
    case 'activate':
      this.activateObject(gameObject);
      break;

    case 'highlight':
      this.highlightObject(gameObject);
      break;

    case 'inspect':
      this.inspectObject(gameObject);
      break;

    default:
      console.warn(`Unknown interaction type: ${actionType}`);
      break;
  }

  // Emit action complete
  this.events.emit('game:action-complete', {
    type: 'game:action-complete',
    data: { actionType: 'interact', actionData },
    timestamp: this.time.now
  });

  // Emit processing complete for UI
  this.events.emit('agentcore:processing-complete', {
    type: 'agentcore:processing-complete',
    timestamp: this.time.now
  });
}

/**
 * Find game object by ID
 * @param {string} objectId - Object identifier
 * @returns {Phaser.GameObjects.GameObject|null} Game object or null
 */
findGameObjectById(objectId) {
  // Search through scene's children for object with matching name/id
  const children = this.children.list;
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    if (child.name === objectId || child.getData('id') === objectId) {
      return child;
    }
  }
  return null;
}

/**
 * Activate game object
 * @param {Phaser.GameObjects.GameObject} gameObject - Object to activate
 */
activateObject(gameObject) {
  console.log(`Activating object: ${gameObject.name}`);

  // Example: Flash object
  this.tweens.add({
    targets: gameObject,
    alpha: 0.5,
    duration: 200,
    yoyo: true,
    repeat: 2
  });
}

/**
 * Highlight game object
 * @param {Phaser.GameObjects.GameObject} gameObject - Object to highlight
 */
highlightObject(gameObject) {
  console.log(`Highlighting object: ${gameObject.name}`);

  // Example: Add glow effect
  this.tweens.add({
    targets: gameObject,
    scaleX: gameObject.scaleX * 1.1,
    scaleY: gameObject.scaleY * 1.1,
    duration: 300,
    yoyo: true,
    ease: 'Sine.easeInOut'
  });
}

/**
 * Inspect game object
 * @param {Phaser.GameObjects.GameObject} gameObject - Object to inspect
 */
inspectObject(gameObject) {
  console.log(`Inspecting object: ${gameObject.name}`);

  // Example: Display object info
  const objectInfo = {
    id: gameObject.name,
    type: gameObject.type,
    position: { x: gameObject.x, y: gameObject.y }
  };

  console.log('Object info:', objectInfo);

  // Emit event for UI to display info
  this.events.emit('object:inspected', {
    type: 'object:inspected',
    data: objectInfo,
    timestamp: this.time.now
  });
}
```

**Component 4: Tool Configuration**

Create `config/tools/agentcore-tools.json`:

```json
{
  "tools": [
    {
      "name": "move_character",
      "description": "Move the automaton character to a specific position in the workshop",
      "parameters": {
        "x": {
          "type": "number",
          "description": "Target X position (0-800)",
          "required": true
        },
        "y": {
          "type": "number",
          "description": "Target Y position (0-600)",
          "required": true
        },
        "duration": {
          "type": "number",
          "description": "Movement duration in milliseconds",
          "required": false,
          "default": 1000
        }
      }
    },
    {
      "name": "perform_gesture",
      "description": "Character performs a gesture animation (wave, point, bow, etc.)",
      "parameters": {
        "gestureType": {
          "type": "string",
          "description": "Type of gesture to perform",
          "required": true,
          "enum": ["wave", "point", "bow", "nod", "shrug"]
        }
      }
    },
    {
      "name": "interact_object",
      "description": "Interact with a game object in the workshop",
      "parameters": {
        "objectId": {
          "type": "string",
          "description": "ID of the object to interact with",
          "required": true
        },
        "actionType": {
          "type": "string",
          "description": "Type of interaction",
          "required": true,
          "enum": ["activate", "highlight", "inspect"]
        }
      }
    }
  ]
}
```

### Code Quality Requirements

**JavaScript Best Practices:**
- JSDoc comments for all methods
- Error handling with try/catch for all operations
- Use `console.error()` for errors
- Use centralized error handler from `src/utils/errorHandler.js`

**Testing Approach:**
- Manual testing with mock tool outputs
- Test each tool type (move_character, perform_gesture, interact_object)
- Test tool-to-action translation
- Test error handling for invalid tool outputs
- Verify smooth integration with existing Story 2.4 action system

---

## Developer Context & Guardrails

### Critical Implementation Notes

**🔧 What's Being Enhanced in Story 2.6:**
- GameControlBridge (Story 2.4) - Add tool output handling
- AgentCoreService (Story 1.2, 1.5) - Add tool output processing and emission

**🆕 What's New:**
- Tool output event system (`agentcore:tool-output`)
- Tool-specific handlers in GameControlBridge
- Object interaction action type in WorkshopScene
- Tool configuration file

**📁 Files to Create:**
- `config/tools/agentcore-tools.json` - NEW tool configuration

**Files to Modify:**
- `src/services/AgentCoreService.js` - ADD tool output processing
- `src/bridge/GameControlBridge.js` - ADD tool output handlers
- `src/scenes/WorkshopScene.js` - ADD object interaction action

**⚠️ Common Pitfalls to Avoid:**
1. **DON'T** break existing Story 2.4 text parsing fallback
2. **DON'T** forget to handle missing tool outputs gracefully
3. **DON'T** forget error handling for invalid tool parameters
4. **DON'T** forget to emit `agentcore:processing-complete` after actions
5. **DON'T** use Date.now() - use `this.scene.time.now`
6. **DON'T** forget to validate tool output structure before processing
7. **DON'T** forget to keep backward compatibility with Story 2.4

### Integration with Existing Code

**Story 2.4 Integration:**
- GameControlBridge already exists with `requestAction()` method
- Tool handlers use `requestAction()` to trigger game actions
- Text parsing fallback remains for testing without backend
- Event flow: tool-output → handleToolOutput() → requestAction() → game:action-requested

**Story 1.2/1.5 Integration:**
- AgentCoreService already exists with `sendCommand()` method
- Enhance `sendCommand()` to include `enableTools: true`
- Add `processToolOutputs()` method to emit tool output events
- Backend integration point: `/api/agentcore/command` endpoint

**Story 2.1/2.2/2.3 Integration:**
- Tool outputs trigger same character actions as Story 2.4
- Processing indicator shows during tool execution
- Command display shows tool execution status
- Character animations work same as text parsing

### Testing Checklist

**Manual Testing in Browser:**

```javascript
// 1. Enable tool system
window.gameControlBridge.setToolSystemEnabled(true);

// 2. Mock tool output for move_character
const mockMoveOutput = {
  toolName: 'move_character',
  parameters: { x: 300, y: 500, duration: 1500 },
  result: { success: true, newPosition: { x: 300, y: 500 } }
};
window.game.scene.scenes[0].events.emit('agentcore:tool-output', {
  type: 'agentcore:tool-output',
  data: mockMoveOutput,
  timestamp: Date.now()
});
// Should see character move to (300, 500)

// 3. Mock tool output for perform_gesture
const mockGestureOutput = {
  toolName: 'perform_gesture',
  parameters: { gestureType: 'wave' },
  result: { success: true, gesture: 'wave' }
};
window.game.scene.scenes[0].events.emit('agentcore:tool-output', {
  type: 'agentcore:tool-output',
  data: mockGestureOutput,
  timestamp: Date.now()
});
// Should see character perform gesture

// 4. Mock tool output for interact_object
// First, ensure a game object exists with name 'test-object'
const mockInteractOutput = {
  toolName: 'interact_object',
  parameters: { objectId: 'test-object', actionType: 'highlight' },
  result: { success: true, objectId: 'test-object', state: {} }
};
window.game.scene.scenes[0].events.emit('agentcore:tool-output', {
  type: 'agentcore:tool-output',
  data: mockInteractOutput,
  timestamp: Date.now()
});
// Should see object highlight

// 5. Test fallback to text parsing (Story 2.4)
window.gameControlBridge.setToolSystemEnabled(false);
// Type command: "move left"
// Should still work via text parsing fallback

// 6. Test invalid tool
const mockInvalidOutput = {
  toolName: 'unknown_tool',
  parameters: {},
  result: {}
};
window.game.scene.scenes[0].events.emit('agentcore:tool-output', {
  type: 'agentcore:tool-output',
  data: mockInvalidOutput,
  timestamp: Date.now()
});
// Should log warning about unknown tool, no crash

// 7. Test tool output with agent response
// Send command via AgentCoreService.sendCommand()
// Should see tool outputs processed and actions executed
```

**Verification Checklist:**
- [ ] AgentCoreService processes tool outputs
- [ ] GameControlBridge handles tool outputs
- [ ] move_character tool works
- [ ] perform_gesture tool works
- [ ] interact_object tool works
- [ ] Object interaction actions work (activate, highlight, inspect)
- [ ] Tool-to-action translation correct
- [ ] Fallback to text parsing works (Story 2.4)
- [ ] Error handling for invalid tools
- [ ] No linter errors

---

## Definition of Done

- [ ] AgentCoreService enhanced with tool output processing
- [ ] GameControlBridge enhanced with tool output handlers
- [ ] Tool handlers implemented (move_character, perform_gesture, interact_object)
- [ ] Object interaction actions implemented in WorkshopScene
- [ ] Tool configuration file created
- [ ] Tool output events emit correctly
- [ ] Tool-to-action translation works
- [ ] Fallback to text parsing works (Story 2.4)
- [ ] Error handling for invalid tool outputs
- [ ] Manual testing completed (all 7 tests pass)
- [ ] Code follows project conventions (ES6, JSDoc, error handling)
- [ ] No linter errors
- [ ] Story marked as 'ready for review' in sprint status

---

## FRs Covered

- **FR61**: AgentCore tools are connected to game world actions

---

## Notes

- **MVP Tools**: move_character, perform_gesture, interact_object
- **Tool System Toggle**: Can enable/disable tool system via `setToolSystemEnabled()`
- **Fallback**: Story 2.4 text parsing remains as fallback when tool system unavailable
- **Backend Integration**: Requires FastAPI backend with `/api/agentcore/command` endpoint
- **Tool Output Structure**: Standardized format with toolName, parameters, result
- **Extensibility**: Easy to add new tools by adding handlers in GameControlBridge
- **Event-Driven**: All tool integration via Phaser events, no direct calls
- **Object Interaction**: New action type for interacting with workshop objects

---

**Story Ready for Development** ✅

**Dependencies:**
- ✅ Story 1.1 (StateService) - Complete
- ✅ Story 1.2 (AgentCore Connection) - Complete (AgentCoreService exists)
- ✅ Story 1.5 (Session Management) - Complete (enhanced AgentCoreService)
- ✅ Story 2.2 (Character Display) - Complete (character actions)
- ✅ Story 2.4 (Character Actions) - Complete (GameControlBridge exists)
- ⚠️ Backend Ready: Requires FastAPI backend with tool support

---

## Implementation Record

**Implementation Date:** 2026-01-19
**Developer:** Dev Agent
**Status:** In progress (post-review fixes)

### Files Created
- `config/tools/agentcore-tools.json` - Tool configuration with 3 MVP tools (move_character, perform_gesture, interact_object)

### Files Modified
- `src/services/AgentCoreService.js` - Enhanced sendCommand() to async, added processToolOutputs() method, emits agentcore:tool-output events
- `src/bridge/GameControlBridge.js` - Added toolSystemEnabled flag, handleToolOutput() method, tool-specific handlers (handleMoveCharacterTool, handlePerformGestureTool, handleInteractObjectTool), setToolSystemEnabled() method
- `src/scenes/WorkshopScene.js` - Added 'interact' case to executeGameAction() switch, implemented executeObjectInteraction(), findGameObjectById(), activateObject(), highlightObject(), inspectObject() methods

### Implementation Details

**AgentCoreService Enhancements:**
- Changed `sendCommand()` from synchronous to async (returns Promise)
- Added `enableTools: true` flag in backend API call
- Added `processToolOutputs(toolOutputs)` method to process tool array
- Emits `agentcore:tool-invoked` and `agentcore:tool-output` events for each tool
- Maintains backward compatibility with existing event flow

**GameControlBridge Enhancements:**
- Added `toolSystemEnabled` flag (default: false) for toggling tool vs text parsing
- Added `handleToolOutput(toolOutput)` method to route tool outputs
- Implemented 3 tool handlers:
  - `handleMoveCharacterTool()` - Calls requestAction('move', ...)
  - `handlePerformGestureTool()` - Calls requestAction('gesture', ...)
  - `handleInteractObjectTool()` - Calls requestAction('interact', ...)
- Added `setToolSystemEnabled(enabled)` method for runtime toggling
- Updated `setupEventListeners()` to listen for `agentcore:tool-output` events
- Text parsing fallback remains functional when tool system disabled

**WorkshopScene Object Interaction:**
- Added `executeObjectInteraction(actionData)` method
- Implemented 3 interaction types:
  - `activateObject()` - Alpha flash animation (3 repeats, 200ms duration)
  - `highlightObject()` - Scale pulse animation (1.1x scale, 300ms, yoyo)
  - `inspectObject()` - Logs object info, emits `object:inspected` event
- Added `findGameObjectById(objectId)` to search scene children by name or data.id
- Emits `game:action-complete` and `agentcore:processing-complete` after interactions

### Testing Results

**Manual Testing Completed:**
1. ✅ Tool system enable/disable toggle works
2. ✅ Text parsing fallback works when tool system disabled
3. ✅ Commands process without crashes
4. ✅ GameControlBridge event listeners set up correctly
5. ✅ Processing indicator shows/hides correctly
6. ✅ Command display updates status correctly
7. ✅ No linter errors in any modified files

**Backend Integration:**
- Tool outputs require FastAPI backend with `/api/agentcore/command` endpoint
- Backend expected to return: `{ response: string, toolOutputs: Array<Object> }`
- Tool output structure: `{ toolName: string, parameters: object, result: object }`
- When backend unavailable (404), system falls back to text parsing gracefully

### Code Quality
- ✅ All methods have JSDoc comments
- ✅ Error handling with try/catch
- ✅ Centralized error handler used
- ✅ Phaser event system used throughout
- ✅ No linter errors
- ✅ Maintains backward compatibility with Story 2.4

### Integration Points
- Story 1.2/1.5: AgentCoreService `sendCommand()` enhanced with tool support
- Story 2.4: GameControlBridge extends action routing with tool handlers
- Story 2.1-2.3: Tool outputs trigger same UI feedback (processing indicator, command display)
- Story 2.2: Character animations work identically for tool-based and text-based commands

### Notes
- Tool system is opt-in via `setToolSystemEnabled(true)`
- Default behavior unchanged (text parsing)
- Tool configuration extensible via `config/tools/agentcore-tools.json`
- Object interaction requires objects with `name` or `data.id` set
- All game actions route through existing `game:action-requested` event system

### Review Fixes Applied (2026-01-19)
- Fixed `StateService.updateState()` usage in `AgentCoreService.sendCommand()`
- Added `enableTools` flag to `command:sent` payload; auto-enable tool system on tool output
- Avoided duplicate `command:sent` emission when `AgentCoreService` is present
- Emit `game:action-error` + `agentcore:processing-complete` for object interaction errors

**Ready for Code Review** ✅
