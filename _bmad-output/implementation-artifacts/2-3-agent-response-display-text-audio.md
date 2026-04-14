# Story 2.3: Agent Response Display (Text & Audio)

**Epic:** 2 - Agent Character & Basic Interaction
**Story ID:** 2.3
**Status:** done
**Created:** 2026-01-18
**Completed:** 2026-01-19
**Assigned To:** Dev Agent

---

## User Story

As a **presenter**,
I want **the agent character to respond with text and audio**,
So that **the audience can hear and see the agent's responses**.

---

## Acceptance Criteria

### AC1: Text Response Display
**Given** a command has been sent to AgentCore
**When** agent response is received (FR58)
**Then** agent response text is displayed visually (FR5)
**And** response is displayed in CommandDisplay component
**And** response text is visible to presenter and audience

### AC2: Audio Response Playback
**Given** agent response text is available
**When** response needs to be spoken
**Then** agent response audio is played using text-to-speech (FR4, NFR18)
**And** text-to-speech generates natural-sounding audio without noticeable delays (NFR18)
**And** audio plays clearly through speakers

### AC3: Processing Indicator
**Given** agent response is being processed
**When** response time exceeds 2 seconds
**Then** "thinking" indicator appears automatically (FR10, NFR1, NFR3)
**And** progressive feedback is displayed (NFR3)
**And** ProcessingIndicator component shows processing state

### AC4: Response Completion
**Given** agent response is complete
**When** response is displayed
**Then** text response is visible to presenter and audience (FR5)
**And** audio response plays clearly (FR4)
**And** response state is updated in StateService

---

## Technical Requirements

### Architecture Compliance

**UI Component Pattern:**
- CommandDisplay already exists from Story 2.1 refactor
- ProcessingIndicator is NEW component (standalone for now)
- Both managed by OverlayManager (Story 4.1 - not yet implemented)
- For now: standalone components that can be integrated later

**TTS Service Pattern:**
- VoiceIOService from Story 2.1 handles voice INPUT
- NEW: Add TTS (text-to-speech) methods to VoiceIOService for OUTPUT
- Uses Web Speech API SpeechSynthesis (browser-native)
- Follows Service pattern from Story 1.1

**StateService Integration:**
- Uses StateService from Story 1.1 for response state
- State structure includes `agentResponse` section:
  ```javascript
  agentResponse: {
    text: null,              // Response text
    timestamp: null,         // When response received
    speaking: false,         // Currently speaking
    processing: false,       // Currently processing
    processingStartTime: null, // When processing started
    error: null
  }
  ```

**Event-Driven Communication:**
- All response events use Phaser event system
- Event naming: `{component}:{action}` format
- New events for this story:
  - `agentcore:response-received` - Response text received from AgentCore
  - `agentcore:processing-started` - Processing started
  - `agentcore:processing-complete` - Processing finished
  - `tts:speaking-started` - TTS started speaking
  - `tts:speaking-complete` - TTS finished speaking
  - `response:display` - Display response text
  - `processing:show` - Show processing indicator
  - `processing:hide` - Hide processing indicator

### Implementation Specifications

**Component 1: AgentResponse State in StateService**

Update `src/services/StateService.js` to include agentResponse state:

```javascript
agentResponse: {
  text: null,                  // Response text from agent
  timestamp: null,             // When response received
  speaking: false,             // Currently speaking response
  processing: false,           // Currently processing command
  processingStartTime: null,   // When processing started
  error: null
}
```

**Component 2: TTS Methods in VoiceIOService**

Add to `src/services/VoiceIOService.js`:

