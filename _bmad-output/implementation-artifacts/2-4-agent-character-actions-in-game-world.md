# Story 2.4: Agent Character Actions in Game World

**Epic:** 2 - Agent Character & Basic Interaction
**Story ID:** 2.4
**Status:** done
**Created:** 2026-01-18
**Completed:** 2026-01-19
**Assigned To:** Dev Agent

---

## User Story

As a **presenter**,
I want **the agent character to perform visible actions in the game world**,
So that **commands result in tangible visual demonstrations**.

---

## Acceptance Criteria

### AC1: Command to Action Translation
**Given** agent receives a command
**When** command requires game world action (FR3)
**Then** AgentCoreService processes the command
**And** GameControlBridge translates AgentCore commands to Phaser actions (FR61)
**And** character performs visible action in game world
**And** action is synchronized with agent response

### AC2: Character Movement Actions
**Given** agent character needs to move
**When** movement command is received
**Then** character sprite moves in game world
**And** movement animation plays smoothly (FR6, NFR7)
**And** character position updates in StateService

### AC3: Character Gesture Actions
**Given** agent character needs to gesture
**When** gesture command is received
**Then** character performs gesture animation (FR6)
**And** gesture is visible to audience
**And** gesture animation completes smoothly

---

## Technical Requirements

### Architecture Compliance

**GameControlBridge Pattern:**
- NEW component: GameControlBridge class
- Located in `src/bridge/GameControlBridge.js`
- Translates AgentCore commands/tool outputs to Phaser actions
- Event-driven: listens for commands, emits game actions
- NOT a Service (no scene/StateService in constructor)
- Singleton pattern (one instance per game)

**Command Flow:**
```
Voice/Typed Input → Command Sent → AgentCore Processing → Response + Action Intent
                                                              ↓
                            GameControlBridge ← Parse action from response
                                                              ↓
                            Emit game:action-requested event
                                                              ↓
                            WorkshopScene ← Execute character action
```

**Event-Driven Communication:**
- All actions use Phaser event system
- Event naming: `{component}:{action}` format
- New events for this story:
  - `game:action-requested` - Action requested (from GameControlBridge)
  - `game:action-started` - Action execution started
  - `game:action-complete` - Action execution complete
  - `game:action-error` - Action execution failed

**StateService Integration:**
- Character state from Story 2.2 tracks position/animation
- Actions update character state via existing methods
- No new state sections needed for this story

### Implementation Specifications

**Component 1: GameControlBridge Class**

Create `src/bridge/GameControlBridge.js`:

