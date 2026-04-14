# Overlay UI Components

Steampunk hardware interface overlay UI components for agentcore-demo.

## Components

### Phase 1 - Core Components (MVP)

1. **OverlayManager** - Foundation component managing all overlay UI
2. **CommandDisplay** - Displays AgentCore commands with status
3. **CommandInput** - Voice/typed command input interface
4. **ProcessingIndicator** - Rotating circle indicator for processing feedback

### Phase 2 - Supporting Components

5. **TeachingMoment** - Modal with explanatory content and code snippets
6. **CodeSnippet** - Code display on CRT monitor background

### Phase 3 - Enhancement Components

7. **StatusGauge** - Gauge-style indicators for component status (Runtime, Identity, Gateway, Guardrails)

## Integration

### Quick Start with OverlayUIHelper (Recommended)

The easiest way to integrate overlay UI is using the `OverlayUIHelper` class:

```javascript
import { OverlayUIHelper } from '../ui/OverlayUIHelper.js';

export class MyScene extends Phaser.Scene {
    create() {
        // Initialize overlay UI
        this.overlayUI = new OverlayUIHelper(this);
        this.overlayUI.init({
            showCommandDisplay: true,
            showCommandInput: true,
            showProcessingIndicator: true,
            showTeachingMoment: true,
            showStatusGauges: true,
            statusGaugeComponents: ['Runtime', 'Identity', 'Gateway', 'Guardrails']
        });
    }

    shutdown() {
        if (this.overlayUI) {
            this.overlayUI.destroy();
        }
    }
}
```

See `INTEGRATION.md` for detailed integration guide and examples.

## Usage

### Basic Setup (Manual Integration)

```javascript
import { OverlayManager } from './ui/OverlayManager.js';
import { CommandDisplay } from './ui/CommandDisplay.js';
import { CommandInput } from './ui/CommandInput.js';
import { ProcessingIndicator } from './ui/ProcessingIndicator.js';

export class MyScene extends Phaser.Scene {
    create() {
        // Initialize OverlayManager (required first)
        this.overlayManager = new OverlayManager(this);

        // Create components
        this.commandDisplay = new CommandDisplay(this.overlayManager, {
            position: { top: 24, left: 24 }
        });

        this.commandInput = new CommandInput(this.overlayManager, {
            position: { bottom: 24, left: 24 },
            mode: 'dual', // 'voice-only', 'typed-only', or 'dual'
            onCommand: (command) => {
                // Handle command submission
                this.handleCommand(command);
            }
        });

        this.processingIndicator = new ProcessingIndicator(this.overlayManager, {
            position: { top: 24, right: 24 }
        });

        // Set scene reference for event emission
        this.commandInput.setScene(this);
    }

    handleCommand(command) {
        // Display command
        this.commandDisplay.display(command, 'received');

        // Show processing indicator (appears after 2s delay)
        this.processingIndicator.show(2000);

        // Update command status
        this.commandDisplay.updateStatus('processing');

        // Simulate processing
        setTimeout(() => {
            this.processingIndicator.hide();
            this.commandDisplay.updateStatus('executed');
        }, 5000);
    }

    destroy() {
        // Cleanup components
        if (this.commandDisplay) this.commandDisplay.destroy();
        if (this.commandInput) this.commandInput.destroy();
        if (this.processingIndicator) this.processingIndicator.destroy();
        if (this.overlayManager) this.overlayManager.destroy();
    }
}
```

### CommandDisplay Usage

```javascript
// Display a command
commandDisplay.display('Power up the automaton', 'received');

// Update status
commandDisplay.updateStatus('processing');
commandDisplay.updateStatus('executed');
commandDisplay.updateStatus('error');

// Clear display
commandDisplay.clear();
```

### CommandInput Usage

```javascript
// Create with callback
const commandInput = new CommandInput(overlayManager, {
    position: { bottom: 24, left: 24 },
    mode: 'dual', // 'voice-only', 'typed-only', or 'dual'
    onCommand: (command) => {
        console.log('Command received:', command);
        // Handle command
    }
});

// Change mode
commandInput.setMode('typed-only'); // Switch to typed-only mode

// Focus input
commandInput.focus();

// Clear input
commandInput.clear();
```

### ProcessingIndicator Usage

```javascript
// Show indicator (appears after 2s delay by default)
processingIndicator.show(2000);

// Hide indicator
processingIndicator.hide();

// Check if timed out
if (processingIndicator.hasTimedOut(10000)) {
    // Processing exceeded 10 seconds
    console.log('Processing timeout');
}

// Get processing duration
const duration = processingIndicator.getDuration();
```

### CodeSnippet Usage