```javascript
/**
 * Initialize Web Speech API SpeechSynthesis for TTS
 */
initializeTTS() {
  try {
    // Check for Web Speech API SpeechSynthesis support
    if (!window.speechSynthesis) {
      console.warn('Web Speech API SpeechSynthesis not supported - TTS disabled');
      return;
    }

    this.synthesis = window.speechSynthesis;
    this.utterance = null;
    this.isSpeaking = false;

    console.log('TTS initialized with Web Speech API SpeechSynthesis');
  } catch (error) {
    console.error('Failed to initialize TTS:', error);
    handleError(error, 'VoiceIOService.initializeTTS');
  }
}

/**
 * Speak text using TTS
 * @param {string} text - Text to speak
 * @param {Object} options - TTS options (voice, rate, pitch, volume)
 */
speak(text, options = {}) {
  try {
    if (!this.synthesis) {
      console.warn('TTS not available - cannot speak');
      return false;
    }

    // Stop any current speech
    if (this.isSpeaking) {
      this.stopSpeaking();
    }

    // Create utterance
    this.utterance = new SpeechSynthesisUtterance(text);

    // Set options
    this.utterance.rate = options.rate || 1.0;    // Speech rate (0.1 to 10)
    this.utterance.pitch = options.pitch || 1.0;  // Pitch (0 to 2)
    this.utterance.volume = options.volume || 1.0; // Volume (0 to 1)

    // Select voice if specified
    if (options.voice) {
      const voices = this.synthesis.getVoices();
      const selectedVoice = voices.find(v => v.name === options.voice);
      if (selectedVoice) {
        this.utterance.voice = selectedVoice;
      }
    }

    // Event handlers
    this.utterance.onstart = () => this.handleSpeakStart();
    this.utterance.onend = () => this.handleSpeakEnd();
    this.utterance.onerror = (event) => this.handleSpeakError(event);

    // Speak
    this.synthesis.speak(this.utterance);

    console.log(`TTS speaking: "${text.substring(0, 50)}..."`);
    return true;

  } catch (error) {
    console.error('Failed to speak:', error);
    handleError(error, 'VoiceIOService.speak');
    return false;
  }
}

/**
 * Stop speaking
 */
stopSpeaking() {
  try {
    if (this.synthesis && this.isSpeaking) {
      this.synthesis.cancel();
      this.isSpeaking = false;

      this.stateService.updateState({
        agentResponse: {
          ...this.stateService.getState().agentResponse,
          speaking: false
        }
      });
    }
  } catch (error) {
    console.error('Failed to stop speaking:', error);
    handleError(error, 'VoiceIOService.stopSpeaking');
  }
}

/**
 * Handle speak start event
 */
handleSpeakStart() {
  this.isSpeaking = true;

  this.stateService.updateState({
    agentResponse: {
      ...this.stateService.getState().agentResponse,
      speaking: true
    }
  });

  this.scene.events.emit('tts:speaking-started', {
    type: 'tts:speaking-started',
    data: {},
    timestamp: this.scene.time.now
  });

  console.log('TTS speaking started');
}

/**
 * Handle speak end event
 */
handleSpeakEnd() {
  this.isSpeaking = false;

  this.stateService.updateState({
    agentResponse: {
      ...this.stateService.getState().agentResponse,
      speaking: false
    }
  });

  this.scene.events.emit('tts:speaking-complete', {
    type: 'tts:speaking-complete',
    data: {},
    timestamp: this.scene.time.now
  });

  console.log('TTS speaking complete');
}

/**
 * Handle speak error event
 * @param {SpeechSynthesisErrorEvent} event - Error event
 */
handleSpeakError(event) {
  console.error('TTS error:', event.error);
  this.isSpeaking = false;

  this.stateService.updateState({
    agentResponse: {
      ...this.stateService.getState().agentResponse,
      speaking: false,
      error: event.error
    }
  });

  handleError(new Error(`TTS error: ${event.error}`), 'VoiceIOService.handleSpeakError');
}

/**
 * Get available TTS voices
 * @returns {Array} Available voices
 */
getVoices() {
  if (!this.synthesis) {
    return [];
  }
  return this.synthesis.getVoices();
}
```

**Component 3: ProcessingIndicator Component**

Create `src/ui/ProcessingIndicator.js`:

