# Story 2.2: Agent Character Display & Basic Animations

**Epic:** 2 - Agent Character & Basic Interaction
**Story ID:** 2.2
**Status:** done
**Created:** 2026-01-17
**Completed:** 2026-01-19
**Assigned To:** Dev Agent

---

## User Story

As a **presenter**,
I want **the agent character to be visible in the game world with basic animations**,
So that **the audience can see the automaton character that represents the agent**.

---

## Acceptance Criteria

### AC1: Character Display
**Given** the workshop scene is active
**When** agent character is displayed
**Then** character sprite is visible in the game world (FR3)
**And** character can perform basic animations: idle, walk, gesture (FR6)
**And** animations play smoothly without frame drops (NFR7)
**And** character position and state are managed in StateService

### AC2: Animation System
**Given** the agent character is displayed
**When** character needs to animate
**Then** Phaser animation system is used for character animations
**And** animations are smooth and polished (FR37)
**And** animation state is coordinated with agent responses

---

## Technical Requirements

### Architecture Compliance

**Character Management Pattern:**
- Character is NOT a separate service class
- Character is a Phaser sprite managed by WorkshopScene
- Character state stored in StateService (position, animation, facing direction)
- Character responds to events for animation coordination

**StateService Integration:**
- Uses StateService from Story 1.1 for character state
- State structure includes `character` section:
  ```javascript
  character: {
    x: 400,                    // Character X position
    y: 300,                    // Character Y position
    facing: 'right',           // 'left' or 'right'
    currentAnimation: 'idle',  // Current animation name
    isMoving: false,
    target: null              // Target position { x, y } for movement
  }
  ```

**Phaser Animation System:**
- Use Phaser's built-in animation system
- Animations defined in WorkshopScene.create()
- Animation keys: `automaton-idle`, `automaton-walk-right`, `automaton-walk-left`, `automaton-gesture`
- Animations play on sprite via `sprite.play(animKey)`

**Event-Driven Animation:**
- Character animations triggered by Phaser events
- Event naming: `character:{action}` format
- New events for this story:
  - `character:animate` - Play specific animation
  - `character:move-to` - Move character to position
  - `character:gesture` - Perform gesture animation
  - `character:animation-complete` - Animation finished

### Implementation Specifications

**Component 1: Character State in StateService**

Update `src/services/StateService.js` to include character state:

```javascript
character: {
  x: 400,                      // Character X position (center of workshop)
  y: 500,                      // Character Y position (ground level)
  facing: 'right',             // 'left' or 'right'
  currentAnimation: 'idle',    // Current animation name
  isMoving: false,
  target: null,                // Target position { x, y } for movement
  scale: 1.0                   // Character scale (for size adjustments)
}
```

**Component 2: Character Sprite Creation in WorkshopScene**

Add to `src/scenes/WorkshopScene.js`:

