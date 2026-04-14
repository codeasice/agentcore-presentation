/**
 * GameControlBridge - Translates AgentCore tool outputs to Phaser game actions
 *
 * Bridges AI agent (AgentCore) tool calls and game world (Phaser).
 * Only handles structured tool outputs — the agent decides all actions.
 *
 * Pattern: Bridge/Translator (NOT a Service)
 * Lifecycle: Singleton (one instance per game)
 * Created: main.js
 * Initialized: When WorkshopScene is ready
 */

import { handleError } from '../utils/errorHandler.js';

export class GameControlBridge {
    /**
     * @param {Phaser.Game} game - Phaser game instance
     */
    constructor(game) {
        this.game = game;
        this.scene = null;
        this.listenersBound = false;
        this.boundHandlers = null;

        console.log('GameControlBridge initialized');
    }

    /**
     * Initialize bridge with scene
     * @param {Phaser.Scene} scene - Active scene
     */
    initialize(scene) {
        if (this.scene && this.listenersBound) {
            this.teardownEventListeners();
        }

        this.scene = scene;
        this.setupEventListeners();
        console.log('GameControlBridge connected to scene:', scene.scene.key);
    }

    setupEventListeners() {
        if (!this.scene) {
            console.warn('GameControlBridge: Scene not set - cannot setup event listeners');
            return;
        }

        this.boundHandlers = {
            onToolOutput: (payload) => {
                this.handleToolOutput(payload.data);
            },
        };

        this.scene.events.on('agentcore:tool-output', this.boundHandlers.onToolOutput);

        console.log('GameControlBridge event listeners setup');
        this.listenersBound = true;
    }

    /**
     * Handle tool output from AgentCore
     * @param {Object} toolOutput - Tool output data
     */
    handleToolOutput(toolOutput) {
        try {
            const { toolName, parameters, result } = toolOutput;

            console.log(`GameControlBridge handling tool: ${toolName}`, parameters);

            switch (toolName) {
                case 'move_character':
                    this.handleMoveCharacterTool(parameters, result);
                    break;

                case 'perform_gesture':
                    this.handlePerformGestureTool(parameters, result);
                    break;

                case 'interact_object':
                    this.handleInteractObjectTool(parameters, result);
                    break;

                default:
                    console.warn(`Unknown tool: ${toolName}`);
                    break;
            }

        } catch (error) {
            console.error('Failed to handle tool output:', error);
            handleError(error, 'GameControlBridge.handleToolOutput');
        }
    }

    handleMoveCharacterTool(parameters, result) {
        try {
            const { direction } = parameters;
            console.log(`Move character tool: direction=${direction}`);
            this.requestAction('move', { direction: direction || 'right' });
        } catch (error) {
            console.error('Failed to handle move_character tool:', error);
            handleError(error, 'GameControlBridge.handleMoveCharacterTool');
        }
    }

    handlePerformGestureTool(parameters, result) {
        try {
            const { gestureType } = parameters;
            console.log(`Perform gesture tool: ${gestureType}`);
            this.requestAction('gesture', { gestureType: gestureType || 'wave' });
        } catch (error) {
            console.error('Failed to handle perform_gesture tool:', error);
            handleError(error, 'GameControlBridge.handlePerformGestureTool');
        }
    }

    handleInteractObjectTool(parameters, result) {
        try {
            const { objectId, actionType } = parameters;
            console.log(`Interact object tool: ${objectId}, action=${actionType}`);
            this.requestAction('interact', { objectId, actionType });
        } catch (error) {
            console.error('Failed to handle interact_object tool:', error);
            handleError(error, 'GameControlBridge.handleInteractObjectTool');
        }
    }

    teardownEventListeners() {
        if (!this.scene || !this.boundHandlers) {
            return;
        }

        this.scene.events.off('agentcore:tool-output', this.boundHandlers.onToolOutput);
        this.boundHandlers = null;
        this.listenersBound = false;
    }

    /**
     * @param {string} actionType - Type of action (move, gesture, idle, interact)
     * @param {Object} actionData - Action-specific data
     */
    requestAction(actionType, actionData) {
        try {
            if (!this.scene) {
                console.warn('GameControlBridge: Scene not set - cannot request action');
                return;
            }

            console.log(`GameControlBridge requesting action: ${actionType}`, actionData);

            this.scene.events.emit('game:action-requested', {
                type: 'game:action-requested',
                data: { actionType, actionData },
                timestamp: this.scene.time.now
            });

        } catch (error) {
            console.error('Failed to request action:', error);
            handleError(error, 'GameControlBridge.requestAction');
        }
    }

    destroy() {
        if (this.scene && this.listenersBound) {
            this.teardownEventListeners();
        }
        this.scene = null;
        this.game = null;
        console.log('GameControlBridge destroyed');
    }
}