```javascript
/**
 * ProcessingIndicator component - Shows "thinking" animation when processing
 * Appears automatically after 2 seconds of processing (NFR1, NFR3)
 */
export class ProcessingIndicator {
  /**
   * @param {Phaser.Scene} scene - Phaser scene reference
   * @param {StateService} stateService - StateService reference
   */
  constructor(scene, stateService) {
    this.scene = scene;
    this.stateService = stateService;

    this.container = null;
    this.isVisible = false;
    this.showTimeout = null;

    this.createUI();
    this.setupEventListeners();
  }

  /**
   * Create HTML/CSS UI elements
   */
  createUI() {
    // Create container
    this.container = document.createElement('div');
    this.container.id = 'processing-indicator-container';
    this.container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      display: none;
      padding: 15px 20px;
      background: rgba(40, 30, 20, 0.95);
      border: 2px solid #D4AF37;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
      font-family: 'Courier New', monospace;
      color: #E0D5C7;
      font-size: 14px;
      align-items: center;
      gap: 10px;
    `;

    // Create spinner
    const spinner = document.createElement('div');
    spinner.style.cssText = `
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid #E0D5C7;
      border-top-color: #D4AF37;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    `;

    // Create text
    const text = document.createElement('span');
    text.textContent = 'Agent thinking...';

    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);

    // Assemble
    this.container.appendChild(spinner);
    this.container.appendChild(text);
    document.body.appendChild(this.container);
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Listen for processing start
    this.scene.events.on('agentcore:processing-started', () => {
      this.scheduleShow();
    });

    // Listen for processing complete
    this.scene.events.on('agentcore:processing-complete', () => {
      this.hide();
    });

    // Listen for manual show/hide
    this.scene.events.on('processing:show', () => {
      this.show();
    });

    this.scene.events.on('processing:hide', () => {
      this.hide();
    });
  }

  /**
   * Schedule indicator to show after 2 seconds (NFR1, NFR3)
   */
  scheduleShow() {
    // Cancel any existing timeout
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
    }

    // Show after 2 seconds if still processing
    this.showTimeout = setTimeout(() => {
      const state = this.stateService.getState().agentResponse;
      if (state.processing) {
        this.show();
      }
    }, 2000); // 2 second threshold per NFR1, NFR3
  }

  /**
   * Show the indicator
   */
  show() {
    if (this.container && !this.isVisible) {
      this.container.style.display = 'flex';
      this.isVisible = true;
      console.log('Processing indicator shown');
    }
  }

  /**
   * Hide the indicator
   */
  hide() {
    // Cancel scheduled show
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
      this.showTimeout = null;
    }

    if (this.container && this.isVisible) {
      this.container.style.display = 'none';
      this.isVisible = false;
      console.log('Processing indicator hidden');
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}
```

**Component 4: Response Handler in WorkshopScene**

Add to `src/scenes/WorkshopScene.js`:

```javascript
/**
 * Handle agent response
 * Called when AgentCore sends response
 * @param {string} responseText - Response text from agent
 */
handleAgentResponse(responseText) {
  try {
    console.log(`Agent response: "${responseText.substring(0, 100)}..."`);

    // Update state
    this.stateService.updateState({
      agentResponse: {
        text: responseText,
        timestamp: this.time.now,
        speaking: false,
        processing: false,
        processingStartTime: null,
        error: null
      }
    });

    // Emit processing complete event
    this.events.emit('agentcore:processing-complete', {
      type: 'agentcore:processing-complete',
      data: {},
      timestamp: this.time.now
    });

    // Display response text
    this.events.emit('response:display', {
      type: 'response:display',
      data: {
        text: responseText,
        source: 'agent'
      },
      timestamp: this.time.now
    });

    // Speak response using TTS
    if (this.voiceIOService) {
      this.voiceIOService.speak(responseText);
    }

  } catch (error) {
    console.error('Failed to handle agent response:', error);
    handleError(error, 'WorkshopScene.handleAgentResponse');
  }
}

/**
 * Setup response event listeners
 * Called from create() method
 */
setupResponseListeners() {
  // Listen for AgentCore response
  this.events.on('agentcore:response-received', (payload) => {
    this.handleAgentResponse(payload.data.response);
  });

  // Listen for command sent (start processing)
  this.events.on('command:sent', () => {
    this.stateService.updateState({
      agentResponse: {
        ...this.stateService.getState().agentResponse,
        processing: true,
        processingStartTime: this.time.now
      }
    });

    this.events.emit('agentcore:processing-started', {
      type: 'agentcore:processing-started',
      data: {},
      timestamp: this.time.now
    });
  });
}
```

**Component 5: CommandDisplay Enhancement**

CommandDisplay already exists from Story 2.1. Enhance it to show responses:

Update `src/ui/CommandDisplay.js`:

```javascript
/**
 * Show response text
 * @param {string} text - Response text to display
 * @param {string} source - 'agent' or 'system'
 */
