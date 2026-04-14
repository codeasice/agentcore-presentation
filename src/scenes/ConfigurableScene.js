import { OpeningScene } from './1-OpeningScene';
import { handleError } from '../utils/errorHandler.js';
import { uiBridge } from '../bridge/UIBridge';
import { SCENE_KEY_TO_PRACTICE } from '../services/PracticeNarrationProvider';

/**
 * Configurable Scene
 * Generic scene that loads configuration from JSON files
 * Extends OpeningScene to inherit all its functionality (world coordinates, particles, animations, etc.)
 * Supports text, backgrounds, audio, transitions, and more
 */
export class ConfigurableScene extends OpeningScene {
    constructor(config) {
        super(config);
        this.configKey = config.configKey || config.sceneId?.toLowerCase();
        this.isTransitioning = false;
        this._contentTextObjects = [];

        this.designWidth = 1920;
        this.designHeight = 1080;
        this.fitScale = 1;
        this.offsetX = 0;
        this.offsetY = 0;
        this.coverScale = 1;

        this._practiceData = null;
        this._practiceSceneId = SCENE_KEY_TO_PRACTICE[config.sceneId] || null;

        console.log(`ConfigurableScene constructor: sceneId=${config.sceneId}, configKey=${this.configKey}`);
    }

    async init(data) {
        console.log(`${this.scene.key}: init() called, configKey: ${this.configKey}, data:`, data);

        // Ensure BaseScene initialization runs (resets transition flag, restores state, wires StateService).
        // OpeningScene.init() will early-return for ConfigurableScene via configKey guard.
        super.init(data);

        // Reset transition flag when scene initializes
        this.isTransitioning = false;

        // Load config from JSON file if configKey is provided
        if (this.configKey && window.configManager) {
            try {
                const loadedConfig = await window.configManager.loadConfig(this.configKey);
                if (loadedConfig) {
                    this.sceneConfig = loadedConfig;
                    console.log(`${this.scene.key}: Config loaded in init() from ${this.configKey}.json`);
                } else {
                    console.warn(`${this.scene.key}: Config loaded but was null/undefined`);
                }
            } catch (error) {
                handleError(error, `${this.scene.key}.init.loadConfig`, this);
            }
        }

        // Use passed config data if available
        if (data && data.config) {
            this.sceneConfig = data.config;
            console.log(`${this.scene.key}: Using config from data parameter`);
        }

        // Ensure config exists
        if (!this.sceneConfig) {
            this.sceneConfig = this.getDefaultConfig();
            console.log(`${this.scene.key}: Using default config in init()`);
        }

        console.log(`${this.scene.key}: init() complete, sceneConfig:`, this.sceneConfig);
    }

    preload() {
        console.log(`${this.scene.key}: ConfigurableScene.preload() called`);

        // Override OpeningScene's preload to use ConfigurableScene's config
        // Load config synchronously if available
        this.loadConfigSync();

        const config = this.sceneConfig || this.getDefaultConfig();

        console.log(`${this.scene.key}: preload() with config:`, config?.sceneId);
        console.log(`${this.scene.key}: Config has background.image?`, !!config.background?.image);

        // Only load assets if config specifies them (don't load intro-specific assets)
        if (config.background?.image) {
            const imagePath = config.background.image.startsWith('/')
                ? config.background.image.slice(1)
                : config.background.image;
            const textureKey = config.background.textureKey || 'scene-bg';
            console.log(`${this.scene.key}: Loading background image:`, imagePath, 'as', textureKey);
            this.load.image(textureKey, imagePath);
        }

        // Load audio if specified
        if (config.background?.music) {
            const musicConfig = typeof config.background.music === 'string'
                ? { file: config.background.music, key: 'scene-music' }
                : config.background.music;
            const musicPath = musicConfig.file.startsWith('/')
                ? musicConfig.file.slice(1)
                : musicConfig.file;
            const musicKey = musicConfig.key || 'scene-music';
            console.log(`${this.scene.key}: Loading music:`, musicPath, 'as', musicKey);
            this.load.audio(musicKey, musicPath);
        }

        if (config.background?.ambient) {
            const ambientConfig = typeof config.background.ambient === 'string'
                ? { file: config.background.ambient, key: 'scene-ambient' }
                : config.background.ambient;
            const ambientPath = ambientConfig.file.startsWith('/')
                ? ambientConfig.file.slice(1)
                : ambientConfig.file;
            const ambientKey = ambientConfig.key || 'scene-ambient';
            console.log(`${this.scene.key}: Loading ambient:`, ambientPath, 'as', ambientKey);
            this.load.audio(ambientKey, ambientPath);
        }

        // If config has OpeningScene features (balloon, parallax, smoke), use parent's preload
        const hasIntroFeatures = config.balloon || config.parallax || config.smoke;
        if (hasIntroFeatures) {
            console.log(`${this.scene.key}: Config has OpeningScene features, calling super.preload()`);
            // Call parent's preload for complex features
            super.preload();
        } else {
            console.log(`${this.scene.key}: No OpeningScene features, skipping super.preload()`);
        }
    }

