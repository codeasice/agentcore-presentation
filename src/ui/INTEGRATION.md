# Overlay UI Integration Guide

This guide shows how to integrate overlay UI components into Phaser scenes.

## Quick Start

### Using OverlayUIHelper (Recommended)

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

        // Setup event listeners
        this.setupEvents();
    }

    setupEvents() {
        // Listen for commands
        this.events.on('overlay-ui:command', (data) => {
            const { command } = data;
            // Handle command
            this.handleCommand(command);
        });
    }

    shutdown() {
        // Cleanup
        if (this.overlayUI) {
            this.overlayUI.destroy();
        }
    }
}
```

## Manual Integration

If you need more control, you can integrate components manually:

```javascript
import { OverlayManager } from '../ui/OverlayManager.js';
import { CommandDisplay } from '../ui/CommandDisplay.js';
import { CommandInput } from '../ui/CommandInput.js';

export class MyScene extends Phaser.Scene {
    create() {
        // Initialize OverlayManager first
        this.overlayManager = new OverlayManager(this);

        // Create components
        this.commandDisplay = new CommandDisplay(this.overlayManager, {
            position: { top: 24, left: 24 }
        });

        this.commandInput = new CommandInput(this.overlayManager, {
            position: { bottom: 24, left: 24 },
            onCommand: (command) => {
                this.handleCommand(command);
            }
        });
        this.commandInput.setScene(this);
    }

    handleCommand(command) {
        // Display command
        this.commandDisplay.display(command, 'received');

        // Process command...
        this.commandDisplay.updateStatus('processing');

        // When done
        this.commandDisplay.updateStatus('executed');
    }

    shutdown() {
        // Cleanup
        if (this.commandDisplay) this.commandDisplay.destroy();
        if (this.commandInput) this.commandInput.destroy();
        if (this.overlayManager) this.overlayManager.destroy();
    }
}
```

## Event System

### Emitting Events from Scene

```javascript
// Command received
this.events.emit('agentcore:command-received', { command: 'Power up automaton' });

// Command processing
this.events.emit('agentcore:command-processing', { command: 'Power up automaton' });

// Command executed
this.events.emit('agentcore:command-executed', { command: 'Power up automaton' });

// Command error
this.events.emit('agentcore:command-error', { command: 'Power up automaton', error: 'Failed' });

// Component status update
this.events.emit('agentcore:component-status', {
    componentName: 'Runtime',
    status: 'active',
    value: 100
});

// Show teaching moment
this.events.emit('teaching-moment:show', {
    content: {
        title: 'Runtime Component',
        text: 'Explanation...',
        codeSnippets: [...]
    }
});
```

### Listening to Events

```javascript
// Listen for command submission
this.events.on('overlay-ui:command', (data) => {
    const { command } = data;
    // Handle command
});

// Listen for teaching moment dismissal
this.events.on('teaching-moment:dismiss', () => {
    // Teaching moment closed
});
```

## Component Status Updates

```javascript
// Update component status
this.overlayUI.updateComponentStatus('Runtime', 'active', 100);

// Animate status change
this.overlayUI.animateComponentStatus('Runtime', 100, 1000);

// Update multiple components
['Runtime', 'Identity', 'Gateway', 'Guardrails'].forEach(name => {
    this.overlayUI.updateComponentStatus(name, 'active', 100);
});
```

## Teaching Moments

```javascript
// Show teaching moment
this.overlayUI.showTeachingMoment({
    title: 'AgentCore Runtime',
    text: 'The Runtime component manages the execution environment...',
    codeSnippets: [
        {
            code: `const runtime = await agentCore.runtime.start();`,
            context: 'Starting Runtime',
            variant: 'full',
            crtBackgroundImage: '/assets/crt-monitor.png'
        }
    ]
});
```

## Example: WorkshopScene Integration

See `src/scenes/WorkshopScene.js` for a complete example of overlay UI integration.

## Best Practices

1. **Always initialize OverlayManager first** - All components depend on it
2. **Cleanup in shutdown()** - Destroy components when scene ends
3. **Use events for coordination** - Components emit Phaser events
4. **Set scene references** - Some components need scene reference for events
5. **Handle errors gracefully** - Components have error states

## Troubleshooting

**Components not appearing:**
- Check that OverlayManager is initialized first
- Verify CSS is loaded (`design-tokens.css`)
- Check browser console for errors

**Events not firing:**
- Ensure scene reference is set (`component.setScene(this)`)
- Check event names match exactly
- Verify event listeners are set up in `create()`

**Z-index issues:**
- OverlayManager handles z-index automatically
- Check that components are registered with OverlayManager
- Verify game container exists (`#game-container`)
