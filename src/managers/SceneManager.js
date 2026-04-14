import { handleError } from '../utils/errorHandler.js';

/**
 * Scene Manager
 * Handles scene transitions, configuration loading, and scene control
 * Coordinates with StateService for state preservation during transitions
 */
export class SceneManager {
    /**
     * Create a new SceneManager instance
     * @param {Phaser.Game} game - Phaser game instance
     * @param {StateService} stateService - StateService instance for state management (optional, can be set later)
     */
    constructor(game, stateService = null) {
        this.game = game;
        this.stateService = stateService;
        this.scenes = [];
        this.currentSceneIndex = 0;
        this.sceneConfigs = {};
        this.syncBroadcastEnabled = new URLSearchParams(window.location.search).get('admin') === 'sync';
        this.sceneOrder = [
            'StartScene',
            'OpeningScene',
            'AboutScene',
            'AgentPrimerScene',
            'VisionScene',
            'AgentCoreOverviewScene',
            'WorkshopScene',
            'WorldScene',
            'ConclusionScene'
        ];
        this.transitionStartTime = null;
        this.transitionHistory = [];
    }

    /**
     * Sync currentSceneIndex with the actually active Phaser scene.
     * This prevents index drift causing "transition" calls to target the current scene.
     */
    syncCurrentSceneIndexFromActiveScene() {
        try {
            const active = this.getCurrentScene();
            const key = active ? active.scene.key : null;
            if (!key) return;

            const idx = this.sceneOrder.indexOf(key);
            if (idx >= 0) {
                this.currentSceneIndex = idx;
            }
        } catch (error) {
            // Non-fatal; keep existing index
            handleError(error, 'SceneManager.syncCurrentSceneIndexFromActiveScene');
        }
    }

    /**
     * Get Phaser timestamp from scene (falls back to 0 if unavailable)
     * @param {Phaser.Scene|null} scene - Scene instance
     * @returns {number} Phaser time now
     */
    getTimestamp(scene) {
        return scene && scene.time ? scene.time.now : 0;
    }

    /**
     * Set StateService reference (for cases where StateService is created after SceneManager)
     * @param {StateService} stateService - StateService instance
     */
    setStateService(stateService) {
        this.stateService = stateService;
        console.log('SceneManager: StateService reference set');
    }

    /**
     * Load scene configuration from JSON/YAML
     */
    async loadSceneConfig(sceneId, configPath) {
        try {
            const response = await fetch(configPath);
            const config = await response.json();
            this.sceneConfigs[sceneId] = config;
            return config;
        } catch (error) {
            handleError(error, `SceneManager.loadSceneConfig:${sceneId}`);
            return null;
        }
    }

    /**
     * Register a scene with the game
     */
    registerScene(sceneClass, config) {
        this.scenes.push({
            class: sceneClass,
            config: config,
            id: config.sceneId || sceneClass.name
        });
    }

