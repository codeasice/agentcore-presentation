import { handleError } from './errorHandler.js';

/**
 * Performance Monitor
 * Utility for monitoring FPS and scene performance
 */
export class PerformanceMonitor {
    constructor(scene) {
        this.scene = scene;
        this.fpsHistory = [];
        this.maxHistorySize = 60; // Keep 1 second of history at 60 FPS
        this.fpsText = null;
        this.enabled = false;
        this.targetFPS = 30;
        this.showOnScreenEnabled = false;

        // Ensure we never keep updating a stopped/destroyed scene.
        // (Uncaught exceptions in update can crash Phaser rendering → black screen.)
        try {
            if (this.scene?.events) {
                this.scene.events.once('shutdown', () => {
                    try { this.disable(); } catch (_) { /* ignore */ }
                });
                this.scene.events.once('destroy', () => {
                    try { this.disable(); } catch (_) { /* ignore */ }
                });
            }
        } catch (_) {
            // Ignore hook failures
        }
    }

    /**
     * Create (or recreate) the on-screen FPS text safely.
     */
    ensureFpsText() {
        if (!this.showOnScreenEnabled || !this.scene) return;

        // If an existing reference was destroyed by scene code, allow recreation.
        const destroyed = !!(this.fpsText && (this.fpsText.destroyed || this.fpsText.active === false));
        if (this.fpsText && !destroyed) return;

        try {
            this.fpsText = this.scene.add.text(10, 10, 'FPS: --', {
                fontSize: '16px',
                fontFamily: 'Courier New',
                fill: '#00FF00',
                backgroundColor: '#000000',
                padding: { x: 5, y: 3 }
            });
            // Mark so scene code doesn't accidentally delete it (e.g. ConfigurableScene.updateSceneWithConfig)
            if (typeof this.fpsText.setName === 'function') {
                this.fpsText.setName('perf-fps');
            } else {
                this.fpsText.name = 'perf-fps';
            }
            this.fpsText.setDepth(10000); // Always on top
            this.fpsText.setScrollFactor(0); // Fixed to camera
        } catch (_) {
            this.fpsText = null;
        }
    }

    /**
     * Enable FPS monitoring with on-screen display
     * @param {boolean} showOnScreen - Show FPS text on screen
     */
    enable(showOnScreen = false) {
        // Make idempotent: avoid stacking multiple update listeners across repeated enable() calls.
        try {
            if (this.scene?.events) {
                this.scene.events.off('update', this.update, this);
            }
        } catch (_) {
            // Ignore
        }

        this.enabled = true;
        this.showOnScreenEnabled = !!showOnScreen;
        this.ensureFpsText();

        // Start monitoring
        try {
            if (this.scene?.events) {
                this.scene.events.on('update', this.update, this);
            }
        } catch (_) {
            // Ignore
        }
    }

    /**
     * Disable FPS monitoring
     */
    disable() {
        this.enabled = false;
        this.showOnScreenEnabled = false;

        try {
            if (this.scene?.events) {
                this.scene.events.off('update', this.update, this);
            }
        } catch (_) {
            // Ignore
        }

        try {
            if (this.fpsText && !this.fpsText.destroyed) {
                this.fpsText.destroy();
            }
        } catch (_) {
            // Ignore
        } finally {
            this.fpsText = null;
        }
    }

    /**
     * Update FPS monitoring (called on each frame)
     */
    update() {
        try {
            if (!this.enabled || !this.scene) return;

            // If user preference is ON but the text was destroyed during rapid transitions,
            // recreate it rather than silently losing the overlay.
            this.ensureFpsText();

            const currentFPS = this.scene.game.loop.actualFps;

            // Add to history
            this.fpsHistory.push(currentFPS);
            if (this.fpsHistory.length > this.maxHistorySize) {
                this.fpsHistory.shift();
            }

            // Update on-screen display (guard against teardown races)
            if (this.fpsText && this.fpsText.active && !this.fpsText.destroyed) {
                const avgFPS = this.getAverageFPS();
                const color = avgFPS >= this.targetFPS ? '#00FF00' : '#FF0000';
                // setStyle() can throw during rapid scene teardown; keep this safe.
                this.fpsText.setStyle({ fill: color });
                this.fpsText.setText(`FPS: ${Math.round(avgFPS)}`);
            }
        } catch (_) {
            // Never let performance monitoring crash the game loop.
            // We keep preference state elsewhere; here we just stop updating for this scene.
            try { this.disable(); } catch (__) { /* ignore */ }
        }
    }