    create() {
        console.log(`${this.scene.key}: create() called, configKey: ${this.configKey}`);

        uiBridge.emit('ui:scene-changed', { sceneKey: this.scene.key });

        // Reset transition flag when scene is created/restarted
        if (this.isTransitioning) {
            console.warn(`${this.scene.key}: Scene restarted while transitioning, resetting flag`);
        }
        this.isTransitioning = false;

        // Load config synchronously (should be cached from preload)
        this.loadConfigSync();

        // If config still not loaded, try async load in background (but don't wait)
        if (this.configKey && window.configManager && !this.sceneConfig) {
            console.warn(`${this.scene.key}: Config not cached, loading asynchronously...`);
            window.configManager.loadConfig(this.configKey).then(loadedConfig => {
                if (loadedConfig) {
                    console.log(`${this.scene.key}: Config loaded asynchronously, updating scene`);
                    this.updateSceneWithConfig(loadedConfig, this.cameras.main.centerX, this.cameras.main.centerY);
                }
            }).catch(error => {
                handleError(error, `${this.scene.key}.create.loadConfigAsync`, this);
            });
        }

        const config = this.sceneConfig || this.getDefaultConfig();

        if (config.designResolution) {
            this.designWidth = config.designResolution.width || 1920;
            this.designHeight = config.designResolution.height || 1080;
        }
        this.updateLayoutMetrics();

        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        console.log(`${this.scene.key}: Creating scene with config:`, config);
        console.log(`${this.scene.key}: Config has text?`, !!config.text);
        console.log(`${this.scene.key}: Config has background?`, !!config.background);

        // Check if config has OpeningScene-style features that require full OpeningScene.create()
        // If it has complex features, use OpeningScene's full create() method
        const hasComplexFeatures = config.balloon || config.parallax ||
                                  (config.background && config.background.smoke) ||
                                  config.cityElements || config.details;

        if (hasComplexFeatures) {
            // Use OpeningScene's create() method for complex scenes
            console.log(`${this.scene.key}: Config has complex OpeningScene features, using OpeningScene.create()`);
            // Call parent's (OpeningScene) create method
            super.create();
            this._scheduleEnterNarration();
            return;
        }

        console.log(`${this.scene.key}: Using ConfigurableScene.create() with selective OpeningScene features`);

        // Set background color (fallback if no image)
        if (config.background?.color) {
            this.cameras.main.setBackgroundColor(config.background.color);
            console.log(`${this.scene.key}: Set background color to ${config.background.color}`);
        } else {
            this.cameras.main.setBackgroundColor('#1a1a1a');
            console.log(`${this.scene.key}: Using default background color`);
        }

        // Setup background
        if (config.background) {
            // Set background color (fallback)
            if (config.background.color) {
                this.cameras.main.setBackgroundColor(config.background.color);
            }

            // Create parallax layers if configured (handles background image and sets worldScale)
            if (config.parallax) {
                this.createParallaxLayers();
            } else if (config.background.image) {
                // Simple background image (no parallax) - use textureKey from config
                const textureKey = config.background.textureKey || 'scene-bg';
                console.log(`${this.scene.key}: Checking for background texture: ${textureKey}`);

                if (this.textures.exists(textureKey)) {
                    this.addBackgroundImage(textureKey, centerX, centerY, config);
                } else {
                    console.warn(`${this.scene.key}: Background texture ${textureKey} not found in cache`);
                    console.warn(`${this.scene.key}: Available textures:`, this.textures.getTextureKeys());
                    this.loadBackgroundImage(textureKey, centerX, centerY, config);
                }
            }

            // Create background smoke if configured (needs worldScale to be set)
            if (config.background?.smoke) {
                // Ensure worldScale is set
                if (!this.worldScale && config.background.image) {
                    const textureKey = config.background.textureKey || 'scene-bg';
                    const bgTexture = this.textures.get(textureKey);
                    if (bgTexture) {
                        this.worldWidth = bgTexture.source[0].width;
                        this.worldHeight = bgTexture.source[0].height;
                        const scaleX = this.cameras.main.width / this.worldWidth;
                        const scaleY = this.cameras.main.height / this.worldHeight;
                        this.worldScale = Math.min(scaleX, scaleY);
                        console.log(`${this.scene.key}: Set world scale from background image for smoke: ${this.worldScale}`);
                    }
                }
                if (this.worldScale) {
                    this.createBackgroundSmoke();
                } else {
                    console.warn(`${this.scene.key}: Cannot create smoke - worldScale not set`);
                }
            }
        }

        // Create city elements if configured
        if (config.cityElements) {
            this.createCityElements();
        }

        // Create balloon if configured
        if (config.balloon) {
            this.createBalloon();
        }

        // Create title if configured (separate from text array)
        if (config.title) {
            this.createTitle();
        }

        // Create details if configured
        if (config.details) {
            this.createDetails();
        }

        // Setup animations if configured
        if (config.balloon || config.cityElements) {
            this.setupAnimations();
        }

        // Reset camera state - ensure it's ready for this scene
        this.cameras.main.resetFX();
        console.log(`${this.scene.key}: Camera reset, initial alpha: ${this.cameras.main.alpha}, isFading: ${this.cameras.main.isFading}`);

        // TEMPORARY: Skip fade-in to debug black screen issue
        // Set camera to full opacity immediately
        this.cameras.main.setAlpha(1);
        console.log(`${this.scene.key}: Camera set to full opacity (fade-in temporarily disabled for debugging)`);

        // Fade in (if configured) - DISABLED FOR DEBUGGING
        /*
        const fadeInDuration = config.transition?.fadeIn || 500;
        if (fadeInDuration > 0) {
            // Start at alpha 0 and fade in
            this.cameras.main.setAlpha(0);
            console.log(`${this.scene.key}: Starting fade-in from alpha 0, duration: ${fadeInDuration}ms`);

            // Small delay to ensure camera is ready
            this.time.delayedCall(10, () => {
                this.cameras.main.fadeIn(fadeInDuration, 0, 0, 0);
            });

            // Listen for fade complete
            this.cameras.main.once('camerafadeincomplete', () => {
                console.log(`${this.scene.key}: Fade-in complete, camera alpha: ${this.cameras.main.alpha}`);
            });

            // Safety check: ensure fade completes even if event doesn't fire
            this.time.delayedCall(fadeInDuration + 300, () => {
                const currentAlpha = this.cameras.main.alpha;
                if (currentAlpha < 0.99) {
                    console.warn(`${this.scene.key}: Fade-in didn't complete (alpha: ${currentAlpha}), forcing to 1`);
                    this.cameras.main.setAlpha(1);
                } else {
                    console.log(`${this.scene.key}: Fade-in completed successfully (alpha: ${currentAlpha})`);
                }
            });
        } else {
            // No fade - ensure camera is visible immediately
            this.cameras.main.setAlpha(1);
            console.log(`${this.scene.key}: No fade configured, camera set to full opacity`);
        }

        // Immediate safety check: if camera is invisible and not fading, make it visible
        this.time.delayedCall(50, () => {
            if (this.cameras.main.alpha === 0 && !this.cameras.main.isFading) {
                console.warn(`${this.scene.key}: Camera is invisible and not fading after 50ms, forcing visibility`);
                this.cameras.main.setAlpha(1);
            }
        });
        */

        // Create text elements
        if (config.text && config.text.enabled !== false && (!Array.isArray(config.text) || config.text.length > 0)) {
            try {
                console.log(`${this.scene.key}: Creating text elements from config:`, config.text);
                this.createTextElements(config.text, centerX, centerY);
                const textCount = Array.isArray(config.text) ? config.text.length : 1;
                console.log(`${this.scene.key}: Successfully created ${textCount} text element(s)`);

                // Verify text was actually created
                const createdTexts = this.children.list.filter(child => child.type === 'Text');
                console.log(`${this.scene.key}: Total text objects in scene: ${createdTexts.length}`);
                if (createdTexts.length === 0) {
                    handleError(new Error('No text objects found after createTextElements'), `${this.scene.key}.createTextElements`, this);
                }
            } catch (error) {
                handleError(error, `${this.scene.key}.createTextElements`, this);
                // Fallback: show scene name on error
                const fallbackText = this.add.text(centerX, centerY, this.scene.key, {
                    fontSize: '48px',
                    fontFamily: 'Arial',
                    color: '#FFD700',
                    align: 'center'
                });
                fallbackText.setOrigin(0.5);
            }
        } else if (config.text && config.text.enabled === false) {
            // Text explicitly disabled — render nothing.
        } else {
            // No text config at all — show scene key as a debug fallback
            console.warn(`${this.scene.key}: No text config found! Config:`, config);
            const fallbackText = this.add.text(centerX, centerY, this.scene.key, {
                fontSize: '48px',
                fontFamily: 'Arial',
                color: '#FFD700',
                align: 'center'
            });
            fallbackText.setOrigin(0.5);
        }

        // Setup audio if configured (uses OpeningScene's setupAudio which handles volume, etc.)
        if (config.background?.music || config.background?.ambient || config.sounds) {
            if (!this.load.isLoading()) {
                this.setupAudio();
            } else {
                this.load.once('complete', () => {
                    this.setupAudio();
                });
            }
        }

        // Setup controls (keyboard shortcuts only)
        this.setupControls(config);

        // Create navigation menu (always shown)
        this.createNavigationMenu();

        // Force initial position update for navigation menu AFTER scene fully initializes
        // Use delayedCall to ensure camera dimensions are correct
        // Reduced delay and added scene validation to prevent race conditions during rapid scene transitions
        // Nav menu is now Preact (NavMenu.jsx) — no Phaser position update needed.

        // Create settings menu (always shown, includes sound and FPS toggles)
        this.createSettingsMenu();

        // Initialize performance monitoring if enabled
        // Can be enabled via config or globally via window.enablePerformanceMonitoring
        const enableMonitoring = config.performance?.monitor || window.enablePerformanceMonitoring || false;
        const showOnScreen = config.performance?.showOnScreen || window.showPerformanceOnScreen || false;

        if (enableMonitoring) {
            this.initPerformanceMonitoring();
            if (showOnScreen && this.performanceMonitor) {
                this.performanceMonitor.enable(true);
            }
        }

        // Handle window resize for all non-parallax scenes
        // Parallax scenes (OpeningScene) use their own handleResize
        if (!config.parallax) {
            this.scale.on('resize', this.handleResizeConfigurable, this);
        }

        // Try to load config asynchronously and update if needed
        if (this.configKey && window.configManager && !this.sceneConfig) {
            window.configManager.loadConfig(this.configKey).then(loadedConfig => {
                if (loadedConfig) {
                    console.log(`${this.scene.key}: Config loaded asynchronously, updating scene`);
                    this.updateSceneWithConfig(loadedConfig, centerX, centerY);
                }
            }).catch(error => {
                console.warn(`${this.scene.key}: Failed to load config:`, error);
            });
        }

        this._prefetchPracticeData();
        this._scheduleEnterNarration();
    }