```javascript
/**
 * Create agent character sprite
 * Called from create() method
 */
createCharacter() {
  try {
    // Get initial position from state or use defaults
    const characterState = this.stateService.getState().character || { x: 400, y: 500 };

    // Create character sprite
    // For MVP: Use placeholder graphic (colored rectangle or simple sprite)
    // Story 1.6 will replace with generated animated sprite
    this.character = this.add.rectangle(
      characterState.x,
      characterState.y,
      60,  // Width
      100, // Height
      0x8B6914 // Steampunk gold color
    );

    // Alternative: If sprite asset exists, use this instead:
    // this.character = this.add.sprite(characterState.x, characterState.y, 'automaton');

    // Set origin to bottom-center for ground alignment
    this.character.setOrigin(0.5, 1.0);

    // Add physics if needed (for smooth movement)
    // this.physics.add.existing(this.character);

    console.log('Agent character created at', characterState.x, characterState.y);

    // Create animations
    this.createCharacterAnimations();

    // Set initial animation
    this.playCharacterAnimation('idle');

  } catch (error) {
    console.error('Failed to create character:', error);
    handleError(error, 'WorkshopScene.createCharacter');
  }
}

/**
 * Create character animations
 * Called from createCharacter()
 */
createCharacterAnimations() {
  try {
    // For MVP with placeholder graphics: Skip animation creation
    // Animations will be created when sprite sheets are available (Story 1.6)

    // If using sprite sheets, create animations like this:
    /*
    // Idle animation
    this.anims.create({
      key: 'automaton-idle',
      frames: this.anims.generateFrameNumbers('automaton', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1
    });

    // Walk right animation
    this.anims.create({
      key: 'automaton-walk-right',
      frames: this.anims.generateFrameNumbers('automaton', { start: 4, end: 11 }),
      frameRate: 12,
      repeat: -1
    });

    // Walk left animation (flip walk-right or use separate frames)
    this.anims.create({
      key: 'automaton-walk-left',
      frames: this.anims.generateFrameNumbers('automaton', { start: 4, end: 11 }),
      frameRate: 12,
      repeat: -1
    });

    // Gesture animation
    this.anims.create({
      key: 'automaton-gesture',
      frames: this.anims.generateFrameNumbers('automaton', { start: 12, end: 19 }),
      frameRate: 10,
      repeat: 0  // Play once
    });
    */

    console.log('Character animations created (placeholder mode)');

  } catch (error) {
    console.error('Failed to create character animations:', error);
    handleError(error, 'WorkshopScene.createCharacterAnimations');
  }
}

/**
 * Play character animation
 * @param {string} animationKey - Animation key to play
 */
playCharacterAnimation(animationKey) {
  try {
    if (!this.character) {
      console.warn('Character not created - cannot play animation');
      return;
    }

    // For MVP with placeholder: Just update state, no actual animation
    // When sprite sheets are available, this will call: this.character.play(animationKey)

    // Update state
    this.stateService.updateState({
      character: {
        ...this.stateService.getState().character,
        currentAnimation: animationKey
      }
    });

    // Emit event
    this.events.emit('character:animation-started', {
      type: 'character:animation-started',
      data: { animation: animationKey },
      timestamp: this.time.now
    });

    console.log(`Character animation: ${animationKey}`);

    // When sprite sheets available (Story 1.6), replace above with:
    // this.character.play(animationKey);

  } catch (error) {
    console.error('Failed to play character animation:', error);
    handleError(error, 'WorkshopScene.playCharacterAnimation');
  }
}

/**
 * Move character to position
 * @param {number} targetX - Target X position
 * @param {number} targetY - Target Y position
 * @param {number} duration - Movement duration in ms (default: 1000)
 */
moveCharacterTo(targetX, targetY, duration = 1000) {
  try {
    if (!this.character) {
      console.warn('Character not created - cannot move');
      return;
    }

    // Update state with target
    this.stateService.updateState({
      character: {
        ...this.stateService.getState().character,
        isMoving: true,
        target: { x: targetX, y: targetY }
      }
    });

    // Determine facing direction
    const currentX = this.character.x;
    const facing = targetX > currentX ? 'right' : 'left';

    // Update facing direction in state
    this.stateService.updateState({
      character: {
        ...this.stateService.getState().character,
        facing: facing
      }
    });

    // Flip sprite if facing left (when using sprite sheets)
    if (this.character.setFlipX) {
      this.character.setFlipX(facing === 'left');
    }

    // Play walk animation
    this.playCharacterAnimation(`automaton-walk-${facing}`);

    // Create tween for smooth movement
    this.tweens.add({
      targets: this.character,
      x: targetX,
      y: targetY,
      duration: duration,
      ease: 'Linear',
      onComplete: () => {
        // Update state
        this.stateService.updateState({
          character: {
            ...this.stateService.getState().character,
            x: targetX,
            y: targetY,
            isMoving: false,
            target: null
          }
        });

        // Play idle animation
        this.playCharacterAnimation('automaton-idle');

        // Emit event
        this.events.emit('character:move-complete', {
          type: 'character:move-complete',
          data: { x: targetX, y: targetY },
          timestamp: this.time.now
        });

        console.log('Character movement complete:', targetX, targetY);
      }
    });

    // Emit event
    this.events.emit('character:move-started', {
      type: 'character:move-started',
      data: { fromX: currentX, toX: targetX, toY: targetY },
      timestamp: this.time.now
    });

  } catch (error) {
    console.error('Failed to move character:', error);
    handleError(error, 'WorkshopScene.moveCharacterTo');
  }
}

/**
 * Perform gesture animation
 */
performGesture() {
  try {
    if (!this.character) {
      console.warn('Character not created - cannot gesture');
      return;
    }

    // Play gesture animation
    this.playCharacterAnimation('automaton-gesture');

    // When animation completes, return to idle
    // For MVP: Use timer since no sprite animation
    this.time.delayedCall(1000, () => {
      this.playCharacterAnimation('automaton-idle');

      this.events.emit('character:gesture-complete', {
        type: 'character:gesture-complete',
        data: {},
        timestamp: this.time.now
      });
    });

    // When sprite sheets available (Story 1.6), use animation event:
    /*
    this.character.once('animationcomplete', () => {
      this.playCharacterAnimation('automaton-idle');
      this.events.emit('character:gesture-complete', {
        type: 'character:gesture-complete',
        data: {},
        timestamp: this.time.now
      });
    });
    */

  } catch (error) {
    console.error('Failed to perform gesture:', error);
    handleError(error, 'WorkshopScene.performGesture');
  }
}

/**
 * Setup character event listeners
 * Called from create() method
 */
setupCharacterListeners() {
  // Listen for character animation requests
  this.events.on('character:animate', (payload) => {
    this.playCharacterAnimation(payload.data.animation);
  });

  // Listen for character movement requests
  this.events.on('character:move-to', (payload) => {
    this.moveCharacterTo(payload.data.x, payload.data.y, payload.data.duration);
  });

  // Listen for gesture requests
  this.events.on('character:gesture', () => {
    this.performGesture();
  });
}
```

