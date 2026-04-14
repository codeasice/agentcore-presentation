/**
 * ProcessingIndicator component - Shows "thinking" animation when processing
 * Appears automatically after 2 seconds of processing (NFR1, NFR3)
 */
export class ProcessingIndicator {
    /**
     * @param {Phaser.Scene|OverlayManager} sceneOrManager - Scene or OverlayManager
     * @param {StateService|Object} stateServiceOrOptions - StateService or options
     * @param {OverlayManager|null} overlayManager - Optional OverlayManager
     */
    constructor(sceneOrManager, stateServiceOrOptions, overlayManager = null) {
        this.scene = null;
        this.stateService = null;
        this.overlayManager = null;
        this.options = {};

        if (sceneOrManager && typeof sceneOrManager.register === 'function' && sceneOrManager.scene) {
            this.overlayManager = sceneOrManager;
            this.scene = sceneOrManager.scene;
            this.options = stateServiceOrOptions || {};
            this.stateService = this.options.stateService || window.stateService || null;
        } else {
            this.scene = sceneOrManager;
            this.stateService = stateServiceOrOptions;
            this.overlayManager = overlayManager;
        }

        this.container = null;
        this.isVisible = false;
        this.showTimeout = null;

        this.createUI();
        this.setupEventListeners();
    }

    /**
     * Create HTML/CSS UI elements with enhanced steampunk UX design
     * Story 2.5: Direction 3 style - rotating gears, gold/orange colors
     */
    createUI() {
        // Create container (centered on screen for prominence)
        this.container = document.createElement('div');
        this.container.id = 'processing-indicator-container';
        const positionStyle = this.overlayManager ? 'absolute' : 'fixed';
        this.container.style.cssText = `
            position: ${positionStyle};
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            display: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            pointer-events: none;
        `;

        // Create outer gear spinner (main rotation)
        const spinner = document.createElement('div');
        spinner.className = 'processing-spinner';
        spinner.style.cssText = `
            position: relative;
            width: 80px;
            height: 80px;
            border: 6px solid rgba(139, 105, 20, 0.3);
            border-top: 6px solid #D4A574;
            border-right: 6px solid #E5C07B;
            border-radius: 50%;
            animation: spin 1.2s linear infinite;
            box-shadow:
                0 0 30px rgba(212, 165, 116, 0.6),
                inset 0 0 20px rgba(229, 192, 123, 0.3);
            filter: drop-shadow(0 0 10px #D4A574);
        `;

        // Create inner gear (counter-rotating for steampunk effect)
        const innerGear = document.createElement('div');
        innerGear.className = 'processing-inner-gear';
        innerGear.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 40px;
            height: 40px;
            border: 4px solid #8B6914;
            border-radius: 50%;
            animation: spin-reverse 1.5s linear infinite;
        `;
        spinner.appendChild(innerGear);

        // Create center dot (gear axle)
        const centerDot = document.createElement('div');
        centerDot.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 8px;
            height: 8px;
            background: #D4A574;
            border-radius: 50%;
            box-shadow: 0 0 10px #D4A574;
        `;
        spinner.appendChild(centerDot);

        // Create text label with pulse animation
        const text = document.createElement('div');
        text.className = 'processing-text';
        text.textContent = 'Agent Thinking...';
        text.style.cssText = `
            margin-top: 20px;
            font-family: 'Courier New', monospace;
            font-size: 16px;
            font-weight: bold;
            color: #D4A574;
            text-shadow:
                0 0 10px rgba(212, 165, 116, 0.8),
                0 0 20px rgba(212, 165, 116, 0.4);
            animation: pulse 2s ease-in-out infinite;
        `;

        // Add animations to document if not already present
        this.addAnimations();

        // Assemble
        this.container.appendChild(spinner);
        this.container.appendChild(text);
        if (this.overlayManager) {
            this.overlayManager.register('processing-indicator', this.container, { zIndex: 10000, position: { center: true } });
        } else {
            document.body.appendChild(this.container);
        }

        console.log('ProcessingIndicator UI created with enhanced steampunk design');
    }

    /**
     * Add CSS animations for steampunk gear effects
     */
    addAnimations() {
        if (!document.getElementById('processing-indicator-animations')) {
            const style = document.createElement('style');
            style.id = 'processing-indicator-animations';
            style.textContent = `
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes spin-reverse {
                    0% { transform: translate(-50%, -50%) rotate(360deg); }
                    100% { transform: translate(-50%, -50%) rotate(0deg); }
                }
                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                        transform: scale(1);
                    }
                    50% {
                        opacity: 0.6;
                        transform: scale(0.98);
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Listen for processing start
        const schedule = () => this.scheduleShow();
        this.scene.events.on('agentcore:processing-started', schedule);
        this.scene.events.on('agentcore:command-processing', schedule);
        this.scene.events.on('agentcore:processing', schedule);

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