    /**
     * Go to a specific scene by ID
     */
    goToScene(sceneId, data = {}) {
        // Keep our index aligned with the actual active scene before computing navigation.
        this.syncCurrentSceneIndexFromActiveScene();

        // List all available scenes for debugging
        const allScenes = this.game.scene.scenes.map(s => s.scene.key);
        console.log(`SceneManager: Available scenes:`, allScenes);

        // Check if scene exists in Phaser's scene manager
        const sceneInstance = this.game.scene.getScene(sceneId);
        const sceneExists = sceneInstance !== null ||
                          this.game.scene.scenes.some(s => s.scene.key === sceneId);

        console.log(`SceneManager: Looking for scene ${sceneId}, exists: ${sceneExists}, instance:`, sceneInstance);

        if (sceneExists) {
            // Get current scene key before switching
            const currentScene = this.game.scene.getScenes(true)[0];
            const currentKey = currentScene ? currentScene.scene.key : null;

            // Defensive cleanup: if a previous scene left DOM overlays behind, remove them.
            // This prevents Workshop overlay UI from persisting into other scenes if shutdown hooks don't fire.
            try {
                if (typeof document !== 'undefined') {
                    const overlayContainer = document.getElementById('overlay-container');
                    const overlayOwner = overlayContainer?.getAttribute?.('data-scene') || null;
                    if (overlayContainer && overlayOwner && overlayOwner !== sceneId) {
                        console.warn(`SceneManager: Removing stale overlay container from ${overlayOwner} before switching to ${sceneId}`);
                        overlayContainer.parentNode?.removeChild(overlayContainer);
                    }

                    // Clean up standalone DOM UI from other scenes
                    if (sceneId !== 'WorkshopScene') {
                        const commandInput = document.getElementById('command-input-container');
                        if (commandInput) commandInput.parentNode?.removeChild(commandInput);

                        const commandDisplay = document.getElementById('command-display-container');
                        if (commandDisplay) commandDisplay.parentNode?.removeChild(commandDisplay);
                    }

                    // World Scene DOM elements
                    if (sceneId !== 'WorldScene') {
                        const toggle = document.getElementById('world-mode-toggle');
                        if (toggle) toggle.remove();

                        const policyOverlay = document.getElementById('policy-violation-overlay');
                        if (policyOverlay) policyOverlay.remove();

                        // Also clean command input/display if coming from World
                        const cmdInput = document.getElementById('command-input-container');
                        if (cmdInput) cmdInput.remove();

                        const cmdDisplay = document.getElementById('command-display-container');
                        if (cmdDisplay) cmdDisplay.remove();
                    }
                }
            } catch (error) {
                // Non-fatal; navigation should still proceed
                handleError(error, 'SceneManager.goToScene.cleanupStaleOverlays');
            }

            // TASK 2: Preserve state before transition (AC: Third Given-When-Then)
            if (this.stateService) {
                try {
                    const currentState = this.stateService.getState();

                    // Store presentation state (current scene, navigation history)
                    this.stateService.updateState({
                        presentation: {
                            ...currentState.presentation,
                            previousScene: currentKey,
                            targetScene: sceneId,
                            sceneHistory: [
                                ...(currentState.presentation.sceneHistory || []),
                                {
                                    scene: currentKey,
                                    timestamp: this.getTimestamp(currentScene)
                                }
                            ].slice(-10), // Keep last 10 scenes
                            transitionInProgress: true
                        }
                    });

                    console.log(`SceneManager: State preserved before transition from ${currentKey} to ${sceneId}`);
                } catch (error) {
                    handleError(error, 'SceneManager.goToScene.preserveState');
                }
            }

            // Start transition timing (NFR6: transitions must complete within 1 second)
            this.transitionStartTime = performance.now();
            console.log(`SceneManager: Transitioning from ${currentKey} to ${sceneId} (timing started)`);

            // Stop ALL active scenes that aren't the target.
            // Previously we only stopped `currentKey` (the first active scene),
            // which left zombie scenes running when transitions overlapped.
            const activeScenes = this.game.scene.getScenes(true);
            const scenesToStop = activeScenes.filter(s => s.scene.key !== sceneId);

            if (scenesToStop.length > 1) {
                console.warn(`SceneManager: Multiple active scenes detected — stopping ${scenesToStop.length} zombie scene(s):`,
                    scenesToStop.map(s => s.scene.key));
            }

            for (const activeScene of scenesToStop) {
                const key = activeScene.scene.key;
                console.log(`SceneManager: Stopping scene ${key}`);

                if (activeScene.music) {
                    console.log(`SceneManager: Stopping music in ${key}`);
                    activeScene.music.stop();
                    activeScene.music = null;
                }
                if (activeScene.ambient) {
                    console.log(`SceneManager: Stopping ambient in ${key}`);
                    activeScene.ambient.stop();
                    activeScene.ambient = null;
                }
                if (activeScene.cityAmbient) {
                    console.log(`SceneManager: Stopping cityAmbient in ${key}`);
                    activeScene.cityAmbient.stop();
                    activeScene.cityAmbient = null;
                }
                if (activeScene.sound) {
                    activeScene.sound.stopAll();
                }

                this.game.scene.stop(key);
            }

            // Check if target scene is already running (after zombie cleanup)
            const targetScene = this.game.scene.getScene(sceneId);
            const isTargetRunning = targetScene && targetScene.scene.isActive();

            if (isTargetRunning) {
                console.warn(`Scene ${sceneId} is already active, not restarting`);

                if (this.stateService) {
                    try {
                        const currentState = this.stateService.getState();
                        this.stateService.updateState({
                            presentation: {
                                ...currentState.presentation,
                                transitionInProgress: false
                            }
                        });
                    } catch (error) {
                        handleError(error, 'SceneManager.goToScene.updateStateAfterSkip');
                    }
                }

                return true;
            }

            // Start the new scene (this will stop current scene if different)
            console.log(`SceneManager: Starting scene ${sceneId} with data:`, data);
            try {
                // Use a small delay to ensure previous scene is fully stopped
                setTimeout(() => {
                    try {
                        console.log(`SceneManager: Actually calling scene.start(${sceneId})`);
                        this.game.scene.start(sceneId, data);
                        console.log(`SceneManager: Scene ${sceneId} start() called successfully`);

                        // Poll until the scene becomes active (handles heavy-preload scenes).
                        // Checks every 100ms for up to 5 seconds before declaring failure.
                        const pollInterval = 100;
                        const pollMaxMs = 5000;
                        let pollElapsed = 0;
                        const pollForActive = () => {
                            const startedScene = this.game.scene.getScene(sceneId);
                            if (startedScene && startedScene.scene.isActive()) {
                                // Scene is now running — run success logic.
                                const activeScenes = this.game.scene.getScenes(true).map(s => s.scene.key);
                                console.log(`SceneManager: Active scenes after start:`, activeScenes);

                                if (this.transitionStartTime) {
                                    const transitionTime = performance.now() - this.transitionStartTime;
                                    this.transitionHistory.push({
                                        from: currentKey,
                                        to: sceneId,
                                        duration: transitionTime,
                                        timestamp: this.getTimestamp(startedScene)
                                    });

                                    if (this.transitionHistory.length > 10) {
                                        this.transitionHistory.shift();
                                    }

                                    if (transitionTime <= 1000) {
                                        console.log(`SceneManager: ✅ Transition completed in ${transitionTime.toFixed(2)}ms (within 1s requirement)`);
                                    } else {
                                        console.warn(`SceneManager: ⚠️ Transition took ${transitionTime.toFixed(2)}ms (exceeds 1s requirement)`);
                                    }

                                    if (window.analytics) {
                                        window.analytics.capture('scene_viewed', {
                                            scene: sceneId,
                                            from: currentKey,
                                            duration_ms: Math.round(transitionTime),
                                            is_slow: transitionTime > 1000,
                                        });
                                    }

                                    this.transitionStartTime = null;
                                }

                                // TASK 2: Update state after transition complete
                                if (this.stateService) {
                                    try {
                                        const currentState = this.stateService.getState();
                                        this.stateService.updateState({
                                            presentation: {
                                                ...currentState.presentation,
                                                currentScene: sceneId,
                                                transitionInProgress: false,
                                                lastTransitionTime: this.getTimestamp(startedScene)
                                            }
                                        });
                                        console.log(`SceneManager: State updated after transition to ${sceneId}`);
                                    } catch (error) {
                                        handleError(error, 'SceneManager.goToScene.updateStateAfterTransition');
                                    }
                                }

                                this.updateURLForScene(sceneId);
                                console.log(`SceneManager: Scene ${sceneId} is now active`);
                            } else {
                                pollElapsed += pollInterval;
                                if (pollElapsed < pollMaxMs) {
                                    setTimeout(pollForActive, pollInterval);
                                } else {
                                    // Gave up after 5 s — genuine failure.
                                    handleError(new Error(`Scene ${sceneId} did NOT become active`), 'SceneManager.goToScene');
                                    console.warn('SceneManager: Started scene instance:', startedScene);
                                    this.transitionStartTime = null;

                                    if (this.stateService) {
                                        try {
                                            const currentState = this.stateService.getState();
                                            this.stateService.updateState({
                                                presentation: {
                                                    ...currentState.presentation,
                                                    transitionInProgress: false
                                                },
                                                errors: [
                                                    ...currentState.errors,
                                                    {
                                                        type: 'transition_error',
                                                        message: `Scene ${sceneId} did not become active`,
                                                        timestamp: this.getTimestamp(startedScene)
                                                    }
                                                ]
                                            });
                                        } catch (error) {
                                            handleError(error, 'SceneManager.goToScene.updateStateAfterFailure');
                                        }
                                    }
                                }
                            }
                        };
                        setTimeout(pollForActive, pollInterval);
                    } catch (innerError) {
                        handleError(innerError, `SceneManager.goToScene.startScene:${sceneId}`);
                    }
                }, 50);
            } catch (error) {
                handleError(error, `SceneManager.goToScene.startScene:${sceneId}`);
                return false;
            }

            const index = this.sceneOrder.indexOf(sceneId);
            if (index >= 0) {
                this.currentSceneIndex = index;
            }

            // Update URL immediately so F5 reloads to this scene.
            // The delayed callback also updates it, but by that time the user
            // may have already hit refresh.
            this.updateURLForScene(sceneId);
            this._broadcastSceneSync(sceneId);
        } else {
            handleError(new Error(`Scene ${sceneId} not found`), 'SceneManager.goToScene');
            console.warn('SceneManager: Available scenes:', allScenes);
            console.warn('SceneManager: Registered scene classes:', this.game.scene.scenes);
            return false;
        }
        return true;
    }

