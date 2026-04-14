import Phaser from 'phaser';
import { PerformanceMonitor } from '../utils/PerformanceMonitor.js';
import { handleError } from '../utils/errorHandler.js';
import { StateService } from '../services/StateService.js';
import { uiBridge } from '../bridge/UIBridge.js';

/**
 * Base Scene Class
 * All presentation scenes extend this for common functionality
 */
export class BaseScene extends Phaser.Scene {
    static FPS_PREF_KEY = 'agentcore.fpsDisplayEnabled';
    static LETTERBOX_PREF_KEY = 'agentcore.letterboxOverlayEnabled';

    static getPersistedLetterboxEnabled() {
        try {
            if (typeof localStorage === 'undefined') return null;
            const raw = localStorage.getItem(BaseScene.LETTERBOX_PREF_KEY);
            if (raw === null) return null;
            return raw === 'true';
        } catch (_) {
            return null;
        }
    }

    static setPersistedLetterboxEnabled(enabled) {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(BaseScene.LETTERBOX_PREF_KEY, enabled ? 'true' : 'false');
            }
        } catch (_) { /* ignore */ }
    }

    /**
     * Read persisted FPS display preference.
     * @returns {boolean|null} true/false if set, otherwise null
     */
    static getPersistedFpsDisplayEnabled() {
        try {
            if (typeof localStorage === 'undefined') return null;
            const raw = localStorage.getItem(BaseScene.FPS_PREF_KEY);
            if (raw === null) return null;
            if (raw === 'true') return true;
            if (raw === 'false') return false;
            return null;
        } catch (_) {
            return null;
        }
    }

    /**
     * Persist FPS display preference and apply global flags used by scenes.
     * @param {boolean} enabled
     */
    static setPersistedFpsDisplayEnabled(enabled) {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(BaseScene.FPS_PREF_KEY, enabled ? 'true' : 'false');
            }
        } catch (_) {
            // Ignore storage failures
        }

        // Global knobs used by OpeningScene/ConfigurableScene to enable on new scenes.
        window.enablePerformanceMonitoring = !!enabled;
        window.showPerformanceOnScreen = !!enabled;
    }

    /**
     * Apply persisted preference to global flags (no-op if unset).
     * Call early in scene lifecycle so new scenes read consistent flags.
     */
    static applyPersistedFpsPreferenceToGlobals() {
        const persisted = BaseScene.getPersistedFpsDisplayEnabled();
        if (persisted === null) return;
        window.enablePerformanceMonitoring = persisted;
        window.showPerformanceOnScreen = persisted;
    }

    static ASSET_RETRY_MAX = 2;
    static ASSET_RETRY_DELAY_MS = 800;

    constructor(config) {
        super({ key: config.sceneId || config.key });
        this.sceneConfig = config;
        this.assetsLoaded = false;
        this.performanceMonitor = null;
        this.isTransitioning = false;
        this._assetRetries = new Map();
    }

    /**
     * Initialize scene (called before preload)
     * Restores state from StateService if available
     * @param {Object} data - Data passed from previous scene
     */
    init(data) {
        // Reset transition flag
        this.isTransitioning = false;

        this._installAssetRetryHandler();

        // Ensure global performance flags reflect the user's saved preference.
        BaseScene.applyPersistedFpsPreferenceToGlobals();

        // TASK 6: Restore state from StateService (AC: Third Given-When-Then)
        try {
            const stateService = new StateService(this);
            window.stateService = stateService;
            if (window.sceneManager && typeof window.sceneManager.setStateService === 'function') {
                window.sceneManager.setStateService(stateService);
            }

            const state = stateService.getState();
            if (state.presentation) {
                console.log(`${this.scene.key}: Restored presentation state`);
            }
            if (state.agentCore && state.agentCore.runtimeSessionId) {
                console.log(`${this.scene.key}: Restored AgentCore session:`, state.agentCore.runtimeSessionId);
            }
            if (state.presentation && state.presentation.demoState) {
                console.log(`${this.scene.key}: Restored demo state`);
            }
        } catch (error) {
            handleError(error, `${this.scene.key}.init.restoreState`, this);
        }

        // Notify Preact NavMenu (and others) of the active scene
        uiBridge.emit('ui:scene-changed', { sceneKey: this.scene.key });

        // Call parent init if it exists
        if (super.init) {
            super.init(data);
        }
    }

    /**
     * Automatically retry failed asset loads (handles transient CDN 503s).
     * Wired up once per scene in init() before preload() runs.
     */
    _installAssetRetryHandler() {
        this._assetRetries.clear();
        this.load.on('loaderror', (file) => {
            const key = file.key;
            const attempt = (this._assetRetries.get(key) || 0) + 1;
            if (attempt > BaseScene.ASSET_RETRY_MAX) {
                console.warn(`[BaseScene] Asset "${key}" failed after ${BaseScene.ASSET_RETRY_MAX} retries: ${file.src}`);
                return;
            }
            this._assetRetries.set(key, attempt);
            console.log(`[BaseScene] Retrying asset "${key}" (attempt ${attempt}/${BaseScene.ASSET_RETRY_MAX}): ${file.src}`);

            this.time.delayedCall(BaseScene.ASSET_RETRY_DELAY_MS * attempt, () => {
                if (this.textures?.exists(key) || this.cache?.audio?.exists(key)) return;
                const loader = this.load;
                const busted = file.src + (file.src.includes('?') ? '&' : '?') + '_r=' + attempt;
                if (file.type === 'image') loader.image(key, busted);
                else if (file.type === 'spritesheet') loader.spritesheet(key, busted, file.config);
                else if (file.type === 'audio') loader.audio(key, busted);
                else if (file.type === 'video') loader.video(key, busted);
                else loader.file(file);
                loader.start();
            });
        });
    }

    /**
     * Initialize performance monitoring
     * Can be enabled via scene config or manually
     * @param {boolean} force - Force creation even if not in config
     */
    initPerformanceMonitoring(force = false) {
        // If monitor already exists, don't recreate
        if (this.performanceMonitor && !force) {
            return;
        }

        // Check if performance monitoring is enabled in config or forced
        const enableMonitoring =
            force ||
            this.sceneConfig?.performance?.monitor ||
            window.enablePerformanceMonitoring ||
            false;
        const showOnScreen =
            force ||
            this.sceneConfig?.performance?.showOnScreen ||
            window.showPerformanceOnScreen ||
            false;

        if (enableMonitoring || force) {
            this.performanceMonitor = new PerformanceMonitor(this);
            this.performanceMonitor.enable(!!showOnScreen);

            // Keep settings menu toggle in sync if it exists.
            if (this.settingsMenu && this.settingsMenu.fpsText) {
                const isOn = !!(this.performanceMonitor && this.performanceMonitor.enabled && this.performanceMonitor.fpsText);
                this.settingsMenu.fpsText.setText(isOn ? 'ON' : 'OFF');
                this.settingsMenu.fpsText.setColor(isOn ? '#4ECDC4' : '#FF6B6B');
            }
        }
    }

    /**
     * Get performance report
     * @returns {Object|null} Performance metrics or null if monitoring disabled
     */
    getPerformanceReport() {
        if (this.performanceMonitor) {
            return this.performanceMonitor.getReport();
        }
        return null;
    }

    /**
     * Setup background (image, color, or gradient)
     */
    setupBackground() {
        const bg = this.sceneConfig.background || {};

        if (bg.color) {
            this.cameras.main.setBackgroundColor(bg.color);
        }

        if (bg.image) {
            this.add.image(this.cameras.main.centerX, this.cameras.main.centerY, bg.image)
                .setDisplaySize(this.cameras.main.width, this.cameras.main.height);
        }
    }

    /**
     * Setup audio (music, ambient, effects)
     */
    setupAudio() {
        const bg = this.sceneConfig.background || {};

        if (bg.music) {
            this.music = this.sound.add(bg.music, {
                volume: bg.volume || 0.7,
                loop: bg.loop !== false
            });
            this.music.play();
        }

        if (bg.ambient) {
            this.ambient = this.sound.add(bg.ambient, {
                volume: bg.ambientVolume || 0.3,
                loop: true
            });
            this.ambient.play();
        }
    }

    /**
     * Setup controls (keyboard shortcuts only - no click anywhere)
     */
    setupControls() {
        const controls = this.sceneConfig.controls || {};

        // Note: clickToAdvance is disabled - use navigation menu instead

        if (controls.keyboardShortcuts !== false) {
            // Helper to check if any input element has focus
            const isInputFocused = () => {
                const activeElement = document.activeElement;
                const isFocused = activeElement && (
                    activeElement.tagName === 'INPUT' ||
                    activeElement.tagName === 'TEXTAREA' ||
                    activeElement.isContentEditable
                );

                // Debug logging
                if (isFocused) {
                    console.log('BaseScene: Input is focused, blocking keyboard shortcut. Active element:', activeElement.tagName, activeElement.id);
                }

                return isFocused;
            };

            // Step-level: Down/Space = next step
            this.input.keyboard.on('keydown-SPACE', (event) => {
                if (!isInputFocused()) {
                    this.advanceScene();
                }
            });

            this.input.keyboard.on('keydown-DOWN', (event) => {
                if (!isInputFocused()) {
                    this.advanceScene();
                }
            });

            // Step-level: Up = previous step
            this.input.keyboard.on('keydown-UP', () => {
                if (!isInputFocused()) {
                    this.previousScene();
                }
            });

            // Scene-level: Left = prev scene, Right = next scene
            this.input.keyboard.on('keydown-LEFT', () => {
                if (!isInputFocused()) {
                    this.previousScene();
                }
            });

            this.input.keyboard.on('keydown-RIGHT', () => {
                if (!isInputFocused()) {
                    this.advanceScene();
                }
            });
        }
    }

    /**
     * Create navigation menu at bottom center
     * Collapsible - hidden by default, shows on hover
     */
    createNavigationMenu() {
        this._initNavHandlers();
    }

    /** @deprecated Nav menu is now NavMenu.jsx — this method is a no-op stub. */
    _initNavHandlers() {
        // Set sentinel so callers that guard on `if (!this.navMenu)` don't re-run.
        this.navMenu = {};
    }

    /** @deprecated — kept only so callers that reference hoverZone/container don't crash. */
    _createNavigationMenuPhaser() {
        const centerX = this.cameras.main.centerX;
        const bottomY = this.cameras.main.height - 20;
        const menuDepth = 100000; // EXTREMELY HIGH depth to appear above EVERYTHING

        // Create hover zone at bottom of screen (invisible, but detects hover)
        const hoverZone = this.add.rectangle(centerX, bottomY, this.cameras.main.width, 80, 0x000000, 0);
        hoverZone.setDepth(menuDepth);
        hoverZone.setInteractive({ useHandCursor: false });
        hoverZone.setOrigin(0.5, 1); // Anchor at bottom center
        hoverZone.setScrollFactor(0, 0); // Fixed to screen, not world

        // Create collapsed indicator (subtle dot/line) - positioned near bottom of screen
        // Position it 3px UP from bottom edge so it's fully visible (6px tall, so top at height-9, bottom at height-3)
        const indicator = this.add.rectangle(centerX, this.cameras.main.height - 3, 60, 6, 0xAAAAAA, 0.7);
        indicator.setDepth(menuDepth + 1);
        indicator.setOrigin(0.5, 1); // Bottom edge anchored
        indicator.setAlpha(0.7); // Visible but subtle
        indicator.setScrollFactor(0, 0); // Fixed to screen, not world

        // Create menu container (hidden by default)
        const menuContainer = this.add.container(centerX, bottomY);
        menuContainer.setDepth(menuDepth + 2);
        menuContainer.setAlpha(0);
        menuContainer.setVisible(false);
        menuContainer.setScrollFactor(0, 0); // Fixed to screen, not world

        // Menu background
        const menuBg = this.add.rectangle(0, 0, 200, 60, 0x1a1a1a, 0.9);
        menuBg.setStrokeStyle(2, 0xFFD700);
        menuContainer.add(menuBg);

        // Left arrow button
        const leftArrow = this.add.text(-60, 0, '◀', {
            fontSize: '32px',
            fontFamily: 'Arial',
            color: '#FFD700',
            align: 'center'
        });
        leftArrow.setOrigin(0.5);
        leftArrow.setInteractive({ useHandCursor: true });
        leftArrow.setDepth(menuDepth + 3);
        menuContainer.add(leftArrow);

        // Right arrow button
        const rightArrow = this.add.text(60, 0, '▶', {
            fontSize: '32px',
            fontFamily: 'Arial',
            color: '#FFD700',
            align: 'center'
        });
        rightArrow.setOrigin(0.5);
        rightArrow.setInteractive({ useHandCursor: true });
        rightArrow.setDepth(menuDepth + 3);
        menuContainer.add(rightArrow);

        // Slide counter (X/Y) between arrows
        const slideCounter = this.add.text(0, 0, '1/1', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#FFD700',
            align: 'center'
        });
        slideCounter.setOrigin(0.5);
        slideCounter.setDepth(menuDepth + 3);
        menuContainer.add(slideCounter);

        // Check if we can go back/forward
        const canGoBack = () => {
            if (!window.sceneManager) return false;
            const currentIndex = window.sceneManager.sceneOrder.indexOf(this.scene.key);
            return currentIndex > 0;
        };

        const canGoForward = () => {
            if (!window.sceneManager) return false;
            const currentIndex = window.sceneManager.sceneOrder.indexOf(this.scene.key);
            return currentIndex < window.sceneManager.sceneOrder.length - 1;
        };

        // Update arrow visibility and interactivity
        const updateArrows = () => {
            const back = canGoBack();
            const forward = canGoForward();

            leftArrow.setAlpha(back ? 1 : 0.3);
            leftArrow.setInteractive(back);

            rightArrow.setAlpha(forward ? 1 : 0.3);
            rightArrow.setInteractive(forward);

            // Update slide counter
            if (window.sceneManager) {
                const currentIndex = window.sceneManager.sceneOrder.indexOf(this.scene.key);
                const current = currentIndex; // 0-indexed
                const total = window.sceneManager.sceneOrder.length - 1;
                slideCounter.setText(`${current}/${total}`);
            }
        };

        updateArrows();

        // Left arrow click
        leftArrow.on('pointerdown', (pointer, localX, localY, event) => {
            // Prevent scene-level pointerdown handlers (e.g. click-to-advance content)
            // from running when the nav arrow is clicked.
            if (event && typeof event.stopPropagation === 'function') {
                event.stopPropagation();
            }
            if (canGoBack() && !this.isTransitioning) {
                this.previousScene();
            }
        });

        // Right arrow click
        rightArrow.on('pointerdown', (pointer, localX, localY, event) => {
            // Prevent scene-level pointerdown handlers (e.g. click-to-advance content)
            // from running when the nav arrow is clicked.
            if (event && typeof event.stopPropagation === 'function') {
                event.stopPropagation();
            }
            if (canGoForward() && !this.isTransitioning) {
                this.advanceScene();
            }
        });

        // Hover effects
        leftArrow.on('pointerover', () => {
            if (canGoBack()) {
                leftArrow.setScale(1.2);
                leftArrow.setColor('#FFAA00');
            }
        });
        leftArrow.on('pointerout', () => {
            leftArrow.setScale(1);
            leftArrow.setColor('#FFD700');
        });

        rightArrow.on('pointerover', () => {
            if (canGoForward()) {
                rightArrow.setScale(1.2);
                rightArrow.setColor('#FFAA00');
            }
        });
        rightArrow.on('pointerout', () => {
            rightArrow.setScale(1);
            rightArrow.setColor('#FFD700');
        });

        // Show menu on hover
        let showMenuTween = null;
        let hideMenuTween = null;

        const showMenu = () => {
            if (hideMenuTween) {
                hideMenuTween.stop();
                hideMenuTween = null;
            }

            menuContainer.setVisible(true);
            if (showMenuTween) {
                showMenuTween.stop();
            }
            showMenuTween = this.tweens.add({
                targets: menuContainer,
                alpha: 1,
                y: bottomY - 10,
                duration: 200,
                ease: 'Power2'
            });

            indicator.setAlpha(0);
        };

        const hideMenu = () => {
            if (showMenuTween) {
                showMenuTween.stop();
                showMenuTween = null;
            }

            if (hideMenuTween) {
                hideMenuTween.stop();
            }
            hideMenuTween = this.tweens.add({
                targets: menuContainer,
                alpha: 0,
                y: bottomY,
                duration: 200,
                ease: 'Power2',
                onComplete: () => {
                    menuContainer.setVisible(false);
                }
            });

            indicator.setAlpha(0.7);
        };

        // Make menu container interactive for hover detection
        menuContainer.setInteractive(new Phaser.Geom.Rectangle(-100, -30, 200, 60), Phaser.Geom.Rectangle.Contains);

        // Track hide timer and menu visibility state
        let hideTimer = null;
        let isMenuHovered = false;

        const cancelHide = () => {
            if (hideTimer) {
                hideTimer.remove();
                hideTimer = null;
            }
        };

        const scheduleHide = () => {
            // Only schedule hide if menu is not being hovered
            if (isMenuHovered) {
                return;
            }

            cancelHide();
            hideTimer = this.time.delayedCall(300, () => {
                // Double-check before hiding
                if (!isMenuHovered) {
                    hideMenu();
                }
                hideTimer = null;
            });
        };

        // Show menu on hover - cancel any pending hide
        const onHover = () => {
            isMenuHovered = true;
            cancelHide();
            showMenu();
        };

        const onLeave = () => {
            // Check if pointer is still over any menu element
            // Use a small delay to allow pointer to move to another menu element
            this.time.delayedCall(50, () => {
                // Check if pointer is over hover zone, menu container, or any menu element
                const pointer = this.input.activePointer;
                const hoverBounds = hoverZone.getBounds();
                const menuBounds = menuContainer.getBounds();

                const overHover = hoverBounds.contains(pointer.x, pointer.y);
                const overMenu = menuBounds.contains(pointer.x, pointer.y);

                if (!overHover && !overMenu) {
                    isMenuHovered = false;
                    scheduleHide();
                } else {
                    isMenuHovered = true;
                }
            });
        };

        // Hover zone interactions
        hoverZone.on('pointerover', onHover);
        menuContainer.on('pointerover', onHover);
        menuBg.on('pointerover', onHover);
        leftArrow.on('pointerover', onHover);
        rightArrow.on('pointerover', onHover);

        // Hide menu when leaving hover zone or menu area
        hoverZone.on('pointerout', onLeave);
        menuContainer.on('pointerout', onLeave);
        menuBg.on('pointerout', onLeave);
        leftArrow.on('pointerout', onLeave);
        rightArrow.on('pointerout', onLeave);

        // Store references
        this.navMenu = {
            container: menuContainer,
            indicator: indicator,
            hoverZone: hoverZone,
            leftArrow: leftArrow,
            rightArrow: rightArrow,
            updateArrows: updateArrows
        };

        // Keep nav menu anchored to bottom-center on window resize
        this.scale.on('resize', () => {
            if (!this.navMenu || !this.scene.isActive()) return;
            if (!this.cameras || !this.cameras.main) return;
            const bottomY = this.cameras.main.height - 20;
            this.navMenu.hoverZone.setPosition(this.cameras.main.centerX, bottomY);
            this.navMenu.hoverZone.setSize(this.cameras.main.width, 80);
            this.navMenu.indicator.setPosition(this.cameras.main.centerX, this.cameras.main.height - 3);
            this.navMenu.container.setPosition(this.cameras.main.centerX, bottomY);
        });

        // IMPORTANT: Check if pointer is already over the hover zone when menu is created
        // This handles the case where the user clicks "next" and the mouse is already at the bottom
        // Without this, the menu won't show until the mouse moves (no mouseenter event)
        this.time.delayedCall(50, () => {
            if (this.input && this.input.activePointer) {
                const pointer = this.input.activePointer;
                const hoverBounds = hoverZone.getBounds();

                if (hoverBounds.contains(pointer.x, pointer.y)) {
                    // Mouse is already over the hover zone - show menu immediately
                    isMenuHovered = true;
                    showMenu();
                }
            }
        });
    }

    /**
     * Setup camera controls (pan, zoom, follow)
     */
    setupCamera() {
        const camera = this.sceneConfig.camera || {};

        if (camera.pan) {
            this.cameras.main.pan(camera.pan.x || 0, camera.pan.y || 0, camera.pan.duration || 1000);
        }

        if (camera.zoom) {
            this.cameras.main.setZoom(camera.zoom);
        }

        if (camera.follow) {
            const target = this.children.getByName(camera.follow.target);
            if (target) {
                this.cameras.main.startFollow(target);
            }
        }
    }

    /**
     * Show modal window
     */
    showModal(config) {
        const modal = this.add.container(this.cameras.main.centerX, this.cameras.main.centerY);

        // Background overlay
        const overlay = this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x000000, 0.7);
        modal.add(overlay);

        // Modal background
        const modalBg = this.add.rectangle(0, 0, config.width || 800, config.height || 600, 0x2a2a2a);
        modal.add(modalBg);

        // Title
        if (config.title) {
            const title = this.add.text(0, -250, config.title, {
                fontSize: 32,
                color: '#FFD700',
                fontFamily: 'Courier New'
            });
            title.setOrigin(0.5);
            modal.add(title);
        }

        // Content
        if (config.content) {
            const content = this.add.text(0, 0, config.content, {
                fontSize: 18,
                color: '#FFFFFF',
                fontFamily: 'Courier New',
                wordWrap: { width: config.width - 100 || 700 }
            });
            content.setOrigin(0.5);
            modal.add(content);
        }

        // Close button
        const closeBtn = this.add.text(0, 250, 'Close (ESC)', {
            fontSize: 16,
            color: '#FFD700',
            fontFamily: 'Courier New'
        });
        closeBtn.setOrigin(0.5);
        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerdown', () => {
            modal.destroy();
        });
        modal.add(closeBtn);

        // ESC to close
        this.input.keyboard.once('keydown-ESC', () => {
            modal.destroy();
        });

        return modal;
    }

    /**
     * Advance to next scene
     * Coordinates with SceneManager for state preservation
     */
    advanceScene() {
        // TASK 5: Coordinate with SceneManager for state preservation (AC: First Given-When-Then)
        // Prevent multiple transitions
        if (this.isTransitioning) {
            console.warn(`${this.scene.key}: Transition already in progress, ignoring advanceScene`);
            return;
        }

        this.isTransitioning = true;

        if (window.sceneManager) {
            // State preservation is handled by SceneManager.nextScene() → goToScene()
            const started = window.sceneManager.nextScene();
            // If there was nowhere to go (or it resolved to current scene), immediately unlock.
            if (!started) {
                this.isTransitioning = false;
            } else {
                // Safety: use wall-clock timeout (not scene timer) so unlock still runs even if
                // scene timers pause during transition edge-cases.
                window.setTimeout(() => {
                    try {
                        const activeKey = window.sceneManager?.getCurrentScene?.()?.scene?.key;
                        if (this.scene.isActive() && this.isTransitioning && activeKey === this.scene.key) {
                            console.warn(`${this.scene.key}: Transition appears stalled, resetting transition flag`);
                            this.isTransitioning = false;
                        }
                    } catch (_) {
                        // Ignore
                    }
                }, 1200);
            }
        } else {
            this.isTransitioning = false;
        }
    }

    /**
     * Go to previous scene
     * Coordinates with SceneManager for state preservation
     */
    previousScene() {
        // TASK 5: Coordinate with SceneManager for state preservation (AC: First Given-When-Then)
        // Prevent multiple transitions
        if (this.isTransitioning) {
            console.warn(`${this.scene.key}: Transition already in progress, ignoring previousScene`);
            return;
        }

        this.isTransitioning = true;

        if (window.sceneManager) {
            // State preservation is handled by SceneManager.previousScene() → goToScene()
            const started = window.sceneManager.previousScene();
            // If there was nowhere to go (or it resolved to current scene), immediately unlock.
            if (!started) {
                this.isTransitioning = false;
            } else {
                // Safety: use wall-clock timeout (not scene timer) so unlock still runs even if
                // scene timers pause during transition edge-cases.
                window.setTimeout(() => {
                    try {
                        const activeKey = window.sceneManager?.getCurrentScene?.()?.scene?.key;
                        if (this.scene.isActive() && this.isTransitioning && activeKey === this.scene.key) {
                            console.warn(`${this.scene.key}: Transition appears stalled, resetting transition flag`);
                            this.isTransitioning = false;
                        }
                    } catch (_) {
                        // Ignore
                    }
                }, 1200);
            }
        } else {
            this.isTransitioning = false;
        }
    }

    /**
     * Transition out
     */
    transitionOut(duration = 1000, nextScene = null) {
        this.cameras.main.fadeOut(duration, 0, 0, 0);

        if (this.music) {
            this.tweens.add({
                targets: this.music,
                volume: 0,
                duration: duration,
                onComplete: () => {
                    this.music.stop();
                }
            });
        }

        this.cameras.main.once('camerafadeoutcomplete', () => {
            if (nextScene) {
                if (window.sceneManager) {
                    window.sceneManager.goToScene(nextScene);
                } else {
                    this.scene.start(nextScene);
                }
            } else {
                this.advanceScene();
            }
        });
    }

    /**
     * Transition in
     */
    transitionIn(duration = 1000) {
        this.cameras.main.fadeIn(duration, 0, 0, 0);
    }

    /**
     * Create settings menu (subtle, collapsible)
     * Includes sound toggle and FPS display toggle
     */
    /**
     * Wire up the Preact SettingsMenu via UIBridge.
     * Called by every scene's create() — replaces the old Phaser-object menu.
     */
    createSettingsMenu() {
        this._initSettingsHandlers();
    }

    /** Emit current settings state to the Preact SettingsMenu. */
    _emitSettingsState() {
        const muteState = (this.volumeSettings && this.volumeSettings.global === 0) || !!this.isMuted;
        uiBridge.emit('settings:state', {
            sound: !muteState,
            fps: BaseScene.getPersistedFpsDisplayEnabled(),
            letterbox: BaseScene.getPersistedLetterboxEnabled(),
            narration: window.narrationService?.enabled ?? false,
            autoAdvance: window.narrationService?.autoAdvance ?? false,
            syncBroadcast: window.sceneManager?.syncBroadcastEnabled ?? false,
            showUrl: BaseScene._showUrl ?? false,
        });
    }

    /** Register UIBridge listeners for settings actions; clean up on scene shutdown. */
    _initSettingsHandlers() {
        this._emitSettingsState();

        const unsubs = [
            uiBridge.on('settings:sound', () => {
                this.toggleMute();
                this._emitSettingsState();
            }),
            uiBridge.on('settings:fps', () => {
                if (!this.performanceMonitor) this.initPerformanceMonitoring(true);
                if (this.performanceMonitor) {
                    const currentlyEnabled = this.performanceMonitor.enabled && this.performanceMonitor.fpsText;
                    if (currentlyEnabled) {
                        this.performanceMonitor.disable();
                        BaseScene.setPersistedFpsDisplayEnabled(false);
                    } else {
                        this.performanceMonitor.enable(true);
                        BaseScene.setPersistedFpsDisplayEnabled(true);
                    }
                }
                this._emitSettingsState();
            }),
            uiBridge.on('settings:letterbox', () => {
                const newEnabled = !BaseScene.getPersistedLetterboxEnabled();
                BaseScene.setPersistedLetterboxEnabled(newEnabled);
                this.setLetterboxOverlayVisible(newEnabled);
                this._emitSettingsState();
            }),
            uiBridge.on('settings:scene-picker', () => {
                if (window.sceneManager) window.sceneManager.goToScene('ScenePicker');
            }),
            uiBridge.on('settings:narration', () => {
                if (window.narrationService) {
                    const newState = window.narrationService.toggle();
                    if (newState && typeof this._scheduleEnterNarration === 'function') {
                        this._scheduleEnterNarration();
                    }
                }
                this._emitSettingsState();
            }),
            uiBridge.on('settings:auto-advance', () => {
                if (window.narrationService) window.narrationService.toggleAutoAdvance();
                this._emitSettingsState();
            }),
            uiBridge.on('settings:sync-broadcast', () => {
                if (window.sceneManager) {
                    window.sceneManager.syncBroadcastEnabled = !window.sceneManager.syncBroadcastEnabled;
                }
                this._emitSettingsState();
            }),
            uiBridge.on('settings:show-url', () => {
                BaseScene._showUrl = !(BaseScene._showUrl ?? false);
                uiBridge.emit('ui:show-url', { visible: BaseScene._showUrl });
                this._emitSettingsState();
            }),
        ];

        this.events.once('shutdown', () => unsubs.forEach(fn => fn()));
    }

    /** @deprecated Settings menu is now SettingsMenu.jsx — this method is a no-op. */
    createMenuIcon(rightX, topY, buttonSize, menuDepth, menuX, menuY, menuWidth, menuHeight, padding) {
        return;
        // Create subtle settings button at top-right
        const settingsButton = this.add.rectangle(rightX, topY, buttonSize, buttonSize, 0x000000, 0.2);
        settingsButton.setStrokeStyle(1, 0x888888, 0.3);
        settingsButton.setDepth(menuDepth);
        settingsButton.setInteractive({ useHandCursor: true });
        settingsButton.setScrollFactor(0, 0); // Fixed to screen, not world

        // Create favicon icon instead of gear emoji
        const gearIcon = this.add.image(rightX, topY, 'favicon');
        gearIcon.setScale(0.6); // Scale down to fit in button
        gearIcon.setOrigin(0.5);
        gearIcon.setDepth(menuDepth + 1);
        gearIcon.setAlpha(0.5);
        gearIcon.setInteractive({ useHandCursor: true });
        gearIcon.setScrollFactor(0, 0); // Fixed to screen, not world

        // Create settings menu container (hidden by default)
        const menuContainer = this.add.container(menuX, menuY);
        menuContainer.setDepth(menuDepth + 2);
        menuContainer.setAlpha(0);
        menuContainer.setVisible(false);
        menuContainer.setScrollFactor(0, 0); // Fixed to screen, not world

        // Menu background
        const menuBg = this.add.rectangle(0, 0, menuWidth, menuHeight, 0x1a1a1a, 0.9);
        menuBg.setStrokeStyle(2, 0xFFD700);
        menuContainer.add(menuBg);

        const labelX = -80;
        const toggleX = 60;
        const rowSpacing = 32;
        const firstRowY = -48;
        const labelStyle = { fontSize: '14px', fontFamily: 'Arial', color: '#FFD700' };
        const toggleTextStyle = { fontSize: '12px', fontFamily: 'Arial' };

        const makeToggleBg = (y) => {
            const bg = this.add.rectangle(toggleX, y, 50, 24, 0x333333, 0.8);
            bg.setStrokeStyle(1, 0x666666);
            bg.setInteractive({ useHandCursor: true });
            menuContainer.add(bg);
            return bg;
        };

        const makeToggleText = (y, text, color) => {
            const t = this.add.text(toggleX, y, text, { ...toggleTextStyle, color });
            t.setOrigin(0.5);
            t.setInteractive({ useHandCursor: true });
            menuContainer.add(t);
            return t;
        };

        const makeLabel = (y, text) => {
            const l = this.add.text(labelX, y, text, labelStyle);
            l.setOrigin(0, 0.5);
            menuContainer.add(l);
            return l;
        };

        // Row 1 - Sound toggle
        const row1Y = firstRowY;
        const currentMuteState = (this.volumeSettings && this.volumeSettings.global === 0) || this.isMuted;
        makeLabel(row1Y, 'Sound:');
        const soundToggleBg = makeToggleBg(row1Y);
        const soundToggleText = makeToggleText(row1Y,
            currentMuteState ? 'OFF' : 'ON',
            currentMuteState ? '#FF6B6B' : '#4ECDC4');

        // Row 2 - FPS toggle
        const row2Y = firstRowY + rowSpacing;
        const fpsEnabledNow = !!(this.performanceMonitor && this.performanceMonitor.enabled && this.performanceMonitor.fpsText);
        const fpsPersisted = BaseScene.getPersistedFpsDisplayEnabled();
        const fpsEnabled = fpsPersisted === null ? fpsEnabledNow : fpsPersisted;
        makeLabel(row2Y, 'FPS Display:');
        const fpsToggleBg = makeToggleBg(row2Y);
        const fpsToggleText = makeToggleText(row2Y,
            fpsEnabled ? 'ON' : 'OFF',
            fpsEnabled ? '#4ECDC4' : '#FF6B6B');

        // Row 3 - Letterbox overlay toggle
        const row3Y = firstRowY + rowSpacing * 2;
        const lbPersisted = BaseScene.getPersistedLetterboxEnabled();
        const lbEnabled = lbPersisted === null ? true : lbPersisted;
        makeLabel(row3Y, 'Letterbox:');
        const lbToggleBg = makeToggleBg(row3Y);
        const lbToggleText = makeToggleText(row3Y,
            lbEnabled ? 'ON' : 'OFF',
            lbEnabled ? '#4ECDC4' : '#FF6B6B');

        // Row 4 - Scene Picker button
        const row4Y = firstRowY + rowSpacing * 3;
        makeLabel(row4Y, 'Scene Picker:');
        const navButton = makeToggleBg(row4Y);
        const navButtonText = makeToggleText(row4Y, 'OPEN', '#FFD700');

        // Scene Picker button handler
        const openScenePicker = (pointer, localX, localY, event) => {
            if (event) {
                event.stopPropagation();
            }
            console.log('Scene Picker button clicked');
            if (window.sceneManager) {
                window.sceneManager.goToScene('ScenePicker');
            }
        };

        navButton.on('pointerdown', openScenePicker);
        navButtonText.on('pointerdown', openScenePicker);

        // Hover effect for Scene Picker button
        navButton.on('pointerover', () => {
            navButton.setFillStyle(0x444444, 0.9);
            navButtonText.setColor('#FFEE55');
        });
        navButton.on('pointerout', () => {
            navButton.setFillStyle(0x333333, 0.8);
            navButtonText.setColor('#FFD700');
        });

        // Sound toggle handler
        const toggleSound = (pointer, localX, localY, event) => {
            if (event) {
                event.stopPropagation();
            }
            console.log('Sound toggle clicked');
            this.toggleMute();
            // Update state after toggle (check both volumeSettings and isMuted)
            const newMuteState = (this.volumeSettings && this.volumeSettings.global === 0) || this.isMuted;
            soundToggleText.setText(newMuteState ? 'OFF' : 'ON');
            soundToggleText.setColor(newMuteState ? '#FF6B6B' : '#4ECDC4');
            console.log('Sound toggle state:', newMuteState ? 'OFF' : 'ON');
        };

        soundToggleBg.on('pointerdown', toggleSound);
        soundToggleText.on('pointerdown', toggleSound);

        // FPS toggle handler
        const toggleFPS = (pointer, localX, localY, event) => {
            if (event) {
                event.stopPropagation();
            }
            console.log('FPS toggle clicked');

            // Initialize performance monitor if it doesn't exist (force creation)
            if (!this.performanceMonitor) {
                console.log('Creating performance monitor...');
                this.initPerformanceMonitoring(true);
            }

            if (this.performanceMonitor) {
                const currentlyEnabled = this.performanceMonitor.enabled && this.performanceMonitor.fpsText;
                console.log('FPS currently enabled:', currentlyEnabled);

                if (currentlyEnabled) {
                    // Disable FPS display
                    this.performanceMonitor.disable();
                    BaseScene.setPersistedFpsDisplayEnabled(false);
                    fpsToggleText.setText('OFF');
                    fpsToggleText.setColor('#FF6B6B');
                    console.log('FPS display disabled');
                } else {
                    // Enable FPS display
                    this.performanceMonitor.enable(true);
                    BaseScene.setPersistedFpsDisplayEnabled(true);
                    fpsToggleText.setText('ON');
                    fpsToggleText.setColor('#4ECDC4');
                    console.log('FPS display enabled');
                }
            } else {
                handleError(new Error('Failed to create performance monitor'), 'BaseScene.createSettingsMenu', this);
            }
        };

        fpsToggleBg.on('pointerdown', toggleFPS);
        fpsToggleText.on('pointerdown', toggleFPS);

        // Letterbox toggle handler
        const toggleLetterbox = (pointer, localX, localY, event) => {
            if (event) event.stopPropagation();
            const nowEnabled = lbToggleText.text === 'ON';
            const newEnabled = !nowEnabled;
            BaseScene.setPersistedLetterboxEnabled(newEnabled);
            lbToggleText.setText(newEnabled ? 'ON' : 'OFF');
            lbToggleText.setColor(newEnabled ? '#4ECDC4' : '#FF6B6B');
            this.setLetterboxOverlayVisible(newEnabled);
        };

        lbToggleBg.on('pointerdown', toggleLetterbox);
        lbToggleText.on('pointerdown', toggleLetterbox);

        // Row 5 - Narration toggle
        const row5Y = firstRowY + rowSpacing * 4;
        const narrationEnabled = !!(window.narrationService && window.narrationService.enabled);
        makeLabel(row5Y, 'Narration:');
        const narrToggleBg = makeToggleBg(row5Y);
        const narrToggleText = makeToggleText(row5Y,
            narrationEnabled ? 'ON' : 'OFF',
            narrationEnabled ? '#4ECDC4' : '#FF6B6B');

        const toggleNarration = (pointer, localX, localY, event) => {
            if (event) event.stopPropagation();
            if (!window.narrationService) return;
            const newState = window.narrationService.toggle();
            narrToggleText.setText(newState ? 'ON' : 'OFF');
            narrToggleText.setColor(newState ? '#4ECDC4' : '#FF6B6B');
            if (newState && typeof this._scheduleEnterNarration === 'function') {
                this._scheduleEnterNarration();
            }
        };

        narrToggleBg.on('pointerdown', toggleNarration);
        narrToggleText.on('pointerdown', toggleNarration);

        // Row 6 - Auto-Advance toggle
        const row6Y = firstRowY + rowSpacing * 5;
        const autoAdvEnabled = !!(window.narrationService && window.narrationService.autoAdvance);
        makeLabel(row6Y, 'Auto-Advance:');
        const autoAdvToggleBg = makeToggleBg(row6Y);
        const autoAdvToggleText = makeToggleText(row6Y,
            autoAdvEnabled ? 'ON' : 'OFF',
            autoAdvEnabled ? '#4ECDC4' : '#FF6B6B');

        const toggleAutoAdvance = (pointer, localX, localY, event) => {
            if (event) event.stopPropagation();
            if (!window.narrationService) return;
            const newState = window.narrationService.toggleAutoAdvance();
            autoAdvToggleText.setText(newState ? 'ON' : 'OFF');
            autoAdvToggleText.setColor(newState ? '#4ECDC4' : '#FF6B6B');
        };

        autoAdvToggleBg.on('pointerdown', toggleAutoAdvance);
        autoAdvToggleText.on('pointerdown', toggleAutoAdvance);

        // Show/hide menu logic (similar to navigation menu)
        let showMenuTween = null;
        let hideMenuTween = null;
        let hideTimer = null;
        let isMenuHovered = false;

        const showMenu = () => {
            if (hideMenuTween) {
                hideMenuTween.stop();
                hideMenuTween = null;
            }
            if (hideTimer) {
                clearTimeout(hideTimer);
                hideTimer = null;
            }

            menuContainer.setVisible(true);
            if (showMenuTween) {
                showMenuTween.stop();
            }
            showMenuTween = this.tweens.add({
                targets: menuContainer,
                alpha: 1,
                y: menuY,
                duration: 200,
                ease: 'Power2'
            });
        };

        const hideMenu = () => {
            if (showMenuTween) {
                showMenuTween.stop();
                showMenuTween = null;
            }

            if (hideMenuTween) {
                hideMenuTween.stop();
            }
            hideMenuTween = this.tweens.add({
                targets: menuContainer,
                alpha: 0,
                y: menuY - 10,
                duration: 200,
                ease: 'Power2',
                onComplete: () => {
                    menuContainer.setVisible(false);
                }
            });
        };

        const scheduleHide = () => {
            if (isMenuHovered) return;
            if (hideTimer) clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
                if (!isMenuHovered) {
                    hideMenu();
                }
                hideTimer = null;
            }, 300);
        };

        // Settings button interactions
        settingsButton.on('pointerover', () => {
            settingsButton.setFillStyle(0x000000, 0.4);
            settingsButton.setStrokeStyle(1, 0xaaaaaa, 0.5);
            gearIcon.setAlpha(0.7);
            showMenu();
        });

        settingsButton.on('pointerout', () => {
            settingsButton.setFillStyle(0x000000, 0.2);
            settingsButton.setStrokeStyle(1, 0x888888, 0.3);
            gearIcon.setAlpha(0.5);
            scheduleHide();
        });

        gearIcon.on('pointerover', () => {
            settingsButton.setFillStyle(0x000000, 0.4);
            settingsButton.setStrokeStyle(1, 0xaaaaaa, 0.5);
            gearIcon.setAlpha(0.7);
            showMenu();
        });

        gearIcon.on('pointerout', () => {
            settingsButton.setFillStyle(0x000000, 0.2);
            settingsButton.setStrokeStyle(1, 0x888888, 0.3);
            gearIcon.setAlpha(0.5);
            scheduleHide();
        });

        // Menu container interactions - make sure the entire menu area is interactive
        menuContainer.setInteractive(new Phaser.Geom.Rectangle(-menuWidth/2, -menuHeight/2, menuWidth, menuHeight), Phaser.Geom.Rectangle.Contains);

        // Also make menu background interactive
        menuBg.setInteractive({ useHandCursor: false });

        // Keep menu visible when hovering over it
        const keepMenuVisible = () => {
            isMenuHovered = true;
            if (hideTimer) {
                clearTimeout(hideTimer);
                hideTimer = null;
            }
            // Cancel any hide animation
            if (hideMenuTween) {
                hideMenuTween.stop();
                hideMenuTween = null;
            }
            // Ensure menu is visible and fully opaque
            if (!menuContainer.visible) {
                menuContainer.setVisible(true);
            }
            if (menuContainer.alpha < 1) {
                menuContainer.setAlpha(1);
            }
        };

        menuContainer.on('pointerover', keepMenuVisible);
        menuBg.on('pointerover', keepMenuVisible);

        // Make all interactive elements in the menu keep it visible
        soundToggleBg.on('pointerover', keepMenuVisible);
        fpsToggleBg.on('pointerover', keepMenuVisible);
        navButton.on('pointerover', keepMenuVisible);
        lbToggleBg.on('pointerover', keepMenuVisible);

        // When leaving any interactive element, schedule hide after delay
        const onLeaveElement = () => {
            isMenuHovered = false;
            setTimeout(() => {
                if (!isMenuHovered) {
                    scheduleHide();
                }
            }, 50);
        };

        soundToggleBg.on('pointerout', onLeaveElement);
        fpsToggleBg.on('pointerout', onLeaveElement);
        navButton.on('pointerout', onLeaveElement);
        lbToggleBg.on('pointerout', onLeaveElement);
        menuBg.on('pointerout', onLeaveElement);

        // Only hide when mouse truly leaves the menu container
        menuContainer.on('pointerout', () => {
            // Reset hover flag when leaving menu container
            isMenuHovered = false;
            // Small delay to check if mouse moved to another menu element
            setTimeout(() => {
                // If keepMenuVisible was called, isMenuHovered will be true
                // Only hide if mouse is truly gone
                if (!isMenuHovered) {
                    scheduleHide();
                }
            }, 50); // Reduced delay for faster response
        });

        // Store references
        this.settingsMenu = {
            button: settingsButton,
            icon: gearIcon,
            container: menuContainer,
            soundToggle: soundToggleBg,
            soundText: soundToggleText,
            fpsToggle: fpsToggleBg,
            fpsText: fpsToggleText
        };

        // If FPS was previously enabled, ensure globals are set so subsequent scenes initialize it too.
        if (fpsEnabled) {
            BaseScene.setPersistedFpsDisplayEnabled(true);
        }
    }

    /**
     * Create a step progress indicator (dots) for scenes with multiple steps.
     * Call once during create(), then call updateStepIndicator() on each step change.
     * @param {number} totalSteps - Total number of steps
     * @param {number} currentStep - Current step (0-based)
     * @param {Object} [options] - Optional overrides
     * @param {number} [options.y] - Y position (default: height - 15, bottom of screen)
     * @param {number} [options.dotRadius] - Radius of each dot (default: 3)
     * @param {number} [options.spacing] - Center-to-center spacing (default: 16)
     * @param {number} [options.activeColor] - Active dot color (default: 0xFFD700 gold)
     * @param {number} [options.inactiveColor] - Inactive dot color (default: 0x555555)
     * @param {number} [options.activeAlpha] - Active dot alpha (default: 1)
     * @param {number} [options.inactiveAlpha] - Inactive dot alpha (default: 0.5)
     */
    createStepIndicator(totalSteps, currentStep = 0, options = {}) {
        if (totalSteps < 2) return;

        const dotRadius = options.dotRadius || 3;
        const spacing = options.spacing || 16;
        const activeColor = options.activeColor ?? 0xFFD700;
        const inactiveColor = options.inactiveColor ?? 0x999999;
        const activeAlpha = options.activeAlpha ?? 1;
        const inactiveAlpha = options.inactiveAlpha ?? 0.7;
        const depth = 99999;

        const centerX = this.cameras.main.centerX;
        const y = options.y ?? (this.cameras.main.height - 15);

        const container = this.add.container(centerX, y);
        container.setDepth(depth);
        container.setScrollFactor(0, 0);

        const totalWidth = (totalSteps - 1) * spacing;
        const startX = -totalWidth / 2;

        const dots = [];
        for (let i = 0; i < totalSteps; i++) {
            const isActive = i === currentStep;
            const dot = this.add.circle(
                startX + i * spacing, 0,
                isActive ? dotRadius + 1 : dotRadius,
                isActive ? activeColor : inactiveColor,
                isActive ? activeAlpha : inactiveAlpha
            );
            container.add(dot);
            dots.push(dot);
        }

        this._stepIndicator = {
            container,
            dots,
            totalSteps,
            currentStep,
            dotRadius,
            spacing,
            activeColor,
            inactiveColor,
            activeAlpha,
            inactiveAlpha,
            baseY: y
        };

        this.scale.on('resize', this._repositionStepIndicator, this);
    }

    /**
     * Update the step indicator to highlight a new current step.
     * @param {number} currentStep - New current step (0-based)
     */
    updateStepIndicator(currentStep) {
        const si = this._stepIndicator;
        if (!si) return;

        si.currentStep = currentStep;
        for (let i = 0; i < si.dots.length; i++) {
            const isActive = i === currentStep;
            const dot = si.dots[i];
            dot.setRadius(isActive ? si.dotRadius + 1 : si.dotRadius);
            dot.setFillStyle(
                isActive ? si.activeColor : si.inactiveColor,
                isActive ? si.activeAlpha : si.inactiveAlpha
            );
        }

        this._broadcastStepSync(currentStep);
    }

    /**
     * Broadcast a step change to the practice-tool sync channel.
     * Only fires when the SceneManager has syncBroadcastEnabled.
     */
    _broadcastStepSync(stepIndex) {
        try {
            const sm = window.sceneManager;
            if (!sm?.syncBroadcastEnabled) return;
            const sceneKey = this.scene.key;
            sm._ensureSyncWs().then(() => {
                if (!sm._syncWs || sm._syncWs.readyState !== WebSocket.OPEN) {
                    console.warn('[Sync] WebSocket not open, cannot broadcast step:', sceneKey, stepIndex);
                    return;
                }
                const payload = {
                    type: 'sync:scene',
                    sceneKey,
                    sceneIndex: sm.sceneOrder.indexOf(sceneKey),
                    stepIndex,
                };
                console.log('[Sync] Broadcasting step change:', payload);
                sm._syncWs.send(JSON.stringify(payload));
            }).catch(() => {});
        } catch {
            // Non-fatal
        }
    }

    /** @private Reposition step indicator on resize */
    _repositionStepIndicator() {
        const si = this._stepIndicator;
        if (!si || !si.container || !this.cameras?.main) return;
        si.container.setPosition(
            this.cameras.main.centerX,
            this.cameras.main.height - 15
        );
    }

    /** Override in subclasses that support letterbox overlays. */
    setLetterboxOverlayVisible(_visible) { /* no-op */ }

    /**
     * Toggle mute/unmute state
     * Can be called from settings menu or programmatically
     * OpeningScene overrides this with more complex volume management
     */
    toggleMute() {
        this.isMuted = !this.isMuted;

        // Mute/unmute all audio (simple implementation for BaseScene)
        // OpeningScene overrides this with volumeSettings management
        if (this.music) {
            this.music.setVolume(this.isMuted ? 0 : (this.sceneConfig?.background?.musicVolume || 0.2));
        }
        if (this.ambient) {
            this.ambient.setVolume(this.isMuted ? 0 : (this.sceneConfig?.background?.ambientVolume || 1.0));
        }

        // Update mute button icon if it exists (legacy support)
        if (this.muteButton && this.muteButton.icon) {
            this.muteButton.icon.setText(this.isMuted ? '🔇' : '🔊');
        }

        // Update settings menu if it exists
        if (this.settingsMenu && this.settingsMenu.soundText) {
            const muteState = (this.volumeSettings && this.volumeSettings.global === 0) || this.isMuted;
            this.settingsMenu.soundText.setText(muteState ? 'OFF' : 'ON');
            this.settingsMenu.soundText.setColor(muteState ? '#FF6B6B' : '#4ECDC4');
        }

        console.log(`Audio ${this.isMuted ? 'muted' : 'unmuted'}`);
    }

    /**
     * Cleanup when scene is stopped
     */
    stop() {
        console.log(`BaseScene.stop() called for ${this.scene.key}`);

        if (this.performanceMonitor) {
            this.performanceMonitor.disable();
        }

        // Stop all music
        if (this.music) {
            console.log(`Stopping music in ${this.scene.key}`);
            this.music.stop();
            this.music.destroy();
            this.music = null;
        }

        // Stop all ambient sounds
        if (this.ambient) {
            console.log(`Stopping ambient in ${this.scene.key}`);
            this.ambient.stop();
            this.ambient.destroy();
            this.ambient = null;
        }

        // Stop cityAmbient (OpeningScene specific, but check here too)
        if (this.cityAmbient) {
            console.log(`Stopping cityAmbient in ${this.scene.key}`);
            this.cityAmbient.stop();
            this.cityAmbient.destroy();
            this.cityAmbient = null;
        }

        // Stop all sounds in this scene
        if (this.sound) {
            this.sound.stopAll();
        }

        super.stop();
    }
}

