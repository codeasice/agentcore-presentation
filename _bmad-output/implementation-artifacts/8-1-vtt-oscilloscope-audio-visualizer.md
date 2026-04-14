# Story 8.1: VTT Oscilloscope Audio Visualizer

**Epic:** 8 - Audio/Visual Enhancements
**Story ID:** 8.1
**Status:** ready-for-dev
**Created:** 2026-01-26
**Assigned To:** Dev Agent

---

## User Story

As a **presenter**,
I want **a steampunk-styled oscilloscope visualization that displays my voice audio during VTT interactions**,
So that **I get visual feedback that my voice is being captured and the audience can see an engaging retro-tech aesthetic**.

---

## Acceptance Criteria

### AC1: Audio Stream Capture & Analysis
**Given** the presenter is using voice input (VTT)
**When** microphone captures audio
**Then** Web Audio API creates an AnalyserNode from the audio stream
**And** audio data is extracted in real-time using getByteTimeDomainData()
**And** waveform data refreshes at 60 FPS for smooth visualization
**And** analysis does not interfere with voice recognition

### AC2: Oscilloscope Visualization Display
**Given** audio data is being captured
**When** audio visualization is active
**Then** oscilloscope component displays waveform on HTML5 Canvas
**And** waveform shows phosphor-green color on dark background (retro CRT style)
**And** waveform updates smoothly reflecting voice amplitude and frequency
**And** visualization appears as steampunk/retro tech aesthetic
**And** visualization is positioned in non-intrusive location (not blocking game view)

### AC3: Volume-Based Responsiveness
**Given** the oscilloscope is displaying audio
**When** presenter speaks (volume increases)
**Then** waveform amplitude increases proportionally
**And** waveform shows distinct patterns for speech vs silence
**And** background noise is filtered/minimized (volume threshold applied)
**And** "close enough" approximation is acceptable (perfect FFT not required)

### AC4: Steampunk Visual Styling
**Given** the oscilloscope component is visible
**When** displayed in the UI
**Then** component has brass/copper color palette
**And** CRT scanline overlay effect is applied
**And** vintage typography used for labels (if any)
**And** component fits existing steampunk game aesthetic
**And** subtle glow/bloom effects enhance retro-tech feel

### AC5: Performance & Browser Compatibility
**Given** the oscilloscope is rendering
**When** system is running on laptop/Chrome
**Then** visualization maintains 60 FPS without frame drops
**And** Web Audio API functions properly in Chrome (primary browser)
**And** visualization has minimal CPU/GPU impact (<5% CPU usage)
**And** graceful degradation if Web Audio API unavailable

---

## Technical Requirements

### Architecture Compliance

**Service Pattern:**
- AudioVisualizerService follows Service class pattern from Story 1.1
- Accepts scene reference in constructor (for Phaser coordination)
- Instantiated per-scene (not singleton)
- Uses Phaser events for lifecycle management

**UI Component Pattern:**
- OscilloscopeDisplay follows UI Component pattern
- HTML5 Canvas element for waveform rendering
- HTML/CSS overlay positioned over Phaser canvas
- Z-index coordination to avoid conflicts with existing UI

**Integration with VoiceIOService:**
- VoiceIOService (Story 2.1) already captures microphone stream
- AudioVisualizerService taps into same MediaStream
- No duplicate microphone access required
- Coordinate lifecycle: visualizer starts/stops with voice listening

**Event-Driven Communication:**
- All visualizer events use Phaser event system
- Event naming: `{component}:{action}` format
- New events for this story:
  - `visualizer:started` - Visualization activated
  - `visualizer:stopped` - Visualization deactivated
  - `visualizer:error` - Visualization error occurred

### Implementation Specifications

**Component 1: AudioVisualizerService (Audio Analysis)**

Create `src/services/AudioVisualizerService.js`:

```javascript
import { handleError } from '../utils/errorHandler.js';

/**
 * AudioVisualizerService handles real-time audio visualization using Web Audio API
 * Taps into VoiceIOService's microphone stream for waveform display
 */
export class AudioVisualizerService {
  /**
   * @param {Phaser.Scene} scene - Phaser scene reference
   */
  constructor(scene) {
    this.scene = scene;

    // Web Audio API components
    this.audioContext = null;
    this.analyserNode = null;
    this.microphone = null;
    this.dataArray = null;
    this.bufferLength = 0;

    // Configuration (loaded from config file)
    this.config = {
      fftSize: 2048,              // Lower = better performance, less detail
      smoothingTimeConstant: 0.8, // 0-1, higher = smoother but laggier
      minDecibels: -90,
      maxDecibels: -10,
      volumeThreshold: 5          // Minimum amplitude to show (filter background noise)
    };

    // State
    this.isActive = false;
    this.animationFrameId = null;
    this.onDataCallback = null; // Callback for sending data to display component
  }

  /**
   * Initialize audio analysis from microphone stream
   * @param {MediaStream} stream - Microphone stream from VoiceIOService
   * @returns {boolean} True if initialized successfully
   */
  async initialize(stream) {
    try {
      if (!stream) {
        console.warn('No audio stream provided - visualizer disabled');
        return false;
      }

      // Create AudioContext
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

      // Create analyser node
      this.analyserNode = this.audioContext.createAnalyser();
      this.analyserNode.fftSize = this.config.fftSize;
      this.analyserNode.smoothingTimeConstant = this.config.smoothingTimeConstant;
      this.analyserNode.minDecibels = this.config.minDecibels;
      this.analyserNode.maxDecibels = this.config.maxDecibels;

      // Create microphone source from stream
      this.microphone = this.audioContext.createMediaStreamSource(stream);

      // Connect: microphone → analyser (visualization only, no output)
      this.microphone.connect(this.analyserNode);

      // Prepare data array for waveform
      this.bufferLength = this.analyserNode.frequencyBinCount;
      this.dataArray = new Uint8Array(this.bufferLength);

      console.log('AudioVisualizerService initialized with Web Audio API');
      return true;
    } catch (error) {
      console.error('Failed to initialize audio visualizer:', error);
      handleError(error, 'AudioVisualizerService.initialize');
      return false;
    }
  }

  /**
   * Start audio visualization
   * @param {Function} callback - Callback function to receive audio data: callback(dataArray, bufferLength)
   */
  start(callback) {
    if (!this.analyserNode) {
      console.warn('AudioVisualizerService not initialized');
      return false;
    }

    if (this.isActive) {
      console.warn('AudioVisualizerService already active');
      return true;
    }

    this.isActive = true;
    this.onDataCallback = callback;

    // Start animation loop
    this.animate();

    // Emit event
    this.scene.events.emit('visualizer:started', {
      type: 'visualizer:started',
      data: {},
      timestamp: this.scene.time.now
    });

    console.log('AudioVisualizerService started');
    return true;
  }

  /**
   * Stop audio visualization
   */
  stop() {
    if (!this.isActive) {
      return;
    }

    this.isActive = false;

    // Cancel animation frame
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    // Emit event
    this.scene.events.emit('visualizer:stopped', {
      type: 'visualizer:stopped',
      data: {},
      timestamp: this.scene.time.now
    });

    console.log('AudioVisualizerService stopped');
  }

  /**
   * Animation loop - extracts audio data and sends to callback
   */
  animate() {
    if (!this.isActive) {
      return;
    }

    // Get time-domain data (waveform)
    this.analyserNode.getByteTimeDomainData(this.dataArray);

    // Send data to display component via callback
    if (this.onDataCallback) {
      this.onDataCallback(this.dataArray, this.bufferLength);
    }

    // Schedule next frame (60 FPS)
    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }

  /**
   * Calculate average volume from waveform data
   * @returns {number} Volume level 0-100
   */
  getVolume() {
    if (!this.dataArray) {
      return 0;
    }

    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      sum += Math.abs(this.dataArray[i] - 128); // 128 is center (silence)
    }
    const average = sum / this.dataArray.length;
    return (average / 128) * 100; // Normalize to 0-100
  }

  /**
   * Cleanup on destroy
   */
  destroy() {
    this.stop();

    // Disconnect audio nodes
    if (this.microphone) {
      this.microphone.disconnect();
      this.microphone = null;
    }

    if (this.analyserNode) {
      this.analyserNode.disconnect();
      this.analyserNode = null;
    }

    // Close audio context
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.dataArray = null;
    console.log('AudioVisualizerService destroyed');
  }
}
```

