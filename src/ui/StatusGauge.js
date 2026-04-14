/**
 * StatusGauge Component
 *
 * Displays component status (Runtime, Identity, Gateway, Guardrails) using
 * gauge-style indicators overlaid on AI-generated gauge images, creating
 * physical, real-looking hardware interface.
 *
 * UX Design: Gauge/dial with AI-generated background, overlay indicators
 * Variants: circular gauge, linear gauge, status badge
 * States: inactive, active, error
 */

export class StatusGauge {
    constructor(overlayManager, options = {}) {
        this.overlayManager = overlayManager;
        this.options = {
            variant: options.variant || 'circular', // 'circular', 'linear', 'badge'
            componentName: options.componentName || 'Component',
            position: options.position || { top: 24, right: 24 },
            gaugeBackgroundImage: options.gaugeBackgroundImage || null, // AI-generated gauge image
            orientation: options.orientation || 'horizontal', // For linear gauge: 'horizontal' or 'vertical'
            ...options
        };

        this.element = null;
        this.gaugeContainer = null;
        this.needleElement = null;
        this.fillElement = null;
        this.labelElement = null;
        this.valueElement = null;
        this.componentId = `status-gauge-${this.options.componentName.toLowerCase().replace(/\s+/g, '-')}`;

        this.currentStatus = 'inactive'; // 'inactive', 'active', 'error'
        this.currentValue = 0; // 0-100 for percentage, or boolean for active/inactive
        this.animationFrameId = null;

        this.init();
    }

    /**
     * Initialize the component
     */
    init() {
        // Create DOM element
        this.element = document.createElement('div');
        this.element.id = this.componentId;
        this.element.className = `status-gauge status-gauge-${this.options.variant} hardware-panel`;
        this.element.setAttribute('role', 'status');
        this.element.setAttribute('aria-label', `${this.options.componentName} status`);

        // Apply styling
        this.applyStyles();

        // Create content based on variant
        this.createContent();

        // Register with overlay manager
        this.overlayManager.register(this.componentId, this.element, {
            position: this.options.position,
            zIndex: 2004 // Above other components
        });

        // Ensure element is visible after registration
        this.element.style.display = 'flex';
        this.element.style.visibility = 'visible';
        this.element.style.opacity = '1';

        console.log(`StatusGauge: Created and registered ${this.componentId}`, {
            element: this.element,
            position: this.options.position,
            visible: this.element.style.visibility
        });
    }

    /**
     * Apply component styles
     */
    applyStyles() {
        const isCircular = this.options.variant === 'circular';
        const isLinear = this.options.variant === 'linear';
        const isBadge = this.options.variant === 'badge';

        if (isCircular) {
            this.element.style.cssText += `
                width: 120px;
                height: 140px;
                padding: var(--spacing-md);
                background-color: var(--color-brass);
                border: var(--border-width-standard) solid var(--border-color-copper);
                border-radius: var(--border-radius-panel);
                box-shadow: var(--shadow-panel);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: var(--spacing-sm);
                visibility: visible;
                opacity: 1;
            `;
        } else if (isLinear) {
            const isVertical = this.options.orientation === 'vertical';
            this.element.style.cssText += `
                width: ${isVertical ? '80px' : '200px'};
                height: ${isVertical ? '200px' : '80px'};
                padding: var(--spacing-md);
                background-color: var(--color-brass);
                border: var(--border-width-standard) solid var(--border-color-copper);
                border-radius: var(--border-radius-panel);
                box-shadow: var(--shadow-panel);
                display: flex;
                flex-direction: ${isVertical ? 'column' : 'row'};
                align-items: center;
                justify-content: center;
                gap: var(--spacing-sm);
            `;
        } else if (isBadge) {
            this.element.style.cssText += `
                min-width: 100px;
                padding: var(--spacing-sm) var(--spacing-md);
                background-color: var(--color-brass);
                border: var(--border-width-standard) solid var(--border-color-copper);
                border-radius: var(--border-radius-panel);
                box-shadow: var(--shadow-panel);
                display: flex;
                align-items: center;
                gap: var(--spacing-sm);
            `;
        }
    }