    /**
     * Fire-and-forget prefetch of practice-tool data for this scene.
     * Populates this._practiceData so subsequent narration calls can
     * pull script text from the .md source of truth.
     */
    _prefetchPracticeData() {
        const provider = window.practiceNarrationProvider;
        if (!provider) return;
        provider.fetchScene(this.scene.key).then(data => {
            if (data) this._practiceData = data;
        }).catch(() => {});
    }

    /**
     * Get the script text for a step index from the practice .md data.
     * Returns null if practice data is not (yet) available.
     */
    _practiceScript(stepIndex) {
        return this._practiceData?.steps?.[stepIndex]?.script || null;
    }

    /**
     * Get the script text for a step identified by its string ID
     * (e.g. 'transition', 'outro') from the practice .md data.
     */
    _practiceScriptById(stepId) {
        if (!this._practiceData?.steps) return null;
        const step = this._practiceData.steps.find(s => s.id === stepId);
        return step?.script || null;
    }

    /**
     * Speak the scene's "enter" narration text after a short delay,
     * giving animations time to start. No-op when narration is disabled.
     * Prefers practice-tool script (step 0), then narration.steps[0], then narration.enter.
     */
    _scheduleEnterNarration() {
        if (!window.narrationService?.enabled) return;
        this.time.delayedCall(800, () => {
            if (!this.scene.isActive()) return;
            const narration = (this.sceneConfig || {}).narration;
            const text = this._practiceScript(0)
                ?? narration?.steps?.[0]
                ?? narration?.enter;
            if (!text) return;
            window.narrationService.speak(text).then((completed) => {
                if (completed && window.narrationService?.autoAdvance && this.scene.isActive()) {
                    this._autoAdvanceStep();
                }
            });
        });
    }

