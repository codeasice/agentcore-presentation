/**
 * TeachingMoment Component
 *
 * Displays explanatory content with code snippets to help audience understand
 * AgentCore concepts. Appears automatically at appropriate moments during component demonstrations.
 *
 * UX Design: Modal-style overlay with hardware panel background, centered and prominent
 * Variants: standard, code-focused, concept-focused
 */

import { CodeSnippet } from './CodeSnippet.js';

export class TeachingMoment {
    constructor(overlayManager, options = {}) {
        this.overlayManager = overlayManager;
        this.options = {
            variant: options.variant || 'standard', // 'standard', 'code-focused', 'concept-focused'
            autoDismiss: options.autoDismiss !== false, // Auto-dismiss after timeout
            dismissTimeout: options.dismissTimeout || 10000, // 10 seconds default
            ...options
        };

        this.element = null;
        this.backdrop = null;
        this.titleElement = null;
        this.contentElement = null;
        this.codeSnippets = []; // Array of CodeSnippet instances
        this.closeButton = null;
        this.componentId = 'teaching-moment';
        this.isVisible = false;
        this.dismissTimeoutId = null;
        this.focusableElements = [];
        this.focusedElementBeforeOpen = null;

        this.init();
    }

    /**
     * Initialize the component
     */
    init() {
        // Create backdrop
        this.createBackdrop();

        // Create modal element
        this.element = document.createElement('div');
        this.element.id = this.componentId;
        this.element.className = `teaching-moment hardware-panel teaching-moment-${this.options.variant}`;
        this.element.setAttribute('role', 'dialog');
        this.element.setAttribute('aria-modal', 'true');
        this.element.setAttribute('aria-labelledby', 'teaching-moment-title');

        // Apply styling
        this.applyStyles();

        // Create content structure
        this.createContent();

        // Register with overlay manager
        this.overlayManager.register(this.componentId, this.element, {
            position: { center: true },
            zIndex: 3000 // Modal z-index
        });

        // Register backdrop
        this.overlayManager.register(`${this.componentId}-backdrop`, this.backdrop, {
            position: { top: 0, left: 0, right: 0, bottom: 0 },
            zIndex: 2900 // Below modal
        });

        // Initially hidden
        this.hide();
    }