**Component 2: OscilloscopeDisplay (Canvas Visualization)**

Create `src/ui/OscilloscopeDisplay.js`:

```javascript
/**
 * OscilloscopeDisplay component - HTML5 Canvas oscilloscope visualization
 * Renders steampunk-styled retro CRT oscilloscope waveform
 */
export class OscilloscopeDisplay {
  /**
   * @param {Phaser.Scene} scene - Phaser scene reference
   * @param {Object} config - Display configuration
   */
  constructor(scene, config = {}) {
    this.scene = scene;

    // Configuration
    this.config = {
      width: config.width || 400,
      height: config.height || 150,
      position: config.position || { x: 20, y: 20 }, // Top-left by default
      lineColor: config.lineColor || '#00FF41',      // Phosphor green
      lineWidth: config.lineWidth || 2,
      backgroundColor: config.backgroundColor || 'rgba(10, 20, 10, 0.95)',
      glowEffect: config.glowEffect !== false,       // Default: true
      scanlines: config.scanlines !== false,         // Default: true
      volumeThreshold: config.volumeThreshold || 5   // Minimum amplitude to display
    };

    this.container = null;
    this.canvas = null;
    this.ctx = null;

    this.createUI();
  }

  /**
   * Create HTML/CSS UI elements
   */
  createUI() {
    // Create container
    this.container = document.createElement('div');
    this.container.id = 'oscilloscope-container';
    this.container.style.cssText = `
      position: fixed;
      top: ${this.config.position.y}px;
      left: ${this.config.position.x}px;
      z-index: 900;
      padding: 15px;
      background: ${this.config.backgroundColor};
      border: 3px solid #8B6914;
      border-radius: 10px;
      box-shadow: 0 0 20px rgba(139, 105, 20, 0.6), inset 0 0 10px rgba(0, 0, 0, 0.8);
      font-family: 'Courier New', monospace;
    `;

    // Create canvas
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.config.width;
    this.canvas.height = this.config.height;
    this.canvas.style.cssText = `
      display: block;
      background: rgba(0, 0, 0, 0.9);
      border: 1px solid #1a1a1a;
      border-radius: 5px;
    `;

    // Add label (optional)
    const label = document.createElement('div');
    label.textContent = 'VOICE MONITOR';
    label.style.cssText = `
      color: #D4AF37;
      font-size: 10px;
      letter-spacing: 2px;
      text-align: center;
      margin-bottom: 5px;
      font-weight: bold;
      text-shadow: 0 0 5px rgba(212, 175, 55, 0.8);
    `;

    // Assemble
    this.container.appendChild(label);
    this.container.appendChild(this.canvas);
    document.body.appendChild(this.container);

    // Get canvas context
    this.ctx = this.canvas.getContext('2d');

    // Apply glow effect if enabled
    if (this.config.glowEffect) {
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = this.config.lineColor;
    }
  }

  /**
   * Draw waveform on canvas
   * @param {Uint8Array} dataArray - Audio waveform data (0-255)
   * @param {number} bufferLength - Length of data array
   */
  draw(dataArray, bufferLength) {
    if (!this.ctx || !dataArray) {
      return;
    }

    const width = this.canvas.width;
    const height = this.canvas.height;
    const ctx = this.ctx;

    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(0, 0, width, height);

    // Draw scanlines (retro CRT effect)
    if (this.config.scanlines) {
      ctx.strokeStyle = 'rgba(0, 255, 0, 0.05)';
      ctx.lineWidth = 1;
      for (let y = 0; y < height; y += 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }

    // Draw waveform
    ctx.lineWidth = this.config.lineWidth;
    ctx.strokeStyle = this.config.lineColor;
    ctx.beginPath();

    const sliceWidth = width / bufferLength;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const value = dataArray[i]; // 0-255 range
      const y = (value / 255.0) * height; // Map to canvas height

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Draw center line (reference)
    ctx.strokeStyle = 'rgba(139, 105, 20, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
  }

  /**
   * Show the oscilloscope
   */
  show() {
    if (this.container) {
      this.container.style.display = 'block';
    }
  }

  /**
   * Hide the oscilloscope
   */
  hide() {
    if (this.container) {
      this.container.style.display = 'none';
    }
  }

  /**
   * Update position
   * @param {number} x - X position
   * @param {number} y - Y position
   */
  setPosition(x, y) {
    if (this.container) {
      this.container.style.top = `${y}px`;
      this.container.style.left = `${x}px`;
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.canvas = null;
    this.ctx = null;
  }
}
```

