/**
 * CodeSnippet Component
 *
 * Displays code snippets on CRT monitor background, showing AgentCore commands
 * and code examples with authentic retro-tech aesthetic.
 *
 * UX Design: CRT monitor image background with green monospace text
 * Variants: full code snippet, inline code, command code
 */

export class CodeSnippet {
    constructor(overlayManager, options = {}) {
        this.overlayManager = overlayManager;
        this.options = {
            variant: options.variant || 'full', // 'full', 'inline', 'command'
            crtBackgroundImage: options.crtBackgroundImage || null, // AI-generated CRT image URL
            ...options
        };

        this.element = null;
        this.codeElement = null;
        this.contextElement = null;
        this.componentId = `code-snippet-${Date.now()}`; // Unique ID for multiple instances

        this.init();
    }

    /**
     * Initialize the component
     */
    init() {
        // Create DOM element
        this.element = document.createElement('div');
        this.element.id = this.componentId;
        this.element.className = `code-snippet code-snippet-${this.options.variant}`;
        this.element.setAttribute('role', 'code');

        // Apply styling
        this.applyStyles();

        // Create content structure
        this.createContent();

        // Register with overlay manager if standalone
        if (this.options.standalone !== false) {
            this.overlayManager.register(this.componentId, this.element, {
                position: this.options.position || { center: true },
                zIndex: 2003
            });
        }
    }