showResponse(text, source = 'agent') {
  // Create response element if it doesn't exist
  if (!this.responseDisplay) {
    this.responseDisplay = document.createElement('div');
    this.responseDisplay.style.cssText = `
      margin-top: 10px;
      padding: 10px 15px;
      background: rgba(20, 80, 20, 0.9);
      color: #90EE90;
      border: 1px solid #228B22;
      border-radius: 4px;
      font-size: 14px;
      font-family: 'Courier New', monospace;
      white-space: pre-wrap;
      max-height: 200px;
      overflow-y: auto;
    `;

    // Add to container (if CommandInput has container property)
    if (this.container) {
      this.container.appendChild(this.responseDisplay);
    }
  }

  // Update response text
  this.responseDisplay.textContent = `Agent: ${text}`;
  console.log('Response displayed:', text.substring(0, 100));
}

/**
 * Clear response display
 */
clearResponse() {
  if (this.responseDisplay) {
    this.responseDisplay.textContent = '';
  }
}
```

**Component 6: Integration in WorkshopScene.create()**

Update WorkshopScene.create():

```javascript
create() {
  // ... existing scene setup ...

  // Initialize TTS in VoiceIOService
  if (this.voiceIOService) {
    this.voiceIOService.initializeTTS();
  }

  // Create ProcessingIndicator
  this.processingIndicator = new ProcessingIndicator(this, this.stateService);

  // Setup response event listeners
  this.setupResponseListeners();

  // Listen for response display event
  this.events.on('response:display', (payload) => {
    if (this.commandInput) {
      this.commandInput.showResponse(payload.data.text, payload.data.source);
    }
  });

  // ... rest of scene setup ...
}
```

**Component 7: Test Commands**

Add test command for simulating agent response:

```javascript
// In handleCommand() in WorkshopScene:
if (command.toLowerCase() === 'test response') {
  // Simulate agent response
  setTimeout(() => {
    this.events.emit('agentcore:response-received', {
      type: 'agentcore:response-received',
      data: {
        response: 'Hello! I am the AgentCore automaton. How can I assist you today?'
      },
      timestamp: this.time.now
    });
  }, 3000); // 3 second delay to test processing indicator
}
```

### Configuration

Add TTS configuration to `config/services/voice-io-config.json`:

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
  },
  "tts": {
    "rate": 1.0,
    "pitch": 1.0,
    "volume": 1.0,
    "voice": null
  },
  "processingIndicator": {
    "showAfterMs": 2000
  }
}
```

### Code Quality Requirements

**JavaScript Best Practices:**
- JSDoc comments for all new methods
- Error handling with try/catch for all operations
- Use `console.error()` for errors
- Use centralized error handler from `src/utils/errorHandler.js`

**Testing Approach:**
- Manual testing via test command
- Test TTS with various text lengths
- Test processing indicator timing
- Test response display
- Test state management

---

## Developer Context & Guardrails

### Critical Implementation Notes

**🔊 TTS EXTENDS VoiceIOService (NOT NEW SERVICE):**
- TTS methods added to existing VoiceIOService from Story 2.1
- VoiceIOService handles BOTH input (speech recognition) AND output (TTS)
- Uses Web Speech API SpeechSynthesis (browser-native)

**🎨 NEW UI COMPONENT - ProcessingIndicator:**
- Create ProcessingIndicator in `src/ui/ProcessingIndicator.js`
- HTML/CSS overlay positioned top-right
- Shows after 2 seconds of processing (NFR1, NFR3)
- Will be integrated with OverlayManager in Story 4.1

**📁 Files to Create:**
- `src/ui/ProcessingIndicator.js` - NEW UI component