**Component 3: Integration with VoiceIOService**

Modify `src/services/VoiceIOService.js` (add method to expose MediaStream):

```javascript
/**
 * Get the active microphone stream for audio processing
 * Used by AudioVisualizerService to tap into audio for visualization
 * @returns {MediaStream|null} Active microphone stream or null
 */
getMediaStream() {
  // Web Speech API doesn't expose MediaStream directly
  // We need to capture it separately during initialization
  return this.mediaStream || null;
}
```

**IMPORTANT NOTE:** Web Speech API (SpeechRecognition) does NOT expose the underlying MediaStream. We need to modify VoiceIOService to capture the microphone stream separately using `navigator.mediaDevices.getUserMedia()`.

**Updated VoiceIOService Integration:**

```javascript
// In VoiceIOService.initializeRecognition():

// Capture microphone stream separately for visualizer
try {
  this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  console.log('Microphone stream captured for visualizer');
} catch (error) {
  console.warn('Failed to capture microphone stream for visualizer:', error);
  this.mediaStream = null;
}

// Then initialize SpeechRecognition as before...
```

**Component 4: Scene Integration**

Add to WorkshopScene (or relevant scene):

```javascript
/**
 * Initialize audio visualizer with VoiceIOService
 */
initializeAudioVisualizer() {
  // Create visualizer service
  this.audioVisualizerService = new AudioVisualizerService(this);

  // Create oscilloscope display
  this.oscilloscopeDisplay = new OscilloscopeDisplay(this, {
    width: 400,
    height: 150,
    position: { x: 20, y: 20 },
    lineColor: '#00FF41',
    glowEffect: true,
    scanlines: true
  });

  // Initialize with microphone stream from VoiceIOService
  const stream = this.voiceIOService.getMediaStream();
  if (stream) {
    this.audioVisualizerService.initialize(stream);
  }

  // Coordinate visualizer with voice listening
  this.events.on('voice:listening-started', () => {
    // Start visualizer when voice listening starts
    this.audioVisualizerService.start((dataArray, bufferLength) => {
      this.oscilloscopeDisplay.draw(dataArray, bufferLength);
    });
    this.oscilloscopeDisplay.show();
  });

  this.events.on('voice:listening-stopped', () => {
    // Stop visualizer when voice listening stops
    this.audioVisualizerService.stop();
    this.oscilloscopeDisplay.hide();
  });

  // Hide oscilloscope by default
  this.oscilloscopeDisplay.hide();
}
```

### Configuration File

Create `config/ui/oscilloscope-config.json`:

```json
{
  "display": {
    "width": 400,
    "height": 150,
    "position": {
      "x": 20,
      "y": 20
    },
    "lineColor": "#00FF41",
    "lineWidth": 2,
    "backgroundColor": "rgba(10, 20, 10, 0.95)",
    "glowEffect": true,
    "scanlines": true
  },
  "audio": {
    "fftSize": 2048,
    "smoothingTimeConstant": 0.8,
    "minDecibels": -90,
    "maxDecibels": -10,
    "volumeThreshold": 5
  },
  "styling": {
    "borderColor": "#8B6914",
    "borderWidth": 3,
    "labelColor": "#D4AF37",
    "labelText": "VOICE MONITOR"
  }
}
```

### Browser Support & Fallback Strategy

**Web Audio API Support:**
- ✅ Chrome/Edge (full support)
- ✅ Safari (full support)
- ✅ Firefox (full support)

**MediaDevices.getUserMedia Support:**
- ✅ Chrome/Edge (full support)
- ✅ Safari (requires HTTPS)
- ✅ Firefox (full support)

