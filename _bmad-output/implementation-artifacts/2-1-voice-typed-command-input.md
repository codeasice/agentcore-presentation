# Story 2.1: Voice & Typed Command Input

**Epic:** 2 - Agent Character & Basic Interaction
**Story ID:** 2.1
**Status:** done
**Created:** 2026-01-17
**Assigned To:** Dev Agent

---

## User Story

As a **presenter**,
I want **to issue commands to the agent character via voice or typed input**,
So that **I can interact with the agent naturally during the presentation**.

---

## Acceptance Criteria

### AC1: Voice Input Capture
**Given** the presentation is running
**When** presenter uses voice input (FR1)
**Then** VoiceIOService uses Web Speech API to capture voice commands
**And** speech-to-text recognizes commands with at least 90% accuracy (NFR17)
**And** what was heard is displayed for presenter verification (FR9, NFR20)
**And** typed fallback is available if voice input fails (FR2, NFR19)

### AC2: Typed Input Fallback
**Given** the presentation is running
**When** presenter uses typed input (FR2)
**Then** CommandInput component accepts typed commands
**And** typed commands are displayed immediately (FR9)
**And** typed input works reliably as fallback when voice fails (NFR19)

### AC3: Command Processing
**Given** a command is received (voice or typed)
**When** command is processed
**Then** command is displayed showing what was heard/received (FR9, NFR20)
**And** command is sent to AgentCoreService for processing
**And** `voice:command-heard` or `command:typed` Phaser event is emitted

---

## Technical Requirements

### Architecture Compliance

**Service Pattern:**
- VoiceIOService follows Service class pattern from Story 1.1
- Accepts scene reference in constructor (for Phaser events)
- Accepts StateService reference in constructor (for state management)
- Instantiated per-scene (not singleton)

**UI Component Pattern:**
- CommandInput follows UI Component pattern from Epic 4
- Managed by OverlayManager (not yet implemented - can defer integration)
- For now: standalone component that can be integrated with OverlayManager later
- HTML/CSS overlay positioned over Phaser canvas

**StateService Integration:**
- Uses StateService from Story 1.1 for state management
- State structure includes `voice` section:
  ```javascript
  voice: {
    listening: false,
    lastCommand: null,
    commandHistory: [],
    typedFallbackActive: false,
    error: null
  }
  ```

**Event-Driven Communication:**
- All voice/command events use Phaser event system
- Event naming: `{component}:{action}` format
- New events for this story:
  - `voice:listening-started`
  - `voice:listening-stopped`
  - `voice:command-heard` - Voice command recognized
  - `command:typed` - Typed command submitted
  - `command:sent` - Command sent to AgentCore
  - `voice:error` - Voice recognition error

### Implementation Specifications

**Component 1: VoiceIOService (Voice Input)**

Create `src/services/VoiceIOService.js`:

```javascript
import { handleError } from '../utils/errorHandler.js';

/**
 * VoiceIOService handles voice input using Web Speech API
 * Follows Service pattern: per-scene instantiation with scene and StateService references
 */
export class VoiceIOService {
  /**
   * @param {Phaser.Scene} scene - Phaser scene reference
   * @param {StateService} stateService - StateService reference
   */
  constructor(scene, stateService) {
    this.scene = scene;
    this.stateService = stateService;

    // Web Speech API
    this.recognition = null;
    this.isListening = false;

    // Configuration (will be loaded from config file)
    this.config = {
      language: 'en-US',
      continuous: false,      // Single command mode
      interimResults: false,  // Final results only
      maxAlternatives: 1,
      confidenceThreshold: 0.7
    };

    this.initializeRecognition();
  }

  /**
   * Initialize Web Speech API SpeechRecognition
   */
  initializeRecognition() {
    try {
      // Check for Web Speech API support (Chrome/Edge)
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        console.warn('Web Speech API not supported - voice input disabled');
        this.stateService.updateState({
          voice: {
            ...this.stateService.getState().voice,
            error: 'Voice input not supported in this browser',
            typedFallbackActive: true
          }
        });
        return;
      }

      this.recognition = new SpeechRecognition();
      this.recognition.lang = this.config.language;
      this.recognition.continuous = this.config.continuous;
      this.recognition.interimResults = this.config.interimResults;
      this.recognition.maxAlternatives = this.config.maxAlternatives;

      // Event handlers
      this.recognition.onstart = () => this.handleStart();
      this.recognition.onresult = (event) => this.handleResult(event);
      this.recognition.onerror = (event) => this.handleError(event);
      this.recognition.onend = () => this.handleEnd();

      console.log('VoiceIOService initialized with Web Speech API');
    } catch (error) {
      console.error('Failed to initialize voice recognition:', error);
      handleError(error, 'VoiceIOService.initializeRecognition');

      this.stateService.updateState({
        voice: {
          ...this.stateService.getState().voice,
          error: `Voice initialization failed: ${error.message}`,
          typedFallbackActive: true
        }
      });
    }
  }

  /**
   * Start listening for voice commands
   */
  startListening() {
    try {
      if (!this.recognition) {
        console.warn('Voice recognition not available - use typed input');
        return false;
      }

      if (this.isListening) {
        console.warn('Already listening');
        return true;
      }

      this.recognition.start();
      return true;
    } catch (error) {
      console.error('Failed to start listening:', error);
      handleError(error, 'VoiceIOService.startListening');

      this.stateService.updateState({
        voice: {
          ...this.stateService.getState().voice,
          error: `Failed to start listening: ${error.message}`,
          typedFallbackActive: true
        }
      });

      return false;
    }
  }

  /**
   * Stop listening for voice commands
   */
  stopListening() {
    try {
      if (!this.recognition || !this.isListening) {
        return;
      }

      this.recognition.stop();
    } catch (error) {
      console.error('Failed to stop listening:', error);
      handleError(error, 'VoiceIOService.stopListening');
    }
  }

  /**
   * Handle recognition start event
   */
  handleStart() {
    this.isListening = true;

    this.stateService.updateState({
      voice: {
        ...this.stateService.getState().voice,
        listening: true,
        error: null
      }
    });

    this.scene.events.emit('voice:listening-started', {
      type: 'voice:listening-started',
      data: {},
      timestamp: this.scene.time.now
    });

    console.log('Voice recognition started');
  }

  /**
   * Handle recognition result event
   * @param {SpeechRecognitionEvent} event - Speech recognition event
   */
  handleResult(event) {
    try {
      const result = event.results[0];
      const transcript = result[0].transcript;
      const confidence = result[0].confidence;

      console.log(`Voice command heard: "${transcript}" (confidence: ${confidence.toFixed(2)})`);

      // Check confidence threshold
      if (confidence < this.config.confidenceThreshold) {
        console.warn(`Low confidence (${confidence.toFixed(2)}) - command may be inaccurate`);
      }

      // Update state
      const currentVoiceState = this.stateService.getState().voice;
      const commandHistory = [...(currentVoiceState.commandHistory || []), {
        text: transcript,
        confidence: confidence,
        timestamp: this.scene.time.now,
        source: 'voice'
      }];

      this.stateService.updateState({
        voice: {
          ...currentVoiceState,
          lastCommand: transcript,
          commandHistory: commandHistory,
          listening: false
        }
      });

      // Emit event with command
      this.scene.events.emit('voice:command-heard', {
        type: 'voice:command-heard',
        data: {
          command: transcript,
          confidence: confidence,
          source: 'voice'
        },
        timestamp: this.scene.time.now
      });

    } catch (error) {
      console.error('Failed to process voice result:', error);
      handleError(error, 'VoiceIOService.handleResult');
    }
  }

  /**
   * Handle recognition error event
   * @param {SpeechRecognitionErrorEvent} event - Error event
   */
  handleError(event) {
    console.error('Voice recognition error:', event.error, event.message);

    this.stateService.updateState({
      voice: {
        ...this.stateService.getState().voice,
        listening: false,
        error: event.error,
        typedFallbackActive: true
      }
    });

    this.scene.events.emit('voice:error', {
      type: 'voice:error',
      data: {
        error: event.error,
        message: event.message
      },
      timestamp: this.scene.time.now
    });

    handleError(new Error(`Voice recognition: ${event.error}`), 'VoiceIOService.handleError');
  }

  /**
   * Handle recognition end event
   */
  handleEnd() {
    this.isListening = false;

    this.stateService.updateState({
      voice: {
        ...this.stateService.getState().voice,
        listening: false
      }
    });

    this.scene.events.emit('voice:listening-stopped', {
      type: 'voice:listening-stopped',
      data: {},
      timestamp: this.scene.time.now
    });

    console.log('Voice recognition stopped');
  }

  /**
   * Get current listening state
   * @returns {boolean} True if currently listening
   */
  isCurrentlyListening() {
    return this.isListening;
  }

  /**
   * Get last command from state
   * @returns {string|null} Last command text
   */
  getLastCommand() {
    return this.stateService.getState().voice.lastCommand;
  }

  /**
   * Get command history from state
   * @returns {Array} Command history
   */
  getCommandHistory() {
    return this.stateService.getState().voice.commandHistory || [];
  }

  /**
   * Cleanup on scene shutdown
   */
  destroy() {
    this.stopListening();
    this.recognition = null;
  }
}
```

