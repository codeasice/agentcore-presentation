/**
 * CommandInput component - HTML/CSS overlay for typed command input
 * Provides typed fallback when voice input fails or is unavailable
 *
 * REFACTORED for Story 2.1 to:
 * - Accept scene and StateService (not OverlayManager)
 * - Work standalone (can be integrated with OverlayManager later in Story 4.1)
 * - Emit correct Phaser events: command:typed
 * - Integrate with VoiceIOService via setVoiceService()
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
        this.responseDisplay = null;

        this.voiceService = null; // Will be set via setVoiceService()

        this.onSubmitClick = () => this.handleSubmit();
        this.onInputKeypress = (event) => {
            if (event.key === 'Enter') this.handleSubmit();
        };
        this.onInputKeydown = (event) => {
            // CRITICAL: Stop the event from reaching Phaser's keyboard handler
            // This prevents SPACE, ENTER, ARROWS from triggering scene navigation while typing
            event.stopPropagation();
        };
        this.onVoiceClick = () => this.handleVoiceButtonClick();
        this.onVoiceListeningStarted = () => {
            this.voiceButton.style.background = '#D4AF37'; // Gold when listening
            this.voiceButton.style.animation = 'pulse 1s infinite';
        };
        this.onVoiceListeningStopped = () => {
            this.voiceButton.style.background = '#8B6914';
            this.voiceButton.style.animation = 'none';
        };
        this.onVoiceError = () => {
            this.voiceButton.style.background = '#8B4513'; // Brown on error
            this.voiceButton.title = 'Voice input error - use typed input';
        };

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
        // Prevent duplicate UI if WorkshopScene is entered multiple times.
        const existing = document.getElementById('command-input-container');
        if (existing && existing.parentNode) {
            existing.parentNode.removeChild(existing);
        }

        // Create container
        this.container = document.createElement('div');
        this.container.id = 'command-input-container';
        this.container.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 10000;
            display: flex;
            gap: 10px;
            padding: 15px;
            background: rgba(40, 30, 20, 0.95);
            border: 2px solid #8B6914;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
            font-family: 'Courier New', monospace;
            pointer-events: auto;
        `;

        // Create text input
        this.input = document.createElement('input');
        this.input.type = 'text';
        this.input.id = 'command-input-field';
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
            pointer-events: auto;
            user-select: none;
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
        this.submitButton.addEventListener('click', this.onSubmitClick);

        // Enter key in input
        this.input.addEventListener('keypress', this.onInputKeypress);

        // CRITICAL: Stop event propagation to prevent Phaser keyboard shortcuts
        // This prevents SPACE, ENTER, ARROWS from triggering scene navigation while typing
        this.input.addEventListener('keydown', this.onInputKeydown);

        // Voice button click
        this.voiceButton.addEventListener('click', this.onVoiceClick);

        // Listen for voice state changes to update button
        this.scene.events.on('voice:listening-started', this.onVoiceListeningStarted);
        this.scene.events.on('voice:listening-stopped', this.onVoiceListeningStopped);
        this.scene.events.on('voice:error', this.onVoiceError);
    }

    /**
     * Handle voice button click
     */
    handleVoiceButtonClick() {
        console.log('CommandInput: Voice button clicked');

        if (!this.voiceService) {
            console.warn('CommandInput: VoiceIOService not set - voice button disabled');
            return;
        }

        console.log('CommandInput: VoiceIOService available, current listening state:', this.voiceService.isCurrentlyListening());

        if (this.voiceService.isCurrentlyListening()) {
            console.log('CommandInput: Stopping voice recognition');
            this.voiceService.stopListening();
        } else {
            console.log('CommandInput: Starting voice recognition');
            const started = this.voiceService.startListening();
            if (!started) {
                console.warn('CommandInput: Failed to start voice recognition');
            }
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

        // Emit event (Story 2.1 spec: command:typed)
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
        if (this.submitButton) {
            this.submitButton.removeEventListener('click', this.onSubmitClick);
        }
        if (this.input) {
            this.input.removeEventListener('keypress', this.onInputKeypress);
            this.input.removeEventListener('keydown', this.onInputKeydown);
        }
        if (this.voiceButton) {
            this.voiceButton.removeEventListener('click', this.onVoiceClick);
        }
        if (this.scene && this.scene.events) {
            this.scene.events.off('voice:listening-started', this.onVoiceListeningStarted);
            this.scene.events.off('voice:listening-stopped', this.onVoiceListeningStopped);
            this.scene.events.off('voice:error', this.onVoiceError);
        }
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        this.container = null;
        this.input = null;
        this.submitButton = null;
        this.voiceButton = null;
        this.responseDisplay = null;
    }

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

            // Add to container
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
}

// Add pulse animation for listening state
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }
`;
if (!document.getElementById('command-input-styles')) {
    style.id = 'command-input-styles';
    document.head.appendChild(style);
}