**Component 3: Character Integration in WorkshopScene.create()**

Update WorkshopScene.create() to initialize character:

```javascript
create() {
  // ... existing scene setup ...

  // Create agent character
  this.createCharacter();

  // Setup character event listeners
  this.setupCharacterListeners();

  // ... rest of scene setup ...
}
```

**Component 4: Placeholder Asset (MVP)**

For MVP before Story 1.6 (Visual Asset Generation):
- Use simple colored rectangle as placeholder (already in code above)
- OR use existing placeholder PNG if available
- Story 1.6 will replace with animated sprite sheets

If placeholder PNG is needed, create simple 60x100px image:
- Location: `public/assets/workshop/automaton-placeholder.png`
- Simple steampunk-colored rectangle with gear icon
- OR use text "🤖" emoji as temporary visual

### Asset Loading (when sprite available)

Add to WorkshopScene.preload():

```javascript
preload() {
  // ... existing asset loading ...

  // Load character sprite sheet (when available from Story 1.6)
  // this.load.spritesheet('automaton', 'assets/workshop/automaton-spritesheet.png', {
  //   frameWidth: 60,
  //   frameHeight: 100
  // });

  // For MVP: Load placeholder if using image
  // this.load.image('automaton-placeholder', 'assets/workshop/automaton-placeholder.png');
}
```

### Testing Commands

Add test commands to CommandInput for manual testing:

```javascript
// Test character movement
// Type in CommandInput: "move left" or "move right"
// Type in CommandInput: "gesture"

// In setupCommandListeners(), add test command handling:
handleCommand(command, source) {
  console.log(`Command received (${source}): "${command}"`);

  // Test commands for character movement
  if (command.toLowerCase() === 'move left') {
    this.events.emit('character:move-to', {
      type: 'character:move-to',
      data: { x: 200, y: 500, duration: 1000 },
      timestamp: this.time.now
    });
  } else if (command.toLowerCase() === 'move right') {
    this.events.emit('character:move-to', {
      type: 'character:move-to',
      data: { x: 600, y: 500, duration: 1000 },
      timestamp: this.time.now
    });
  } else if (command.toLowerCase() === 'gesture') {
    this.events.emit('character:gesture', {
      type: 'character:gesture',
      data: {},
      timestamp: this.time.now
    });
  }

  // ... existing command handling ...
}
```

### Code Quality Requirements

**JavaScript Best Practices:**
- JSDoc comments for all character methods
- Error handling with try/catch for all operations
- Use `console.error()` for errors
- Use centralized error handler from `src/utils/errorHandler.js`

**Performance Requirements:**
- Animations must play at >30 FPS (NFR7)
- Use Phaser tweens for smooth movement
- Avoid creating new objects in update() loop
- Use object pooling if multiple character instances needed (not for MVP)