    /**
     * Speak a specific step's narration.
     * Prefers practice-tool script at the given index, falls back to narration.steps[index].
     * Chains auto-advance on natural completion when auto-advance is enabled.
     *
     * @param {number} index - Zero-based step index
     */
    narrateStep(index) {
        const text = this._practiceScript(index)
            ?? (this.sceneConfig || {}).narration?.steps?.[index];
        if (!text || !window.narrationService?.enabled) return;
        window.narrationService.speak(text).then((completed) => {
            if (completed && window.narrationService?.autoAdvance && this.scene.isActive()) {
                this._autoAdvanceStep();
            }
        });
    }

    /** Simulate pressing the Down key: advance sub-step if available, else transition scene. */
    _autoAdvanceStep() {
        if (typeof this.handleClick === 'function') {
            this.handleClick();
        } else {
            this.transitionToNextScene();
        }
    }

    /**
     * Speak narration text if the service is enabled.
     * Convenience wrapper so individual scenes don't touch the global directly.
     *
     * When called with a stepIndex, tries the practice-tool script first.
     * When called with a stepId string, tries a named practice step first.
     * Falls back to the provided text argument.
     *
     * @param {string} text - Fallback narration text (from JSON config)
     * @param {{ stepIndex?: number, stepId?: string }} [hint] - Practice-tool lookup hint
     */
    narrateText(text, hint) {
        if (!window.narrationService?.enabled) return;
        let resolved = null;
        if (hint?.stepIndex != null) {
            resolved = this._practiceScript(hint.stepIndex);
        } else if (hint?.stepId) {
            resolved = this._practiceScriptById(hint.stepId);
        }
        const final = resolved || text;
        if (!final) return;
        window.narrationService.speak(final);
    }

    addBackgroundImage(textureKey, centerX, centerY, config) {
        const bgImage = this.add.image(centerX, centerY, textureKey);
        const imgWidth = bgImage.width;
        const imgHeight = bgImage.height;
        const screenW = this.cameras.main.width;
        const screenH = this.cameras.main.height;

        // COVER scale: ensure the image fills the entire screen (no gaps)
        const imgCoverScale = Math.max(screenW / imgWidth, screenH / imgHeight);
        const configScale = config.background?.scale;
        bgImage.setScale(configScale != null ? configScale : imgCoverScale);
        bgImage.setDepth(config.background?.depth || 0);

        // Preserve worldScale for smoke/particles (OpeningScene compatibility)
        this.worldWidth = imgWidth;
        this.worldHeight = imgHeight;
        this.worldScale = Math.min(screenW / imgWidth, screenH / imgHeight);

        console.log(`${this.scene.key}: Background image displayed: ${textureKey}`);
        console.log(`${this.scene.key}: Image size: ${imgWidth}x${imgHeight}, Screen: ${screenW}x${screenH}, cover scale: ${imgCoverScale}`);
    }

    loadBackgroundImage(textureKey, centerX, centerY, config) {
        const imagePath = config.background.image.startsWith('/')
            ? config.background.image.slice(1)
            : config.background.image;

        this.load.image(textureKey, imagePath);
        this.load.once('complete', () => {
            if (this.textures.exists(textureKey)) {
                this.addBackgroundImage(textureKey, centerX, centerY, config);
            } else {
                console.warn(`${this.scene.key}: Background texture ${textureKey} still missing after load`);
            }
        });
        this.load.start();
    }