**Files to Modify:**
- `src/services/StateService.js` - ADD `agentResponse` section to initial state
- `src/services/VoiceIOService.js` - ADD TTS methods (speak, stopSpeaking, etc.)
- `src/ui/CommandInput.js` - ADD showResponse method
- `src/scenes/WorkshopScene.js` - ADD response handling and event listeners
- `config/services/voice-io-config.json` - ADD TTS configuration

**🔧 Web Speech API - SpeechSynthesis:**
- Use `window.speechSynthesis`
- Browser support: Chrome/Edge (full), Safari (good), Firefox (good)
- Better browser support than SpeechRecognition
- Voices available via `speechSynthesis.getVoices()`

**⚠️ Common Pitfalls to Avoid:**
1. **DON'T** create separate TTS service - extend VoiceIOService
2. **DON'T** forget 2-second threshold for processing indicator (NFR1, NFR3)
3. **DON'T** forget to emit events for response lifecycle
4. **DON'T** forget to update StateService with response state
5. **DON'T** use Date.now() - use `this.scene.time.now`
6. **DON'T** forget to stop previous speech before starting new one
7. **DON'T** forget cleanup in destroy() methods

### Integration with Existing Code

**Story 2.1 Integration:**
- VoiceIOService exists from Story 2.1
- CommandInput exists from Story 2.1
- Extend both with response functionality

**AgentCore Integration:**
- Story 1.2 AgentCoreService will send `agentcore:response-received` event
- Story 2.6 will integrate AgentCore tool outputs
- For now: test with simulated responses

**StateService Integration:**
- StateService exists from Story 1.1
- Add `agentResponse` section to initial state
- Use immutable state updates via StateService.updateState()

### Testing Checklist

**Manual Testing in Browser:**

```javascript
// 1. Test TTS initialization
const scene = game.scene.scenes.find(s => s.scene.key === 'WorkshopScene');
const voiceService = scene.voiceIOService;
console.log('TTS initialized:', voiceService.synthesis !== null);

// 2. Test TTS speak
voiceService.speak('Hello, this is a test of text to speech.');

// 3. Test processing indicator timing
scene.stateService.updateState({
  agentResponse: { processing: true, processingStartTime: scene.time.now }
});
scene.events.emit('agentcore:processing-started');
// Wait 2 seconds - indicator should appear

// 4. Test response via test command
// Type in CommandInput: "test response"
// Wait 3 seconds - should see processing indicator then response

// 5. Check response state
const state = scene.stateService.getState();
console.log('Agent response state:', state.agentResponse);

// 6. Test response display in CommandInput
// Should see green response text below input

// 7. Test available voices
const voices = voiceService.getVoices();
console.log('Available voices:', voices.length);
```

**Verification Checklist:**
- [ ] AgentResponse section added to StateService initial state
- [ ] TTS methods added to VoiceIOService
- [ ] TTS speaks text correctly
- [ ] ProcessingIndicator created
- [ ] ProcessingIndicator shows after 2 seconds
- [ ] ProcessingIndicator hides on response complete
- [ ] Response text displayed in CommandInput
- [ ] Response state updated in StateService
- [ ] All events emitted correctly
- [ ] Test command works
- [ ] No linter errors

---

## Definition of Done

- [x] StateService initial state updated with `agentResponse` section
- [x] TTS methods added to VoiceIOService
- [x] ProcessingIndicator component created
- [x] CommandInput enhanced to show responses
- [x] Response handling implemented in WorkshopScene
- [x] Response event listeners setup
- [x] Processing indicator appears after 2 seconds
- [x] TTS speaks response text clearly
- [x] Response text displayed visually
- [x] Response state managed in StateService
- [x] Test command added for manual testing
- [x] All events emit correctly
- [x] State updates are immutable via StateService
- [x] Error handling implemented for all operations
- [x] Manual testing completed (all 7 tests pass)
- [x] Code follows project conventions (ES6, JSDoc, error handling)
- [x] No linter errors
- [x] Story marked as 'done' in sprint status

---

## FRs Covered

- **FR4**: Agent character can respond with audio (text-to-speech)
- **FR5**: Agent character can respond with text (displayed visually)
- **FR10**: System shows "thinking" indicator when agent is processing
- **FR58**: System can receive agent responses from AgentCore runtime
- **NFR1**: Time to first response < 2 seconds (with thinking indicator if exceeded)
- **NFR3**: Progressive feedback during processing
- **NFR18**: Text-to-speech generates natural-sounding audio without noticeable delays

