/**
 * OverlayUIHelper - Integration helper for Phaser scenes
 *
 * Provides easy integration of overlay UI components into Phaser scenes.
 * Handles initialization, lifecycle, and event coordination.
 */

import { OverlayManager } from './OverlayManager.js';
import { CommandDisplay } from './CommandDisplay.js';
import { CommandInput } from './CommandInput.js';
import { ProcessingIndicator } from './ProcessingIndicator.js';
import { TeachingMoment } from './TeachingMoment.js';
import { StatusGauge } from './StatusGauge.js';

export class OverlayUIHelper {
    constructor(scene) {
        this.scene = scene;
        this.overlayManager = null;
        this.components = {
            commandDisplay: null,
            commandInput: null,
            processingIndicator: null,
            teachingMoment: null,
            statusGauges: {} // Map of component name -> StatusGauge
        };
        this.isInitialized = false;
    }

    /**
     * Initialize overlay UI system
     * @param {Object} options - Configuration options
     */
    init(options = {}) {
        if (this.isInitialized) {
            console.warn('OverlayUIHelper: Already initialized');
            return;
        }

        // Initialize OverlayManager (required first)
        this.overlayManager = new OverlayManager(this.scene);

        // Initialize components based on options
        const config = {
            showCommandDisplay: options.showCommandDisplay !== false,
            showCommandInput: options.showCommandInput !== false,
            showProcessingIndicator: options.showProcessingIndicator !== false,
            showTeachingMoment: options.showTeachingMoment !== false,
            showStatusGauges: options.showStatusGauges !== false,
            statusGaugeComponents: options.statusGaugeComponents || ['Runtime', 'Identity', 'Gateway', 'Guardrails'],
            ...options
        };

        // Command Display
        if (config.showCommandDisplay) {
            this.components.commandDisplay = new CommandDisplay(this.overlayManager, {
                position: config.commandDisplayPosition || { top: 24, left: 24 },
                variant: config.commandDisplayVariant || 'standard'
            });
        }

        // Command Input
        if (config.showCommandInput) {
            this.components.commandInput = new CommandInput(this.overlayManager, {
                position: config.commandInputPosition || { bottom: 24, left: 24 },
                mode: config.commandInputMode || 'dual',
                onCommand: (command) => {
                    this.handleCommand(command);
                }
            });
            this.components.commandInput.setScene(this.scene);
        }

        // Processing Indicator
        if (config.showProcessingIndicator) {
            this.components.processingIndicator = new ProcessingIndicator(this.overlayManager, {
                position: config.processingIndicatorPosition || { top: 24, right: 200 }, // Move right to avoid gauge overlap
                variant: config.processingIndicatorVariant || 'standard'
            });
        }

        // Teaching Moment
        if (config.showTeachingMoment) {
            this.components.teachingMoment = new TeachingMoment(this.overlayManager, {
                variant: config.teachingMomentVariant || 'standard',
                autoDismiss: config.teachingMomentAutoDismiss !== false,
                dismissTimeout: config.teachingMomentDismissTimeout || 10000
            });
            this.components.teachingMoment.setScene(this.scene);
        }

        // Status Gauges
        if (config.showStatusGauges && config.statusGaugeComponents) {
            let yOffset = 24;
            config.statusGaugeComponents.forEach((componentName, index) => {
                const gauge = new StatusGauge(this.overlayManager, {
                    variant: config.statusGaugeVariant || 'circular',
                    componentName: componentName,
                    position: { top: yOffset, left: 24 }, // Moved to LEFT side
                    gaugeBackgroundImage: config.statusGaugeImages?.[componentName] || null
                });
                // Show gauge by default (starts in inactive state)
                this.components.statusGauges[componentName] = gauge;
                gauge.updateStatus('inactive', 0);
                // Use setTimeout to ensure element is fully registered before showing
                setTimeout(() => {
                    gauge.show();
                    console.log(`OverlayUIHelper: Showing gauge for ${componentName}`, {
                        element: gauge.element,
                        visible: gauge.isVisible(),
                        computedStyle: window.getComputedStyle(gauge.element).display
                    });
                }, 100);
                yOffset += 160; // Stack gauges vertically
            });
            console.log(`OverlayUIHelper: Created ${config.statusGaugeComponents.length} status gauges`);
        }

        // Setup event listeners
        this.setupEventListeners();

        this.isInitialized = true;
        console.log('OverlayUIHelper: Initialized');
    }