    updateSceneWithConfig(config, centerX, centerY) {
        // Update the scene config
        this.sceneConfig = config;

        // Clear ONLY scene content text, not UI overlays (e.g. FPS monitor text).
        // Previous behavior destroyed all Text objects, which also removed the FPS overlay.
        if (Array.isArray(this._contentTextObjects) && this._contentTextObjects.length > 0) {
            this._contentTextObjects.forEach((t) => {
                try {
                    if (t && !t.destroyed) t.destroy();
                } catch (_) {
                    // ignore
                }
            });
            this._contentTextObjects = [];
        } else {
            // Back-compat fallback: destroy Text objects except those explicitly named for overlays.
            const textObjects = this.children.list.filter(child => child.type === 'Text' && child.name !== 'perf-fps');
            textObjects.forEach(text => text.destroy());
        }

        // Update background
        if (config.background?.color) {
            this.cameras.main.setBackgroundColor(config.background.color);
            console.log(`${this.scene.key}: Updated background color to ${config.background.color}`);
        }

        // Recreate text elements
        if (config.text && config.text.enabled !== false && (!Array.isArray(config.text) || config.text.length > 0)) {
            this.createTextElements(config.text, centerX, centerY);
            console.log(`${this.scene.key}: Updated scene with ${Array.isArray(config.text) ? config.text.length : 1} text element(s)`);
        }

        // Re-setup controls with new config
        this.setupControls(config);
    }

    /**
     * Handle resize for ConfigurableScene (non-parallax backgrounds)
     */
    handleResizeConfigurable(gameSize) {
        if (!this.cameras || !this.cameras.main) {
            console.warn(`${this.scene.key}.handleResizeConfigurable: Camera not available`);
            return;
        }

        this.updateLayoutMetrics();

        const config = this.sceneConfig || {};

        // Update background image position and scale
        if (config.background?.image && !config.parallax) {
            const textureKey = config.background.textureKey || 'scene-bg';
            const bgImage = this.children.list.find(child =>
                child.type === 'Image' && child.texture && child.texture.key === textureKey
            );

            if (bgImage) {
                const screenW = this.cameras.main.width;
                const screenH = this.cameras.main.height;
                bgImage.setPosition(this.cameras.main.centerX, this.cameras.main.centerY);
                const cfgScale = config.background?.scale;
                const imgCoverScale = Math.max(screenW / bgImage.width, screenH / bgImage.height);
                bgImage.setScale(cfgScale != null ? cfgScale : imgCoverScale);

                if (this.worldWidth && this.worldHeight) {
                    this.worldScale = Math.min(screenW / this.worldWidth, screenH / this.worldHeight);
                }
            }
        }

        // Nav menu repositioning is handled by BaseScene's resize listener

        // Update settings menu position (edge-anchored)
        if (this.settingsMenu) {
            const padding = 15;
            const buttonSize = 40;
            const menuWidth = this.settingsMenu.menuWidth || 200;
            const rightX = this.cameras.main.width - padding - buttonSize / 2;
            const topY = padding + buttonSize / 2;
            const menuHeight = this.settingsMenu.menuHeight || 100;
            const maxMenuX = this.cameras.main.width - padding - menuWidth / 2;
            const minMenuX = padding + menuWidth / 2;
            const preferredMenuX = rightX - buttonSize / 2 - padding;
            const menuX = Math.max(minMenuX, Math.min(maxMenuX, preferredMenuX));
            const menuY = topY + buttonSize / 2 + menuHeight / 2;

            if (this.settingsMenu.button) {
                this.settingsMenu.button.setPosition(rightX, topY);
            }
            if (this.settingsMenu.icon) {
                this.settingsMenu.icon.setPosition(rightX, topY);
            }
            if (this.settingsMenu.container) {
                this.settingsMenu.container.setPosition(menuX, menuY);
            }

            this.settingsMenu.menuX = menuX;
            this.settingsMenu.menuY = menuY;
        }

        if (this.muteButton) {
            const padding = 15;
            const buttonSize = 40;
            const x = padding + buttonSize / 2;
            const y = this.cameras.main.height - padding - buttonSize / 2;
            if (this.muteButton.bg) this.muteButton.bg.setPosition(x, y);
            if (this.muteButton.icon) this.muteButton.icon.setPosition(x, y);
        }

        this.repositionContent();
    }

    loadConfigSync() {
        // Try to get cached config first
        if (this.configKey && window.configManager) {
            const cachedConfig = window.configManager.configs[this.configKey];
            if (cachedConfig) {
                this.sceneConfig = cachedConfig;
                console.log(`${this.scene.key}: Using cached config for ${this.configKey}`);
                return;
            }
        }

        // If no cached config and no sceneConfig, use default
        if (!this.sceneConfig) {
            this.sceneConfig = this.getDefaultConfig();
            console.log(`${this.scene.key}: Using default config (will try async load)`);
        }

        // Also try to preload the config if not cached
        if (this.configKey && window.configManager && !window.configManager.configs[this.configKey]) {
            // Start async load in background (won't block rendering)
            window.configManager.loadConfig(this.configKey).then(loadedConfig => {
                if (loadedConfig) {
                    this.sceneConfig = loadedConfig;
                    console.log(`${this.scene.key}: Config loaded asynchronously, updating scene`);
                    // Could update scene here if needed
                }
            }).catch(error => {
                console.warn(`${this.scene.key}: Failed to load config asynchronously:`, error);
            });
        }
    }