    /**
     * Apply component styles
     */
    applyStyles() {
        const isInline = this.options.variant === 'inline';
        const isCommand = this.options.variant === 'command';

        if (isInline) {
            // Inline code - minimal styling
            this.element.style.cssText = `
                display: inline;
                font-family: var(--font-code);
                font-size: var(--font-size-code);
                color: var(--color-code-text);
                background-color: var(--color-dark-workshop);
                padding: 2px 4px;
                border-radius: 2px;
            `;
        } else {
            // Full code snippet or command - CRT monitor styling
            this.element.style.cssText = `
                min-width: ${isCommand ? '400px' : '600px'};
                max-width: ${isCommand ? '800px' : '1000px'};
                padding: var(--spacing-md);
                background-color: var(--color-dark-workshop);
                border: var(--border-width-thick) solid var(--border-color-copper);
                border-radius: var(--border-radius-panel);
                box-shadow: var(--shadow-panel);
                position: relative;
                overflow: hidden;
            `;

            // Apply CRT monitor background
            this.applyCrtBackground();

            // Add CRT screen effect overlay
            const crtOverlay = document.createElement('div');
            crtOverlay.className = 'crt-overlay';
            crtOverlay.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(
                    rgba(0, 0, 0, 0.1) 50%,
                    transparent 50%
                );
                background-size: 100% 4px;
                pointer-events: none;
                opacity: 0.3;
            `;
            this.element.appendChild(crtOverlay);
        }
    }

    /**
     * Apply CRT monitor background image
     * Only loads once to prevent repeated requests
     */
    async applyCrtBackground() {
        // Prevent multiple simultaneous loads
        if (this._backgroundLoading) return;
        this._backgroundLoading = true;

        try {
            if (this.options.crtBackgroundImage) {
                // Use provided image directly
                this.element.style.backgroundImage = `url(${this.options.crtBackgroundImage})`;
                this.element.style.backgroundSize = 'cover';
                this.element.style.backgroundPosition = 'center';
                this.element.style.backgroundBlendMode = 'overlay';
            } else {
                // Try to load from image config
                const { ImageConfig } = await import('./assets/image-config.js');
                const variant = this.options.variant === 'command' ? 'small' : 'standard';
                const imagePath = await ImageConfig.getImagePathWithRetina('crtMonitors', variant);
                if (imagePath) {
                    this.element.style.backgroundImage = `url(${imagePath})`;
                    this.element.style.backgroundSize = 'cover';
                    this.element.style.backgroundPosition = 'center';
                    this.element.style.backgroundBlendMode = 'overlay';
                }
            }
        } catch (error) {
            // Image config not available or image not found - use CSS fallback
            // Silently fail - CSS will provide fallback styling
        } finally {
            this._backgroundLoading = false;
        }
    }

    /**
     * Create the component content structure
     */
    createContent() {
        if (this.options.variant === 'inline') {
            // Inline code - just a span
            this.codeElement = document.createElement('code');
            this.codeElement.className = 'code-text';
            this.element.appendChild(this.codeElement);
        } else {
            // Full code snippet or command - structured layout

            // Code context (optional)
            if (this.options.showContext !== false) {
                this.contextElement = document.createElement('div');
                this.contextElement.className = 'code-context';
                this.contextElement.style.cssText = `
                    font-family: var(--font-body);
                    font-size: var(--font-size-small);
                    color: var(--color-text-on-dark);
                    margin-bottom: var(--spacing-sm);
                    opacity: 0.8;
                `;
                this.element.appendChild(this.contextElement);
            }

            // Code container
            const codeContainer = document.createElement('pre');
            codeContainer.className = 'code-container';
            codeContainer.style.cssText = `
                margin: 0;
                padding: var(--spacing-md);
                background-color: rgba(26, 26, 26, 0.9);
                border-radius: 4px;
                overflow-x: auto;
                position: relative;
                z-index: 1;
            `;

            // Code element
            this.codeElement = document.createElement('code');
            this.codeElement.className = 'code-text';
            this.codeElement.style.cssText = `
                font-family: var(--font-code);
                font-size: var(--font-size-code);
                color: var(--color-code-text);
                line-height: var(--line-height-code);
                white-space: pre;
                display: block;
            `;

            codeContainer.appendChild(this.codeElement);
            this.element.appendChild(codeContainer);
        }
    }

    /**
     * Set code content
     * @param {string} code - Code text to display
     * @param {string} context - Optional context description
     */
    setCode(code, context = null) {
        if (!this.codeElement) {
            return;
        }

        // Set code text
        if (this.options.variant === 'inline') {
            this.codeElement.textContent = code;
        } else {
            // Format code with basic syntax highlighting
            this.codeElement.innerHTML = this.highlightSyntax(code);
        }

        // Set context if provided
        if (context && this.contextElement) {
            this.contextElement.textContent = context;
        }
    }

    /**
     * Basic syntax highlighting (can be enhanced with a library later)
     * @param {string} code - Code text
     * @returns {string} - HTML with basic highlighting
     */
    highlightSyntax(code) {
        // Prevent re-processing already highlighted code
        if (code.includes('<span style=')) {
            return code;
        }

        // Escape HTML first to prevent injection
        const escapeHtml = (text) => {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        };

        const escaped = escapeHtml(code);

        // Basic highlighting for common patterns
        // This is a simple implementation - can be enhanced with a library like Prism.js
        // Process in order: comments first, then strings, then keywords, then numbers
        // Use placeholders to avoid re-matching already highlighted content
        let highlighted = escaped;

        // Step 1: Replace strings with placeholders
        const stringPlaceholders = [];
        highlighted = highlighted.replace(/(["'])((?:\\.|(?!\1)[^\\])*?)\1/g, (match) => {
            const placeholder = `__STRING_${stringPlaceholders.length}__`;
            stringPlaceholders.push(match);
            return placeholder;
        });

        // Step 2: Highlight comments
        highlighted = highlighted.replace(/(\/\/.*$)/gm, '<span style="color: #808080;">$1</span>');

        // Step 3: Highlight keywords
        highlighted = highlighted.replace(/\b(function|const|let|var|if|else|for|while|return|class|import|export|async|await)\b/g,
            '<span style="color: #FFA500;">$&</span>');

        // Step 4: Highlight numbers
        highlighted = highlighted.replace(/\b(\d+)\b/g, '<span style="color: #CD7F32;">$1</span>');

        // Step 5: Restore strings with highlighting
        stringPlaceholders.forEach((str, index) => {
            const placeholder = `__STRING_${index}__`;
            highlighted = highlighted.replace(placeholder, `<span style="color: #FFD700;">${escapeHtml(str)}</span>`);
        });

        return highlighted;
    }

    /**
     * Highlight specific lines
     * @param {Array<number>} lineNumbers - Line numbers to highlight (1-indexed)
     */
    highlightLines(lineNumbers) {
        if (!this.codeElement || this.options.variant === 'inline') {
            return;
        }

        // Split code into lines
        const lines = this.codeElement.textContent.split('\n');
        const highlighted = lines.map((line, index) => {
            const lineNum = index + 1;
            if (lineNumbers.includes(lineNum)) {
                return `<span style="background-color: rgba(255, 215, 0, 0.2); display: block;">${line}</span>`;
            }
            return line;
        }).join('\n');

        this.codeElement.innerHTML = highlighted;
    }

    /**
     * Set context description
     * @param {string} context - Context text
     */
    setContext(context) {
        if (this.contextElement) {
            this.contextElement.textContent = context;
        }
    }

    /**
     * Show the component
     */
    show() {
        if (this.overlayManager && this.options.standalone !== false) {
            this.overlayManager.show(this.componentId);
        } else {
            this.element.style.display = '';
            this.element.style.visibility = 'visible';
        }
    }

    /**
     * Hide the component
     */
    hide() {
        if (this.overlayManager && this.options.standalone !== false) {
            this.overlayManager.hide(this.componentId);
        } else {
            this.element.style.display = 'none';
            this.element.style.visibility = 'hidden';
        }
    }

    /**
     * Get the DOM element (for embedding in other components)
     * @returns {HTMLElement} - The component element
     */
    getElement() {
        return this.element;
    }

    /**
     * Destroy the component
     */
    destroy() {
        if (this.overlayManager && this.options.standalone !== false) {
            this.overlayManager.unregister(this.componentId);
        } else if (this.element && this.element.parentNode) {
            this.element.parentNode.removeChild(this.element);
        }
        this.element = null;
        this.codeElement = null;
        this.contextElement = null;
    }
}