    /**
     * Advance to next scene
     */
    nextScene(data = {}) {
        this.syncCurrentSceneIndexFromActiveScene();

        if (this.currentSceneIndex < this.sceneOrder.length - 1) {
            const targetIndex = this.currentSceneIndex + 1;
            const nextSceneId = this.sceneOrder[targetIndex];
            // If index drift somehow points to the current scene, don't deadlock callers.
            const currentKey = this.getCurrentScene()?.scene?.key;
            if (currentKey && nextSceneId === currentKey) {
                console.warn(`SceneManager: nextScene resolved to current scene (${currentKey}), skipping`);
                return false;
            }
            return this.goToScene(nextSceneId, data);
        } else {
            console.log('SceneManager: Already on last scene, cannot go forward');
            return false;
        }
    }

    /**
     * Go back to previous scene
     */
    previousScene(data = {}) {
        this.syncCurrentSceneIndexFromActiveScene();

        // Don't allow going back past OpeningScene (index 0)
        if (this.currentSceneIndex > 0) {
            const targetIndex = this.currentSceneIndex - 1;
            const prevSceneId = this.sceneOrder[targetIndex];
            // If index drift somehow points to the current scene, don't deadlock callers.
            const currentKey = this.getCurrentScene()?.scene?.key;
            if (currentKey && prevSceneId === currentKey) {
                console.warn(`SceneManager: previousScene resolved to current scene (${currentKey}), skipping`);
                return false;
            }
            return this.goToScene(prevSceneId, data);
        } else {
            console.log('SceneManager: Already on OpeningScene, cannot go back further');
            return false;
        }
    }