    createTextElements(textConfig, centerX, centerY) {
        // Reset tracked content texts for this render pass
        this._contentTextObjects = [];

        const isLikelyTitle = (item) => {
            if (!item || typeof item !== 'object') return false;
            if (item.y !== undefined) return false; // user positioned explicitly
            const size = String(item.fontSize || '').toLowerCase();
            const isLarge = size.includes('48') || size.includes('44') || size.includes('40');
            const isCentered = !item.align || item.align === 'center';
            return isLarge && isCentered;
        };

        const isTextBox = (item) => {
            if (!item || typeof item !== 'object') return false;
            const style = item.style || {};
            return !!(style.backgroundColor || style.padding || style.wordWrap);
        };

        if (Array.isArray(textConfig)) {
            const shouldElevateTitle =
                textConfig.length >= 2 &&
                isLikelyTitle(textConfig[0]) &&
                isTextBox(textConfig[1]);

            // If the first item looks like a title and the second looks like a textbox,
            // place the title near the top so it doesn't get covered by the textbox background.
            const titleY = shouldElevateTitle
                ? Math.max(56, Math.round(this.cameras.main.height * 0.12))
                : null;

            const bodyTopY = shouldElevateTitle ? titleY + 80 : null;

            textConfig.forEach((textItem, index) => {
                const overrides = {};

                if (shouldElevateTitle && index === 0) {
                    overrides.y = titleY;
                    overrides.depth = 30;
                }

                // Treat textbox-like content as top-anchored so it doesn't extend upward over the title.
                if (isTextBox(textItem) && textItem.origin === undefined) {
                    overrides.origin = { x: 0.5, y: 0 };
                    overrides.depth = overrides.depth ?? 20;
                }

                if (shouldElevateTitle && index === 1 && textItem.y === undefined) {
                    overrides.y = bodyTopY;
                }

                const t = this.createTextElement(textItem, centerX, centerY, index, overrides);
                if (t) this._contentTextObjects.push(t);
            });
        } else if (typeof textConfig === 'object') {
            // Single text element
            const t = this.createTextElement(textConfig, centerX, centerY);
            if (t) this._contentTextObjects.push(t);
        }
    }

    createTextElement(textItem, centerX, centerY, index = 0, overrides = {}) {
        const hasConfigX = textItem.x !== undefined;
        const hasConfigY = textItem.y !== undefined;

        let x, y;
        if (overrides.x !== undefined) {
            x = overrides.x;
        } else if (hasConfigX) {
            x = this.designToScreen(textItem.x, 0).x;
        } else {
            x = centerX;
        }

        if (overrides.y !== undefined) {
            y = overrides.y;
        } else if (hasConfigY) {
            y = this.designToScreen(0, textItem.y).y;
        } else {
            y = centerY - 50 + (index * 100);
        }

        const content = textItem.content || textItem.text || 'Placeholder';
        const style = {
            fontSize: textItem.fontSize || '48px',
            fontFamily: textItem.fontFamily || 'Arial',
            color: textItem.color || '#FFD700',
            align: textItem.align || 'center',
            ...textItem.style
        };

        const text = this.add.text(x, y, content, style);

        if (hasConfigX) text._designX = textItem.x;
        if (hasConfigY) text._designY = textItem.y;

        const origin = overrides.origin !== undefined ? overrides.origin : textItem.origin;
        if (origin !== false) {
            if (Array.isArray(origin)) {
                text.setOrigin(origin[0], origin[1]);
            } else if (origin && typeof origin === 'object') {
                text.setOrigin(origin.x !== undefined ? origin.x : 0.5, origin.y !== undefined ? origin.y : 0.5);
            } else if (typeof origin === 'number') {
                text.setOrigin(origin);
            } else {
                text.setOrigin(0.5);
            }
        }

        const depth = overrides.depth !== undefined ? overrides.depth : textItem.depth;
        if (depth !== undefined) {
            text.setDepth(depth);
        }

        if (textItem.animation) {
            this.addTextAnimation(text, textItem.animation);
        }

        return text;
    }

    addTextAnimation(text, animationConfig) {
        if (animationConfig.type === 'fadeIn') {
            text.setAlpha(0);
            this.tweens.add({
                targets: text,
                alpha: 1,
                duration: animationConfig.duration || 1000,
                delay: animationConfig.delay || 0
            });
        } else if (animationConfig.type === 'slideIn') {
            const startX = text.x;
            const startY = text.y;
            text.x = startX + (animationConfig.fromX || -200);
            text.y = startY + (animationConfig.fromY || 0);
            this.tweens.add({
                targets: text,
                x: startX,
                y: startY,
                duration: animationConfig.duration || 1000,
                delay: animationConfig.delay || 0,
                ease: animationConfig.ease || 'Power2'
            });
        }
    }