    /**
     * Setup Phaser event listeners for component coordination
     */
    setupEventListeners() {
        // Listen for command processing events
        this.scene.events.on('agentcore:command-received', (data) => {
            if (this.components.commandDisplay) {
                this.components.commandDisplay.display(data.command, 'received');
            }
        });

        this.scene.events.on('agentcore:command-processing', (data) => {
            if (this.components.commandDisplay) {
                this.components.commandDisplay.updateStatus('processing');
            }
            if (this.components.processingIndicator) {
                this.components.processingIndicator.show(2000);
            }
        });

        this.scene.events.on('agentcore:command-executed', (data) => {
            if (this.components.commandDisplay) {
                this.components.commandDisplay.updateStatus('executed');
            }
            if (this.components.processingIndicator) {
                this.components.processingIndicator.hide();
            }
        });

        this.scene.events.on('agentcore:command-error', (data) => {
            if (this.components.commandDisplay) {
                this.components.commandDisplay.updateStatus('error', this.getCommandErrorLabel(data));
            }
            if (this.components.processingIndicator) {
                this.components.processingIndicator.hide();
            }
        });

        // Listen for component status updates
        this.scene.events.on('agentcore:component-status', (data) => {
            const { componentName, status, value } = data;
            if (this.components.statusGauges[componentName]) {
                this.components.statusGauges[componentName].updateStatus(status, value);
            }
        });

        // Listen for teaching moment requests
        // Note: We don't re-trigger show() here to prevent infinite loops
        // The event is emitted for other listeners, but we don't act on it since
        // show() is already being called directly
        // this.scene.events.on('teaching-moment:show', (data) => {
        //     if (this.components.teachingMoment && data.content) {
        //         this.components.teachingMoment.show(data.content);
        //     }
        // });
    }

    /**
     * Handle command submission
     * @param {string} command - Command text
     */
    handleCommand(command) {
        // Emit event for scene to handle
        this.scene.events.emit('overlay-ui:command', { command });

        // Display command
        if (this.components.commandDisplay) {
            this.components.commandDisplay.display(command, 'received');
        }

        // Show processing indicator
        if (this.components.processingIndicator) {
            this.components.processingIndicator.show(2000);
        }

        // Update command status
        if (this.components.commandDisplay) {
            this.components.commandDisplay.updateStatus('processing');
        }
    }

    /**
     * Convert command error data to a user-friendly status label
     * @param {Object} data - Error payload
     * @returns {string} Label for command display
     */
    getCommandErrorLabel(data) {
        if (data && data.reason === 'low-confidence') {
            if (Number.isFinite(data.confidence)) {
                const percent = Math.round(data.confidence * 100);
                return `Low confidence (${percent}%) - please retry or type`;
            }
            return 'Low confidence - please retry or type';
        }
        if (data && data.message) {
            return data.message;
        }
        return 'Error';
    }

    /**
     * Show teaching moment
     * @param {Object} content - Teaching moment content
     */
    showTeachingMoment(content) {
        if (this.components.teachingMoment) {
            this.components.teachingMoment.show(content);
        }
    }

    /**
     * Update component status gauge
     * @param {string} componentName - Component name (Runtime, Identity, Gateway, Guardrails)
     * @param {string} status - Status: 'inactive', 'active', or 'error'
     * @param {number|boolean} value - Value: 0-100 for percentage, or boolean for active/inactive
     */
    updateComponentStatus(componentName, status, value = null) {
        if (this.components.statusGauges[componentName]) {
            this.components.statusGauges[componentName].updateStatus(status, value);
        }
    }

    /**
     * Animate component status gauge value
     * @param {string} componentName - Component name
     * @param {number} targetValue - Target value (0-100)
     * @param {number} duration - Animation duration in milliseconds
     */
    animateComponentStatus(componentName, targetValue, duration = 1000) {
        if (this.components.statusGauges[componentName]) {
            this.components.statusGauges[componentName].animateToValue(targetValue, duration);
        }
    }

    /**
     * Cleanup and destroy all components
     */
    destroy() {
        // Destroy all components
        if (this.components.commandDisplay) {
            this.components.commandDisplay.destroy();
        }
        if (this.components.commandInput) {
            this.components.commandInput.destroy();
        }
        if (this.components.processingIndicator) {
            this.components.processingIndicator.destroy();
        }
        if (this.components.teachingMoment) {
            this.components.teachingMoment.destroy();
        }
        Object.values(this.components.statusGauges).forEach(gauge => {
            gauge.destroy();
        });

        // Destroy overlay manager
        if (this.overlayManager) {
            this.overlayManager.destroy();
        }

        // Clear references
        this.overlayManager = null;
        this.components = {
            commandDisplay: null,
            commandInput: null,
            processingIndicator: null,
            teachingMoment: null,
            statusGauges: {}
        };
        this.isInitialized = false;
    }

    /**
     * Get component reference
     * @param {string} componentName - Component name
     * @returns {Object|null} - Component instance or null
     */
    getComponent(componentName) {
        return this.components[componentName] || null;
    }

    /**
     * Get status gauge reference
     * @param {string} componentName - Component name (Runtime, Identity, Gateway, Guardrails)
     * @returns {StatusGauge|null} - Status gauge instance or null
     */
    getStatusGauge(componentName) {
        return this.components.statusGauges[componentName] || null;
    }
}