**Fallback Strategy:**
1. Check for Web Audio API support on initialization
2. If not supported: log warning, disable visualizer
3. Voice input continues to work (visualizer is enhancement only)
4. Graceful degradation: no visual disruption if disabled

### Code Quality Requirements

**JavaScript Best Practices:**
- JSDoc comments for all classes and methods
- Error handling with try/catch for all operations
- Use `console.error()` for errors, `console.warn()` for warnings
- Use centralized error handler from `src/utils/errorHandler.js`

**Performance Optimization:**
- requestAnimationFrame for 60 FPS rendering
- Canvas clearing optimized (single fillRect)
- No unnecessary object allocations in animation loop
- Monitor CPU usage (should stay <5%)

**Testing Approach:**
- Manual testing in Chrome (primary browser)
- Test oscilloscope rendering with voice input
- Test performance with DevTools Performance tab
- Verify no interference with voice recognition
- Test lifecycle coordination (start/stop with voice)

---

## Developer Context & Guardrails

### Critical Implementation Notes

**🚨 WEB AUDIO API INTEGRATION - REQUIRES SEPARATE STREAM:**
- Web Speech API does NOT expose MediaStream
- MUST capture microphone separately via `navigator.mediaDevices.getUserMedia()`
- Modify VoiceIOService to capture and store MediaStream
- AudioVisualizerService taps into this stream for visualization

**🎨 HTML5 CANVAS RENDERING:**
- Create OscilloscopeDisplay in `src/ui/OscilloscopeDisplay.js`
- Use HTML5 Canvas API for waveform rendering
- requestAnimationFrame for smooth 60 FPS updates
- Positioned as HTML overlay above Phaser canvas

**📁 Files to Create:**
- `src/services/AudioVisualizerService.js` - NEW service class
- `src/ui/OscilloscopeDisplay.js` - NEW UI component
- `config/ui/oscilloscope-config.json` - NEW configuration file

**Files to Modify:**
- `src/services/VoiceIOService.js` - ADD MediaStream capture and getMediaStream() method
- Target scene (e.g., `src/scenes/WorkshopScene.js`) - ADD visualizer initialization and lifecycle coordination

**🔧 Web Audio API Components:**
- `AudioContext` - Main audio processing context
- `AnalyserNode` - Extracts waveform data
- `MediaStreamSource` - Microphone input source
- `getByteTimeDomainData()` - Waveform data extraction

**⚠️ Common Pitfalls to Avoid:**
1. **DON'T** connect analyser output - visualizer is passive (no audio output)
2. **DON'T** request microphone twice - reuse VoiceIOService stream
3. **DON'T** forget to cancel requestAnimationFrame on stop
4. **DON'T** mutate dataArray - it's updated by analyser automatically
5. **DON'T** use synchronous rendering - always use requestAnimationFrame
6. **DON'T** forget canvas clearing - will create trails/artifacts
7. **DON'T** forget cleanup in destroy() - disconnect all audio nodes
8. **DON'T** block voice recognition - visualizer must be non-interfering

### Integration with Existing Code

**VoiceIOService Integration (Story 2.1):**
- VoiceIOService already exists and captures microphone
- Modify to expose MediaStream via getMediaStream() method
- Add MediaStream capture using navigator.mediaDevices.getUserMedia()
- Coordinate visualizer lifecycle with voice listening events

**Event Coordination:**
- Listen for `voice:listening-started` → start visualizer
- Listen for `voice:listening-stopped` → stop visualizer
- Emit `visualizer:started` and `visualizer:stopped` events

**Scene Integration:**
- Instantiate AudioVisualizerService and OscilloscopeDisplay in scene create()
- Connect visualizer to VoiceIOService MediaStream
- Set up event listeners for lifecycle coordination

### Testing Checklist

**Manual Testing in Browser:**