    /**
     * Get current FPS
     * @returns {number} Current FPS
     */
    getCurrentFPS() {
        if (this.scene) {
            return this.scene.game.loop.actualFps;
        }
        return 0;
    }

    /**
     * Get average FPS over history
     * @returns {number} Average FPS
     */
    getAverageFPS() {
        if (this.fpsHistory.length === 0) {
            return this.getCurrentFPS();
        }

        const sum = this.fpsHistory.reduce((a, b) => a + b, 0);
        return sum / this.fpsHistory.length;
    }

    /**
     * Get minimum FPS in history
     * @returns {number} Minimum FPS
     */
    getMinFPS() {
        if (this.fpsHistory.length === 0) return 0;
        return Math.min(...this.fpsHistory);
    }

    /**
     * Check if performance meets target (>30 FPS)
     * @returns {boolean} True if average FPS >= target
     */
    meetsTarget() {
        return this.getAverageFPS() >= this.targetFPS;
    }

    /**
     * Get performance report
     * @returns {Object} Performance metrics
     */
    getReport() {
        return {
            current: this.getCurrentFPS(),
            average: this.getAverageFPS(),
            minimum: this.getMinFPS(),
            meetsTarget: this.meetsTarget(),
            target: this.targetFPS
        };
    }

    /**
     * Reset monitoring history
     */
    reset() {
        this.fpsHistory = [];
    }
}

/**
 * Enable performance monitoring on all active scenes
 * Call this function from browser console to enable FPS monitoring
 * @param {boolean} showOnScreen - Show FPS text on screen
 */
export function enablePerformanceMonitoringOnAllScenes(showOnScreen = true) {
    if (!window.gameInstance || !window.gameInstance.game) {
        handleError(new Error('Game not initialized. Make sure the game is running.'), 'PerformanceMonitor.enableAll');
        return;
    }

    const game = window.gameInstance.game;
    const activeScenes = game.scene.getScenes(true);

    if (activeScenes.length === 0) {
        console.warn('No active scenes found. Try again after a scene loads.');
        return;
    }

    console.log(`Enabling performance monitoring on ${activeScenes.length} active scene(s)...`);

    activeScenes.forEach(scene => {
        if (scene && typeof scene.initPerformanceMonitoring === 'function') {
            // Create monitor if it doesn't exist
            if (!scene.performanceMonitor) {
                scene.performanceMonitor = new PerformanceMonitor(scene);
            }

            // Enable monitoring
            scene.performanceMonitor.enable(showOnScreen);
            console.log(`✅ Performance monitoring enabled on ${scene.scene.key}`);
        } else {
            console.warn(`⚠️ Scene ${scene?.scene?.key || 'unknown'} does not support performance monitoring`);
        }
    });

    // Also enable on future scenes
    window.enablePerformanceMonitoring = true;
    window.showPerformanceOnScreen = showOnScreen;

    console.log('Performance monitoring enabled. FPS will be tracked on all scenes.');
}

/**
 * Get performance report from current active scene
 * @returns {Object|null} Performance metrics or null
 */
export function getCurrentScenePerformance() {
    if (!window.gameInstance || !window.gameInstance.game) {
        handleError(new Error('Game not initialized.'), 'PerformanceMonitor.getCurrentScenePerformance');
        return null;
    }

    const game = window.gameInstance.game;
    const activeScene = game.scene.getScenes(true)[0];

    if (!activeScene) {
        console.warn('No active scene found.');
        return null;
    }

    if (activeScene.performanceMonitor) {
        return activeScene.performanceMonitor.getReport();
    } else {
        console.warn(`Scene ${activeScene.scene.key} does not have performance monitoring enabled.`);
        console.log('Tip: Call enablePerformanceMonitoringOnAllScenes() first.');
        return null;
    }
}