    /**
     * Create the component content based on variant
     */
    createContent() {
        // Component label
        this.labelElement = document.createElement('div');
        this.labelElement.className = 'gauge-label';
        this.labelElement.textContent = this.options.componentName;
        this.labelElement.style.cssText = `
            font-family: var(--font-body);
            font-size: var(--font-size-small);
            color: var(--color-text-on-brass);
            text-align: center;
            font-weight: var(--font-weight-body);
        `;

        // Value display
        this.valueElement = document.createElement('div');
        this.valueElement.className = 'gauge-value';
        this.valueElement.setAttribute('aria-live', 'polite');
        this.valueElement.style.cssText = `
            font-family: var(--font-body);
            font-size: var(--font-size-small);
            color: var(--color-text-on-brass);
            text-align: center;
        `;

        if (this.options.variant === 'circular') {
            this.createCircularGauge();
        } else if (this.options.variant === 'linear') {
            this.createLinearGauge();
        } else if (this.options.variant === 'badge') {
            this.createBadgeGauge();
        }

        // Add gauge container first (if created), then label and value
        // Note: gaugeContainer is already appended in createCircularGauge/createLinearGauge/createBadgeGauge
        // Add label and value
        this.element.appendChild(this.labelElement);
        if (this.valueElement) {
            this.element.appendChild(this.valueElement);
        }
    }