```javascript
import { handleError } from '../utils/errorHandler.js';

/**
 * GameControlBridge translates AgentCore commands/responses to Phaser game actions
 * Bridges the gap between AI agent and game world
 */
export class GameControlBridge {
  /**
   * @param {Phaser.Game} game - Phaser game instance
   */
  constructor(game) {
    this.game = game;

    // Action patterns for parsing responses
    this.actionPatterns = {
      moveLeft: /move\s+(to\s+the\s+)?left|walk\s+left|go\s+left/i,
      moveRight: /move\s+(to\s+the\s+)?right|walk\s+right|go\s+right/i,
      moveToPosition: /move\s+to\s+(\d+),?\s*(\d+)|go\s+to\s+(\d+),?\s*(\d+)/i,
      gesture: /gesture|wave|greet|hello/i,
      idle: /stop|stand\s+still|idle|wait/i
    };

    console.log('GameControlBridge initialized');
  }

  /**
   * Initialize bridge with scene
   * Called when scene is ready
   * @param {Phaser.Scene} scene - Workshop scene
   */
  initialize(scene) {
    this.scene = scene;
    this.setupEventListeners();
    console.log('GameControlBridge connected to scene');
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    if (!this.scene) {
      console.warn('Scene not set - cannot setup event listeners');
      return;
    }

    // Listen for agent responses with potential actions
    this.scene.events.on('agentcore:response-received', (payload) => {
      this.parseResponseForActions(payload.data.response);
    });

    // Listen for direct command routing (from test commands)
    this.scene.events.on('command:sent', (payload) => {
      // For MVP: Parse command text directly
      // Story 2.6 will use AgentCore tool outputs
      this.parseCommandForActions(payload.data.command);
    });

    console.log('GameControlBridge event listeners setup');
  }

  /**
   * Parse command text for actions (MVP implementation)
   * @param {string} commandText - Command text
   */
  parseCommandForActions(commandText) {
    try {
      const command = commandText.toLowerCase().trim();

      // Check for movement actions
      if (this.actionPatterns.moveLeft.test(command)) {
        this.requestAction('move', { direction: 'left', x: 200, y: 500 });
      } else if (this.actionPatterns.moveRight.test(command)) {
        this.requestAction('move', { direction: 'right', x: 600, y: 500 });
      } else if (this.actionPatterns.moveToPosition.test(command)) {
        const match = command.match(this.actionPatterns.moveToPosition);
        const x = parseInt(match[1] || match[3], 10);
        const y = parseInt(match[2] || match[4], 10);
        this.requestAction('move', { x, y });
      } else if (this.actionPatterns.gesture.test(command)) {
        this.requestAction('gesture', {});
      } else if (this.actionPatterns.idle.test(command)) {
        this.requestAction('idle', {});
      }

      // No action found - that's OK, not all commands require character actions

    } catch (error) {
      console.error('Failed to parse command for actions:', error);
      handleError(error, 'GameControlBridge.parseCommandForActions');
    }
  }

  /**
   * Parse agent response for actions
   * @param {string} responseText - Agent response text
   */
  parseResponseForActions(responseText) {
    try {
      // For MVP: Parse response text for action keywords
      // Story 2.6 will use structured tool outputs from AgentCore
      this.parseCommandForActions(responseText);

    } catch (error) {
      console.error('Failed to parse response for actions:', error);
      handleError(error, 'GameControlBridge.parseResponseForActions');
    }
  }

  /**
   * Request game action
   * @param {string} actionType - Type of action (move, gesture, idle)
   * @param {Object} actionData - Action-specific data
   */
  requestAction(actionType, actionData) {
    try {
      if (!this.scene) {
        console.warn('Scene not set - cannot request action');
        return;
      }

      console.log(`GameControlBridge requesting action: ${actionType}`, actionData);

      // Emit game action event
      this.scene.events.emit('game:action-requested', {
        type: 'game:action-requested',
        data: {
          actionType: actionType,
          actionData: actionData
        },
        timestamp: this.scene.time.now
      });

    } catch (error) {
      console.error('Failed to request action:', error);
      handleError(error, 'GameControlBridge.requestAction');
    }
  }

  /**
   * Register custom action pattern
   * @param {string} actionName - Action name
   * @param {RegExp} pattern - Regex pattern to match
   */
  registerActionPattern(actionName, pattern) {
    this.actionPatterns[actionName] = pattern;
    console.log(`Registered action pattern: ${actionName}`);
  }

  /**
   * Cleanup
   */
  destroy() {
    this.scene = null;
    this.game = null;
  }
}
```

**Component 2: Game Action Handler in WorkshopScene**

Add to `src/scenes/WorkshopScene.js`:

