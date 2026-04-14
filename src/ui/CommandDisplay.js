/**
 * CommandDisplay Component - Story 2.5 Enhanced Version
 *
 * Displays command history (last 5 commands) with status indicators,
 * providing transparency for presenter and audience.
 *
 * UX Design: Brass hardware panel with steampunk aesthetic
 * States: received, processing, executed, error
 * Features: Command history (max 5), status transitions, response display
 */

import { handleError } from '../utils/errorHandler.js';

export class CommandDisplay {
    /**
     * @param {Phaser.Scene} scene - Phaser scene
     * @param {StateService} stateService - State management service
     */
    constructor(scene, stateService, overlayManager = null) {
        this.scene = scene;
        this.stateService = stateService;
        this.overlayManager = overlayManager;

        this.container = null;
        this.commandListContainer = null;
        this.commandHistory = []; // Array of { text, status, timestamp, source }
        this.maxHistoryItems = 5; // Story 2.5 AC: Show last 5 commands

        // Stable event handler references (so we can unsubscribe on destroy)
        this._handlers = {
            voiceCommandHeard: (payload) => {
                const confidence = payload.data?.confidence;
                const text = payload.data.text || payload.data.command;
                this.addCommand(text, 'received', 'voice', { confidence });
            },
            voiceError: (payload) => {
                if (payload.data?.error === 'low-confidence') {
                    this.updateLatestCommandStatus('error', payload.data.message);
                }
            },
            commandTyped: (payload) => {
                this.addCommand(payload.data.text || payload.data.command, 'received', 'typed');
            },
            commandSent: () => {
                this.updateLatestCommandStatus('processing');
            },
            processingComplete: () => {
                this.updateLatestCommandStatus('executed');
            },
            responseReceived: () => {
                this.updateLatestCommandStatus('executed');
            },
            agentcoreError: (payload) => {
                this.updateLatestCommandStatus('error', payload.data?.message);
            }
        };

        this.createUI();
        this.setupEventListeners();

        console.log('CommandDisplay initialized with history support (max 5 items)');
    }

    /**
     * Create UI elements
     */
    createUI() {
        try {
            // Prevent duplicate UI when re-entering WorkshopScene.
            // (When overlayManager is present, it owns the DOM registration.)
            if (!this.overlayManager) {
                const existing = document.getElementById('command-display-container');
                if (existing && existing.parentNode) {
                    existing.parentNode.removeChild(existing);
                }
            }

            // Create container div
            this.container = document.createElement('div');
            this.container.id = 'command-display-container';
            const positionStyle = this.overlayManager ? 'absolute' : 'fixed';
            this.container.style.cssText = `
                position: ${positionStyle};
                top: 70px;
                right: 20px;
                width: 350px;
                max-height: 400px;
                overflow-y: auto;
                background: linear-gradient(135deg, rgba(20, 15, 10, 0.95) 0%, rgba(30, 20, 10, 0.95) 100%);
                border: 3px solid #8B6914;
                border-radius: 12px;
                padding: 16px;
                font-family: 'Courier New', monospace;
                color: #E5C07B;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6), inset 0 0 20px rgba(139, 105, 20, 0.3);
                z-index: 1000;
                backdrop-filter: blur(10px);
                transition: opacity 0.3s ease, transform 0.3s ease;
            `;

            // Create title
            const title = document.createElement('div');
            title.textContent = '⚙ Command History';
            title.style.cssText = `
                font-size: 16px;
                font-weight: bold;
                margin-bottom: 12px;
                text-align: center;
                color: #D4A574;
                text-shadow: 0 0 10px rgba(212, 165, 116, 0.5);
                border-bottom: 2px solid #8B6914;
                padding-bottom: 8px;
            `;
            this.container.appendChild(title);

            // Create command list container
            this.commandListContainer = document.createElement('div');
            this.commandListContainer.id = 'command-list';
            this.commandListContainer.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 8px;
            `;
            this.container.appendChild(this.commandListContainer);

            if (this.overlayManager) {
                this.overlayManager.register('command-display', this.container, {
                    zIndex: 2000,
                    position: { top: 70, right: 20 }
                });
            } else {
                document.body.appendChild(this.container);
            }

            // Add custom scrollbar styling
            this.addScrollbarStyles();

            console.log('CommandDisplay UI created');

        } catch (error) {
            console.error('Failed to create CommandDisplay UI:', error);
            handleError(error, 'CommandDisplay.createUI');
        }
    }

    /**
     * Add custom scrollbar styles for steampunk theme
     */
    addScrollbarStyles() {
        // Check if styles already added
        if (document.getElementById('command-display-scrollbar-styles')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'command-display-scrollbar-styles';
        style.textContent = `
            /* Webkit browsers (Chrome, Edge, Safari) */
            #command-display-container::-webkit-scrollbar {
                width: 12px;
            }

            #command-display-container::-webkit-scrollbar-track {
                background: rgba(20, 15, 10, 0.5);
                border-radius: 6px;
                border: 1px solid #5C4C2A;
            }