```javascript
// 1. Check AudioVisualizerService initialization
const scene = game.scene.scenes[0];
const visualizerService = scene.audioVisualizerService;
console.log('Visualizer service initialized:', visualizerService !== null);

// 2. Check OscilloscopeDisplay creation
const oscilloscope = scene.oscilloscopeDisplay;
console.log('Oscilloscope display created:', oscilloscope !== null);

// 3. Test visualizer start
scene.voiceIOService.startListening();
// Oscilloscope should appear and show waveform
// Speak into microphone and verify waveform changes

// 4. Test performance
// Open DevTools → Performance tab
// Record while speaking
// Verify FPS stays at 60 and CPU usage <5%

// 5. Test visualizer stop
scene.voiceIOService.stopListening();
// Oscilloscope should hide

// 6. Test lifecycle coordination
scene.events.emit('voice:listening-started');
// Visualizer should start
scene.events.emit('voice:listening-stopped');
// Visualizer should stop

// 7. Verify no interference with voice recognition
// Issue voice commands while visualizer is running
// Verify commands still recognized correctly
```

**Verification Checklist:**
- [ ] AudioVisualizerService created following Service pattern
- [ ] OscilloscopeDisplay created as HTML5 Canvas component
- [ ] Web Audio API initialized with AnalyserNode
- [ ] MediaStream captured from VoiceIOService
- [ ] Waveform renders smoothly at 60 FPS
- [ ] Steampunk styling applied (phosphor green, scanlines, glow)
- [ ] Visualizer starts/stops with voice listening
- [ ] No interference with voice recognition
- [ ] Performance <5% CPU usage
- [ ] Configuration file created
- [ ] No linter errors

---

## Tasks/Subtasks

### Task 1: Modify VoiceIOService to expose MediaStream
- [ ] Add MediaStream capture using navigator.mediaDevices.getUserMedia()
- [ ] Store MediaStream in this.mediaStream property
- [ ] Add getMediaStream() method to return MediaStream
- [ ] Handle getUserMedia errors gracefully
- [ ] Ensure no duplicate microphone requests

### Task 2: Create AudioVisualizerService
- [ ] Create `src/services/AudioVisualizerService.js` following Service pattern
- [ ] Accept scene reference in constructor
- [ ] Implement initialize(stream) method with AudioContext and AnalyserNode
- [ ] Configure analyser: fftSize, smoothingTimeConstant, decibel range
- [ ] Create Uint8Array for waveform data
- [ ] Implement start(callback) method with animation loop
- [ ] Implement stop() method with cancelAnimationFrame
- [ ] Implement animate() method using requestAnimationFrame
- [ ] Extract waveform data using getByteTimeDomainData()
- [ ] Send data to callback function
- [ ] Emit Phaser events: visualizer:started, visualizer:stopped
- [ ] Implement destroy() cleanup method
- [ ] Disconnect all audio nodes on destroy