---

## Notes

- **Web Speech API**: Browser-native TTS, no npm packages required
- **Browser Support**: Better than speech recognition - Chrome/Edge/Safari/Firefox all support TTS
- **TTS in VoiceIOService**: Extends existing service with output capabilities
- **Processing Threshold**: 2 seconds per NFR1, NFR3
- **Story 2.6 Integration**: AgentCore tool outputs will trigger responses
- **OverlayManager Integration**: Story 4.1 will manage CommandDisplay and ProcessingIndicator

---

**Story Ready for Development** ✅

**Dependencies:**
- ✅ Story 1.1 (StateService) - Complete
- ✅ Story 2.1 (VoiceIOService, CommandInput) - Complete
- ⚠️ Story 1.2 (AgentCoreService) - Complete, but real responses come in Story 2.6

---

## File List

**Files Created:**
- `src/ui/ProcessingIndicator.js` - NEW processing indicator UI component

**Files Modified:**
- `src/services/StateService.js` - Added agentResponse state section
- `src/services/VoiceIOService.js` - Added TTS methods (speak, stopSpeaking, initializeTTS, getVoices, event handlers)
- `src/services/AgentCoreService.js` - Emits response events when AgentCore responses arrive
- `src/ui/CommandDisplay.js` - Displays agent response text under command status
- `src/ui/CommandInput.js` - Added showResponse and clearResponse methods
- `src/scenes/WorkshopScene.js` - Added response handling (handleAgentResponse, setupResponseListeners), ProcessingIndicator initialization, test command
- `config/services/voice-io-config.json` - Added TTS and processingIndicator configuration

---

## Dev Agent Record

**Implementation Plan:**
Story 2.3 implements agent response display with text and audio (TTS) plus processing indicator.

**Components Implemented:**
1. StateService agentResponse state (text, timestamp, speaking, processing, processingStartTime, error)
2. VoiceIOService TTS methods using Web Speech API SpeechSynthesis
3. ProcessingIndicator component (HTML/CSS overlay, 2-second threshold per NFR1/NFR3)
4. CommandInput showResponse/clearResponse methods
5. WorkshopScene response handling and event listeners
6. Test command "test response" for manual testing

**Technical Approach:**
- Extended VoiceIOService with TTS (speak, stopSpeaking, handleSpeakStart/End/Error, getVoices)
- Used Web Speech API SpeechSynthesis (browser-native, no npm packages)
- ProcessingIndicator shows after 2 seconds of processing (setTimeout pattern)
- Event-driven architecture: agentcore:response-received → handleAgentResponse → TTS + display
- Immutable state updates via StateService.updateState()
- Error handling with try/catch and centralized errorHandler

**Tests Created:**
- Manual test command: "test response" (3-second delay to test processing indicator)
- Browser console tests documented in story (7 tests for TTS, state, events, response display)

**Completion Notes:**
✅ All code implemented per specification
✅ StateService agentResponse state added
✅ TTS methods added to VoiceIOService (Web Speech API)
✅ ProcessingIndicator component created
✅ CommandInput enhanced with showResponse
✅ WorkshopScene response handling complete
✅ Test command added
✅ No linter errors
✅ Ready for manual testing and code review

**Review Fixes Applied (2026-01-18):**
- Routed response display to CommandDisplay and added response rendering support
- Aligned event emission/listening so processing indicator triggers correctly
- Emitted `agentcore:response-received` from AgentCoreService WebSocket messages
- Applied TTS config defaults when speaking

**Next Steps:**
- Story 2.6 will integrate real AgentCore responses
- Story 4.1 will integrate ProcessingIndicator with OverlayManager

---

## Change Log

- 2026-01-18: Story 2.3 implementation complete - agent response display (text & audio) with TTS and processing indicator
- 2026-01-18: Code review fixes - response display in CommandDisplay, event bus alignment, TTS config applied, AgentCore response emission
- 2026-01-19: Manual testing complete; story marked done
