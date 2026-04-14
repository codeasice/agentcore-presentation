import Phaser from 'phaser';
import { handleError } from '../utils/errorHandler.js';

/**
 * AgentCoreService
 * Service for connecting to and managing AgentCore runtime connections
 * Communicates with FastAPI backend for secure AWS integration
 */
export class AgentCoreService {
    /**
     * Create a new AgentCoreService instance
     * @param {Phaser.Scene} scene - Phaser scene instance for event emission
     * @param {StateService} stateService - StateService instance for state management
     * @param {string|null} backendUrl - Backend API URL
     * @param {ConfigManager|null} configManager - Optional ConfigManager for service configs
     */
    constructor(scene, stateService, backendUrl = null, configManager = null) {
        this.scene = scene;
        this.stateService = stateService;
        this.backendUrl = backendUrl;
        this.configManager = configManager;
        this.ws = null;
        this.isConnected = false;
        this.runtimeSessionId = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 1000; // Start with 1 second
        this.maxReconnectDelay = 30000;
        this.reconnectEnabled = true;
        this.configLoaded = false;
        this.config = null;
        this.connectionTimeoutMs = 5000;
        this.requestTimeoutMs = 30000;
        this.httpsRequired = true;
        this.wsPath = '/ws';
        this.presenterId = null;
        this.tokenRefreshBufferMs = 60000;
        this.authRefreshTimeoutId = null;
    }