    /**
     * Apply gauge background image
     * Only loads once to prevent repeated requests
     */
    async applyGaugeBackground() {
        if (!this.gaugeContainer) return;

        // Prevent multiple simultaneous loads
        if (this._backgroundLoading) return;
        this._backgroundLoading = true;

        try {
            if (this.options.gaugeBackgroundImage) {
                // Use provided image directly
                this.gaugeContainer.style.backgroundImage = `url(${this.options.gaugeBackgroundImage})`;
                this.gaugeContainer.style.backgroundSize = 'cover';
                this.gaugeContainer.style.backgroundPosition = 'center';
            } else {
                // Try to load from image config based on component name
                const { ImageConfig } = await import('./assets/image-config.js');
                const componentName = this.options.componentName.toLowerCase();
                let imagePath = null;

                // Map component names to gauge variants
                if (componentName === 'runtime' || componentName === 'identity' ||
                    componentName === 'gateway' || componentName === 'guardrails') {
                    imagePath = await ImageConfig.getImagePathWithRetina('gauges', componentName);
                }

                if (imagePath) {
                    this.gaugeContainer.style.backgroundImage = `url(${imagePath})`;
                    this.gaugeContainer.style.backgroundSize = 'cover';
                    this.gaugeContainer.style.backgroundPosition = 'center';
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
     * Create circular gauge variant
     */
    createCircularGauge() {
        // Gauge container
        this.gaugeContainer = document.createElement('div');
        this.gaugeContainer.className = 'gauge-container circular';
        this.gaugeContainer.style.cssText = `
            width: 100px;
            height: 100px;
            position: relative;
            border-radius: 50%;
            background-color: var(--color-dark-workshop);
            border: 3px solid var(--border-color-copper);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
        `;

        // Apply gauge background image
        this.applyGaugeBackground();

        // Gauge fill (arc)
        this.fillElement = document.createElement('div');
        this.fillElement.className = 'gauge-fill';
        this.fillElement.style.cssText = `
            position: absolute;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            clip-path: polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 50% 100%);
            background: conic-gradient(
                from 0deg,
                var(--color-gold) 0deg,
                var(--color-gold) 0deg,
                transparent 0deg
            );
            transition: background var(--transition-slow);
        `;
        this.gaugeContainer.appendChild(this.fillElement);

        // Needle (rotating indicator)
        this.needleElement = document.createElement('div');
        this.needleElement.className = 'gauge-needle';
        this.needleElement.style.cssText = `
            position: absolute;
            width: 2px;
            height: 40px;
            background-color: var(--color-gold);
            transform-origin: bottom center;
            transform: rotate(0deg);
            transition: transform var(--transition-slow), background-color var(--transition-standard);
            z-index: 2;
            box-shadow: 0 0 4px rgba(255, 215, 0, 0.5);
        `;
        this.gaugeContainer.appendChild(this.needleElement);

        // Center dot
        const centerDot = document.createElement('div');
        centerDot.style.cssText = `
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: var(--color-copper);
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 3;
        `;
        this.gaugeContainer.appendChild(centerDot);

        // Append gauge container to element (label will be added after in createContent)
        this.element.appendChild(this.gaugeContainer);
    }

    /**
     * Create linear gauge variant
     */
    createLinearGauge() {
        const isVertical = this.options.orientation === 'vertical';

        // Gauge container
        this.gaugeContainer = document.createElement('div');
        this.gaugeContainer.className = 'gauge-container linear';
        this.gaugeContainer.style.cssText = `
            width: ${isVertical ? '20px' : '150px'};
            height: ${isVertical ? '150px' : '20px'};
            position: relative;
            background-color: var(--color-dark-workshop);
            border: 2px solid var(--border-color-copper);
            border-radius: 4px;
            overflow: hidden;
        `;

        // Apply gauge background image
        this.applyGaugeBackground();

        // Gauge fill (bar)
        this.fillElement = document.createElement('div');
        this.fillElement.className = 'gauge-fill';
        this.fillElement.style.cssText = `
            position: absolute;
            ${isVertical ? 'bottom: 0; width: 100%; height: 0%;' : 'left: 0; width: 0%; height: 100%;'}
            background: linear-gradient(
                ${isVertical ? 'to top' : 'to right'},
                var(--color-gold) 0%,
                var(--color-warm-orange) 100%
            );
            transition: ${isVertical ? 'height' : 'width'} var(--transition-slow);
            border-radius: 2px;
        `;
        this.gaugeContainer.appendChild(this.fillElement);

        // Append gauge container (label will be added after in createContent)
        this.element.appendChild(this.gaugeContainer);
    }

    /**
     * Create badge gauge variant
     */
    createBadgeGauge() {
        // Status indicator dot
        const indicatorDot = document.createElement('div');
        indicatorDot.className = 'badge-indicator';
        indicatorDot.style.cssText = `
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background-color: var(--color-gear-metal);
            transition: background-color var(--transition-standard);
        `;
        // Append indicator dot (label will be added after in createContent)
        this.element.appendChild(indicatorDot);
        this.fillElement = indicatorDot; // Reuse for status color
    }

    /**
     * Update gauge status
     * @param {string} status - Status: 'inactive', 'active', or 'error'
     * @param {number|boolean} value - Value: 0-100 for percentage, or boolean for active/inactive
     */
    updateStatus(status, value = null) {
        this.currentStatus = status;

        // Determine value based on status if not provided
        if (value === null) {
            value = status === 'active' ? 100 : 0;
        }

        this.currentValue = value;

        // Update visual state
        this.updateVisualState();

        // Update ARIA label
        const statusText = this.getStatusText();
        this.element.setAttribute('aria-label', `${this.options.componentName}: ${statusText}`);
    }

    /**
     * Update visual state based on current status and value
     */
    updateVisualState() {
        const isCircular = this.options.variant === 'circular';
        const isLinear = this.options.variant === 'linear';
        const isBadge = this.options.variant === 'badge';

        // Determine color based on status
        let color, fillColor;
        if (this.currentStatus === 'active') {
            color = 'var(--color-gold)';
            fillColor = 'var(--color-gold)';
        } else if (this.currentStatus === 'error') {
            color = 'var(--color-warm-orange)';
            fillColor = 'var(--color-warm-orange)';
        } else {
            color = 'var(--color-gear-metal)';
            fillColor = 'var(--color-gear-metal)';
        }

        // Update value display
        if (this.valueElement) {
            this.valueElement.textContent = this.getStatusText();
            this.valueElement.style.color = color;
        }

        // Update label color (grayed out if inactive)
        if (this.labelElement) {
            this.labelElement.style.opacity = this.currentStatus === 'inactive' ? '0.6' : '1';
        }

        if (isCircular) {
            this.updateCircularGauge(color, fillColor);
        } else if (isLinear) {
            this.updateLinearGauge(fillColor);
        } else if (isBadge) {
            this.updateBadgeGauge(color);
        }
    }

    /**
     * Update circular gauge visual state
     */
    updateCircularGauge(color, fillColor) {
        // Calculate percentage (0-100)
        const percentage = typeof this.currentValue === 'boolean'
            ? (this.currentValue ? 100 : 0)
            : Math.max(0, Math.min(100, this.currentValue));

        // Calculate rotation angle (0-180 degrees for half circle, or 0-360 for full)
        const angle = (percentage / 100) * 180; // Half circle gauge

        // Update needle rotation
        if (this.needleElement) {
            this.needleElement.style.transform = `rotate(${angle}deg)`;
            this.needleElement.style.backgroundColor = color;
        }

        // Update fill arc
        if (this.fillElement) {
            const fillAngle = (percentage / 100) * 360;
            this.fillElement.style.background = `conic-gradient(
                from 0deg,
                ${fillColor} 0deg,
                ${fillColor} ${fillAngle}deg,
                transparent ${fillAngle}deg
            )`;
        }
    }

    /**
     * Update linear gauge visual state
     */
    updateLinearGauge(fillColor) {
        const isVertical = this.options.orientation === 'vertical';
        const percentage = typeof this.currentValue === 'boolean'
            ? (this.currentValue ? 100 : 0)
            : Math.max(0, Math.min(100, this.currentValue));

        if (this.fillElement) {
            if (isVertical) {
                this.fillElement.style.height = `${percentage}%`;
            } else {
                this.fillElement.style.width = `${percentage}%`;
            }
            this.fillElement.style.background = `linear-gradient(
                ${isVertical ? 'to top' : 'to right'},
                ${fillColor} 0%,
                ${fillColor} 100%
            )`;
        }
    }

    /**
     * Update badge gauge visual state
     */
    updateBadgeGauge(color) {
        if (this.fillElement) {
            this.fillElement.style.backgroundColor = color;

            // Add glow effect for active state
            if (this.currentStatus === 'active') {
                this.fillElement.style.boxShadow = `0 0 8px ${color}`;
            } else {
                this.fillElement.style.boxShadow = 'none';
            }
        }
    }

    /**
     * Get status text for display
     * @returns {string} - Status text
     */
    getStatusText() {
        if (this.currentStatus === 'active') {
            if (typeof this.currentValue === 'number') {
                return `${Math.round(this.currentValue)}%`;
            }
            return 'Active';
        } else if (this.currentStatus === 'error') {
            return 'Error';
        } else {
            return 'Inactive';
        }
    }

    /**
     * Animate value change
     * @param {number} targetValue - Target value (0-100)
     * @param {number} duration - Animation duration in milliseconds
     */
    animateToValue(targetValue, duration = 1000) {
        const startValue = this.currentValue;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(1, elapsed / duration);

            // Ease-out animation
            const eased = 1 - Math.pow(1 - progress, 3);
            const currentValue = startValue + (targetValue - startValue) * eased;

            this.currentValue = currentValue;
            this.updateVisualState();

            if (progress < 1) {
                this.animationFrameId = requestAnimationFrame(animate);
            } else {
                this.currentValue = targetValue;
                this.updateVisualState();
            }
        };

        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        animate();
    }

    /**
     * Show the component
     */
    show() {
        this.overlayManager.show(this.componentId);
    }

    /**
     * Hide the component
     */
    hide() {
        this.overlayManager.hide(this.componentId);
    }

    /**
     * Check if component is visible
     * @returns {boolean} - True if visible
     */
    isVisible() {
        return this.element && this.element.style.display !== 'none' && this.element.style.visibility !== 'hidden';
    }

    /**
     * Destroy the component
     */
    destroy() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        this.overlayManager.unregister(this.componentId);
        this.element = null;
        this.gaugeContainer = null;
        this.needleElement = null;
        this.fillElement = null;
        this.labelElement = null;
        this.valueElement = null;
    }
}