    setupControls(config) {
        // If no config passed, use sceneConfig (for calls from OpeningScene.create())
        if (!config) {
            config = this.sceneConfig || this.getDefaultConfig();
        }

        const controls = config.controls || {};
        const transition = config.transition || {};

        // Default: enable click and keyboard
        const clickToAdvance = controls.clickToAdvance !== false;
        const keyboardShortcuts = controls.keyboardShortcuts !== false;

        // Note: clickToAdvance is disabled - use navigation menu instead
        // Keyboard shortcuts and navigation menu are the only ways to navigate

        // ConfigurableScene can call setupControls() more than once (e.g. updateSceneWithConfig()).
        // Keep handlers stable by unregistering prior callbacks and using `.on` (not `.once`) so
        // a blocked keypress doesn't permanently disable navigation for the scene.
        if (!this._navKeyHandlers) {
            this._navKeyHandlers = {};
        }

        // Helper to check if any input element has focus (avoid stealing keys from chat/inputs)
        const isInputFocused = () => {
            const activeElement = document.activeElement;
            return !!(activeElement && (
                activeElement.tagName === 'INPUT' ||
                activeElement.tagName === 'TEXTAREA' ||
                activeElement.isContentEditable
            ));
        };

        const offIfPresent = (eventName, handlerKey) => {
            const handler = this._navKeyHandlers[handlerKey];
            if (handler && this.input?.keyboard) {
                this.input.keyboard.off(eventName, handler);
            }
        };

        // Remove old handlers (if any) before registering new ones
        offIfPresent('keydown-SPACE', 'space');
        offIfPresent('keydown-DOWN', 'down');
        offIfPresent('keydown-UP', 'up');
        offIfPresent('keydown-LEFT', 'left');
        offIfPresent('keydown-RIGHT', 'right');

        if (keyboardShortcuts && this.input?.keyboard) {
            // Step-level: Down arrow or Space = next step (defaults to next scene for stepless scenes)
            this._navKeyHandlers.space = () => {
                if (isInputFocused()) return;
                if (this.isTransitioning) return;

                if (window.sceneManager) {
                    const currentIndex = window.sceneManager.sceneOrder.indexOf(this.scene.key);
                    const isLastScene = currentIndex === window.sceneManager.sceneOrder.length - 1;
                    if (isLastScene) {
                        console.log(`${this.scene.key}: Already on last scene, cannot go forward (SPACE disabled)`);
                        return;
                    }
                }

                this.transitionOut(transition);
            };

            this._navKeyHandlers.down = () => {
                if (isInputFocused()) return;
                if (this.isTransitioning) return;

                if (window.sceneManager) {
                    const currentIndex = window.sceneManager.sceneOrder.indexOf(this.scene.key);
                    const isLastScene = currentIndex === window.sceneManager.sceneOrder.length - 1;
                    if (isLastScene) {
                        console.log(`${this.scene.key}: Already on last scene, cannot go forward (DOWN disabled)`);
                        return;
                    }
                }

                this.transitionOut(transition);
            };

            // Step-level: Up arrow = previous step (defaults to previous scene for stepless scenes)
            this._navKeyHandlers.up = () => {
                if (isInputFocused()) return;
                if (this.isTransitioning) return;

                if (this.scene.key === 'OpeningScene') {
                    console.log('OpeningScene: Cannot go back further than OpeningScene');
                    return;
                }

                this.previousScene();
            };

            // Scene-level: Left arrow = previous scene
            this._navKeyHandlers.left = () => {
                if (isInputFocused()) return;
                if (this.isTransitioning) return;

                if (this.scene.key === 'OpeningScene') {
                    console.log('OpeningScene: Cannot go back further than OpeningScene');
                    return;
                }

                this.previousScene();
            };

            // Scene-level: Right arrow = next scene
            this._navKeyHandlers.right = () => {
                if (isInputFocused()) return;
                if (this.isTransitioning) return;

                if (window.sceneManager) {
                    const currentIndex = window.sceneManager.sceneOrder.indexOf(this.scene.key);
                    const isLastScene = currentIndex === window.sceneManager.sceneOrder.length - 1;
                    if (isLastScene) {
                        console.log(`${this.scene.key}: Already on last scene, cannot go forward (RIGHT arrow disabled)`);
                        return;
                    }
                }

                this.transitionOut(transition);
            };

            // Step-level navigation (Down/Space = next step, Up = prev step)
            this.input.keyboard.on('keydown-SPACE', this._navKeyHandlers.space);
            this.input.keyboard.on('keydown-DOWN', this._navKeyHandlers.down);

            if (controls.allowBack !== false) {
                this.input.keyboard.on('keydown-UP', this._navKeyHandlers.up);
            }

            // Scene-level navigation (Right = next scene, Left = prev scene)
            this.input.keyboard.on('keydown-RIGHT', this._navKeyHandlers.right);

            if (controls.allowBack !== false) {
                this.input.keyboard.on('keydown-LEFT', this._navKeyHandlers.left);
            }
        }
    }

    transitionOut(transitionConfig) {
        // Reset flag if scene was restarted (safety check)
        if (this.isTransitioning && !this.cameras.main.isFading) {
            console.warn(`${this.scene.key}: Resetting stuck transition flag`);
            this.isTransitioning = false;
        }

        if (this.isTransitioning) {
            console.warn(`${this.scene.key}: Already transitioning, ignoring duplicate call`);
            return;
        }

        // Stop any active narration so it doesn't bleed into the next scene
        if (window.narrationService) window.narrationService.stop();

        // Set flag immediately to prevent duplicate calls
        this.isTransitioning = true;

        const duration = transitionConfig?.fadeOut || transitionConfig?.duration || 500;
        const nextScene = transitionConfig?.nextScene;

        console.log(`${this.scene.key}: Transitioning out to ${nextScene || 'next scene'}`);

        // TEMPORARY: Skip fade-out for debugging (same as fade-in)
        console.log(`${this.scene.key}: Skipping fade-out, transitioning immediately`);
        this.transitionToNextScene(nextScene);

        /* DISABLED FOR DEBUGGING
        this.cameras.main.fadeOut(duration, 0, 0, 0);
        this.cameras.main.once('fadeoutcomplete', () => {
            console.log(`${this.scene.key}: Fade out complete, starting transition to ${nextScene || 'next'}`);
            this.transitionToNextScene(nextScene);
        });
        */
    }