            #command-display-container::-webkit-scrollbar-thumb {
                background: linear-gradient(180deg, #D4A574 0%, #8B6914 100%);
                border-radius: 6px;
                border: 1px solid #5C4C2A;
                box-shadow: inset 0 0 6px rgba(212, 165, 116, 0.3);
            }

            #command-display-container::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(180deg, #E5C07B 0%, #A07C1E 100%);
                box-shadow: inset 0 0 8px rgba(212, 165, 116, 0.5);
            }

            #command-display-container::-webkit-scrollbar-thumb:active {
                background: linear-gradient(180deg, #F0D18F 0%, #B38A28 100%);
            }

            /* Firefox */
            #command-display-container {
                scrollbar-width: thin;
                scrollbar-color: #8B6914 rgba(20, 15, 10, 0.5);
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        try {
            // Listen for voice commands
            this.scene.events.on('voice:command-heard', this._handlers.voiceCommandHeard);

            // Listen for voice errors (low confidence)
            this.scene.events.on('voice:error', this._handlers.voiceError);

            // Listen for typed commands
            this.scene.events.on('command:typed', this._handlers.commandTyped);

            // Listen for command sent (transition to processing)
            this.scene.events.on('command:sent', this._handlers.commandSent);

            // Listen for processing complete (transition to executed)
            this.scene.events.on('agentcore:processing-complete', this._handlers.processingComplete);

            // Listen for response received (successful execution)
            this.scene.events.on('agentcore:response-received', this._handlers.responseReceived);

            // Listen for errors
            this.scene.events.on('agentcore:error', this._handlers.agentcoreError);

            console.log('CommandDisplay event listeners setup');

        } catch (error) {
            console.error('Failed to setup CommandDisplay event listeners:', error);
            handleError(error, 'CommandDisplay.setupEventListeners');
        }
    }

    /**
     * Add command to history
     * @param {string} text - Command text
     * @param {string} status - Command status (received, processing, executed, error)
     * @param {string} source - Command source (voice, typed)
     * @param {Object} metadata - Additional metadata (confidence, etc.)
     */
    addCommand(text, status = 'received', source = 'typed', metadata = {}) {
        try {
            const command = {
                text: text,
                status: status,
                timestamp: this.scene.time.now,
                source: source,
                metadata: metadata
            };

            this.commandHistory.unshift(command); // Add to front

            // Limit history size (Story 2.5: max 5 commands)
            if (this.commandHistory.length > this.maxHistoryItems) {
                this.commandHistory.pop();
            }

            this.syncStateCommandHistory(command);
            this.renderCommandList();

            console.log(`Command added to display: "${text}" [${status}] (${source})`);

            // Emit status update event
            this.scene.events.emit('command:status-update', {
                type: 'command:status-update',
                data: { command, status },
                timestamp: this.scene.time.now
            });

        } catch (error) {
            console.error('Failed to add command:', error);
            handleError(error, 'CommandDisplay.addCommand');
        }
    }

    /**
     * Update status of latest command
     * @param {string} newStatus - New status (processing, executed, error)
     * @param {string} message - Optional error message
     */
    updateLatestCommandStatus(newStatus, message = '') {
        try {
            if (this.commandHistory.length === 0) return;

            this.commandHistory[0].status = newStatus;
            if (message) {
                this.commandHistory[0].message = message;
            }
            this.syncStateCommandStatus(newStatus, message);
            this.renderCommandList();

            console.log(`Latest command status updated to: ${newStatus}`);

            // Emit status update event
            this.scene.events.emit('command:status-update', {
                type: 'command:status-update',
                data: { command: this.commandHistory[0], status: newStatus },
                timestamp: this.scene.time.now
            });

        } catch (error) {
            console.error('Failed to update command status:', error);
            handleError(error, 'CommandDisplay.updateLatestCommandStatus');
        }
    }

    /**
     * Render command list
     */
    renderCommandList() {
        try {
            // Clear current list
            this.commandListContainer.innerHTML = '';

            // Render each command
            this.commandHistory.forEach((command, index) => {
                const commandItem = this.createCommandItem(command, index === 0);
                this.commandListContainer.appendChild(commandItem);
            });

        } catch (error) {
            console.error('Failed to render command list:', error);
            handleError(error, 'CommandDisplay.renderCommandList');
        }
    }

    /**
     * Create command item element
     * @param {Object} command - Command object
     * @param {boolean} isLatest - Is this the latest command?
     * @returns {HTMLElement} Command item element
     */
    createCommandItem(command, isLatest) {
        const item = document.createElement('div');
        item.style.cssText = `
            background: rgba(30, 25, 15, 0.8);
            border-left: 4px solid ${this.getStatusColor(command.status)};
            padding: 10px;
            border-radius: 6px;
            font-size: 13px;
            opacity: ${isLatest ? '1.0' : '0.7'};
            transition: opacity 0.3s ease;
        `;

        // Command text
        const textDiv = document.createElement('div');
        textDiv.textContent = `"${command.text}"`;
        textDiv.style.cssText = `
            color: #E5C07B;
            margin-bottom: 6px;
            font-weight: ${isLatest ? 'bold' : 'normal'};
        `;
        item.appendChild(textDiv);

        // Status and source row
        const statusDiv = document.createElement('div');
        statusDiv.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 11px;
            color: #A89968;
            gap: 8px;
        `;

        // Left side: status
        const statusSpan = document.createElement('span');
        statusSpan.textContent = this.getStatusLabel(command.status);
        statusSpan.style.color = this.getStatusColor(command.status);
        statusDiv.appendChild(statusSpan);

        // Right side: source and confidence
        const rightSpan = document.createElement('span');
        rightSpan.style.cssText = `
            display: flex;
            align-items: center;
            gap: 6px;
        `;

        // Show confidence for voice commands
        if (command.source === 'voice' && command.metadata?.confidence !== undefined) {
            const confidenceSpan = document.createElement('span');
            const confidence = (command.metadata.confidence * 100).toFixed(0);
            const confidenceColor = command.status === 'error' ? '#E06C75' :
                                   command.metadata.confidence >= 0.8 ? '#98C379' :
                                   command.metadata.confidence >= 0.6 ? '#E5C07B' : '#E06C75';
            confidenceSpan.textContent = `${confidence}%`;
            confidenceSpan.style.cssText = `
                color: ${confidenceColor};
                font-weight: bold;
            `;
            rightSpan.appendChild(confidenceSpan);
        }

        const sourceSpan = document.createElement('span');
        sourceSpan.textContent = `[${command.source}]`;
        rightSpan.appendChild(sourceSpan);

        statusDiv.appendChild(rightSpan);

        item.appendChild(statusDiv);

        if (command.result) {
            const resultDiv = document.createElement('div');
            resultDiv.textContent = command.result;
            resultDiv.style.cssText = `
                margin-top: 6px;
                padding: 6px 8px;
                background: rgba(20, 80, 20, 0.9);
                color: #90EE90;
                border: 1px solid #228B22;
                border-radius: 4px;
                font-size: 12px;
                white-space: pre-wrap;
            `;
            item.appendChild(resultDiv);
        }

        return item;
    }

    /**
     * Attach execution result text to the latest command
     * @param {string} resultText - Result/response text
     */
    setLatestCommandResult(resultText) {
        try {
            if (!resultText || this.commandHistory.length === 0) return;
            this.commandHistory[0].result = resultText;
            this.syncStateCommandResult(resultText);
            this.renderCommandList();
        } catch (error) {
            console.error('Failed to set command result:', error);
            handleError(error, 'CommandDisplay.setLatestCommandResult');
        }
    }

    /**
     * Sync command history to StateService
     * @param {Object} command - Latest command to sync
     */
    syncStateCommandHistory(command) {
        if (!this.stateService) return;

        const currentVoiceState = this.stateService.getState().voice;
        const history = Array.isArray(currentVoiceState.commandHistory)
            ? [...currentVoiceState.commandHistory]
            : [];

        const lastEntry = history[history.length - 1];
        if (lastEntry && lastEntry.text === command.text && lastEntry.source === command.source) {
            history[history.length - 1] = {
                ...lastEntry,
                status: command.status,
                metadata: command.metadata
            };
        } else {
            history.push({
                text: command.text,
                status: command.status,
                timestamp: command.timestamp,
                source: command.source,
                metadata: command.metadata
            });
        }

        this.stateService.updateState({
            voice: {
                ...currentVoiceState,
                commandHistory: history
            }
        });
    }

    /**
     * Sync latest command status to StateService
     * @param {string} status - New status
     * @param {string} message - Optional error message
     */
    syncStateCommandStatus(status, message = '') {
        if (!this.stateService) return;

        const currentVoiceState = this.stateService.getState().voice;
        const history = Array.isArray(currentVoiceState.commandHistory)
            ? [...currentVoiceState.commandHistory]
            : [];
        if (history.length === 0) return;

        const last = history[history.length - 1];
        history[history.length - 1] = {
            ...last,
            status,
            message: message || last.message
        };

        this.stateService.updateState({
            voice: {
                ...currentVoiceState,
                commandHistory: history
            }
        });
    }

    /**
     * Sync latest command result to StateService
     * @param {string} resultText - Result/response text
     */
    syncStateCommandResult(resultText) {
        if (!this.stateService) return;

        const currentVoiceState = this.stateService.getState().voice;
        const history = Array.isArray(currentVoiceState.commandHistory)
            ? [...currentVoiceState.commandHistory]
            : [];
        if (history.length === 0) return;

        const last = history[history.length - 1];
        history[history.length - 1] = {
            ...last,
            result: resultText
        };

        this.stateService.updateState({
            voice: {
                ...currentVoiceState,
                commandHistory: history
            }
        });
    }

    /**
     * Get status color
     * @param {string} status - Command status
     * @returns {string} CSS color
     */
    getStatusColor(status) {
        const colors = {
            received: '#61AFEF',    // Blue
            processing: '#E5C07B',  // Gold
            executed: '#98C379',    // Green
            error: '#E06C75'        // Red
        };
        return colors[status] || '#A89968';
    }

    /**
     * Get status label
     * @param {string} status - Command status
     * @returns {string} Status label
     */
    getStatusLabel(status) {
        const labels = {
            received: '● Received',
            processing: '⟳ Processing...',
            executed: '✓ Executed',
            error: '✗ Error'
        };
        return labels[status] || status;
    }

    /**
     * Clear command history
     */
    clearHistory() {
        this.commandHistory = [];
        this.renderCommandList();
        console.log('Command history cleared');
    }

    /**
     * Show display
     */
    show() {
        if (this.container) {
            this.container.style.opacity = '1';
            this.container.style.transform = 'translateY(0)';
        }
    }

    /**
     * Hide display
     */
    hide() {
        if (this.container) {
            this.container.style.opacity = '0';
            this.container.style.transform = 'translateY(-20px)';
        }
    }

    /**
     * Cleanup
     */
    destroy() {
        // Unsubscribe from scene events first
        if (this.scene?.events && this._handlers) {
            this.scene.events.off('voice:command-heard', this._handlers.voiceCommandHeard);
            this.scene.events.off('voice:error', this._handlers.voiceError);
            this.scene.events.off('command:typed', this._handlers.commandTyped);
            this.scene.events.off('command:sent', this._handlers.commandSent);
            this.scene.events.off('agentcore:processing-complete', this._handlers.processingComplete);
            this.scene.events.off('agentcore:response-received', this._handlers.responseReceived);
            this.scene.events.off('agentcore:error', this._handlers.agentcoreError);
        }

        if (this.overlayManager) {
            this.overlayManager.unregister('command-display');
        } else if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        this.commandHistory = [];
        this.scene = null;
        this.stateService = null;
        this.overlayManager = null;
        this._handlers = null;
        console.log('CommandDisplay destroyed');
    }
}