### Task 3: Create OscilloscopeDisplay component
- [ ] Create `src/ui/OscilloscopeDisplay.js`
- [ ] Accept scene and config in constructor
- [ ] Create HTML container with steampunk styling
- [ ] Create HTML5 Canvas element
- [ ] Apply CSS: position, z-index, borders, shadows
- [ ] Add "VOICE MONITOR" label with vintage typography
- [ ] Get canvas 2D context
- [ ] Implement draw(dataArray, bufferLength) method
- [ ] Clear canvas each frame
- [ ] Draw scanlines (CRT effect)
- [ ] Draw waveform from dataArray
- [ ] Apply phosphor green color (#00FF41)
- [ ] Apply glow effect (shadowBlur, shadowColor)
- [ ] Draw center reference line
- [ ] Implement show() and hide() methods
- [ ] Implement setPosition() method
- [ ] Implement destroy() cleanup method

### Task 4: Create configuration file
- [ ] Create `config/ui/oscilloscope-config.json`
- [ ] Add display settings: width, height, position, colors
- [ ] Add audio settings: fftSize, smoothing, decibel range
- [ ] Add styling settings: borders, labels, effects

### Task 5: Integrate into WorkshopScene
- [ ] Import AudioVisualizerService and OscilloscopeDisplay
- [ ] Add audioVisualizerService and oscilloscopeDisplay properties
- [ ] Create initializeAudioVisualizer() method
- [ ] Instantiate AudioVisualizerService
- [ ] Instantiate OscilloscopeDisplay with config
- [ ] Get MediaStream from VoiceIOService
- [ ] Initialize AudioVisualizerService with stream
- [ ] Set up event listener for voice:listening-started
- [ ] Start visualizer and show oscilloscope on voice start
- [ ] Set up event listener for voice:listening-stopped
- [ ] Stop visualizer and hide oscilloscope on voice stop
- [ ] Hide oscilloscope by default
- [ ] Call initializeAudioVisualizer() in scene create()

### Task 6: Manual testing and verification
- [ ] Verify AudioVisualizerService initializes without errors
- [ ] Verify MediaStream captured from VoiceIOService
- [ ] Verify OscilloscopeDisplay renders on page
- [ ] Verify waveform displays when speaking
- [ ] Verify waveform changes with voice amplitude
- [ ] Verify steampunk styling (colors, glow, scanlines)
- [ ] Verify lifecycle coordination (start/stop with voice)
- [ ] Verify performance: 60 FPS, <5% CPU
- [ ] Verify no interference with voice recognition
- [ ] Test in Chrome (primary browser)
- [ ] Verify no linter errors

---

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent during implementation_

### Completion Notes List

_To be filled by dev agent on completion_

### File List

Files to create:
- src/services/AudioVisualizerService.js
- src/ui/OscilloscopeDisplay.js
- config/ui/oscilloscope-config.json

Files to modify:
- src/services/VoiceIOService.js (add MediaStream capture and getMediaStream())
- src/scenes/WorkshopScene.js (integrate visualizer)

---

## References

### Technical Documentation
- [Web Audio API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [AnalyserNode - MDN](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode)
- [Canvas API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [getUserMedia - MDN](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

### Project References
- [Source: _bmad-output/project-context.md] - Project rules and patterns
- [Source: _bmad-output/implementation-artifacts/2-1-voice-typed-command-input.md] - VoiceIOService implementation
- [Source: _bmad-output/planning-artifacts/epics/epic-2-agent-character-basic-interaction.md] - Epic 2 context

---

## Definition of Done

- [ ] AudioVisualizerService created in `src/services/AudioVisualizerService.js`
- [ ] OscilloscopeDisplay created in `src/ui/OscilloscopeDisplay.js`
- [ ] Configuration file created in `config/ui/oscilloscope-config.json`
- [ ] VoiceIOService modified to capture and expose MediaStream
- [ ] Scene integration implemented (instantiate services, setup listeners)
- [ ] Web Audio API AnalyserNode extracts waveform data
- [ ] Canvas renders waveform at 60 FPS
- [ ] Steampunk styling applied (phosphor green, scanlines, glow, brass borders)
- [ ] Visualizer starts/stops with voice listening
- [ ] No interference with voice recognition
- [ ] Performance verified: 60 FPS, <5% CPU usage
- [ ] Manual testing completed in Chrome
- [ ] Code follows project conventions (ES6, JSDoc, error handling)
- [ ] No linter errors
- [ ] Story status updated in sprint status

---

## FRs Covered

This story enhances the VTT experience but doesn't directly map to existing FRs. It's a new enhancement for Epic 8.

**Related FRs:**
- FR1 (Voice input) - Enhanced with visual feedback
- FR2 (Typed input) - Could be enhanced similarly in future

---

## Notes

**Design Decisions:**
- Option 2 (Oscilloscope) chosen over VU Meter for visual impact
- Steampunk aesthetic: phosphor green, CRT scanlines, brass/copper borders
- Positioned top-left by default (configurable)
- Lifecycle tied to voice listening (appears when speaking)
- "Close enough" approximation acceptable - perfect FFT not required
- Decorative + feedback purpose (not diagnostic tool)

**Performance Considerations:**
- 60 FPS target with requestAnimationFrame
- CPU budget: <5% usage
- Canvas optimizations: single fillRect for clearing
- FFT size: 2048 (balance between detail and performance)

**Future Enhancements (Phase 2):**
- Toggle between oscilloscope and VU meter
- User-configurable position/size
- Frequency spectrum bars (in addition to waveform)
- Recording indicator when AgentCore is processing

---

**Story Ready for Development** ✅

**Dependencies:**
- ✅ Story 2.1 (VoiceIOService) - Complete (requires modification)
- ✅ Web Audio API (browser-native)
- ✅ Canvas API (browser-native)
