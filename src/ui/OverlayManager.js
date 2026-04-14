/**
 * OverlayManager - Foundation component for all overlay UI
 *
 * Coordinates positioning, z-index management, and lifecycle of all overlay UI components
 * over the Phaser game canvas. Ensures components don't interfere with game world visuals.
 *
 * Architecture: DOM overlay on Phaser canvas
 * UX Design: Steampunk hardware interface aesthetic
 */

export class OverlayManager {
    constructor(scene) {
        this.scene = scene;
        this.components = new Map(); // Map of componentId -> component instance
        this.zIndexCounter = 1000; // Base z-index, increments for each component
        this.container = null;
        this.isInitialized = false;

        // Initialize on creation
        this.init();
    }

    /**
     * Initialize the overlay container
     * Creates a DOM container positioned absolutely over the Phaser canvas
     */
    init() {
        if (this.isInitialized) {
            console.warn('OverlayManager: Already initialized');
            return;
        }

        // Get the Phaser game container
        const gameContainer = document.getElementById('game-container');
        if (!gameContainer) {
            console.error('OverlayManager: game-container not found');
            return;
        }

        // Clean up any existing overlay containers (in case previous scene didn't clean up)
        const existingOverlay = document.getElementById('overlay-container');
        if (existingOverlay) {
            console.warn('OverlayManager: Found existing overlay container, removing it');
            existingOverlay.parentNode.removeChild(existingOverlay);
        }

        // Create overlay container
        this.container = document.createElement('div');
        this.container.id = 'overlay-container';
        this.container.setAttribute('data-scene', this.scene.scene.key); // Track which scene owns this
        this.container.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: ${this.zIndexCounter};
        `;

        // Create a navigation-safe zone at the bottom center
        // This ensures Phaser navigation menu can receive pointer events
        // Actually, create an HTML navigation trigger that forwards to Phaser
        const navTrigger = document.createElement('div');
        navTrigger.id = 'phaser-nav-trigger';
        navTrigger.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 300px;
            height: 80px;
            pointer-events: auto;
            z-index: 99999;
            cursor: pointer;
            display: flex;
            align-items: flex-end;
            justify-content: center;
            background-color: transparent;
        `;

        // Don't show visual indicator on hover - keep it subtle
        // The Phaser menu will provide the visual feedback

        // Add subtle indicator (matches Phaser's indicator)
        const indicator = document.createElement('div');
        indicator.style.cssText = `
            width: 60px;
            height: 6px;
            background-color: rgba(170, 170, 170, 0.7);
            border-radius: 2px;
        `;
        navTrigger.appendChild(indicator);

        this.container.appendChild(navTrigger);

        // Store reference for scene to interact with
        this.navTrigger = navTrigger;

        // Append to game container (after Phaser canvas)
        gameContainer.appendChild(this.container);
        this.isInitialized = true;

        // Listen for Phaser resize events
        this.scene.scale.on('resize', this.handleResize.bind(this));
    }

    /**
     * Set up HTML navigation trigger to show Phaser navigation menu
     * @param {Function} onShow - Callback when navigation should show
     * @param {Function} onHide - Callback when navigation should hide
     * @param {Function} onNavigateBack - Callback when left arrow clicked
     * @param {Function} onNavigateForward - Callback when right arrow clicked
     */
    setupNavigationTrigger(onShow, onHide, onNavigateBack, onNavigateForward) {
        if (!this.navTrigger) {
            console.warn('OverlayManager: Navigation trigger not found');
            return;
        }

        let isMenuVisible = false;

        this.navTrigger.addEventListener('mouseenter', () => {
            isMenuVisible = true;
            if (onShow) onShow();
        });

        this.navTrigger.addEventListener('mouseleave', () => {
            isMenuVisible = false;
            if (onHide) onHide();
        });

        // Add click handling for navigation
        this.navTrigger.addEventListener('click', (e) => {
            if (!isMenuVisible) return;

            // Determine which side was clicked (left or right)
            const rect = this.navTrigger.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const width = rect.width;

            if (clickX < width / 2) {
                // Left side clicked - go back
                console.log('HTML nav trigger: Navigate back');
                if (onNavigateBack) onNavigateBack();
            } else {
                // Right side clicked - go forward
                console.log('HTML nav trigger: Navigate forward');
                if (onNavigateForward) onNavigateForward();
            }
        });

        console.log('OverlayManager: Navigation trigger set up with click handlers');
    }

    /**
     * Register a component with the overlay manager
     * @param {string} componentId - Unique identifier for the component
     * @param {HTMLElement} element - DOM element for the component
     * @param {Object} options - Component options (zIndex, position, etc.)
     * @returns {string} - Component ID for reference
     */
    register(componentId, element, options = {}) {
        if (!this.isInitialized) {
            this.init();
        }

        if (this.components.has(componentId)) {
            console.warn(`OverlayManager: Component ${componentId} already registered`);
            return componentId;
        }

        // Set component z-index
        const zIndex = options.zIndex || this.getNextZIndex();
        element.style.zIndex = zIndex;

        // Set component position if provided
        if (options.position) {
            this.setPosition(element, options.position);
        }

        // Enable pointer events for this component
        element.style.pointerEvents = 'auto';

        // IMPORTANT: For bottom-positioned components, ensure they don't block
        // the navigation menu area (bottom 100px of screen)
        if (options.position && options.position.bottom !== undefined) {
            // Add bottom padding to prevent blocking navigation
            const currentBottom = options.position.bottom;
            if (currentBottom < 100) {
                console.warn(`OverlayManager: Component at bottom ${currentBottom}px may block navigation menu. Consider moving to right side.`);
            }
        }

        // Ensure element is visible by default
        element.style.display = element.style.display || '';
        element.style.visibility = element.style.visibility || 'visible';
        element.style.opacity = element.style.opacity || '1';

        // Add to container
        this.container.appendChild(element);

        // Store component reference
        this.components.set(componentId, {
            element,
            zIndex,
            options,
            visible: true
        });

        console.log(`OverlayManager: Registered component ${componentId}`, {
            element,
            zIndex,
            position: options.position,
            inDOM: this.container.contains(element)
        });

        return componentId;
    }