    /**
     * Handle AI commands for scene control
     */
    handleAICommand(command) {
        const cmd = command.toLowerCase().trim();

        if (cmd.includes('next') || cmd.includes('advance')) {
            this.nextScene();
        } else if (cmd.includes('previous') || cmd.includes('back')) {
            this.previousScene();
        } else if (cmd.includes('intro')) {
            this.goToScene('OpeningScene');
        } else if (cmd.includes('workshop')) {
            this.goToScene('WorkshopScene');
        } else if (cmd.includes('world')) {
            this.goToScene('WorldScene');
        }

        return { success: true, message: `Executed command: ${command}` };
    }

    /**
     * Update the browser URL to reflect the current scene without reloading.
     */
    updateURLForScene(sceneId) {
        try {
            const url = new URL(window.location);
            url.searchParams.set('scene', sceneId);
            window.history.replaceState({}, '', url);
        } catch (e) {
            // Non-fatal; don't break navigation if URL update fails
        }
    }

    /**
     * When admin sync is enabled, open a lightweight WebSocket to the backend
     * and broadcast scene changes to connected practice-tool clients.
     */
    async _ensureSyncWs() {
        if (this._syncWs && this._syncWs.readyState === WebSocket.OPEN) return;
        try {
            let base = import.meta.env.VITE_API_URL;
            if (!base) {
                const res = await fetch('/config/services/agentcore-config.json');
                const cfg = await res.json();
                base = cfg.backendUrl || 'http://localhost:8000';
            }
            const wsUrl = base.replace(/^http/, 'ws').replace(/\/+$/, '');
            console.log('[Sync] Opening WebSocket to', `${wsUrl}/ws`);
            this._syncWs = new WebSocket(`${wsUrl}/ws`);
            this._syncWs.onclose = () => {
                console.log('[Sync] WebSocket closed');
                this._syncWs = null;
            };
            this._syncWs.onerror = (e) => {
                console.warn('[Sync] WebSocket error', e);
                this._syncWs = null;
            };
            await new Promise((resolve, reject) => {
                this._syncWs.onopen = () => {
                    console.log('[Sync] WebSocket connected');
                    resolve();
                };
                setTimeout(reject, 3000);
            });
        } catch {
            console.warn('[Sync] Failed to open WebSocket');
            this._syncWs = null;
        }
    }

    _broadcastSceneSync(sceneId) {
        if (!this.syncBroadcastEnabled) return;
        this._ensureSyncWs().then(() => {
            if (!this._syncWs || this._syncWs.readyState !== WebSocket.OPEN) {
                console.warn('[Sync] WebSocket not open, cannot broadcast scene:', sceneId);
                return;
            }
            const index = this.sceneOrder.indexOf(sceneId);
            const payload = {
                type: 'sync:scene',
                sceneKey: sceneId,
                sceneIndex: index >= 0 ? index : null,
                stepIndex: 0,
            };
            console.log('[Sync] Broadcasting scene change:', payload);
            this._syncWs.send(JSON.stringify(payload));
        }).catch((err) => {
            console.warn('[Sync] Failed to broadcast scene:', sceneId, err);
        });
    }

    /**
     * Get current scene
     */
    getCurrentScene() {
        const active = this.game.scene.getScenes(true);
        if (!Array.isArray(active) || active.length === 0) {
            return null;
        }
        // Prefer the most recently started/stack-top active scene.
        return active[active.length - 1];
    }

    /**
     * Get scene configuration
     */
    getSceneConfig(sceneId) {
        return this.sceneConfigs[sceneId] || null;
    }
}