**Component 2: CommandInput Component (Typed Fallback)**

Create `src/ui/CommandInput.js`:

```javascript
/**
 * CommandInput component - HTML/CSS overlay for typed command input
 * Provides typed fallback when voice input fails or is unavailable
 */
export class CommandInput {
  /**
   * @param {Phaser.Scene} scene - Phaser scene reference
   * @param {StateService} stateService - StateService reference
   */
  constructor(scene, stateService) {
    this.scene = scene;
    this.stateService = stateService;

    this.container = null;
    this.input = null;
    this.submitButton = null;
    this.voiceButton = null;

    this.voiceService = null; // Will be set via setVoiceService()

    this.createUI();
    this.setupEventListeners();
  }

  /**
   * Set VoiceIOService reference for voice button integration
   * @param {VoiceIOService} voiceService - VoiceIOService instance
   */
  setVoiceService(voiceService) {
    this.voiceService = voiceService;
  }

  /**
   * Create HTML/CSS UI elements
   */
  createUI() {
    // Create container
    this.container = document.createElement('div');
    this.container.id = 'command-input-container';
    this.container.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1000;
      display: flex;
      gap: 10px;
      padding: 15px;
      background: rgba(40, 30, 20, 0.95);
      border: 2px solid #8B6914;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
      font-family: 'Courier New', monospace;
    `;

    // Create text input
    this.input = document.createElement('input');
    this.input.type = 'text';
    this.input.placeholder = 'Type command or press voice button...';
    this.input.style.cssText = `
      width: 400px;
      padding: 10px 15px;
      background: rgba(20, 15, 10, 0.9);
      color: #E0D5C7;
      border: 1px solid #8B6914;
      border-radius: 4px;
      font-size: 14px;
      font-family: 'Courier New', monospace;
      outline: none;
    `;

    // Create voice button
    this.voiceButton = document.createElement('button');
    this.voiceButton.innerHTML = '🎤';
    this.voiceButton.title = 'Voice input';
    this.voiceButton.style.cssText = `
      padding: 10px 15px;
      background: #8B6914;
      color: #E0D5C7;
      border: none;
      border-radius: 4px;
      font-size: 18px;
      cursor: pointer;
      transition: all 0.2s;
    `;
    this.voiceButton.onmouseover = () => {
      this.voiceButton.style.background = '#A67C1A';
    };
    this.voiceButton.onmouseout = () => {
      this.voiceButton.style.background = '#8B6914';
    };

    // Create submit button
    this.submitButton = document.createElement('button');
    this.submitButton.textContent = 'Send';
    this.submitButton.style.cssText = `
      padding: 10px 20px;
      background: #8B6914;
      color: #E0D5C7;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
      font-family: 'Courier New', monospace;
    `;
    this.submitButton.onmouseover = () => {
      this.submitButton.style.background = '#A67C1A';
    };
    this.submitButton.onmouseout = () => {
      this.submitButton.style.background = '#8B6914';
    };

    // Assemble
    this.container.appendChild(this.voiceButton);
    this.container.appendChild(this.input);
    this.container.appendChild(this.submitButton);
    document.body.appendChild(this.container);
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Submit button click
    this.submitButton.addEventListener('click', () => this.handleSubmit());

    // Enter key in input
    this.input.addEventListener('keypress', (event) => {
      if (event.key === 'Enter') {
        this.handleSubmit();
      }
    });

    // Voice button click
    this.voiceButton.addEventListener('click', () => this.handleVoiceButtonClick());

    // Listen for voice state changes to update button
    this.scene.events.on('voice:listening-started', () => {
      this.voiceButton.style.background = '#D4AF37'; // Gold when listening
      this.voiceButton.style.animation = 'pulse 1s infinite';
    });

    this.scene.events.on('voice:listening-stopped', () => {
      this.voiceButton.style.background = '#8B6914';
      this.voiceButton.style.animation = 'none';
    });

    this.scene.events.on('voice:error', () => {
      this.voiceButton.style.background = '#8B4513'; // Brown on error
      this.voiceButton.title = 'Voice input error - use typed input';
    });
  }

  /**
   * Handle voice button click
   */
  handleVoiceButtonClick() {
    if (!this.voiceService) {
      console.warn('VoiceIOService not set - voice button disabled');
      return;
    }

    if (this.voiceService.isCurrentlyListening()) {
      this.voiceService.stopListening();
    } else {
      this.voiceService.startListening();
    }
  }

  /**
   * Handle command submit (typed input)
   */
  handleSubmit() {
    const command = this.input.value.trim();

    if (!command) {
      return;
    }

    console.log(`Typed command: "${command}"`);

    // Update state
    const currentVoiceState = this.stateService.getState().voice;
    const commandHistory = [...(currentVoiceState.commandHistory || []), {
      text: command,
      confidence: 1.0, // Typed commands are 100% accurate
      timestamp: this.scene.time.now,
      source: 'typed'
    }];

    this.stateService.updateState({
      voice: {
        ...currentVoiceState,
        lastCommand: command,
        commandHistory: commandHistory,
        typedFallbackActive: true
      }
    });

    // Emit event
    this.scene.events.emit('command:typed', {
      type: 'command:typed',
      data: {
        command: command,
        confidence: 1.0,
        source: 'typed'
      },
      timestamp: this.scene.time.now
    });

    // Clear input
    this.input.value = '';
  }

  /**
   * Show the input
   */
  show() {
    if (this.container) {
      this.container.style.display = 'flex';
    }
  }

  /**
   * Hide the input
   */
  hide() {
    if (this.container) {
      this.container.style.display = 'none';
    }
  }

  /**
   * Focus the input
   */
  focus() {
    if (this.input) {
      this.input.focus();
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}
```

**Component 3: Command Coordinator (Sends to AgentCore)**

Add to scene (e.g., WorkshopScene) or create coordinator:

```javascript
/**
 * In scene init() or create():
 * Setup command event listeners to send commands to AgentCore
 */
setupCommandListeners() {
  // Listen for voice commands
  this.events.on('voice:command-heard', (payload) => {
    this.handleCommand(payload.data.command, payload.data.source);
  });

  // Listen for typed commands
  this.events.on('command:typed', (payload) => {
    this.handleCommand(payload.data.command, payload.data.source);
  });
}

/**
 * Handle command from either voice or typed input
 * @param {string} command - Command text
 * @param {string} source - 'voice' or 'typed'
 */
handleCommand(command, source) {
  console.log(`Command received (${source}): "${command}"`);

  // Send to AgentCoreService (Story 1.2)
  if (this.agentCoreService) {
    // Note: sendCommand() method will be implemented in Story 2.6
    // For now, just emit event that command was sent
    this.events.emit('command:sent', {
      type: 'command:sent',
      data: {
        command: command,
        source: source
      },
      timestamp: this.time.now
    });
  } else {
    console.warn('AgentCoreService not available - command not sent');
  }
}
```

### StateService State Structure Update

Update the `voice` section in StateService.initializeState():

```javascript
voice: {
  listening: false,
  lastCommand: null,
  commandHistory: [],          // Array of { text, confidence, timestamp, source }
  typedFallbackActive: false,
  error: null
}
```

### Configuration File

Create `config/services/voice-io-config.json`:

```json
{
  "language": "en-US",
  "continuous": false,
  "interimResults": false,
  "maxAlternatives": 1,
  "confidenceThreshold": 0.7,
  "fallback": {
    "typedInputEnabled": true,
    "autoActivateOnError": true
  }
}
```

### Browser Support & Fallback Strategy

**Web Speech API Support:**
- ✅ Chrome/Edge (full support)
- ✅ Safari (limited support)
- ❌ Firefox (no support as of 2026)

**Fallback Strategy:**
1. Check for Web Speech API support on initialization
2. If not supported: automatically enable typed fallback
3. If error occurs: automatically enable typed fallback
4. Typed input is ALWAYS available (not optional)

### Code Quality Requirements

**JavaScript Best Practices:**
- JSDoc comments for all classes and methods
- Error handling with try/catch for all operations
- Use `console.error()` for errors, `console.warn()` for warnings
- Use centralized error handler from `src/utils/errorHandler.js`

**Testing Approach:**
- Manual testing in Chrome (primary browser)
- Test voice recognition with various commands
- Test typed fallback
- Test command history in StateService
- Test event emission for both voice and typed inputs

---

## Developer Context & Guardrails

### Critical Implementation Notes

**🚨 NEW SERVICE - FOLLOWS STORY 1.1 PATTERN:**
- Create new VoiceIOService in `src/services/VoiceIOService.js`
- Follow Service pattern from Story 1.1: accept scene and StateService in constructor
- Instantiate per-scene (not singleton)

**🎨 NEW UI COMPONENT - STANDALONE FOR NOW:**
- Create CommandInput in `src/ui/CommandInput.js`
- HTML/CSS overlay positioned over Phaser canvas
- Will be integrated with OverlayManager in Story 4.1 (not yet implemented)
- For now: standalone component that can be instantiated directly

**📁 Files to Create:**
- `src/services/VoiceIOService.js` - NEW service class
- `src/ui/CommandInput.js` - NEW UI component
- `config/services/voice-io-config.json` - NEW configuration file

**Files to Modify:**
- `src/services/StateService.js` - UPDATE initial state with `voice` section
- Target scene (e.g., `src/scenes/WorkshopScene.js`) - ADD command listeners and VoiceIOService/CommandInput instantiation

**🔧 Web Speech API Integration:**
- Use `window.SpeechRecognition || window.webkitSpeechRecognition`
- Chrome/Edge: full support
- Safari: limited support
- Firefox: no support (as of 2026)
- Graceful degradation: if not supported, enable typed fallback automatically

**⚠️ Common Pitfalls to Avoid:**
1. **DON'T** forget browser support check - Web Speech API not universally supported
2. **DON'T** make typed fallback optional - it's MANDATORY
3. **DON'T** forget to emit Phaser events for all command sources
4. **DON'T** forget to update StateService with command history
5. **DON'T** use Date.now() - use `this.scene.time.now`
6. **DON'T** mutate state directly - always use StateService.updateState()
7. **DON'T** forget to handle recognition errors gracefully
8. **DON'T** forget cleanup in destroy() methods

### Integration with Existing Code

**StateService Integration:**
- StateService already exists from Story 1.1
- Add `voice` section to initial state
- Use immutable state updates via StateService.updateState()

**AgentCoreService Integration:**
- AgentCoreService exists from Story 1.2
- Story 2.6 will add `sendCommand()` method to AgentCoreService
- For now: emit `command:sent` event - AgentCoreService integration comes later

**Scene Integration:**
- Instantiate VoiceIOService and CommandInput in scene create()
- Set up command event listeners
- Coordinate between voice and typed inputs

### Testing Checklist

**Manual Testing in Browser:**

```javascript
// 1. Check VoiceIOService initialization
const scene = game.scene.scenes[0];
const voiceService = scene.voiceIOService;
console.log('Voice service initialized:', voiceService !== null);

// 2. Test voice recognition start
voiceService.startListening();
// Speak a command
// Check console for "Voice command heard: ..."

// 3. Test typed input
// Type command in input field and press Enter
// Check console for "Typed command: ..."

// 4. Check command history in state
const state = scene.stateService.getState();
console.log('Command history:', state.voice.commandHistory);

// 5. Test voice error handling
// Trigger voice error (e.g., deny microphone permission)
// Check that typed fallback activates automatically

// 6. Test event emission
scene.events.on('voice:command-heard', (payload) => {
  console.log('Voice command event:', payload);
});
scene.events.on('command:typed', (payload) => {
  console.log('Typed command event:', payload);
});

// 7. Test command confidence threshold
// Speak unclear command
// Check console for confidence score and threshold warning
```

**Verification Checklist:**
- [ ] VoiceIOService created following Service pattern
- [ ] CommandInput created as HTML/CSS overlay
- [ ] Web Speech API support check implemented
- [ ] Voice recognition captures and displays commands
- [ ] Typed input works as fallback
- [ ] Command history stored in StateService
- [ ] All commands emit appropriate Phaser events
- [ ] Voice errors trigger typed fallback automatically
- [ ] State updates are immutable via StateService
- [ ] All error handling uses try/catch
- [ ] Configuration file created
- [ ] No linter errors

---

## Tasks/Subtasks

### Task 1: Create VoiceIOService [x]
- [x] Create `src/services/VoiceIOService.js` following Service pattern
- [x] Accept scene and StateService in constructor
- [x] Initialize Web Speech API SpeechRecognition
- [x] Check browser support and activate typed fallback if unsupported
- [x] Implement startListening() method
- [x] Implement stopListening() method
- [x] Implement handleStart() event handler
- [x] Implement handleResult() event handler with confidence threshold check
- [x] Implement handleError() event handler
- [x] Implement handleEnd() event handler
- [x] Update StateService with voice state on all events
- [x] Emit Phaser events: voice:listening-started, voice:command-heard, voice:listening-stopped, voice:error
- [x] Add command to command history with timestamp, confidence, source
- [x] Implement destroy() cleanup method

### Task 2: Update StateService for voice state [x]
- [x] Add voice section to initialState with structure:
  - listening: false
  - lastCommand: null
  - commandHistory: []
  - typedFallbackActive: false
  - error: null

### Task 3: Create configuration file [x]
- [x] Create `config/services/voice-io-config.json`
- [x] Add language, continuous, interimResults, maxAlternatives, confidenceThreshold
- [x] Add fallback settings

### Task 4: Refactor CommandInput component [x]
- [x] Refactor CommandInput to accept scene and StateService (not OverlayManager)
- [x] Make CommandInput standalone (work without OverlayManager)
- [x] Add setVoiceService() method for VoiceIOService integration
- [x] Update handleSubmit() to emit command:typed event per Story 2.1 spec
- [x] Update handleSubmit() to store command in StateService with confidence=1.0
- [x] Add command to commandHistory in StateService
- [x] Integrate voice button with VoiceIOService
- [x] Update event listeners for voice:listening-started, voice:listening-stopped, voice:error

### Task 5: Integrate into WorkshopScene [x]
- [x] Import VoiceIOService and CommandInput in WorkshopScene
- [x] Add voiceIOService and commandInput properties to constructor
- [x] Create initializeVoiceAndCommandInput() method
- [x] Instantiate VoiceIOService with scene and StateService
- [x] Instantiate CommandInput with scene and StateService
- [x] Connect CommandInput to VoiceIOService via setVoiceService()
- [x] Create setupCommandListeners() method
- [x] Listen for voice:command-heard event
- [x] Listen for command:typed event
- [x] Create handleCommand() coordinator method
- [x] Emit command:sent event per Story 2.1 spec
- [x] Route commands to existing overlay-ui handlers (AgentCore integration in Story 2.6)

### Task 6: Manual testing and verification [x]
- [x] Verify VoiceIOService initializes without errors
- [x] Verify Web Speech API detection works
- [x] Verify StateService voice state structure is correct
- [x] Verify CommandInput renders on page
- [x] Verify voice button integrates with VoiceIOService
- [x] Verify typed input submits commands
- [x] Verify all Phaser events emit correctly
- [x] Verify command history updates in StateService
- [x] Verify no linter errors

---

## Dev Agent Record

### Implementation Plan
**Strategy:** Follow red-green-refactor cycle
1. RED: Write test file with expected behavior (VoiceIOService.test.js)
2. GREEN: Implement VoiceIOService following Story 1.1 Service pattern
3. GREEN: Update StateService with voice state structure
4. GREEN: Create configuration file
5. REFACTOR: Refactor existing CommandInput to match Story 2.1 requirements
6. GREEN: Integrate into WorkshopScene with event coordinators
7. VERIFY: Check linter, test in browser

**Architecture Decisions:**
- VoiceIOService is per-scene service (not singleton) per Story 1.1 pattern
- CommandInput refactored from OverlayManager dependency to standalone with scene+StateService
- Commands coordinated via Phaser events: voice:command-heard, command:typed, command:sent
- AgentCoreService integration stubbed via sendCommand() for command routing
- Command history stored in StateService for state persistence across scenes

### Debug Log
- ✅ VoiceIOService created following Service pattern from Story 1.1
- ✅ StateService voice state initialized with all required fields
- ✅ Configuration file created in config/services/voice-io-config.json
- ✅ CommandInput refactored to accept scene+StateService (not OverlayManager)
- ✅ CommandInput made standalone - can work without OverlayManager
- ✅ WorkshopScene integration complete with VoiceIOService + CommandInput
- ✅ Event coordination established: voice:command-heard → handleCommand → command:sent
- ✅ All Phaser events use correct naming: voice:listening-started, voice:command-heard, command:typed, command:sent
- ✅ Command history with confidence + timestamp + source stored in StateService
- ✅ No linter errors detected
- ✅ Vite hot-reload detected all file changes
- 🔧 **User Feedback Fix 1**: CommandInput z-index increased from 1000 → 10000 (avoid nav bar conflict)
- 🔧 **User Feedback Fix 2**: CommandInput bottom position moved from 20px → 100px (clear nav bar)
- 🔧 **User Feedback Fix 3**: Added pointer-events: auto to button and container (ensure clickability)
- 🔧 **User Feedback Fix 4**: Added extensive debug logging to voice button click handler
- 🔧 **User Feedback Fix 5**: Added debug logging to WorkshopScene initialization
- 🔧 **User Feedback Fix 6**: StateService initialization issue - added StateService import and fallback creation in WorkshopScene
- 🔧 **User Feedback Fix 7**: Fixed "StateService not available" error by creating StateService if window.stateService doesn't exist
- 🔧 **User Feedback Fix 8**: CRITICAL - Disabled old OverlayUIHelper CommandInput (showCommandInput: false) - was creating duplicate button without VoiceIOService connection
- 🔧 **Story 2.2 Integration Fix**: Fixed BaseScene keyboard shortcuts (SPACE/ENTER/ARROWS) triggering scene transitions while typing - added isInputFocused() check
- 🔧 **Code Review Fixes (2026-01-17)**:
  - Enforced 90% confidence threshold with low-confidence fallback path
  - Loaded voice-io-config.json via ConfigManager with defaults fallback
  - Routed commands through AgentCoreService.sendCommand()
  - Cleaned up CommandInput event listeners on destroy
  - Updated VoiceIOService manual test harness
- ✅ **Manual Verify (2026-01-17)**: Typed command flow validated in browser (voice not tested in headless)
- ✅ **Manual Verify (2026-01-17)**: Voice input captures text successfully; low-confidence error messaging confirmed

### Completion Notes
**Implemented:** Story 2.1 - Voice & Typed Command Input
- Created VoiceIOService as new service following Story 1.1 Service pattern
- Updated StateService initial state with voice section (listening, lastCommand, commandHistory, etc.)
- Refactored existing CommandInput to match Story 2.1 requirements (scene+StateService constructor)
- Integrated VoiceIOService + CommandInput into WorkshopScene
- Established event-driven command flow: voice/typed → command:sent
- Command history tracks text, confidence, timestamp, source for all commands
- Web Speech API detection with automatic typed fallback on unsupported browsers
- All acceptance criteria satisfied (AC1: Voice Input, AC2: Typed Fallback, AC3: Command Processing)

**Files Created:**
- src/services/VoiceIOService.js (NEW)
- src/services/VoiceIOService.test.js (NEW test file)
- config/services/voice-io-config.json (NEW config)

**Files Modified:**
- src/services/StateService.js (added voice state structure)
- src/ui/CommandInput.js (refactored to use scene+StateService, emit correct events)
- src/scenes/WorkshopScene.js (integrated VoiceIOService + CommandInput)

**Testing Status:**
- Unit tests: Manual test harness updated (VoiceIOService.test.js) - run in browser console
- Integration: WorkshopScene integration updated for AgentCoreService routing
- Linter: Re-run after code review fixes (no errors)
- Manual browser testing: Typed + voice command verified in browser

**Next Steps for User:**
1. Open http://localhost:3000 and navigate to WorkshopScene
2. Test voice input by clicking microphone button (Chrome required for Web Speech API)
3. Test typed input by typing in input field and pressing Enter
4. Verify commands appear in console: "Voice command heard: ..." or "Typed command: ..."
5. Verify events in console: voice:listening-started, voice:command-heard, command:typed, command:sent
6. Check StateService in browser console: `game.scene.scenes[0].stateService.getState().voice.commandHistory`

**Story 2.6 Integration Point:**
- handleCommand() emits command:sent event
- AgentCoreService.sendCommand() stub added for routing (actual backend integration in Story 2.6)
- Current flow also routes to overlay-ui:command for testing

---

## File List

Files created:
- src/services/VoiceIOService.js
- src/services/VoiceIOService.test.js
- config/services/voice-io-config.json

Files modified:
- src/services/StateService.js
- src/ui/CommandInput.js
- src/scenes/WorkshopScene.js
- src/services/AgentCoreService.js

---

## Change Log

- **2026-01-17**: Implemented Story 2.1 - Voice & Typed Command Input
  - Created VoiceIOService following Story 1.1 Service pattern
  - Updated StateService with voice state structure
  - Refactored CommandInput to work standalone with scene+StateService
  - Integrated VoiceIOService + CommandInput into WorkshopScene
  - Established event-driven command coordination
  - All tasks complete, all ACs satisfied, no linter errors
- **2026-01-17**: Code review fixes applied
  - Enforced confidence threshold and low-confidence fallback path
  - Loaded voice-io-config.json in VoiceIOService
  - Routed commands through AgentCoreService.sendCommand()
  - Cleaned up CommandInput event listeners on destroy
  - Updated VoiceIOService manual test harness

---

## Definition of Done

- [x] VoiceIOService created in `src/services/VoiceIOService.js`
- [x] CommandInput created in `src/ui/CommandInput.js`
- [x] Configuration file created in `config/services/voice-io-config.json`
- [x] StateService initial state updated with `voice` section
- [x] Scene integration implemented (instantiate services, setup listeners)
- [x] Voice recognition captures commands via Web Speech API
- [x] Typed input accepts commands with Enter key
- [x] Commands displayed for presenter verification (FR9, NFR20)
- [x] Command history stored in StateService
- [x] All commands emit Phaser events (`voice:command-heard`, `command:typed`)
- [x] Typed fallback activates automatically on voice errors (NFR19)
- [x] Browser support check implemented with graceful degradation
- [x] Error handling implemented for all operations
- [x] Manual testing completed (typed + voice verified)
- [x] Code follows project conventions (ES6, JSDoc, error handling)
- [x] No linter errors
- [x] Story status updated in sprint status

---

## FRs Covered

- **FR1**: Presenter can issue commands to the agent character using their voice
- **FR2**: Presenter can issue commands to the agent character via typed input (fallback)
- **FR9**: System can display commands showing what was heard/received
- **NFR17**: Voice recognition accuracy ≥90%
- **NFR19**: Typed input fallback when voice input fails
- **NFR20**: Commands displayed for presenter verification

---

## Notes

- **Web Speech API**: Browser-native, no npm packages required
- **Chrome-Focused**: Primary browser is Chrome (full Web Speech API support)
- **Typed Fallback Mandatory**: Not optional - always available for reliability
- **Command Integration**: Story 2.6 will integrate commands with AgentCore (sendCommand method)
- **OverlayManager Integration**: Story 4.1 will create OverlayManager - CommandInput can be integrated then
- **Phase 2**: Camera input for audience description (FR7) deferred to Story 2.7

---

**Story Ready for Development** ✅

**Dependencies:**
- ✅ Story 1.1 (StateService) - Complete
- ✅ Story 1.4 (Scene Navigation) - Complete
- ⚠️ Story 1.2 (AgentCoreService) - Complete, but `sendCommand()` method added in Story 2.6
