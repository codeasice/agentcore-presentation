const deepFreeze = (value) => {
    if (!value || typeof value !== 'object') {
        return value;
    }

    Object.freeze(value);

    Object.getOwnPropertyNames(value).forEach((key) => {
        const child = value[key];
        if (child && typeof child === 'object' && !Object.isFrozen(child)) {
            deepFreeze(child);
        }
    });

    return value;
};

const initialState = {
    agentCore: {
        isConnected: false,
        sessionId: null,
        runtimeSessionId: null,
        runtimeStatus: 'idle',
        gatewayStatus: 'idle',
        lastResponse: null,
        componentsEnabled: {
            runtime: false,
            identity: false,
            gateway: false,
            guardrails: false,
            memory: false,
            observability: false,
            browser: false
        },
        policiesConfig: {},
        error: null,
        gatewayActivatedAt: null
    },
    voice: {
        listening: false,
        lastCommand: null,
        commandHistory: [],
        typedFallbackActive: false,
        error: null
    },
    character: {
        x: 400,                      // Character X position (center of workshop)
        y: 500,                      // Character Y position (ground level)
        facing: 'right',             // 'left' or 'right'
        currentAnimation: 'idle',    // Current animation name
        isMoving: false,
        target: null,                // Target position { x, y } for movement
        scale: 1.0                   // Character scale (for size adjustments)
    },
    agentResponse: {
        text: null,                  // Response text from agent
        timestamp: null,             // When response received
        speaking: false,             // Currently speaking response
        processing: false,           // Currently processing command
        processingStartTime: null,   // When processing started
        error: null
    },
    robots: {},
    agentPrimer: {
        currentComponentIndex: 0     // Current component in Agent Primer scene (0-8)
    },
    presentation: {},
    errors: []
};

const sharedState = {
    current: deepFreeze(initialState)
};

const stateStore = new WeakMap();

/**
 * StateService
 * Centralized service for managing application state
 * Provides immutable state updates and Phaser event emission
 */
export class StateService {
    /**
     * Create a new StateService instance
     * @param {Phaser.Scene} scene - Phaser scene instance for event emission
     */
    constructor(scene) {
        this.scene = scene;

        // Store shared state container in WeakMap to prevent external access
        stateStore.set(this, sharedState);
    }

    /**
     * Get a deep copy of the current state
     * Prevents direct mutation of internal state
     * @returns {Object} Deep copy of current state object
     */
    getState() {
        const container = stateStore.get(this) || sharedState;
        const currentState = container.current;

        // Use structuredClone() for deep copy (modern browsers)
        // Fallback to JSON.parse(JSON.stringify()) if structuredClone not available
        if (typeof structuredClone !== 'undefined') {
            return deepFreeze(structuredClone(currentState));
        } else {
            return deepFreeze(JSON.parse(JSON.stringify(currentState)));
        }
    }

    /**
     * Update state with new values (immutable update)
     * Creates a new state object and emits Phaser event
     * @param {Object} updates - Partial state object with updates to merge
     * @returns {Object} New state object after merge
     */
    updateState(updates) {
        const container = stateStore.get(this) || sharedState;
        const currentState = container.current;
        const safeUpdates = updates && typeof updates === 'object' ? updates : {};

        // Create new state object with updates merged (immutable update)
        const newState = {
            ...currentState,
            ...safeUpdates,
            // Deep merge nested objects if needed
            agentCore: { ...currentState.agentCore, ...(safeUpdates.agentCore || {}) },
            voice: { ...currentState.voice, ...(safeUpdates.voice || {}) },
            character: { ...currentState.character, ...(safeUpdates.character || {}) },
            agentResponse: { ...currentState.agentResponse, ...(safeUpdates.agentResponse || {}) },
            robots: { ...currentState.robots, ...(safeUpdates.robots || {}) },
            agentPrimer: { ...currentState.agentPrimer, ...(safeUpdates.agentPrimer || {}) },
            presentation: { ...currentState.presentation, ...(safeUpdates.presentation || {}) },
            errors: Array.isArray(safeUpdates.errors) ? safeUpdates.errors : currentState.errors
        };

        // Update shared state
        container.current = deepFreeze(newState);

        const safeState = this.getState();
        const timestamp = this.scene && this.scene.time ? this.scene.time.now : 0;
        const eventPayload = {
            type: 'state:updated',
            data: safeState,
            timestamp: timestamp
        };

        if (this.scene && this.scene.events) {
            this.scene.events.emit('state:updated', eventPayload);
        }

        return safeState;
    }
}