    /**
     * Create backdrop overlay
     */
    createBackdrop() {
        this.backdrop = document.createElement('div');
        this.backdrop.className = 'teaching-moment-backdrop';
        this.backdrop.setAttribute('aria-hidden', 'true');
        this.backdrop.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(26, 26, 26, 0.7);
            backdrop-filter: blur(2px);
            pointer-events: auto;
        `;

        // Click backdrop to close
        this.backdrop.addEventListener('click', () => {
            this.dismiss();
        });
    }

    /**
     * Apply component styles
     */
    applyStyles() {
        const isCodeFocused = this.options.variant === 'code-focused';
        const isConceptFocused = this.options.variant === 'concept-focused';

        this.element.style.cssText += `
            min-width: ${isCodeFocused ? '800px' : '600px'};
            max-width: ${isCodeFocused ? '1200px' : '900px'};
            max-height: 80vh;
            padding: var(--spacing-xl);
            background-color: var(--color-brass);
            border: var(--border-width-thick) solid var(--border-color-copper);
            border-radius: var(--border-radius-panel);
            box-shadow: var(--shadow-modal);
            color: var(--color-text-on-brass);
            font-family: var(--font-body);
            font-size: var(--font-size-body-large);
            line-height: var(--line-height-body);
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: var(--spacing-lg);
        `;
    }

    /**
     * Create the component content structure
     */
    createContent() {
        // Close button
        this.closeButton = document.createElement('button');
        this.closeButton.className = 'teaching-moment-close';
        this.closeButton.setAttribute('aria-label', 'Close teaching moment');
        this.closeButton.setAttribute('type', 'button');
        this.closeButton.innerHTML = '×';
        this.closeButton.style.cssText = `
            position: absolute;
            top: var(--spacing-md);
            right: var(--spacing-md);
            width: 44px;
            height: 44px;
            padding: 0;
            background-color: var(--color-copper);
            border: var(--border-width-standard) solid var(--border-color-copper);
            border-radius: 50%;
            color: var(--color-text-on-brass);
            font-size: 24px;
            font-weight: bold;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all var(--transition-standard);
            z-index: 1;
        `;

        // Hover state
        this.closeButton.addEventListener('mouseenter', () => {
            this.closeButton.style.backgroundColor = 'var(--color-gold)';
        });
        this.closeButton.addEventListener('mouseleave', () => {
            this.closeButton.style.backgroundColor = 'var(--color-copper)';
        });

        // Click to close
        this.closeButton.addEventListener('click', () => {
            this.dismiss();
        });

        this.element.appendChild(this.closeButton);
        this.focusableElements.push(this.closeButton);

        // Title
        this.titleElement = document.createElement('h2');
        this.titleElement.id = 'teaching-moment-title';
        this.titleElement.className = 'teaching-moment-title';
        this.titleElement.style.cssText = `
            font-family: var(--font-display);
            font-size: var(--font-size-h2);
            font-weight: var(--font-weight-heading);
            color: var(--color-text-on-brass);
            margin: 0;
            padding-right: var(--spacing-xl);
        `;
        this.element.appendChild(this.titleElement);

        // Content container
        this.contentElement = document.createElement('div');
        this.contentElement.className = 'teaching-moment-content';
        this.contentElement.style.cssText = `
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: var(--spacing-lg);
        `;
        this.element.appendChild(this.contentElement);

        // Setup keyboard navigation
        this.setupKeyboardNavigation();
    }

    /**
     * Setup keyboard navigation (ESC to close, Tab trap)
     */
    setupKeyboardNavigation() {
        // ESC to close
        this.element.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.dismiss();
            }

            // Tab trap - keep focus within modal
            if (e.key === 'Tab') {
                const focusable = this.element.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                const firstFocusable = focusable[0];
                const lastFocusable = focusable[focusable.length - 1];

                if (e.shiftKey && document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable.focus();
                } else if (!e.shiftKey && document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        });
    }

    /**
     * Show the teaching moment
     * @param {Object} content - Content object with title, text, code snippets
     */
    show(content) {
        if (!content) {
            console.warn('TeachingMoment: No content provided');
            return;
        }

        // Store focused element before opening
        this.focusedElementBeforeOpen = document.activeElement;

        // Set title
        if (content.title) {
            this.titleElement.textContent = content.title;
        }

        // Clear existing content
        this.contentElement.innerHTML = '';
        this.codeSnippets = [];

        // Add explanatory text
        if (content.text) {
            const textElement = document.createElement('div');
            textElement.className = 'teaching-moment-text';
            textElement.style.cssText = `
                font-size: var(--font-size-body-large);
                line-height: var(--line-height-body);
                color: var(--color-text-on-brass);
                margin-bottom: var(--spacing-md);
            `;
            textElement.textContent = content.text;
            this.contentElement.appendChild(textElement);
        }

        // Add code snippets
        if (content.codeSnippets && Array.isArray(content.codeSnippets)) {
            content.codeSnippets.forEach((snippet, index) => {
                const codeSnippet = new CodeSnippet(this.overlayManager, {
                    variant: snippet.variant || 'full',
                    crtBackgroundImage: snippet.crtBackgroundImage,
                    standalone: false, // Embedded in teaching moment
                    showContext: snippet.context !== undefined
                });

                codeSnippet.setCode(snippet.code, snippet.context);

                // Add to content
                this.contentElement.appendChild(codeSnippet.getElement());
                this.codeSnippets.push(codeSnippet);
            });
        }

        // Show backdrop and modal
        this.overlayManager.show(`${this.componentId}-backdrop`);
        this.overlayManager.show(this.componentId);
        this.isVisible = true;

        // Focus close button
        setTimeout(() => {
            this.closeButton.focus();
        }, 100);

        // Auto-dismiss if enabled
        if (this.options.autoDismiss) {
            this.dismissTimeoutId = setTimeout(() => {
                this.dismiss();
            }, this.options.dismissTimeout);
        }

        // Emit event (only if not already showing to prevent infinite loops)
        if (this.scene && !this._emittingEvent) {
            this._emittingEvent = true;
            this.scene.events.emit('teaching-moment:show', { content });
            // Reset flag after a short delay to allow event to propagate
            setTimeout(() => {
                this._emittingEvent = false;
            }, 10);
        }
    }

    /**
     * Dismiss the teaching moment
     */
    dismiss() {
        // Clear auto-dismiss timeout
        if (this.dismissTimeoutId) {
            clearTimeout(this.dismissTimeoutId);
            this.dismissTimeoutId = null;
        }

        // Hide backdrop and modal
        this.overlayManager.hide(`${this.componentId}-backdrop`);
        this.overlayManager.hide(this.componentId);
        this.isVisible = false;

        // Return focus to previous element
        if (this.focusedElementBeforeOpen) {
            this.focusedElementBeforeOpen.focus();
        }

        // Cleanup code snippets
        this.codeSnippets.forEach(snippet => snippet.destroy());
        this.codeSnippets = [];

        // Emit event
        if (this.scene) {
            this.scene.events.emit('teaching-moment:dismiss');
        }
    }

    /**
     * Hide the component (same as dismiss)
     */
    hide() {
        this.dismiss();
    }

    /**
     * Set scene reference for event emission
     * @param {Phaser.Scene} scene - Phaser scene instance
     */
    setScene(scene) {
        this.scene = scene;
    }

    /**
     * Check if teaching moment is visible
     * @returns {boolean} - True if visible
     */
    isVisible() {
        return this.isVisible;
    }

    /**
     * Destroy the component
     */
    destroy() {
        // Clear timeout
        if (this.dismissTimeoutId) {
            clearTimeout(this.dismissTimeoutId);
        }

        // Destroy code snippets
        this.codeSnippets.forEach(snippet => snippet.destroy());
        this.codeSnippets = [];

        // Unregister components
        this.overlayManager.unregister(this.componentId);
        this.overlayManager.unregister(`${this.componentId}-backdrop`);

        this.element = null;
        this.backdrop = null;
        this.titleElement = null;
        this.contentElement = null;
        this.closeButton = null;
    }
}