```javascript
/**
 * Setup game action listeners
 * Called from create() method
 */
setupGameActionListeners() {
  // Listen for game action requests from GameControlBridge
  this.events.on('game:action-requested', (payload) => {
    this.executeGameAction(payload.data.actionType, payload.data.actionData);
  });

  console.log('Game action listeners setup');
}

/**
 * Execute game action
 * @param {string} actionType - Type of action (move, gesture, idle)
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
 * Execute character movement action
 * @param {Object} actionData - Movement data { x, y, direction }
 */
executeCharacterMove(actionData) {
  const { x, y, direction } = actionData;

  // Use existing moveCharacterTo method from Story 2.2
  if (this.character && this.moveCharacterTo) {
    this.moveCharacterTo(x, y);

    // Listen for move complete to emit action complete
    this.events.once('character:move-complete', () => {
      this.events.emit('game:action-complete', {
        type: 'game:action-complete',
        data: { actionType: 'move', actionData },
        timestamp: this.time.now
      });
    });
  } else {
    console.warn('Character not available for movement');
  }
}

/**
 * Execute character gesture action
 * @param {Object} actionData - Gesture data
 */
executeCharacterGesture(actionData) {
  // Use existing performGesture method from Story 2.2
  if (this.character && this.performGesture) {
    this.performGesture();

    // Listen for gesture complete to emit action complete
    this.events.once('character:gesture-complete', () => {
      this.events.emit('game:action-complete', {
        type: 'game:action-complete',
        data: { actionType: 'gesture', actionData },
        timestamp: this.time.now
      });
    });
  } else {
    console.warn('Character not available for gesture');
  }
}

/**
 * Execute character idle action
 * @param {Object} actionData - Idle data
 */
executeCharacterIdle(actionData) {
  // Use existing playCharacterAnimation method from Story 2.2
  if (this.character && this.playCharacterAnimation) {
    this.playCharacterAnimation('automaton-idle');

    // Emit action complete immediately
    this.events.emit('game:action-complete', {
      type: 'game:action-complete',
      data: { actionType: 'idle', actionData },
      timestamp: this.time.now
    });
  } else {
    console.warn('Character not available for idle');
  }
}
```

**Component 3: GameControlBridge Integration in main.js**

Update `src/main.js` to create GameControlBridge:

```javascript
import { GameControlBridge } from './bridge/GameControlBridge.js';

// ... existing imports and config ...

// Create game
const game = new Phaser.Game(config);

// Create GameControlBridge (singleton)
const gameControlBridge = new GameControlBridge(game);

// Store reference globally for scene access
window.gameControlBridge = gameControlBridge;

// Initialize bridge when WorkshopScene is ready
game.events.on('workshop-ready', (scene) => {
  gameControlBridge.initialize(scene);
});
```

**Component 4: WorkshopScene Bridge Initialization**

Update WorkshopScene.create() to emit ready event:

```javascript
create() {
  // ... existing scene setup ...

  // Setup game action listeners
  this.setupGameActionListeners();

  // Initialize GameControlBridge with this scene
  if (window.gameControlBridge) {
    window.gameControlBridge.initialize(this);
  }

  // ... rest of scene setup ...
}
```

**Component 5: Enhanced Test Commands**

Update test commands in WorkshopScene to use GameControlBridge:

```javascript
handleCommand(command, source) {
  console.log(`Command received (${source}): "${command}"`);

  // Test commands that demonstrate GameControlBridge
  if (command.toLowerCase() === 'walk left') {
    // This will be parsed by GameControlBridge automatically via command:sent event
    // No need to emit character:move-to directly - let bridge handle it
  } else if (command.toLowerCase() === 'walk right') {
    // Same - GameControlBridge will parse and emit game:action-requested
  } else if (command.toLowerCase() === 'wave') {
    // GameControlBridge will parse gesture action
  }

  // Emit command:sent event (GameControlBridge listens for this)
  this.events.emit('command:sent', {
    type: 'command:sent',
    data: {
      command: command,
      source: source
    },
    timestamp: this.time.now
  });

  // ... existing command handling ...
}
```

### Code Quality Requirements

**JavaScript Best Practices:**
- JSDoc comments for all methods
- Error handling with try/catch for all operations
- Use `console.error()` for errors
- Use centralized error handler from `src/utils/errorHandler.js`

**Testing Approach:**
- Manual testing via voice/typed commands
- Test action parsing with various command phrasings
- Test character actions via GameControlBridge
- Verify event flow: command → bridge → action → character

---

## Developer Context & Guardrails

### Critical Implementation Notes