    /**
     * Unregister a component
     * @param {string} componentId - Component ID to unregister
     */
    unregister(componentId) {
        const component = this.components.get(componentId);
        if (!component) {
            return;
        }

        // Remove from DOM
        if (component.element && component.element.parentNode) {
            component.element.parentNode.removeChild(component.element);
        }

        // Remove from registry
        this.components.delete(componentId);
    }

    /**
     * Show a component
     * @param {string} componentId - Component ID to show
     */
    show(componentId) {
        const component = this.components.get(componentId);
        if (!component) {
            return;
        }

        component.element.style.display = '';
        component.element.style.visibility = 'visible';
        component.visible = true;

        // Prevent game interactions when overlay visible
        this.updateGameInteractionState();
    }

    /**
     * Hide a component
     * @param {string} componentId - Component ID to hide
     */
    hide(componentId) {
        const component = this.components.get(componentId);
        if (!component) {
            return;
        }

        component.element.style.display = 'none';
        component.element.style.visibility = 'hidden';
        component.visible = false;

        // Update game interaction state
        this.updateGameInteractionState();
    }

    /**
     * Set component position
     * @param {HTMLElement} element - Component element
     * @param {Object} position - Position object {top, right, bottom, left, center}
     */
    setPosition(element, position) {
        element.style.position = 'absolute';

        if (position.center) {
            element.style.left = '50%';
            element.style.top = '50%';
            element.style.transform = 'translate(-50%, -50%)';
        } else {
            if (position.top !== undefined) element.style.top = `${position.top}px`;
            if (position.right !== undefined) element.style.right = `${position.right}px`;
            if (position.bottom !== undefined) element.style.bottom = `${position.bottom}px`;
            if (position.left !== undefined) element.style.left = `${position.left}px`;
        }
    }

    /**
     * Get next available z-index
     * @returns {number} - Next z-index value
     */
    getNextZIndex() {
        return ++this.zIndexCounter;
    }

    /**
     * Set z-index for a component
     * @param {string} componentId - Component ID
     * @param {number} zIndex - Z-index value
     */
    setZIndex(componentId, zIndex) {
        const component = this.components.get(componentId);
        if (!component) {
            return;
        }

        component.zIndex = zIndex;
        component.element.style.zIndex = zIndex;
    }

    /**
     * Update game interaction state based on visible overlays
     * Prevents game interactions when overlay components are visible
     */
    updateGameInteractionState() {
        const hasVisibleOverlays = Array.from(this.components.values())
            .some(comp => comp.visible);

        // Disable game input when overlays are visible
        if (hasVisibleOverlays) {
            this.scene.input.enabled = false;
        } else {
            this.scene.input.enabled = true;
        }
    }

    /**
     * Handle window/game resize
     * Updates overlay container size to match game canvas
     */
    handleResize() {
        if (!this.container) {
            return;
        }

        // Container already uses 100% width/height, so it should resize automatically
        // But we can trigger resize events for components if needed
        this.components.forEach((component, componentId) => {
            // Emit resize event for component if it has a handler
            if (component.element && component.element.onResize) {
                component.element.onResize();
            }
        });
    }

    /**
     * Cleanup - remove all components and container
     */
    destroy() {
        console.log('OverlayManager: destroy() called');

        // Remove all components
        this.components.forEach((component, componentId) => {
            console.log(`OverlayManager: Unregistering component ${componentId}`);
            this.unregister(componentId);
        });

        // Remove navigation trigger if it exists
        if (this.navTrigger && this.navTrigger.parentNode) {
            console.log('OverlayManager: Removing navigation trigger');
            this.navTrigger.parentNode.removeChild(this.navTrigger);
            this.navTrigger = null;
        }

        // Remove container
        if (this.container && this.container.parentNode) {
            console.log('OverlayManager: Removing overlay container from DOM');
            this.container.parentNode.removeChild(this.container);
        }

        this.container = null;
        this.components.clear();
        this.isInitialized = false;

        console.log('OverlayManager: destroy() complete');
    }

    /**
     * Get component by ID
     * @param {string} componentId - Component ID
     * @returns {Object|null} - Component data or null
     */
    getComponent(componentId) {
        return this.components.get(componentId) || null;
    }

    /**
     * Check if component is visible
     * @param {string} componentId - Component ID
     * @returns {boolean} - True if visible
     */
    isVisible(componentId) {
        const component = this.components.get(componentId);
        return component ? component.visible : false;
    }
}