    transitionToNextScene(nextScene) {
        console.log(`${this.scene.key}: transitionToNextScene called with: ${nextScene}`);

        try {
            if (nextScene && window.sceneManager) {
                // Check if nextScene is the same as current (prevent loop)
                const currentKey = this.scene.key;
                if (nextScene === currentKey) {
                    handleError(new Error('Cannot transition to itself'), `${this.scene.key}.transitionToNextScene`, this);
                    this.cameras.main.fadeIn(500, 0, 0, 0);
                    this.isTransitioning = false;
                    return;
                }

                console.log(`${this.scene.key}: Calling sceneManager.goToScene(${nextScene})`);
                const success = window.sceneManager.goToScene(nextScene);
                if (!success) {
                    console.warn(`${this.scene.key}: Failed to go to ${nextScene}, trying nextScene()`);
                    window.sceneManager.nextScene();
                } else {
                    console.log(`${this.scene.key}: goToScene returned success`);
                }
                // Don't reset flag here - scene is transitioning away
            } else if (window.sceneManager) {
                // Check if we're on the last scene
                const currentIndex = window.sceneManager.sceneOrder.indexOf(this.scene.key);
                const isLastScene = currentIndex === window.sceneManager.sceneOrder.length - 1;

                if (isLastScene) {
                    console.log(`${this.scene.key}: Already on last scene, cannot go forward`);
                    this.isTransitioning = false;
                    return;
                }

                console.log(`${this.scene.key}: No nextScene specified, calling nextScene()`);
                window.sceneManager.nextScene();
                // Don't reset flag here - scene is transitioning away
            } else {
                console.warn(`${this.scene.key}: No sceneManager, stopping scene`);
                this.scene.stop();
                this.isTransitioning = false;
            }
        } catch (error) {
            handleError(error, `${this.scene.key}.transitionToNextScene`, this);
            // Fade back in on error
            this.cameras.main.fadeIn(500, 0, 0, 0);
            this.isTransitioning = false;
        }
    }

    /**
     * Compute layout metrics from current screen size and design resolution.
     * Sets fitScale, offsetX, offsetY, coverScale for design-to-screen mapping.
     */
    updateLayoutMetrics() {
        const screenW = this.cameras.main.width;
        const screenH = this.cameras.main.height;
        this.fitScale = Math.min(screenW / this.designWidth, screenH / this.designHeight);
        this.offsetX = (screenW - this.designWidth * this.fitScale) / 2;
        this.offsetY = (screenH - this.designHeight * this.fitScale) / 2;
        this.coverScale = Math.max(screenW / this.designWidth, screenH / this.designHeight);
    }

    /**
     * Convert design-space coordinates to screen-space coordinates.
     *
     * Mathematically equivalent to OpeningScene.worldToScreen() when both
     * systems use 1920x1080 dimensions. OpeningScene retains its own
     * worldToScreen() because it derives dimensions from the background
     * image and uses FIT-mode scaling (letterbox bars), while this method
     * uses fixed design dimensions with COVER-mode backgrounds.
     *
     * @param {number} designX - X position in design space (0–1920 default)
     * @param {number} designY - Y position in design space (0–1080 default)
     * @returns {{ x: number, y: number }} Screen-space coordinates
     */
    designToScreen(designX, designY) {
        return {
            x: designX * this.fitScale + this.offsetX,
            y: designY * this.fitScale + this.offsetY
        };
    }

    /**
     * Convert design-space scale factor to screen-space scale factor.
     * @param {number} designScale - Scale in design space (1.0 = design size)
     * @returns {number} Screen-space scale
     */
    designScaleToScreen(designScale) {
        return designScale * this.fitScale;
    }

    /**
     * Ratio of current COVER scale to reference (designWidth×designHeight)
     * COVER scale. Overlay elements (conveyor belt, characters) multiply
     * design-space sizes by this value to stay proportional to the
     * COVER-scaled background at any viewport size.
     */
    bgCoverRatio() {
        if (!this.worldWidth || !this.worldHeight) return 1;
        const cam = this.cameras.main;
        const curCover = Math.max(cam.width / this.worldWidth, cam.height / this.worldHeight);
        const refCover = Math.max(this.designWidth / this.worldWidth, this.designHeight / this.worldHeight);
        return curCover / refCover;
    }

    /**
     * Convert design-space (1920×1080) coordinates to screen coordinates
     * that track with the COVER-scaled background image.
     */
    bgAlignedPosition(designX, designY) {
        const cam = this.cameras.main;
        const ratio = this.bgCoverRatio();
        return {
            x: cam.centerX + (designX - this.designWidth / 2) * ratio,
            y: cam.centerY + (designY - this.designHeight / 2) * ratio
        };
    }

    /**
     * Reposition content elements after resize. Subclasses override for custom behavior.
     * Default implementation repositions config-driven text using stored design-space coords.
     */
    repositionContent() {
        if (!Array.isArray(this._contentTextObjects)) return;
        for (const text of this._contentTextObjects) {
            if (!text || text.destroyed) continue;
            if (text._designX !== undefined && text._designY !== undefined) {
                const pos = this.designToScreen(text._designX, text._designY);
                text.setPosition(pos.x, pos.y);
            } else if (text._designX !== undefined) {
                text.x = this.designToScreen(text._designX, 0).x;
            } else if (text._designY !== undefined) {
                text.y = this.designToScreen(0, text._designY).y;
            }
        }
    }

    getDefaultConfig() {
        return {
            sceneId: this.scene.key,
            background: {
                color: '#1a1a1a'
            },
            text: [
                {
                    content: this.scene.key,
                    fontSize: '48px',
                    color: '#FFD700'
                },
                {
                    content: 'Placeholder - Coming Soon',
                    fontSize: '24px',
                    color: '#CCCCCC',
                    y: 100
                }
            ],
            controls: {
                clickToAdvance: true,
                keyboardShortcuts: true
            },
            transition: {
                fadeIn: 500,
                fadeOut: 500
            }
        };
    }
}