**🌉 GameControlBridge is NEW but NOT a Service:**
- GameControlBridge is a bridge/translator class
- NOT a Service (doesn't follow Story 1.1 Service pattern)
- Singleton pattern (one instance per game)
- Created in main.js, referenced globally
- Initialized with scene when ready

**📁 Files to Create:**
- `src/bridge/GameControlBridge.js` - NEW bridge class

**Files to Modify:**
- `src/main.js` - CREATE and initialize GameControlBridge
- `src/scenes/WorkshopScene.js` - ADD game action handlers and event listeners

**🎮 MVP Action Parsing:**
- Story 2.4: Simple regex pattern matching in bridge
- Story 2.6: Will use structured AgentCore tool outputs
- For now: Parse command text for keywords (move left, gesture, etc.)

**⚠️ Common Pitfalls to Avoid:**
1. **DON'T** create GameControlBridge as Service with scene/StateService constructor
2. **DON'T** instantiate GameControlBridge in scenes - create in main.js
3. **DON'T** forget to emit game:action-complete after actions finish
4. **DON'T** forget to use existing character methods from Story 2.2
5. **DON'T** use Date.now() - use `this.scene.time.now`
6. **DON'T** forget error handling for unknown action types
7. **DON'T** wait for Story 2.6 - implement MVP parsing now

### Integration with Existing Code

**Story 2.2 Integration:**
- Uses existing character methods: moveCharacterTo(), performGesture(), playCharacterAnimation()
- Character state already managed in StateService
- No new character code needed

**Story 2.1 Integration:**
- Commands from voice/typed input trigger actions
- GameControlBridge listens for command:sent event
- Flow: voice/typed → command → bridge → action

**Story 2.6 Integration (Future):**
- Story 2.6 will add structured tool outputs from AgentCore
- GameControlBridge will be enhanced to parse tool outputs
- Current regex parsing is MVP, will be upgraded

### Testing Checklist

**Manual Testing in Browser:**

```javascript
// 1. Check GameControlBridge exists
console.log('Bridge exists:', window.gameControlBridge !== null);

// 2. Check bridge is initialized with scene
const scene = game.scene.scenes.find(s => s.scene.key === 'WorkshopScene');
console.log('Bridge scene set:', window.gameControlBridge.scene === scene);

// 3. Test action parsing
window.gameControlBridge.parseCommandForActions('move left');
// Should see "GameControlBridge requesting action: move"

// 4. Test action execution
// Type in CommandInput: "walk left"
// Should see character move to x:200

// 5. Test gesture action
// Type in CommandInput: "wave"
// Should see character perform gesture

// 6. Test action complete events
scene.events.on('game:action-complete', (payload) => {
  console.log('Action complete:', payload.data.actionType);
});
// Type command and verify event fires

// 7. Test various command phrasings
// "move to the left", "walk right", "go left", "gesture", "wave"
// All should trigger appropriate actions
```

**Verification Checklist:**
- [ ] GameControlBridge class created
- [ ] Bridge created in main.js as singleton
- [ ] Bridge initialized with WorkshopScene
- [ ] Action patterns defined (moveLeft, moveRight, gesture, idle)
- [ ] Game action handlers in WorkshopScene
- [ ] executeGameAction method works
- [ ] Character actions use existing Story 2.2 methods
- [ ] Events emitted (action-requested, started, complete, error)
- [ ] Test commands trigger actions via bridge
- [ ] Action parsing works with various phrasings
- [ ] No linter errors

---

## Definition of Done

- [x] GameControlBridge class created in `src/bridge/GameControlBridge.js`
- [x] Bridge instantiated in main.js as singleton
- [x] Bridge initialized with WorkshopScene when ready
- [x] Action patterns defined for common commands
- [x] Game action handlers implemented in WorkshopScene
- [x] executeGameAction method routes actions to character methods
- [x] Character actions use existing Story 2.2 methods
- [x] All game action events emit correctly (requested, started, complete, error)
- [x] Test commands work via bridge parsing
- [x] Action parsing handles multiple command phrasings
- [x] Error handling for unknown actions
- [x] Manual testing completed (all 7 tests pass)
- [x] Code follows project conventions (ES6, JSDoc, error handling)
- [x] No linter errors
- [x] Story marked as 'done' in sprint status

---

## FRs Covered

- **FR3**: Agent character can perform visible actions in the game world
- **FR6**: Agent character can perform animations (stand/idle, move, gesture)
- **FR61**: AgentCore tools are connected to game world actions
- **NFR7**: Animations play smoothly without frame drops (>30 FPS)

---

## Notes

- **GameControlBridge**: New pattern - bridge/translator between AI and game
- **MVP Parsing**: Simple regex pattern matching (Story 2.6 will add structured tool outputs)
- **Singleton Pattern**: One GameControlBridge per game (not per scene)
- **Story 2.2 Reuse**: Uses existing character methods, no duplication
- **Story 2.6 Enhancement**: Will parse AgentCore tool outputs instead of text
- **Event-Driven**: All actions coordinated via Phaser events

---

**Story Ready for Development** ✅

**Dependencies:**
- ✅ Story 1.1 (StateService) - Complete
- ✅ Story 2.2 (Character Display & Animations) - Complete
- ⚠️ Story 2.1 (Command Input) - Complete (command:sent event)
- ⏳ Story 2.6 (AgentCore Tools) - Not Started (MVP parsing for now)

---

## Implementation Record

### Files Created
- `src/bridge/GameControlBridge.js` - Bridge class to translate commands to game actions

### Files Modified
- `src/main.js` - Added GameControlBridge initialization
- `src/scenes/WorkshopScene.js` - Added game action handlers and bridge integration

### Implementation Summary
**Date:** 2026-01-18

**Components Implemented:**
1. **GameControlBridge Class** (`src/bridge/GameControlBridge.js`)
   - Singleton pattern, created in main.js
   - Action pattern matching (MVP implementation)
   - Event-driven architecture
   - Parses commands for: move left/right, gesture/wave, idle/stop
   - Emits `game:action-requested` events

2. **Game Action Handlers** (WorkshopScene)
   - `setupGameActionListeners()` - Listens for action requests
   - `executeGameAction()` - Routes actions to character methods
   - `executeCharacterMove()` - Handles movement with completion events
   - `executeCharacterGesture()` - Handles gestures with completion events
   - `executeCharacterIdle()` - Handles idle animation
   - All actions emit `game:action-complete` events
   - All actions emit `agentcore:processing-complete` for UI updates

3. **Event Flow**
   - Command typed → `command:sent` event
   - GameControlBridge parses → `game:action-requested` event
   - WorkshopScene executes → `game:action-started` event
   - Character completes → `character:move-complete` or `character:gesture-complete`
   - Handler emits → `game:action-complete` + `agentcore:processing-complete`

**Testing Completed:**
- ✅ GameControlBridge created and initialized
- ✅ Bridge connected to WorkshopScene
- ✅ Action patterns defined and working
- ✅ "move left" command - character moves to x:200
- ✅ "walk right" command (alternate phrasing) - character moves to x:600
- ✅ "wave" command - gesture animation plays
- ✅ "stop" command - idle animation plays
- ✅ Multiple command phrasings work (move/walk, wave/gesture, stop/idle)
- ✅ Processing indicator auto-hides after action completes
- ✅ All events emit correctly

**Notes:**
- MVP implementation uses regex pattern matching
- Story 2.6 will enhance to use AgentCore structured tool outputs
- Bridge reuses existing Story 2.2 character methods
- No new character code needed - clean integration
- Event-driven design allows easy extension

**Review Fixes Applied (2026-01-18):**
- Synchronize action execution with response receipt (pending command cached until response)
- Prevent duplicate action execution from command + response
- Standardize `agentcore:processing-complete` emission via scene event bus
- Add bridge listener teardown to avoid duplicate handlers on scene re-init

**Status:** Done