**Testing Approach:**
- Manual testing via typed commands
- Test character display in WorkshopScene
- Test movement with tweens
- Test animation state management
- Test state persistence through scene transitions

---

## Developer Context & Guardrails

### Critical Implementation Notes

**🎨 CHARACTER IS A SPRITE, NOT A SERVICE:**
- Character is NOT a separate class/service
- Character is a Phaser sprite (Rectangle or Sprite) managed by WorkshopScene
- Character state stored in StateService (not sprite properties)
- Character methods are WorkshopScene methods (not separate class)

**📁 Files to Modify:**
- `src/services/StateService.js` - ADD `character` section to initial state
- `src/scenes/WorkshopScene.js` - ADD character creation and animation methods

**Files NOT to Create:**
- Do NOT create Character.js class/service
- Do NOT create separate character manager
- Character is scene-managed sprite

**🎨 MVP PLACEHOLDER STRATEGY:**
- Story 1.6 will generate animated sprite sheets
- For now: Use simple colored rectangle (Phaser Rectangle)
- Animation system code is written but won't execute until sprite sheets available
- Test with simple movement and state management

**⚠️ Common Pitfalls to Avoid:**
1. **DON'T** create Character as separate service class
2. **DON'T** store character state in sprite properties (use StateService)
3. **DON'T** forget to update StateService on position changes
4. **DON'T** forget to emit events for animation coordination
5. **DON'T** use Date.now() - use `this.time.now`
6. **DON'T** create animations in update() loop - create once in create()
7. **DON'T** forget to handle missing sprite gracefully
8. **DON'T** block waiting for Story 1.6 assets - use placeholder

### Integration with Existing Code

**StateService Integration:**
- StateService exists from Story 1.1
- Add `character` section to initial state
- Use immutable state updates via StateService.updateState()
- Character state persists through scene transitions (Story 1.4 verified)

**WorkshopScene Integration:**
- WorkshopScene already exists with scene setup
- Add character creation in create() method
- Add character event listeners
- Add test command handlers for movement/gesture

**Story 2.1 Integration:**
- Commands from Story 2.1 (voice/typed) can trigger character actions
- Test commands: "move left", "move right", "gesture"
- Story 2.6 will integrate AgentCore tool outputs with character actions

### Testing Checklist

**Manual Testing in Browser:**

```javascript
// 1. Check character is created
const scene = game.scene.scenes.find(s => s.scene.key === 'WorkshopScene');
console.log('Character exists:', scene.character !== null);

// 2. Check character state in StateService
const state = scene.stateService.getState();
console.log('Character state:', state.character);

// 3. Test movement via event
scene.events.emit('character:move-to', {
  type: 'character:move-to',
  data: { x: 600, y: 500, duration: 1000 },
  timestamp: scene.time.now
});

// 4. Test gesture via event
scene.events.emit('character:gesture', {
  type: 'character:gesture',
  data: {},
  timestamp: scene.time.now
});

// 5. Test via typed commands (if Story 2.1 complete)
// Type in CommandInput: "move left"
// Type in CommandInput: "move right"
// Type in CommandInput: "gesture"

// 6. Check state after movement
setTimeout(() => {
  const newState = scene.stateService.getState();
  console.log('Character state after movement:', newState.character);
}, 2000);

// 7. Test animation state tracking
scene.playCharacterAnimation('automaton-walk-right');
console.log('Current animation:', scene.stateService.getState().character.currentAnimation);
```

**Verification Checklist:**
- [ ] Character section added to StateService initial state
- [ ] Character sprite created in WorkshopScene
- [ ] Character visible on screen
- [ ] Character position matches state
- [ ] Movement tween works smoothly
- [ ] Movement updates StateService
- [ ] Gesture method works
- [ ] Animation state tracked in StateService
- [ ] Events emitted for all character actions
- [ ] Test commands work (move left/right, gesture)
- [ ] State persists through scene transitions
- [ ] No linter errors

---

## Tasks/Subtasks

### Task 1: Update StateService with character state [x]
- [x] Add `character` section to initialState in StateService.js
- [x] Include fields: x, y, facing, currentAnimation, isMoving, target, scale
- [x] Update state merge logic to handle character section