    /**
     * Connect to AgentCore runtime via backend
     * @returns {Promise<void>}
     */
    async connect() {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();

            const connectionPromise = this.attemptConnection();
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => {
                    reject(new Error(`Connection timeout after ${this.connectionTimeoutMs}ms (NFR13)`));
                }, this.connectionTimeoutMs);
            });

            // Race between connection and timeout
            await Promise.race([connectionPromise, timeoutPromise]);

            // Connection successful
            this.isConnected = true;

            // Update connection state in StateService
            this.stateService.updateState({
                agentCore: {
                    ...this.stateService.getState().agentCore,
                    isConnected: true,
                    connectionTime: this.getTimestamp()
                }
            });

            // Emit connected event
            const timestamp = this.getTimestamp();
            this.scene.events.emit('agentcore:connected', {
                type: 'agentcore:connected',
                data: {
                    connected: true,
                    timestamp: timestamp
                },
                timestamp: timestamp
            });

            // Reset reconnect attempts on successful connection
            this.reconnectAttempts = 0;
            this.reconnectDelay = 1000;

            // Connect WebSocket for real-time updates
            await this.connectWebSocket();

        } catch (error) {
            handleError(error, 'AgentCoreService.connect', this.scene);

            // Update error state in StateService
            const currentState = this.stateService.getState();
            const errors = [...(currentState.errors || []), {
                type: 'connection-error',
                message: error.message,
                timestamp: this.getTimestamp()
            }];

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    isConnected: false,
                    lastError: error.message
                },
                errors: errors
            });

            // Emit error event
            const timestamp = this.getTimestamp();
            this.scene.events.emit('agentcore:error', {
                type: 'agentcore:error',
                data: {
                    error: error.message,
                    timestamp: timestamp
                },
                timestamp: timestamp
            });

            // Attempt reconnection with exponential backoff
            await this.handleReconnection(error);

            throw error;
        }
    }

    /**
     * Attempt actual connection to backend
     * @returns {Promise<void>}
     */
    async attemptConnection() {
        try {
            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/connect`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            }, this.requestTimeoutMs);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ detail: response.statusText }));
                throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            this.runtimeSessionId = data.session_id;

            // Update state with session ID
            this.stateService.updateState({
                agentCore: {
                    ...this.stateService.getState().agentCore,
                    runtimeSessionId: this.runtimeSessionId,
                    sessionId: this.runtimeSessionId,
                    sessionCreated: this.getTimestamp()
                }
            });

            // Emit session created event
            const timestamp = this.getTimestamp();
            this.scene.events.emit('agentcore:session-created', {
                type: 'agentcore:session-created',
                data: {
                    runtimeSessionId: this.runtimeSessionId,
                    timestamp: timestamp
                },
                timestamp: timestamp
            });

        } catch (error) {
            handleError(error, 'AgentCoreService.attemptConnection', this.scene);
            throw error;
        }
    }

    /**
     * Connect WebSocket for real-time communication
     * @returns {Promise<void>}
     */
    async connectWebSocket() {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();
            const wsUrl = this.getWebSocketUrl();
            this.ws = new WebSocket(`${wsUrl}${this.wsPath}`);

            this.ws.onopen = () => {
                // WebSocket connected
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.handleWebSocketMessage(data);
                } catch (error) {
                    handleError(error, 'AgentCoreService.handleWebSocketMessage', this.scene);
                }
            };

            this.ws.onerror = (error) => {
                handleError(error, 'AgentCoreService.webSocketError', this.scene);
            };

            this.ws.onclose = () => {
                // Attempt to reconnect
                setTimeout(() => {
                    if (this.isConnected) {
                        this.connectWebSocket();
                    }
                }, 5000);
            };

        } catch (error) {
            handleError(error, 'AgentCoreService.connectWebSocket', this.scene);
            // Non-fatal - continue without WebSocket
        }
    }

    /**
     * Handle WebSocket messages from backend
     * @param {Object} data - Message data
     */
    handleWebSocketMessage(data) {
        if (data.type === 'state_update') {
            // Update frontend state from backend
            this.stateService.updateState(data.data);
        } else if (data.type === 'connected') {
            // Connected message (no-op)
        } else if (data.type === 'error') {
            handleError(new Error(data.message), 'AgentCoreService.webSocketMessage', this.scene);
        } else if (data.type === 'game:action') {
            this.scene.events.emit('game:action-requested', {
                type: 'game:action-requested',
                userId: data.userId || 'default',
                data: { actionType: data.actionType, actionData: data.actionData || {} },
                timestamp: this.getTimestamp(),
            });
        } else if (data.type === 'presence:update') {
            this.scene.events.emit('presence:update', {
                type: 'presence:update',
                data: { users: data.users || [] },
                timestamp: this.getTimestamp(),
            });
        } else if (
            data.type === 'agent_response'
            || data.type === 'response'
            || data.type === 'agentcore:response-received'
            || data.event === 'agentcore:response-received'
        ) {
            const responseText = data.response || data.text || data.data?.response || data.data?.text;
            if (responseText) {
                const timestamp = this.getTimestamp();
                this.scene.events.emit('agentcore:response-received', {
                    type: 'agentcore:response-received',
                    data: { response: responseText },
                    timestamp
                });
            }
        }
    }

    /**
     * Authenticate with AgentCore Identity component via backend
     * @returns {Promise<void>}
     */
    async authenticate() {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();
            if (!this.isConnected) {
                throw new Error('Must be connected before authenticating');
            }

            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/authenticate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    presenter_id: this.presenterId
                })
            }, this.requestTimeoutMs);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ detail: response.statusText }));
                throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            // Update authentication state in StateService
            this.stateService.updateState({
                agentCore: {
                    ...this.stateService.getState().agentCore,
                    authenticated: true,
                    authenticationTime: this.getTimestamp(),
                    tokenExpiresAt: data.token_expires_at,
                    presenterId: data.presenter_id || this.presenterId
                }
            });

            this.scheduleTokenRefresh(data.token_expires_at);

        } catch (error) {
            handleError(error, 'AgentCoreService.authenticate', this.scene);

            // Update error state
            const currentState = this.stateService.getState();
            const errors = [...(currentState.errors || []), {
                type: 'authentication-error',
                message: error.message,
                timestamp: this.getTimestamp()
            }];

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    authenticated: false
                },
                errors: errors
            });

            // Emit error event
            const timestamp = this.getTimestamp();
            this.scene.events.emit('agentcore:error', {
                type: 'agentcore:error',
                data: {
                    error: `Authentication failed: ${error.message}`,
                    timestamp: timestamp
                },
                timestamp: timestamp
            });

            throw error;
        }
    }

    /**
     * Refresh authentication token if expiring
     * @returns {Promise<void>}
     */
    async refreshToken() {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();
            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    presenter_id: this.presenterId
                })
            }, this.requestTimeoutMs);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ detail: response.statusText }));
                throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            this.stateService.updateState({
                agentCore: {
                    ...this.stateService.getState().agentCore,
                    authenticated: true,
                    authenticationTime: this.getTimestamp(),
                    tokenExpiresAt: data.token_expires_at,
                    presenterId: data.presenter_id || this.presenterId
                }
            });

            this.scheduleTokenRefresh(data.token_expires_at);
        } catch (error) {
            handleError(error, 'AgentCoreService.refreshToken', this.scene);
        }
    }

    /**
     * Get current connection state from backend
     * @returns {Promise<Object>}
     */
    async getConnectionState() {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();
            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/state`, {}, this.requestTimeoutMs);

            if (!response.ok) {
                throw new Error(`Failed to get state: ${response.statusText}`);
            }

            const data = await response.json();

            // Update local state from backend
            this.stateService.updateState({
                agentCore: data.agentCore || {}
            });

            return data;

        } catch (error) {
            handleError(error, 'AgentCoreService.getConnectionState', this.scene);
            // Return local state as fallback
            return {
                agentCore: this.stateService.getState().agentCore || {}
            };
        }
    }

    /**
     * Handle reconnection with exponential backoff (NFR16)
     * @param {Error} error - Connection error
     * @returns {Promise<void>}
     */
    async handleReconnection(error) {
        if (!this.reconnectEnabled) {
            handleError(new Error('Reconnection disabled'), 'AgentCoreService.handleReconnection', this.scene);
            return;
        }
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            handleError(new Error('Max reconnection attempts reached'), 'AgentCoreService.handleReconnection', this.scene);
            return;
        }

        this.reconnectAttempts++;

        // Exponential backoff: delay = baseDelay * 2^(attempts-1)
        const exponentialDelay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
        const delay = Math.min(exponentialDelay, this.maxReconnectDelay);

        // Backoff logging handled via error handler

        // Wait for backoff delay
        await new Promise(resolve => setTimeout(resolve, delay));

        // Attempt reconnection
        try {
            await this.reconnect();
        } catch (reconnectError) {
            // Reconnection failed, will be handled by reconnect() method
            handleError(reconnectError, 'AgentCoreService.handleReconnection', this.scene);
        }
    }

    /**
     * Reconnect to AgentCore with session restoration
     * Enhanced version that attempts to restore previous session before creating new connection
     * @returns {Promise<boolean>} True if reconnection successful
     */
    async reconnect() {
        try {
            const currentState = this.stateService.getState().agentCore;
            const previousSessionId = currentState.sessionId || this.runtimeSessionId;

            // Attempt to restore previous session if available
            if (previousSessionId) {
                console.log(`Attempting to restore session: ${previousSessionId}`);
                const restored = await this.restoreSession(previousSessionId);

                if (restored) {
                    console.log('Session restored successfully');
                    return true;
                }
            }

            // Fall back to new connection if session restore fails
            console.log('Creating new connection...');
            await this.connect();
            return true;

        } catch (error) {
            handleError(error, 'AgentCoreService.reconnect', this.scene);

            const currentState = this.stateService.getState();
            const errors = [...(currentState.errors || []), {
                type: 'reconnection-error',
                message: `Reconnection failed: ${error.message}`,
                timestamp: this.getTimestamp()
            }];

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    error: error.message
                },
                errors: errors
            });

            // Continue exponential backoff
            return false;
        }
    }

    /**
     * Get current session ID
     * @returns {string|null} Runtime session ID
     */
    getSessionId() {
        return this.runtimeSessionId;
    }

    /**
     * Get current session state
     * @returns {Object} Session state including runtimeSessionId
     */
    getSessionState() {
        const state = this.stateService.getState().agentCore;
        return {
            sessionId: state.runtimeSessionId || state.sessionId || this.runtimeSessionId,
            connected: state.isConnected || this.isConnected,
            runtimeStatus: state.runtimeStatus || 'idle',
            timestamp: this.getTimestamp()
        };
    }

    /**
     * Restore session state after reconnection
     * @param {string} sessionId - runtimeSessionId to restore
     * @returns {Promise<boolean>} True if session restored successfully
     */
    async restoreSession(sessionId) {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();

            // Call backend to validate and restore session
            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/session/${sessionId}/restore`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            }, this.requestTimeoutMs);

            if (!response.ok) {
                throw new Error(`Session restore failed: ${response.status}`);
            }

            const data = await response.json();

            // Update StateService with restored session
            this.stateService.updateState({
                agentCore: {
                    ...this.stateService.getState().agentCore,
                    sessionId: data.sessionId || data.session_id,
                    runtimeSessionId: data.sessionId || data.session_id,
                    isConnected: true,
                    runtimeStatus: data.status || 'active'
                }
            });

            this.runtimeSessionId = data.sessionId || data.session_id;
            this.isConnected = true;

            this.scene.events.emit('agentcore:session-restored', {
                type: 'agentcore:session-restored',
                data: { sessionId: this.runtimeSessionId },
                timestamp: this.getTimestamp()
            });

            return true;
        } catch (error) {
            handleError(error, 'AgentCoreService.restoreSession', this.scene);

            const currentState = this.stateService.getState();
            const errors = [...(currentState.errors || []), {
                type: 'session-restore-error',
                message: `Session restore failed: ${error.message}`,
                timestamp: this.getTimestamp()
            }];

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    error: error.message
                },
                errors: errors
            });

            return false;
        }
    }

    /**
     * Get connection state from StateService
     * Makes connection state available to all components
     * @returns {Object} Connection state from StateService
     */
    getConnectionStateSync() {
        const state = this.stateService.getState();
        return state.agentCore || {};
    }

    /**
     * Enable specific AgentCore component programmatically
     * @param {string} componentName - Component to enable (runtime, identity, gateway, guardrails, memory, observability, browser)
     * @returns {Promise<boolean>} True if component enabled successfully
     */
    async enableComponent(componentName) {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();

            // Validate component name
            const validComponents = ['runtime', 'identity', 'gateway', 'guardrails', 'memory', 'observability', 'browser'];
            if (!validComponents.includes(componentName)) {
                throw new Error(`Invalid component name: ${componentName}`);
            }

            // Call backend to enable component
            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/components/${componentName}/enable`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.stateService.getState().agentCore.sessionId || this.runtimeSessionId })
            }, this.requestTimeoutMs);

            if (!response.ok) {
                throw new Error(`Component enable failed: ${response.status}`);
            }

            // Update StateService
            const currentState = this.stateService.getState();
            const componentsEnabled = {
                ...(currentState.agentCore.componentsEnabled || {}),
                [componentName]: true
            };

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    componentsEnabled
                }
            });

            // Emit event
            this.scene.events.emit('agentcore:component-enabled', {
                type: 'agentcore:component-enabled',
                data: { component: componentName },
                timestamp: this.getTimestamp()
            });

            return true;
        } catch (error) {
            handleError(error, `AgentCoreService.enableComponent(${componentName})`, this.scene);

            const currentState = this.stateService.getState();
            const errors = [...(currentState.errors || []), {
                type: 'component-enable-error',
                message: `Component enable failed: ${error.message}`,
                timestamp: this.getTimestamp()
            }];

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    error: error.message
                },
                errors: errors
            });

            return false;
        }
    }

    /**
     * Disable specific AgentCore component programmatically
     * @param {string} componentName - Component to disable
     * @returns {Promise<boolean>} True if component disabled successfully
     */
    async disableComponent(componentName) {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();

            const validComponents = ['runtime', 'identity', 'gateway', 'guardrails', 'memory', 'observability', 'browser'];
            if (!validComponents.includes(componentName)) {
                throw new Error(`Invalid component name: ${componentName}`);
            }

            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/components/${componentName}/disable`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.stateService.getState().agentCore.sessionId || this.runtimeSessionId })
            }, this.requestTimeoutMs);

            if (!response.ok) {
                throw new Error(`Component disable failed: ${response.status}`);
            }

            const currentState = this.stateService.getState();
            const componentsEnabled = {
                ...(currentState.agentCore.componentsEnabled || {}),
                [componentName]: false
            };

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    componentsEnabled
                }
            });

            this.scene.events.emit('agentcore:component-disabled', {
                type: 'agentcore:component-disabled',
                data: { component: componentName },
                timestamp: this.getTimestamp()
            });

            return true;
        } catch (error) {
            handleError(error, `AgentCoreService.disableComponent(${componentName})`, this.scene);

            const currentState = this.stateService.getState();
            const errors = [...(currentState.errors || []), {
                type: 'component-disable-error',
                message: `Component disable failed: ${error.message}`,
                timestamp: this.getTimestamp()
            }];

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    error: error.message
                },
                errors: errors
            });

            return false;
        }
    }

    /**
     * Get status of all AgentCore components
     * @returns {Object} Component enable/disable status
     */
    getComponentsStatus() {
        return this.stateService.getState().agentCore.componentsEnabled || {};
    }

    /**
     * Configure AgentCore policies and guardrails
     * @param {Object} policiesConfig - Policies configuration object
     * @returns {Promise<boolean>} True if policies configured successfully
     */
    async configurePolicies(policiesConfig) {
        try {
            await this.ensureConfigLoaded();
            this.ensureSecureBackendUrl();

            // Call backend to apply policies configuration
            const response = await this.fetchWithTimeout(`${this.backendUrl}/agentcore/policies/configure`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: this.stateService.getState().agentCore.sessionId || this.runtimeSessionId,
                    policies: policiesConfig
                })
            }, this.requestTimeoutMs);

            if (!response.ok) {
                throw new Error(`Policy configuration failed: ${response.status}`);
            }

            // Update StateService with policy configuration
            const currentState = this.stateService.getState();
            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    policiesConfig
                }
            });

            this.scene.events.emit('agentcore:policy-updated', {
                type: 'agentcore:policy-updated',
                data: { policies: policiesConfig },
                timestamp: this.getTimestamp()
            });

            return true;
        } catch (error) {
            handleError(error, 'AgentCoreService.configurePolicies', this.scene);

            const currentState = this.stateService.getState();
            const errors = [...(currentState.errors || []), {
                type: 'policy-config-error',
                message: `Policy configuration failed: ${error.message}`,
                timestamp: this.getTimestamp()
            }];

            this.stateService.updateState({
                agentCore: {
                    ...currentState.agentCore,
                    error: error.message
                },
                errors: errors
            });

            return false;
        }
    }

    /**
     * Get current policies configuration
     * @returns {Object} Current policies configuration
     */
    getPoliciesConfig() {
        return this.stateService.getState().agentCore.policiesConfig || {};
    }

    /**
     * Get readable configuration information for display
     * @returns {Object} Configuration information formatted for display
     */
    getConfigurationInfo() {
        const state = this.stateService.getState().agentCore;

        const configInfo = {
            connection: {
                status: (state.isConnected || this.isConnected) ? 'Connected' : 'Disconnected',
                sessionId: state.runtimeSessionId || state.sessionId || this.runtimeSessionId,
                backendUrl: this.backendUrl
            },
            components: state.componentsEnabled || {},
            policies: state.policiesConfig || {},
            runtime: {
                status: state.runtimeStatus || 'idle',
                lastResponse: state.lastResponse ? 'Available' : 'None'
            },
            errors: this.stateService.getState().errors || []
        };

        if (this.scene && this.scene.events) {
            this.scene.events.emit('agentcore:config-retrieved', {
                type: 'agentcore:config-retrieved',
                data: configInfo,
                timestamp: this.getTimestamp()
            });
        }

        return configInfo;
    }

    /**
     * Get configuration as formatted string for display
     * @returns {string} Configuration as formatted string
     */
    getConfigurationDisplay() {
        const config = this.getConfigurationInfo();

        const componentsDisplay = Object.keys(config.components).length > 0
            ? Object.entries(config.components)
                .map(([name, enabled]) => `  - ${name}: ${enabled ? 'Enabled' : 'Disabled'}`)
                .join('\n')
            : '  None';

        const policiesDisplay = Object.keys(config.policies).length > 0
            ? JSON.stringify(config.policies, null, 2)
            : '  None';

        return `
AgentCore Configuration:
-----------------------
Connection: ${config.connection.status}
Session ID: ${config.connection.sessionId || 'N/A'}
Backend URL: ${config.connection.backendUrl}

Enabled Components:
${componentsDisplay}

Policies Configuration:
${policiesDisplay}

Runtime Status: ${config.runtime.status}
        `.trim();
    }

    /**
     * Send command to AgentCore with tool support
     * @param {string} command - Command text
     * @param {string} source - Command source (voice, typed)
     * @param {number} confidence - Confidence score (0-1, default 1.0)
     * @returns {Promise<Object>} Response with tool outputs
     */
    async sendCommand(command, source = 'typed', confidence = 1.0) {
        try {
            console.log(`AgentCoreService sending command (${source}): "${command}"`);

            // Emit command sent event
            this.scene.events.emit('command:sent', {
                type: 'command:sent',
                data: { command, source, confidence, enableTools: true },
                timestamp: this.getTimestamp()
            });

            // Update state to processing
            this.stateService.updateState({
                agentResponse: {
                    ...this.stateService.getState().agentResponse,
                    processing: true,
                    processingStartTime: this.getTimestamp()
                }
            });

            // Send command to AgentCore backend
            const authHeader = window.authService?.getAuthHeader?.();
            const headers = {
                'Content-Type': 'application/json',
                'X-Session-ID': this.stateService.getState().agentCore.sessionId || this.runtimeSessionId,
            };
            if (authHeader) headers['Authorization'] = authHeader;

            const response = await this.fetchWithTimeout(`${this.backendUrl}/api/agentcore/command`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    command: command,
                    source: source,
                    enableTools: true,  // Enable tool execution
                    timestamp: this.getTimestamp()
                })
            }, this.requestTimeoutMs);

            if (!response.ok) {
                throw new Error(`AgentCore command failed: ${response.status}`);
            }

            const result = await response.json();

            // Process tool outputs if any
            if (result.toolOutputs && result.toolOutputs.length > 0) {
                this.processToolOutputs(result.toolOutputs);
            }

            // Emit policy denial events if any tool calls were blocked
            if (result.policyDenials && result.policyDenials.length > 0) {
                this.scene.events.emit('agentcore:policy-denial', {
                    type: 'agentcore:policy-denial',
                    data: { denials: result.policyDenials },
                    timestamp: this.getTimestamp(),
                });
            }

            // Update state with response
            this.stateService.updateState({
                agentResponse: {
                    ...this.stateService.getState().agentResponse,
                    text: result.response,
                    timestamp: this.getTimestamp(),
                    processing: false
                }
            });

            // Emit response received event
            this.scene.events.emit('agentcore:response-received', {
                type: 'agentcore:response-received',
                data: {
                    response: result.response,
                    command: command,
                    toolOutputs: result.toolOutputs || [],
                    policyDenials: result.policyDenials || [],
                },
                timestamp: this.getTimestamp()
            });

            return result;

        } catch (error) {
            console.error('Failed to send command:', error);
            handleError(error, 'AgentCoreService.sendCommand', this.scene);

            // Update state with error
            this.stateService.updateState({
                agentResponse: {
                    ...this.stateService.getState().agentResponse,
                    processing: false,
                    error: error.message
                }
            });

            // Emit error event
            this.scene.events.emit('agentcore:error', {
                type: 'agentcore:error',
                data: { error: error.message },
                timestamp: this.getTimestamp()
            });

            throw error;
        }
    }

    /**
     * Process tool outputs from AgentCore
     * @param {Array<Object>} toolOutputs - Array of tool outputs
     */
    processToolOutputs(toolOutputs) {
        try {
            if (!Array.isArray(toolOutputs)) {
                throw new Error('toolOutputs must be an array');
            }

            console.log(`Processing ${toolOutputs.length} tool outputs`);

            toolOutputs.forEach((toolOutput, index) => {
                const toolName = toolOutput?.toolName;
                const parameters = toolOutput?.parameters && typeof toolOutput.parameters === 'object'
                    ? toolOutput.parameters
                    : {};
                const result = toolOutput?.result && typeof toolOutput.result === 'object'
                    ? toolOutput.result
                    : {};

                if (!toolName || typeof toolName !== 'string') {
                    throw new Error(`Invalid tool output at index ${index}: missing toolName`);
                }

                console.log(`Tool ${index + 1}: ${toolName}`, toolOutput);

                // Emit tool invoked event
                this.scene.events.emit('agentcore:tool-invoked', {
                    type: 'agentcore:tool-invoked',
                    data: {
                        toolName,
                        parameters
                    },
                    timestamp: this.getTimestamp()
                });

                // Emit tool output event for GameControlBridge
                this.scene.events.emit('agentcore:tool-output', {
                    type: 'agentcore:tool-output',
                    data: {
                        toolName,
                        parameters,
                        result,
                        timestamp: this.getTimestamp()
                    },
                    timestamp: this.getTimestamp()
                });
            });

        } catch (error) {
            console.error('Failed to process tool outputs:', error);
            handleError(error, 'AgentCoreService.processToolOutputs', this.scene);

            // Emit tool error event
            this.scene.events.emit('agentcore:tool-error', {
                type: 'agentcore:tool-error',
                data: { error: error.message },
                timestamp: this.getTimestamp()
            });
        }
    }

    /**
     * Send user identity to the backend WebSocket for presence tracking
     * @param {string} userId - The authenticated user's ID
     * @param {string} [displayName] - Human-readable name for presence labels
     */
    identifyUser(userId, displayName) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'identify', userId, displayName: displayName || userId }));
        }
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        if (this.authRefreshTimeoutId) {
            clearTimeout(this.authRefreshTimeoutId);
            this.authRefreshTimeoutId = null;
        }
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.isConnected = false;
    }

    async ensureConfigLoaded() {
        if (this.configLoaded) {
            return;
        }

        try {
            const config = this.configManager
                ? await this.configManager.loadServiceConfig('agentcore-config')
                : await this.fetchServiceConfig();

            if (!config) {
                this.configLoaded = true;
                return;
            }
            this.config = config;

            const envUrl = import.meta.env.VITE_API_URL;
            if (envUrl) {
                this.backendUrl = envUrl.replace(/\/+$/, '');
            } else if (!this.backendUrl && config.backendUrl) {
                this.backendUrl = config.backendUrl;
            }

            if (config.httpsRequired !== undefined) {
                this.httpsRequired = Boolean(config.httpsRequired);
            }

            if (config.wsPath) {
                this.wsPath = config.wsPath;
            }

            if (config.auth && config.auth.presenterId) {
                this.presenterId = config.auth.presenterId;
            }

            if (config.auth && config.auth.refreshBufferMs) {
                this.tokenRefreshBufferMs = config.auth.refreshBufferMs;
            }

            if (config.timeout && config.timeout.connection) {
                this.connectionTimeoutMs = config.timeout.connection;
            }

            if (config.timeout && config.timeout.request) {
                this.requestTimeoutMs = config.timeout.request;
            }

            if (config.reconnection) {
                if (config.reconnection.enabled !== undefined) {
                    this.reconnectEnabled = Boolean(config.reconnection.enabled);
                }
                if (Number.isFinite(config.reconnection.maxAttempts)) {
                    this.maxReconnectAttempts = config.reconnection.maxAttempts;
                }
                if (Number.isFinite(config.reconnection.initialDelay)) {
                    this.reconnectDelay = config.reconnection.initialDelay;
                }
                if (Number.isFinite(config.reconnection.maxDelay)) {
                    this.maxReconnectDelay = config.reconnection.maxDelay;
                }
            }
        } catch (error) {
            handleError(error, 'AgentCoreService.ensureConfigLoaded', this.scene);
        } finally {
            this.configLoaded = true;
        }
    }

    ensureSecureBackendUrl() {
        if (!this.backendUrl) {
            throw new Error('Backend URL not configured');
        }

        const isLocalhost = this.isLocalhostUrl(this.backendUrl);
        if (this.httpsRequired && !this.backendUrl.startsWith('https://') && !isLocalhost) {
            throw new Error('HTTPS is required for AgentCore backend communication');
        }
    }

    getWebSocketUrl() {
        if (this.backendUrl.startsWith('https://')) {
            return this.backendUrl.replace('https://', 'wss://');
        }
        if (this.backendUrl.startsWith('http://')) {
            return this.backendUrl.replace('http://', 'ws://');
        }
        return this.backendUrl;
    }

    isLocalhostUrl(url) {
        return url.includes('://localhost') || url.includes('://127.0.0.1');
    }

    getTimestamp() {
        return this.scene && this.scene.time ? this.scene.time.now : 0;
    }

    scheduleTokenRefresh(tokenExpiresAt) {
        if (!tokenExpiresAt) {
            return;
        }

        if (this.authRefreshTimeoutId) {
            clearTimeout(this.authRefreshTimeoutId);
        }

        const expiresAtMs = Date.parse(tokenExpiresAt);
        if (Number.isNaN(expiresAtMs)) {
            return;
        }

        const now = Date.now();
        const refreshAtMs = Math.max(expiresAtMs - this.tokenRefreshBufferMs, now);
        const delayMs = Math.max(refreshAtMs - now, 0);

        this.authRefreshTimeoutId = setTimeout(() => {
            this.refreshToken();
        }, delayMs);
    }

    async fetchWithTimeout(url, options = {}, timeoutMs) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, {
                ...options,
                signal: controller.signal
            });
        } finally {
            clearTimeout(timeoutId);
        }
    }

    async fetchServiceConfig() {
        const response = await fetch('./config/services/agentcore-config.json');
        if (!response.ok) {
            return null;
        }
        return await response.json();
    }
}