```javascript
// Create standalone code snippet
const codeSnippet = new CodeSnippet(overlayManager, {
    variant: 'full', // 'full', 'inline', or 'command'
    crtBackgroundImage: '/assets/crt-monitor.png', // Optional AI-generated CRT image
    position: { center: true }
});

// Set code content
codeSnippet.setCode(`
function activateRuntime() {
    return agentCore.runtime.start();
}
`, 'Activates the AgentCore Runtime component');

// Highlight specific lines
codeSnippet.highlightLines([2, 3]);

// Show/hide
codeSnippet.show();
codeSnippet.hide();

// Create inline code snippet (for embedding in text)
const inlineCode = new CodeSnippet(overlayManager, {
    variant: 'inline',
    standalone: false
});
inlineCode.setCode('agentCore.runtime.start()');
```

### TeachingMoment Usage

```javascript
// Create teaching moment
const teachingMoment = new TeachingMoment(overlayManager, {
    variant: 'standard', // 'standard', 'code-focused', or 'concept-focused'
    autoDismiss: true, // Auto-dismiss after timeout
    dismissTimeout: 10000 // 10 seconds
});

// Set scene reference for events
teachingMoment.setScene(this);

// Show teaching moment with content
teachingMoment.show({
    title: 'AgentCore Runtime',
    text: 'The Runtime component manages the execution environment for AI agents, providing isolation and resource management.',
    codeSnippets: [
        {
            code: `const runtime = await agentCore.runtime.start();
const session = await runtime.createSession();`,
            context: 'Starting Runtime and creating a session',
            variant: 'full',
            crtBackgroundImage: '/assets/crt-monitor.png'
        }
    ]
});

// Dismiss manually
teachingMoment.dismiss();

// Listen for events
this.events.on('teaching-moment:show', (data) => {
    console.log('Teaching moment shown:', data.content);
});

this.events.on('teaching-moment:dismiss', () => {
    console.log('Teaching moment dismissed');
});
```

## Design Tokens

All components use CSS custom properties (design tokens) defined in `styles/design-tokens.css`:

- Colors: `--color-brass`, `--color-copper`, `--color-gold`, etc.
- Typography: `--font-display`, `--font-body`, `--font-code`
- Spacing: `--spacing-sm`, `--spacing-md`, `--spacing-lg`, etc.
- Borders: `--border-width-standard`, `--border-color-copper`

## Architecture

- **DOM Overlay**: Components are DOM elements positioned absolutely over Phaser canvas
- **Z-Index Management**: OverlayManager handles z-index layering
- **Event System**: Components can emit Phaser events for scene integration
- **Accessibility**: WCAG AA compliance with ARIA labels, keyboard navigation, screen reader support

## Component Dependencies

- OverlayManager must be created first (foundation)
- All other components depend on OverlayManager
- ProcessingIndicator can be used independently
- CommandDisplay and CommandInput can be used together

## Browser Support

- **Voice Input**: Chrome/Edge only (Web Speech API)
- **Typed Input**: All modern browsers
- **Fallback**: Automatic fallback to typed input if voice fails

## Phase 2 Components

### TeachingMoment
- Modal-style overlay with explanatory content
- Supports code snippets embedded via CodeSnippet component
- Auto-dismiss with timeout
- Keyboard accessible (ESC to close, Tab navigation)
- Focus trap for accessibility

### CodeSnippet
- Displays code on CRT monitor background
- Basic syntax highlighting
- Line highlighting support
- Variants: full, inline, command
- Can be standalone or embedded in TeachingMoment

### StatusGauge Usage

```javascript
// Create circular gauge
const runtimeGauge = new StatusGauge(overlayManager, {
    variant: 'circular',
    componentName: 'Runtime',
    position: { top: 24, right: 24 },
    gaugeBackgroundImage: '/assets/gauge-runtime.png' // Optional AI-generated image
});

// Update status
runtimeGauge.updateStatus('active', 75); // Active at 75%
runtimeGauge.updateStatus('inactive', 0); // Inactive
runtimeGauge.updateStatus('error', 0); // Error state

// Animate value change
runtimeGauge.animateToValue(100, 1000); // Animate to 100% over 1 second

// Create linear gauge (horizontal)
const identityGauge = new StatusGauge(overlayManager, {
    variant: 'linear',
    componentName: 'Identity',
    orientation: 'horizontal',
    position: { top: 180, right: 24 }
});

// Create linear gauge (vertical)
const gatewayGauge = new StatusGauge(overlayManager, {
    variant: 'linear',
    componentName: 'Gateway',
    orientation: 'vertical',
    position: { top: 260, right: 24 }
});

// Create badge gauge (minimal)
const guardrailsGauge = new StatusGauge(overlayManager, {
    variant: 'badge',
    componentName: 'Guardrails',
    position: { top: 340, right: 24 }
});

// Update badge status
guardrailsGauge.updateStatus('active', true); // Active
guardrailsGauge.updateStatus('inactive', false); // Inactive
```

## Next Steps

1. Integrate components into Phaser scenes
2. Connect to AgentCore service for command processing
3. Add AI-generated background images for hardware panels, CRT monitors, gauges
4. Enhance syntax highlighting (consider Prism.js or similar library)
5. Connect StatusGauge components to AgentCore component state