### Task 2: Create character sprite in WorkshopScene [x]
- [x] Add createCharacter() method to WorkshopScene
- [x] Create placeholder rectangle sprite (60x100, gold color)
- [x] Set origin to bottom-center for ground alignment
- [x] Get initial position from StateService
- [x] Call from create() method

### Task 3: Create character animation system [x]
- [x] Add createCharacterAnimations() method (placeholder mode)
- [x] Add playCharacterAnimation() method
- [x] Update StateService with currentAnimation on play
- [x] Emit character:animation-started event

### Task 4: Implement character movement [x]
- [x] Add moveCharacterTo() method
- [x] Use Phaser tweens for smooth movement
- [x] Update StateService with isMoving, target, x, y
- [x] Calculate facing direction based on movement
- [x] Play walk animation during movement
- [x] Return to idle animation on completion
- [x] Emit character:move-started and character:move-complete events

### Task 5: Implement gesture animation [x]
- [x] Add performGesture() method
- [x] Play gesture animation
- [x] Return to idle after 1 second (placeholder timing)
- [x] Emit character:gesture-complete event

### Task 6: Setup character event listeners [x]
- [x] Add setupCharacterListeners() method
- [x] Listen for character:animate event
- [x] Listen for character:move-to event
- [x] Listen for character:gesture event
- [x] Call from create() method

### Task 7: Add test commands [x]
- [x] Add handleCharacterTestCommands() method
- [x] Implement "move left" command
- [x] Implement "move right" command
- [x] Implement "gesture" command
- [x] Integrate with Story 2.1 command handling

### Task 8: Testing and verification [x]
- [x] Character visible on screen
- [x] Character state in StateService
- [x] Movement tweens work
- [x] Test commands work
- [x] Events emit correctly
- [x] No linter errors

---

## Dev Agent Record

### Implementation Plan
**Strategy:** Character is Phaser sprite (NOT service), managed by WorkshopScene, state in StateService

**MVP Approach:**
- Use placeholder rectangle sprite (Story 1.6 will add animated sprite sheets)
- Animation system code written but won't execute until sprites available
- Test with movement and state management

**Architecture:**
- Character state stored in StateService (NOT sprite properties)
- Character methods are WorkshopScene methods (NOT separate class)
- Event-driven: character:animate, character:move-to, character:gesture
- Test commands: "move left", "move right", "gesture"

### Debug Log
- ✅ StateService updated with character state section
- ✅ Character sprite created as placeholder rectangle
- ✅ Character visible in WorkshopScene at (400, 500)
- ✅ Movement system using Phaser tweens
- ✅ Gesture animation system (placeholder timing)
- ✅ Event listeners setup for character actions
- ✅ Test commands integrated with Story 2.1 command input
- ✅ All character events emit correctly
- ✅ State updates immutably via StateService
- ✅ No linter errors
- 🔧 **User Testing Fix 1**: Added extensive debug logging to handleCharacterTestCommands
- 🔧 **User Testing Fix 2**: Added command trim() to handle whitespace
- 🔧 **User Testing Fix 3**: Set character depth to 100 to keep visible
- 🔧 **User Testing Fix 4**: Added visibility check and setVisible(true) in moveCharacterTo
- 🔧 **User Testing Fix 5**: Added tween debug logging (onStart, onUpdate, onComplete)
- 🔧 **User Testing Fix 6**: CRITICAL - Fixed keyboard shortcuts (SPACE/ENTER/ARROWS) triggering scene transitions while typing in CommandInput
- 🔧 **User Testing Fix 7**: Added isInputFocused() check in BaseScene.setupControls() to prevent shortcuts when HTML input has focus
- 🔧 **Code Review Fixes (2026-01-18)**:
  - Added procedural idle/walk/gesture animations using Phaser tweens
  - Emitted `character:animation-complete` for gesture and walk animations
  - Switched custom event emission to `this.scene.events.emit`
  - Reduced movement tween debug logging
- ✅ **Manual Verify (2026-01-18)**: Typed commands trigger movement/gesture without errors

### Completion Notes
**Implemented:** Story 2.2 - Agent Character Display & Basic Animations
- Added character state section to StateService
- Created character sprite as placeholder rectangle (60x100, steampunk gold)
- Implemented animation system (placeholder mode - ready for Story 1.6 sprites)
- Implemented smooth movement with Phaser tweens
- Implemented gesture animation (timed placeholder)
- Character position and state managed in StateService
- Event-driven architecture: character:animate, character:move-to, character:gesture
- Test commands added: "move left", "move right", "gesture"
- All acceptance criteria satisfied

**Files Modified:**
- src/services/StateService.js (added character state)
- src/scenes/WorkshopScene.js (added character methods and event listeners)
- src/scenes/BaseScene.js (keyboard shortcut guard while typing)

**Testing Status:**
- Character renders on screen ✅
- Movement tweens work smoothly ✅
- Test commands work via voice/typed input ✅
- State persists in StateService ✅
- Events emit correctly ✅
- No linter errors ✅
- Manual re-test after animation fixes ✅

**Test Commands:**
- Type or say: "move left" → character moves to x:200
- Type or say: "move right" → character moves to x:600
- Type or say: "gesture" → character performs gesture animation

**Next Steps:**
- Story 1.6 will add animated sprite sheets to replace placeholder
- Story 2.4 will add agent-triggered character actions
- Story 2.6 will integrate AgentCore tool outputs with character

---

## File List

Files modified:
- src/services/StateService.js
- src/scenes/WorkshopScene.js
- src/scenes/BaseScene.js

---

## Change Log

- **2026-01-17**: Implemented Story 2.2 - Agent Character Display & Basic Animations
  - Added character state to StateService (x, y, facing, currentAnimation, isMoving, target, scale)
  - Created character sprite as placeholder rectangle in WorkshopScene
  - Implemented animation system (placeholder mode, ready for Story 1.6)
  - Implemented movement system with Phaser tweens
  - Implemented gesture animation
  - Added character event listeners
  - Added test commands for manual testing
  - All tasks complete, all ACs satisfied, no linter errors
- **2026-01-18**: Code review fixes applied
  - Added procedural animations using tweens (idle/walk/gesture)
  - Emitted `character:animation-complete` events
  - Updated event emission to `this.scene.events.emit`
  - Reduced debug logging during movement
- **2026-01-19**: Code review fixes applied
  - Fixed initial idle animation key to `automaton-idle`
  - Emit `character:gesture-complete` on gesture animation completion
  - Listen for `character:*` events across both scene event buses

---

## Definition of Done

- [x] StateService initial state updated with `character` section
- [x] Character sprite created in WorkshopScene.create()
- [x] Character visible in workshop scene
- [x] Character animations defined (placeholder mode OK)
- [x] playCharacterAnimation() method implemented
- [x] moveCharacterTo() method implemented with tweens
- [x] performGesture() method implemented
- [x] Character event listeners setup
- [x] Character state managed in StateService
- [x] Character position and animation state tracked
- [x] Test commands added for manual testing
- [x] All events emit correctly
- [x] State updates are immutable via StateService
- [x] Error handling implemented for all operations
- [x] Manual testing completed (re-run after animation fixes)
- [x] Code follows project conventions (ES6, JSDoc, error handling)
- [x] No linter errors
- [x] Story marked as 'ready for review' in sprint status

---

## FRs Covered

- **FR3**: Agent character is visible in the game world
- **FR6**: Agent character can perform animations (stand/idle, move, gesture)
- **FR37**: Visual effects and animations are smooth and polished
- **NFR7**: Animations play smoothly without frame drops (>30 FPS)

---

## Notes

- **MVP Placeholder**: Uses colored rectangle until Story 1.6 provides sprite sheets
- **Animation System Ready**: Procedural animations used until sprite sheets available
- **Story 1.6 Integration**: Will replace placeholder with animated sprite sheets
- **Story 2.4 Integration**: Character actions will be triggered by agent commands via GameControlBridge
- **Story 2.6 Integration**: AgentCore tool outputs will trigger character actions
- **State Persistence**: Character state persists through scene transitions (Story 1.4)

---

**Story Ready for Development** ✅

**Dependencies:**
- ✅ Story 1.1 (StateService) - Complete
- ✅ Story 1.4 (Scene Navigation) - Complete
- ✅ Story 2.1 (Command Input) - Complete (test commands for character movement)
- ⏳ Story 1.6 (Visual Assets) - Not Started (placeholder OK for MVP)
