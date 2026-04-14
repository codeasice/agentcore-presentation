import { ConfigurableScene } from './ConfigurableScene.js';
import { handleError } from '../utils/errorHandler.js';

/**
 * Vision Scene
 * Displays utopian and dystopian visions of agent futures
 * Uses vintage steampunk viewfinder device with circular disk rotation
 * Features click-to-advance navigation and paper printer animation
 */
export class VisionScene extends ConfigurableScene {
    constructor() {
        super({
            key: 'VisionScene',
            sceneId: 'VisionScene',
            configKey: '4-vision'
        });

        // Disk state: 'utopia' or 'dystopia'
        this.currentDisk = 'utopia';
        this.currentThemeIndex = 0;
        this.isAnimating = false;
        this.diskPresent = false; // Track if disk is currently attached

        // Theme data - will be loaded from config
        this.themes = null;
        // Device config - will be loaded from config
        this.deviceConfig = null;
        // Audio config - will be loaded from config
        this.audioConfig = null;
        // Active looping sound references (for cleanup)
        this.gearSound = null;
        this.printerSound = null;
    }

    preload() {
        console.log(`${this.scene.key}: VisionScene.preload() called`);

        // Call parent preload for config loading
        super.preload();

        // Note: Images will be loaded dynamically based on config in create()
        // For now, we'll load all theme images after config is available
        // This happens in the parent's preload which loads the config
    }

    create() {
        console.log(`${this.scene.key}: VisionScene.create() called`);

        // Call parent create for base scene setup
        super.create();

        // Immediately remove parent ConfigurableScene key handlers to prevent
        // them firing during async asset loading (which would set isTransitioning=true
        // and leave VisionScene stuck). VisionScene registers its own handlers later
        // in setupNavigation().
        if (this._navKeyHandlers) {
            const keysToRemove = [
                ['keydown-SPACE', 'space'],
                ['keydown-DOWN', 'down'],
                ['keydown-UP', 'up'],
                ['keydown-RIGHT', 'right'],
                ['keydown-LEFT', 'left']
            ];
            keysToRemove.forEach(([event, key]) => {
                if (this._navKeyHandlers[key]) {
                    this.input.keyboard.off(event, this._navKeyHandlers[key]);
                }
            });
            console.log(`${this.scene.key}: Removed parent nav handlers immediately after super.create()`);
        }

        // Load themes and device config
        if (this.sceneConfig && this.sceneConfig.themes && this.sceneConfig.device) {
            this.themes = this.sceneConfig.themes;
            this.deviceConfig = this.sceneConfig.device;
            console.log(`${this.scene.key}: Loaded ${this.themes.utopia.length} utopian themes and ${this.themes.dystopia.length} dystopian themes from config`);

            // Preload all theme images now that we have the config
            const imagesToLoad = [];

            // Collect all unique image keys from themes
            this.themes.utopia.forEach(theme => imagesToLoad.push(theme.image));
            this.themes.dystopia.forEach(theme => imagesToLoad.push(theme.image));

            // Load background image if configured
            if (this.sceneConfig.background && this.sceneConfig.background.type === 'image' && this.sceneConfig.background.image) {
                imagesToLoad.push(this.sceneConfig.background.image);
            }

            // Load device frame and disk template from config
            imagesToLoad.push(this.deviceConfig.frame.image);
            if (this.deviceConfig.diskTemplate) {
                imagesToLoad.push(this.deviceConfig.diskTemplate.image);
            }
            if (this.deviceConfig.viewfinder) {
                imagesToLoad.push(this.deviceConfig.viewfinder.image);
            }
            if (this.deviceConfig.lens) {
                imagesToLoad.push(this.deviceConfig.lens.image);
            }

            // Load gears if configured
            if (this.deviceConfig.gears && Array.isArray(this.deviceConfig.gears)) {
                this.deviceConfig.gears.forEach(gear => imagesToLoad.push(gear.image));
            }

            // Load robot hand if configured
            if (this.deviceConfig.robotHand) {
                imagesToLoad.push(this.deviceConfig.robotHand.image);
            }

            // Load audio config
            this.audioConfig = this.sceneConfig.audio || null;

            // Check if any images need loading
            const needsLoading = imagesToLoad.some(key => !this.textures.exists(key));

            // Check if any audio needs loading
            let audioToLoad = [];
            if (this.audioConfig && this.audioConfig.enabled) {
                const audioEntries = ['diskClick', 'paperPrint', 'gearAmbience', 'letterClick'];
                audioEntries.forEach(entryName => {
                    const entry = this.audioConfig[entryName];
                    if (entry && entry.enabled && entry.key && entry.path) {
                        if (!this.cache.audio.exists(entry.key)) {
                            audioToLoad.push(entry);
                        } else {
                            console.log(`${this.scene.key}: Audio already cached: ${entry.key}`);
                        }
                    }
                });
            }

            const needsAnyLoading = needsLoading || audioToLoad.length > 0;

            if (needsAnyLoading) {
                console.log(`${this.scene.key}: Loading ${imagesToLoad.length} images, ${audioToLoad.length} audio files...`);

                // Load images that don't exist yet
                imagesToLoad.forEach(imageKey => {
                    if (!this.textures.exists(imageKey)) {
                        // Map image key to file path
                        let imagePath;
                        if (imageKey === this.deviceConfig.frame.image) {
                            imagePath = this.deviceConfig.frame.path;
                        } else if (this.deviceConfig.diskTemplate && imageKey === this.deviceConfig.diskTemplate.image) {
                            imagePath = this.deviceConfig.diskTemplate.path;
                        } else if (this.deviceConfig.viewfinder && imageKey === this.deviceConfig.viewfinder.image) {
                            imagePath = this.deviceConfig.viewfinder.path;
                        } else if (this.deviceConfig.lens && imageKey === this.deviceConfig.lens.image) {
                            imagePath = this.deviceConfig.lens.path;
                        } else if (this.sceneConfig.background && imageKey === this.sceneConfig.background.image) {
                            imagePath = this.sceneConfig.background.path;
                        } else if (this.deviceConfig.gears) {
                            // Check if it's a gear image
                            const gear = this.deviceConfig.gears.find(g => g.image === imageKey);
                            if (gear) {
                                imagePath = gear.path;
                            } else {
                                imagePath = `assets/scenes/4-vision/${imageKey}.png`;
                            }
                        } else if (this.deviceConfig.robotHand && imageKey === this.deviceConfig.robotHand.image) {
                            imagePath = this.deviceConfig.robotHand.path;
                        } else {
                            imagePath = `assets/scenes/4-vision/${imageKey}.png`;
                        }
                        this.load.image(imageKey, imagePath);
                    }
                });

                // Load audio assets
                audioToLoad.forEach(entry => {
                    console.log(`${this.scene.key}: Loading audio: ${entry.key} from ${entry.path}`);
                    this.load.audio(entry.key, entry.path);
                });

                // Handle audio load errors gracefully (AC6)
                this.load.on('loaderror', (fileObj) => {
                    console.warn(`${this.scene.key}: Failed to load asset: ${fileObj.key} (${fileObj.url}) - continuing without it`);
                });

                // Start the load and wait for completion
                this.load.once('complete', () => {
                    this.verifyAudioAssets();
                    this.initializeScene();
                });
                this.load.start();
            } else {
                // All assets already loaded, initialize immediately
                this.verifyAudioAssets();
                this.initializeScene();
            }
        } else {
            console.error(`${this.scene.key}: Missing themes or device configuration!`);
            handleError(new Error('Missing themes or device configuration'), `${this.scene.key}.create`, this);
        }
    }

    /**
     * Initialize scene elements after images are loaded
     */
    initializeScene() {
        try {
            this.isTransitioning = false;
            this.isAnimating = false;

            this.currentDisk = 'utopia';
            this.currentThemeIndex = 0;
            this.diskPresent = false;
            this._currentViewfinderBgColor = null;

            // Add background image if configured (COVER mode, origin 0,0)
            if (this.sceneConfig.background && this.sceneConfig.background.type === 'image' && this.sceneConfig.background.image) {
                this.bgImage = this.add.image(0, 0, this.sceneConfig.background.image);
                this.bgImage.setOrigin(0, 0);
                this.bgImage.setDepth(-10);

                const scaleX = this.scale.width / this.bgImage.width;
                const scaleY = this.scale.height / this.bgImage.height;
                this.bgImage.setScale(Math.max(scaleX, scaleY));

                console.log(`${this.scene.key}: Background image set`);
            }

            // Compute device center in DESIGN-SPACE first, then convert
            const devicePos = this.deviceConfig.position || {};

            let designX = this.designWidth / 2;
            let designY = this.designHeight / 2;

            if (devicePos.x === 'left') designX = 0;
            else if (devicePos.x === 'right') designX = this.designWidth;
            else if (typeof devicePos.x === 'number') designX = devicePos.x;

            if (devicePos.y === 'top') designY = 0;
            else if (devicePos.y === 'bottom') designY = this.designHeight;
            else if (typeof devicePos.y === 'number') designY = devicePos.y;

            designX += (devicePos.offsetX || 0);
            designY += (devicePos.offsetY || 0);

            this._deviceDesignX = designX;
            this._deviceDesignY = designY;

            const deviceScreen = this.designToScreen(designX, designY);
            const deviceX = deviceScreen.x;
            const deviceY = deviceScreen.y;

            console.log(`${this.scene.key}: Device design-space (${designX}, ${designY}) → screen (${deviceX}, ${deviceY})`);

            // Generate disk textures from theme images
            this.generateDiskTextures();

            // Setup scene elements (all receive screen-space device center)
            this.setupGears(deviceX, deviceY);
            this.setupDeviceFrame(deviceX, deviceY);
            this.setupImageDisks(deviceX, deviceY);
            this.setupDiskPresence();
            this.setupViewfinder(deviceX, deviceY);
            this.setupLens(deviceX, deviceY);
            this.setupTitleDisplay(deviceX, deviceY);
            this.setupPaperPrinter(deviceX, deviceY);
            this.setupNavigation();

            // Create step progress dots (utopia + dystopia themes combined)
            const totalSteps = this.themes.utopia.length + this.themes.dystopia.length;
            this.createStepIndicator(totalSteps, 0);

            this.bringInDisk('utopia');
        } catch (error) {
            handleError(error, `${this.scene.key}.initializeScene`, this);
        }
    }

    /**
     * Verify audio assets loaded successfully and log status
     */
    verifyAudioAssets() {
        if (!this.audioConfig || !this.audioConfig.enabled) {
            console.log(`${this.scene.key}: Audio disabled or not configured`);
            return;
        }

        const audioEntries = ['diskClick', 'paperPrint', 'gearAmbience', 'letterClick'];
        audioEntries.forEach(entryName => {
            const entry = this.audioConfig[entryName];
            if (entry && entry.enabled && entry.key) {
                if (this.cache.audio.exists(entry.key)) {
                    console.log(`${this.scene.key}: Audio verified: ${entry.key}`);
                } else {
                    console.warn(`${this.scene.key}: Audio NOT loaded: ${entry.key} - sound will be skipped`);
                }
            }
        });
    }

    /**
     * Play a one-shot sound effect if audio is enabled and asset is loaded
     * @param {string} configKey - Key in audioConfig (e.g., 'diskClick', 'letterClick')
     * @param {object} overrides - Optional config overrides (volume, etc.)
     * @returns {boolean} Whether the sound was played
     */
    playSfx(configKey, overrides = {}) {
        if (!this.audioConfig || !this.audioConfig.enabled) return false;

        const entry = this.audioConfig[configKey];
        if (!entry || !entry.enabled || !entry.key) return false;

        if (!this.cache.audio.exists(entry.key)) return false;

        const volume = overrides.volume !== undefined ? overrides.volume : entry.volume;
        this.sound.play(entry.key, { volume });
        return true;
    }

    /**
     * Create and start a looping sound effect
     * @param {string} configKey - Key in audioConfig (e.g., 'paperPrint', 'gearAmbience')
     * @returns {Phaser.Sound.BaseSound|null} The sound instance, or null if unavailable
     */
    startLoopingSfx(configKey) {
        if (!this.audioConfig || !this.audioConfig.enabled) return null;

        const entry = this.audioConfig[configKey];
        if (!entry || !entry.enabled || !entry.key) return null;

        if (!this.cache.audio.exists(entry.key)) return null;

        const snd = this.sound.add(entry.key, {
            volume: entry.volume || 0.5,
            loop: true
        });
        snd.play();
        return snd;
    }

    /**
     * Stop and destroy a looping sound instance
     * @param {Phaser.Sound.BaseSound|null} snd
     */
    stopLoopingSfx(snd) {
        if (snd) {
            snd.stop();
            snd.destroy();
        }
    }

    /**
     * Generate disk textures from theme images
     */
    generateDiskTextures() {
        // Get disk generation config or use defaults
        const diskConfig = this.deviceConfig.diskGeneration || {};
        const diskSize = diskConfig.size || 600;
        const centerPos = diskSize / 2;
        const holeRadius = diskConfig.imageRadius || 220; // Distance from center to hole centers
        const imageSize = diskConfig.imageSize || 90; // Size of each thumbnail image

        console.log(`${this.scene.key}: Generating disks with size=${diskSize}, imageSize=${imageSize}, imageRadius=${holeRadius}`);

        // Generate utopian disk
        this.utopianDiskTexture = this.generateDiskTexture(
            this.themes.utopia,
            'utopian-disk',
            diskSize,
            centerPos,
            holeRadius,
            imageSize
        );

        // Generate dystopian disk
        this.dystopianDiskTexture = this.generateDiskTexture(
            this.themes.dystopia,
            'dystopian-disk',
            diskSize,
            centerPos,
            holeRadius,
            imageSize
        );

        console.log(`${this.scene.key}: Generated utopian and dystopian disk textures`);
    }

    /**
     * Generate a single disk texture from theme images
     */
    generateDiskTexture(themes, textureKey, diskSize, centerPos, holeRadius, imageSize) {
        if (this.textures.exists(textureKey)) {
            this.textures.remove(textureKey);
        }
        const rt = this.make.renderTexture({ width: diskSize, height: diskSize, x: -5000, y: -5000 }, false);

        // Arrange 6 images in a circle
        themes.forEach((theme, index) => {
            const angle = (index / 6) * Math.PI * 2 - Math.PI / 2; // Start at top, go clockwise
            const x = centerPos + Math.cos(angle) * holeRadius;
            const y = centerPos + Math.sin(angle) * holeRadius;

            // Create temporary image sprite
            const img = this.add.image(0, 0, theme.image);
            img.setScale(imageSize / img.width); // Scale to thumbnail size

            // Rotate image to point radially outward (bottom toward center)
            // Add 90 degrees because images start upright and we want bottom pointing to center
            img.setRotation(angle + Math.PI / 2);

            // Draw to render texture at calculated position
            rt.draw(img, x, y);

            // Clean up temporary sprite
            img.destroy();
        });

        // Save as permanent texture
        rt.saveTexture(textureKey);

        return textureKey;
    }

    /**
     * Setup rotating gears in the background
     */
    setupGears(centerX, centerY) {
        if (!this.deviceConfig.gears || !Array.isArray(this.deviceConfig.gears)) {
            return;
        }

        this.gears = [];
        this.leftGears = [];
        this.rightGears = [];
        this.gearTweens = [];

        const gearGroups = this.deviceConfig.gearGroups || { left: [], right: [] };

        this.deviceConfig.gears.forEach((gearConfig, index) => {
            const gearDesignX = this._deviceDesignX + (gearConfig.offsetX || 0);
            const gearDesignY = this._deviceDesignY + (gearConfig.offsetY || 0);
            const pos = this.designToScreen(gearDesignX, gearDesignY);
            const configScale = gearConfig.scale || 1.0;

            const gear = this.add.image(pos.x, pos.y, gearConfig.image);
            gear.setOrigin(0.5, 0.5);
            gear.setScale(this.designScaleToScreen(configScale));
            gear.setDepth(gearConfig.depth !== undefined ? gearConfig.depth : -5);
            gear.disableInteractive();

            gear._designX = gearDesignX;
            gear._designY = gearDesignY;
            gear._designScale = configScale;
            gear.rotationSpeed = gearConfig.rotationSpeed || 0;
            gear.rotateOnTransition = gearConfig.rotateOnTransition !== false;
            gear.rotateDuringPrinting = gearConfig.rotateDuringPrinting || false;

            this.gears.push(gear);

            if (gearGroups.left.includes(index)) {
                this.leftGears.push(gear);
            }
            if (gearGroups.right.includes(index)) {
                this.rightGears.push(gear);
            }

            console.log(`${this.scene.key}: Gear ${index + 1} (${gearConfig.image}) design (${gearDesignX}, ${gearDesignY}) → screen (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
        });

        console.log(`${this.scene.key}: Gear groups - Left: ${this.leftGears.length}, Right: ${this.rightGears.length}`);
    }

    /**
     * Start left gear group rotation (linked to disk)
     */
    startLeftGears() {
        if (!this.leftGears || this.leftGears.length === 0) return;

        this.leftGears.forEach((gear, index) => {
            if (gear.rotationSpeed !== 0) {
                const tween = this.tweens.add({
                    targets: gear,
                    angle: gear.angle + (gear.rotationSpeed > 0 ? 360 : -360),
                    duration: Math.abs(360 / gear.rotationSpeed) * 1000,
                    ease: 'Linear',
                    repeat: -1
                });
                if (!this.leftGearTweens) this.leftGearTweens = [];
                this.leftGearTweens.push(tween);
            }
        });

        // Start gear ambience if not already playing (AC3)
        if (!this.gearSound) {
            this.gearSound = this.startLoopingSfx('gearAmbience');
        }

        console.log(`${this.scene.key}: Started ${this.leftGears.length} left gears`);
    }

    /**
     * Stop left gear group rotation
     */
    stopLeftGears() {
        if (this.leftGearTweens && this.leftGearTweens.length > 0) {
            this.leftGearTweens.forEach(tween => {
                if (tween && tween.isPlaying()) tween.stop();
            });
            this.leftGearTweens = [];
            console.log(`${this.scene.key}: Stopped left gears`);
        }

        // Stop gear ambience only if BOTH gear groups are stopped (AC3)
        if ((!this.rightGearTweens || this.rightGearTweens.length === 0) && this.gearSound) {
            this.stopLoopingSfx(this.gearSound);
            this.gearSound = null;
        }
    }

    /**
     * Start right gear group rotation (linked to printer)
     */
    startRightGears() {
        if (!this.rightGears || this.rightGears.length === 0) return;

        this.rightGears.forEach((gear, index) => {
            if (gear.rotationSpeed !== 0) {
                const tween = this.tweens.add({
                    targets: gear,
                    angle: gear.angle + (gear.rotationSpeed > 0 ? 360 : -360),
                    duration: Math.abs(360 / gear.rotationSpeed) * 1000,
                    ease: 'Linear',
                    repeat: -1
                });
                if (!this.rightGearTweens) this.rightGearTweens = [];
                this.rightGearTweens.push(tween);
            }
        });

        // Start gear ambience if not already playing (AC3)
        if (!this.gearSound) {
            this.gearSound = this.startLoopingSfx('gearAmbience');
        }

        console.log(`${this.scene.key}: Started ${this.rightGears.length} right gears`);
    }

    /**
     * Stop right gear group rotation
     */
    stopRightGears() {
        if (this.rightGearTweens && this.rightGearTweens.length > 0) {
            this.rightGearTweens.forEach(tween => {
                if (tween && tween.isPlaying()) tween.stop();
            });
            this.rightGearTweens = [];
            console.log(`${this.scene.key}: Stopped right gears`);
        }

        // Stop gear ambience only if BOTH gear groups are stopped (AC3)
        if ((!this.leftGearTweens || this.leftGearTweens.length === 0) && this.gearSound) {
            this.stopLoopingSfx(this.gearSound);
            this.gearSound = null;
        }
    }

    /**
     * Setup disk presence state (initially diskless)
     */
    setupDiskPresence() {
        // Hide disks initially
        this.utopianDisk.setVisible(false);
        this.dystopianDisk.setVisible(false);
        if (this.diskTemplate) {
            this.diskTemplate.setVisible(false);
        }
        this.diskPresent = false;
        console.log(`${this.scene.key}: Disk presence initialized - diskless state`);
    }

    /**
     * Bring in disk with robot hand animation
     */
    async bringInDisk(diskType) {
        if (!this.deviceConfig.robotHand) {
            this.diskPresent = true;
            const targetDisk = diskType === 'utopia' ? this.utopianDisk : this.dystopianDisk;
            targetDisk.setVisible(true);
            if (this.diskTemplate) this.diskTemplate.setVisible(true);
            await this.initialDiskRotation();
            await this.showTheme(diskType, 0);
            return;
        }

        this.isAnimating = true;

        const config = this.deviceConfig.robotHand;
        const initialDelay = config.initialDelay || 1000;
        await new Promise(resolve => {
            this.time.delayedCall(initialDelay, resolve);
        });

        const diskX = this.diskX;
        const diskY = this.diskY;

        const handOffset = config.handOffsetFromDisk || { x: -150, y: 0 };
        const scaledOffsetX = handOffset.x * this.fitScale;
        const scaledOffsetY = handOffset.y * this.fitScale;
        const targetHandX = diskX + scaledOffsetX;
        const targetHandY = diskY + scaledOffsetY;

        const offscreenMargin = 200;
        let entryX;
        if (config.entryFrom === 'left') {
            entryX = Math.min(-offscreenMargin, -offscreenMargin + scaledOffsetX);
        } else {
            entryX = Math.max(this.scale.width + offscreenMargin, this.scale.width + offscreenMargin + scaledOffsetX);
        }
        const entryY = targetHandY;

        const targetDisk = diskType === 'utopia' ? this.utopianDisk : this.dystopianDisk;

        const diskStartX = entryX - scaledOffsetX;
        const diskStartY = entryY - scaledOffsetY;
        targetDisk.setPosition(diskStartX, diskStartY);
        targetDisk.setVisible(true);
        if (this.diskTemplate) {
            this.diskTemplate.setPosition(diskStartX, diskStartY);
            this.diskTemplate.setVisible(true);
        }

        this.robotHand = this.add.image(entryX, entryY, config.image);
        this.robotHand.setOrigin(0.5, 0.5);
        this.robotHand.setScale(this.designScaleToScreen(config.scale || 1.0));
        this.robotHand.setDepth(50);

        await new Promise(resolve => {
            this.tweens.add({
                targets: this.robotHand,
                x: targetHandX,
                y: targetHandY,
                duration: config.entryDuration || 1000,
                ease: 'Quad.easeOut',
                onUpdate: () => {
                    targetDisk.setPosition(
                        this.robotHand.x - scaledOffsetX,
                        this.robotHand.y - scaledOffsetY
                    );
                    if (this.diskTemplate) {
                        this.diskTemplate.setPosition(
                            this.robotHand.x - scaledOffsetX,
                            this.robotHand.y - scaledOffsetY
                        );
                    }
                },
                onComplete: resolve
            });
        });

        this.diskPresent = true;

        const pauseDuration = config.pauseDuration || 200;
        await new Promise(resolve => {
            this.time.delayedCall(pauseDuration, resolve);
        });

        await new Promise(resolve => {
            this.tweens.add({
                targets: this.robotHand,
                x: entryX,
                duration: config.exitDuration || 800,
                ease: 'Quad.easeIn',
                onComplete: () => {
                    this.robotHand.destroy();
                    this.robotHand = null;
                    resolve();
                }
            });
        });

        await this.initialDiskRotation();
        await this.showTheme(diskType, 0);

        console.log(`${this.scene.key}: Robot hand delivered ${diskType} disk`);
    }

    /**
     * Remove disk with robot hand animation
     */
    async removeDisk() {
        if (!this.deviceConfig.robotHand) {
            this.utopianDisk.setVisible(false);
            this.dystopianDisk.setVisible(false);
            if (this.diskTemplate) this.diskTemplate.setVisible(false);
            this.diskPresent = false;
            return;
        }

        this.isAnimating = true;

        const config = this.deviceConfig.robotHand;
        const diskX = this.diskX;
        const diskY = this.diskY;

        const handOffset = config.handOffsetFromDisk || { x: -150, y: 0 };
        const scaledOffsetX = handOffset.x * this.fitScale;
        const scaledOffsetY = handOffset.y * this.fitScale;
        const currentHandX = diskX + scaledOffsetX;
        const currentHandY = diskY + scaledOffsetY;

        const offscreenMargin = 200;
        let exitX;
        if (config.entryFrom === 'left') {
            exitX = Math.min(-offscreenMargin, -offscreenMargin + scaledOffsetX);
        } else {
            exitX = Math.max(this.scale.width + offscreenMargin, this.scale.width + offscreenMargin + scaledOffsetX);
        }

        this.robotHand = this.add.image(exitX, currentHandY, config.image);
        this.robotHand.setOrigin(0.5, 0.5);
        this.robotHand.setScale(this.designScaleToScreen(config.scale || 1.0));
        this.robotHand.setDepth(50);

        const currentDisk = this.currentDisk === 'utopia' ? this.utopianDisk : this.dystopianDisk;

        await new Promise(resolve => {
            this.tweens.add({
                targets: this.robotHand,
                x: currentHandX,
                y: currentHandY,
                duration: config.entryDuration || 1000,
                ease: 'Quad.easeOut',
                onComplete: resolve
            });
        });

        const pauseDuration = config.pauseDuration || 200;
        await new Promise(resolve => {
            this.time.delayedCall(pauseDuration, resolve);
        });

        await new Promise(resolve => {
            this.tweens.add({
                targets: this.robotHand,
                x: exitX,
                duration: config.exitDuration || 800,
                ease: 'Quad.easeIn',
                onUpdate: () => {
                    currentDisk.setPosition(
                        this.robotHand.x - scaledOffsetX,
                        this.robotHand.y - scaledOffsetY
                    );
                    if (this.diskTemplate) {
                        this.diskTemplate.setPosition(
                            this.robotHand.x - scaledOffsetX,
                            this.robotHand.y - scaledOffsetY
                        );
                    }
                },
                onComplete: () => {
                    this.utopianDisk.setVisible(false);
                    this.dystopianDisk.setVisible(false);
                    if (this.diskTemplate) this.diskTemplate.setVisible(false);
                    this.diskPresent = false;

                    this.robotHand.destroy();
                    this.robotHand = null;
                    resolve();
                }
            });
        });

        this.isAnimating = false;
        console.log(`${this.scene.key}: Robot hand removed disk`);
    }

    /**
     * Perform initial 360° disk loading rotation
     * Plays disk click at each 60° detent (6 clicks total) to simulate
     * the ratchet mechanism passing all 6 image positions.
     */
    async initialDiskRotation() {
        if (!this.deviceConfig.diskLoading || !this.deviceConfig.diskLoading.initialRotation) {
            return;
        }

        const config = this.deviceConfig.diskLoading;
        const duration = config.rotationDuration || 2000;
        const easeType = config.rotationEase || 'Power2';

        const activeDisk = this.currentDisk === 'utopia' ? this.utopianDisk : this.dystopianDisk;

        // Start both left and right gears during initial rotation
        this.startLeftGears();
        this.startRightGears();

        // Schedule 6 disk clicks spaced across the rotation (one per 60° detent)
        const numClicks = 6;
        for (let i = 0; i < numClicks; i++) {
            // Space clicks evenly across the rotation duration
            // Use fraction of duration to approximate timing under the easing curve
            const clickDelay = (duration / numClicks) * i;
            this.time.delayedCall(clickDelay, () => {
                this.playSfx('diskClick');
            });
        }

        await new Promise(resolve => {
            this.tweens.add({
                targets: [activeDisk, this.diskTemplate],
                angle: '+=360',
                duration: duration,
                ease: easeType,
                onComplete: () => {
                    // Stop left gears after rotation
                    this.stopLeftGears();
                    // Note: Right gears continue into showTheme()
                    resolve();
                }
            });
        });

        console.log(`${this.scene.key}: Completed initial disk rotation`);
    }

    /**
     * Animate lens opacity between opaque and transparent
     */
    async animateLensOpacity(targetState) {
        if (!this.lensImage || !this.deviceConfig.lensAnimation || !this.deviceConfig.lensAnimation.enabled) {
            return;
        }

        const config = this.deviceConfig.lensAnimation;
        const targetAlpha = targetState === 'opaque'
            ? (config.opaqueAlpha !== undefined ? config.opaqueAlpha : 1.0)
            : (config.transparentAlpha !== undefined ? config.transparentAlpha : 0.3);

        const duration = config.transitionDuration || 800;
        const ease = config.transitionEase || 'Sine.easeInOut';

        // Start left gears during lens animation
        this.startLeftGears();

        await new Promise(resolve => {
            this.tweens.add({
                targets: this.lensImage,
                alpha: targetAlpha,
                duration: duration,
                ease: ease,
                onComplete: () => {
                    // Stop left gears after lens animation completes
                    this.stopLeftGears();
                    resolve();
                }
            });
        });

        console.log(`${this.scene.key}: Lens opacity animated to ${targetState} (alpha: ${targetAlpha})`);
    }

    /**
     * Hide letter board characters with animation
     */
    async hideCharacters() {
        if (!this.titleCharacters || this.titleCharacters.length === 0) {
            return;
        }

        if (!this.deviceConfig.characterReset || !this.deviceConfig.characterReset.enabled) {
            return;
        }

        const config = this.deviceConfig.characterReset;
        const fadeOutDuration = config.fadeOutDuration || 300;
        const characterDelay = config.characterDelay || 50;
        const ease = config.resetEase || 'Power2.easeIn';

        // Animate characters in reverse order with letter clicks
        const promises = [];
        for (let i = this.titleCharacters.length - 1; i >= 0; i--) {
            const char = this.titleCharacters[i];
            const delay = (this.titleCharacters.length - 1 - i) * characterDelay;

            promises.push(new Promise(resolve => {
                this.time.delayedCall(delay, () => {
                    // Play letter click per character during unload (AC4)
                    const baseVol = this.audioConfig?.letterClick?.volume || 0.35;
                    const randomVol = baseVol + (Math.random() * 0.1 - 0.05);
                    this.playSfx('letterClick', { volume: Math.max(0.1, randomVol) });

                    this.tweens.add({
                        targets: char,
                        alpha: 0,
                        scale: 0.5,
                        duration: fadeOutDuration,
                        ease: ease,
                        onComplete: resolve
                    });
                });
            }));
        }

        await Promise.all(promises);

        console.log(`${this.scene.key}: Letter board characters hidden`);
    }

    /**
     * Setup image disk sprites with template overlay
     */
    setupImageDisks(centerX, centerY) {
        const diskOffsetX = this.deviceConfig.diskTemplate?.offsetX || 0;
        const diskOffsetY = this.deviceConfig.diskTemplate?.offsetY || -140;

        const diskDesignX = this._deviceDesignX + diskOffsetX;
        const diskDesignY = this._deviceDesignY + diskOffsetY;
        const pos = this.designToScreen(diskDesignX, diskDesignY);
        const diskX = pos.x;
        const diskY = pos.y;

        const diskScale = this.deviceConfig.diskScale || 0.83;
        const screenDiskScale = this.designScaleToScreen(diskScale);
        const initialRotation = this.deviceConfig.diskInitialRotation || 0;
        const initialAngle = initialRotation * 360;

        this.utopianDisk = this.add.image(diskX, diskY, 'utopian-disk');
        this.utopianDisk.setOrigin(0.5, 0.5);
        this.utopianDisk.setScale(screenDiskScale);
        this.utopianDisk.setAngle(initialAngle);
        this.utopianDisk.setDepth(5);
        this.utopianDisk.setVisible(true);
        this.utopianDisk._designX = diskDesignX;
        this.utopianDisk._designY = diskDesignY;
        this.utopianDisk._designScale = diskScale;

        this.dystopianDisk = this.add.image(diskX, diskY, 'dystopian-disk');
        this.dystopianDisk.setOrigin(0.5, 0.5);
        this.dystopianDisk.setScale(screenDiskScale);
        this.dystopianDisk.setAngle(initialAngle);
        this.dystopianDisk.setDepth(5);
        this.dystopianDisk.setVisible(false);
        this.dystopianDisk._designX = diskDesignX;
        this.dystopianDisk._designY = diskDesignY;
        this.dystopianDisk._designScale = diskScale;

        if (this.deviceConfig.diskTemplate) {
            const templateScale = this.deviceConfig.diskTemplate.scale || diskScale;
            this.diskTemplate = this.add.image(diskX, diskY, this.deviceConfig.diskTemplate.image);
            this.diskTemplate.setOrigin(0.5, 0.5);
            this.diskTemplate.setScale(this.designScaleToScreen(templateScale));
            this.diskTemplate.setAngle(initialAngle);
            this.diskTemplate.setDepth(10);
            this.diskTemplate._designX = diskDesignX;
            this.diskTemplate._designY = diskDesignY;
            this.diskTemplate._designScale = templateScale;
        }

        this.diskX = diskX;
        this.diskY = diskY;
        this._diskDesignX = diskDesignX;
        this._diskDesignY = diskDesignY;

        console.log(`${this.scene.key}: Image disks design (${diskDesignX}, ${diskDesignY}) → screen (${diskX.toFixed(0)}, ${diskY.toFixed(0)})`);
    }

    /**
     * Setup the viewfinder eyepiece to the right of the disk
     */
    setupViewfinder(centerX, centerY) {
        if (!this.deviceConfig.viewfinder) {
            return;
        }

        const config = this.deviceConfig.viewfinder;
        const vfDesignX = this._deviceDesignX + (config.offsetX || 0);
        const vfDesignY = this._deviceDesignY + (config.offsetY || 0);
        const vfPos = this.designToScreen(vfDesignX, vfDesignY);
        const vfScale = config.scale || 1.0;

        this.viewfinderImage = this.add.image(vfPos.x, vfPos.y, config.image);
        this.viewfinderImage.setOrigin(0.5, 0.5);
        this.viewfinderImage.setScale(this.designScaleToScreen(vfScale));
        this.viewfinderImage.setDepth(30);
        this.viewfinderImage._designX = vfDesignX;
        this.viewfinderImage._designY = vfDesignY;
        this.viewfinderImage._designScale = vfScale;

        // Selected image display offset from viewfinder in design-space
        const selectedImageConfig = this.deviceConfig.selectedImage || {};
        const siDesignX = vfDesignX + (selectedImageConfig.offsetX || 0);
        const siDesignY = vfDesignY + (selectedImageConfig.offsetY || 0);
        const siPos = this.designToScreen(siDesignX, siDesignY);
        const siScale = selectedImageConfig.scale || 0.3;

        this.selectedImage = this.add.image(siPos.x, siPos.y, this.themes.utopia[0].image);
        this.selectedImage.setOrigin(0.5, 0.5);
        this.selectedImage.setScale(this.designScaleToScreen(siScale));
        this.selectedImage.setDepth(25);
        this.selectedImage._designX = siDesignX;
        this.selectedImage._designY = siDesignY;
        this.selectedImage._designScale = siScale;

        this._createSelectedImageMask(siPos.x, siPos.y);

        console.log(`${this.scene.key}: Viewfinder design (${vfDesignX}, ${vfDesignY}) → screen (${vfPos.x.toFixed(0)}, ${vfPos.y.toFixed(0)})`);
    }

    /**
     * Create (or recreate) the circular geometry mask on the selected image,
     * plus optional background fill and debug outline.
     */
    _createSelectedImageMask(screenX, screenY) {
        const selectedImageConfig = this.deviceConfig.selectedImage || {};
        if (!selectedImageConfig.circularMask) return;

        if (this._selectedImageMaskGfx) {
            this._selectedImageMaskGfx.destroy();
        }
        if (this._selectedImageBg) {
            this._selectedImageBg.destroy();
        }
        if (this._selectedImageMaskDebug) {
            this._selectedImageMaskDebug.destroy();
        }

        const maskConfig = selectedImageConfig.circularMask;
        const maskRadius = (maskConfig.radius || 50) * this.fitScale;
        const maskOffsetX = (maskConfig.offsetX || 0) * this.fitScale;
        const maskOffsetY = (maskConfig.offsetY || 0) * this.fitScale;
        const cx = screenX + maskOffsetX;
        const cy = screenY + maskOffsetY;

        this._viewfinderBgCx = cx;
        this._viewfinderBgCy = cy;
        this._viewfinderBgRadius = maskRadius;

        const bgColorHex = this._currentViewfinderBgColor || selectedImageConfig.backgroundColor || '#ffffff';
        if (this._selectedImageBg) {
            this._selectedImageBg.destroy();
        }
        this._selectedImageBg = this.add.graphics();
        this._selectedImageBg.setDepth(24);
        this._updateViewfinderBg(bgColorHex);

        this._selectedImageMaskGfx = this.make.graphics();
        this._selectedImageMaskGfx.fillStyle(0xffffff);
        this._selectedImageMaskGfx.fillCircle(cx, cy, maskRadius);
        this.selectedImage.setMask(this._selectedImageMaskGfx.createGeometryMask());

        if (maskConfig.debug) {
            this._selectedImageMaskDebug = this.add.graphics();
            this._selectedImageMaskDebug.lineStyle(2, 0x00ff00, 1);
            this._selectedImageMaskDebug.strokeCircle(cx, cy, maskRadius);
            this._selectedImageMaskDebug.setDepth(100);
        }
    }

    /**
     * Update the viewfinder background circle color (per-theme).
     */
    _updateViewfinderBg(colorHex) {
        this._currentViewfinderBgColor = colorHex;
        if (!this._selectedImageBg) return;
        const bgColor = parseInt(colorHex.replace('#', ''), 16);
        this._selectedImageBg.clear();
        this._selectedImageBg.fillStyle(bgColor, 1);
        this._selectedImageBg.fillCircle(
            this._viewfinderBgCx,
            this._viewfinderBgCy,
            this._viewfinderBgRadius
        );
    }

    /**
     * Setup the lens overlay
     */
    setupLens(centerX, centerY) {
        if (!this.deviceConfig.lens) {
            return;
        }

        const config = this.deviceConfig.lens;
        const lensDesignX = this._deviceDesignX + (config.offsetX || 0);
        const lensDesignY = this._deviceDesignY + (config.offsetY || 0);
        const lensPos = this.designToScreen(lensDesignX, lensDesignY);
        const lensScale = config.scale || 1.0;

        this.lensImage = this.add.image(lensPos.x, lensPos.y, config.image);
        this.lensImage.setOrigin(0.5, 0.5);
        this.lensImage.setScale(this.designScaleToScreen(lensScale));
        this.lensImage.setDepth(config.depth !== undefined ? config.depth : 50);
        this.lensImage._designX = lensDesignX;
        this.lensImage._designY = lensDesignY;
        this.lensImage._designScale = lensScale;

        if (config.alpha !== undefined) {
            this.lensImage.setAlpha(config.alpha);
        }

        console.log(`${this.scene.key}: Lens design (${lensDesignX}, ${lensDesignY}) → screen (${lensPos.x.toFixed(0)}, ${lensPos.y.toFixed(0)})`);
    }

    /**
     * Setup the steampunk viewfinder device frame
     */
    setupDeviceFrame(centerX, centerY) {
        this.deviceFrame = this.add.image(centerX, centerY, this.deviceConfig.frame.image);
        this.deviceFrame.setOrigin(0.5, 0.5);

        const configScale = this.deviceConfig.frame.scale;
        if (configScale !== undefined) {
            this.deviceFrame.setScale(this.designScaleToScreen(configScale));
            this.deviceFrame._designScale = configScale;
        } else {
            const designScale = Math.min(
                this.designWidth / this.deviceFrame.width * 0.9,
                this.designHeight / this.deviceFrame.height * 0.9
            );
            if (designScale < 1) {
                this.deviceFrame.setScale(this.designScaleToScreen(designScale));
                this.deviceFrame._designScale = designScale;
            }
        }

        this.deviceFrame._designX = this._deviceDesignX;
        this.deviceFrame._designY = this._deviceDesignY;

        console.log(`${this.scene.key}: Device frame at screen (${centerX.toFixed(0)}, ${centerY.toFixed(0)})`);
    }

    /**
     * Setup mechanical title display
     */
    setupTitleDisplay(centerX, centerY) {
        const config = this.deviceConfig.titleDisplay || {};

        if (config.individualCharacters && config.characterPositions) {
            this.titleCharacters = [];
            this.titleText = null;
            console.log(`${this.scene.key}: Title display will use individual character positioning`);
        } else {
            const offsetX = config.offsetX !== undefined ? config.offsetX : 0;
            const offsetY = config.offsetY !== undefined ? config.offsetY : -390;
            const titleDesignX = this._deviceDesignX + offsetX;
            const titleDesignY = this._deviceDesignY + offsetY;
            const titlePos = this.designToScreen(titleDesignX, titleDesignY);

            this.titleText = this.add.text(titlePos.x, titlePos.y, '', {
                fontFamily: config.fontFamily || 'Georgia, serif',
                fontSize: config.fontSize || '32px',
                color: config.color || '#d4af37',
                fontStyle: config.fontStyle || 'bold',
                align: config.align || 'center',
                stroke: config.stroke || '#000000',
                strokeThickness: config.strokeThickness !== undefined ? config.strokeThickness : 2
            });

            const align = config.align || 'center';
            if (align === 'left') {
                this.titleText.setOrigin(0, 0.5);
            } else if (align === 'right') {
                this.titleText.setOrigin(1, 0.5);
            } else {
                this.titleText.setOrigin(0.5, 0.5);
            }

            if (config.depth !== undefined) {
                this.titleText.setDepth(config.depth);
            }

            this.titleText._designX = titleDesignX;
            this.titleText._designY = titleDesignY;

            console.log(`${this.scene.key}: Title display design (${titleDesignX}, ${titleDesignY}) → screen (${titlePos.x.toFixed(0)}, ${titlePos.y.toFixed(0)})`);
        }
    }

    /**
     * Show title with individual character positioning and animation
     */
    showTitleWithIndividualCharacters(titleText) {
        const config = this.deviceConfig.titleDisplay || {};

        if (this.titleCharacters && this.titleCharacters.length > 0) {
            this.titleCharacters.forEach(char => {
                if (char && char.destroy) {
                    char.destroy();
                }
            });
            this.titleCharacters = [];
        }

        const characterPositions = config.characterPositions || [];

        const loadConfig = this.deviceConfig.characterLoad || {};
        const animationDelay = loadConfig.delay !== undefined
            ? loadConfig.delay
            : (config.characterAnimationDelay !== undefined ? config.characterAnimationDelay : 100);
        const animationDuration = loadConfig.duration !== undefined
            ? loadConfig.duration
            : (config.characterAnimationDuration !== undefined ? config.characterAnimationDuration : 300);
        const animationEase = loadConfig.ease || 'Quad.easeOut';

        const textStyle = {
            fontFamily: config.fontFamily || 'Georgia, serif',
            fontSize: config.fontSize || '32px',
            color: config.color || '#d4af37',
            fontStyle: config.fontStyle || 'bold',
            stroke: config.stroke || '#000000',
            strokeThickness: config.strokeThickness !== undefined ? config.strokeThickness : 2
        };

        const characters = titleText.split('');
        characters.forEach((char, index) => {
            if (index >= characterPositions.length) {
                console.warn(`${this.scene.key}: No position defined for character ${index} (${char})`);
                return;
            }

            const position = characterPositions[index];
            const charDesignX = this._deviceDesignX + position.offsetX;
            const charDesignY = this._deviceDesignY + position.offsetY;
            const charPos = this.designToScreen(charDesignX, charDesignY);

            const charText = this.add.text(charPos.x, charPos.y, char, textStyle);
            charText.setOrigin(0.5, 0.5);
            charText.setAlpha(0);
            charText.setScale(0.5);
            charText._designX = charDesignX;
            charText._designY = charDesignY;

            if (config.depth !== undefined) {
                charText.setDepth(config.depth);
            }

            this.titleCharacters.push(charText);

            this.time.delayedCall(index * animationDelay, () => {
                const baseVol = this.audioConfig?.letterClick?.volume || 0.35;
                const randomVol = baseVol + (Math.random() * 0.1 - 0.05);
                this.playSfx('letterClick', { volume: Math.max(0.1, randomVol) });

                this.tweens.add({
                    targets: charText,
                    alpha: 1,
                    scale: 1,
                    duration: animationDuration,
                    ease: animationEase
                });
            });
        });

        console.log(`${this.scene.key}: Created ${characters.length} individual characters for title`);
    }

    /**
     * Setup paper printer area for blurb printouts
     */
    setupPaperPrinter(centerX, centerY) {
        const config = this.deviceConfig.paperPrinter || {};
        const offsetX = config.offsetX !== undefined ? config.offsetX : 0;
        const offsetY = config.offsetY !== undefined ? config.offsetY : 320;
        const width = config.width || 400;
        const height = config.height || 150;

        const defaultPadding = config.textPadding || 20;
        const textPaddingTop = config.textPaddingTop !== undefined ? config.textPaddingTop : defaultPadding;
        const textPaddingSide = config.textPaddingSide !== undefined ? config.textPaddingSide : defaultPadding;

        const animationDistance = config.animationDistance !== undefined ? config.animationDistance : 130;
        const animationDuration = config.animationDuration !== undefined ? config.animationDuration : 1000;
        const fallOffDuration = config.fallOffDuration !== undefined ? config.fallOffDuration : 500;
        const nextPaperDelay = config.nextPaperDelay !== undefined ? config.nextPaperDelay : 0;
        const stepSize = config.stepSize !== undefined ? config.stepSize : 20;
        const paperAlpha = config.paperAlpha !== undefined ? config.paperAlpha : 0.95;

        const printerDesignX = this._deviceDesignX + offsetX;
        const printerDesignY = this._deviceDesignY + offsetY;
        const printerPos = this.designToScreen(printerDesignX, printerDesignY);

        const scaledWidth = width * this.fitScale;
        const scaledHeight = height * this.fitScale;
        const scaledAnimDist = animationDistance * this.fitScale;
        const scaledStepSize = stepSize * this.fitScale;
        const scaledPaddingTop = textPaddingTop * this.fitScale;
        const scaledPaddingSide = textPaddingSide * this.fitScale;

        this.paperPrinter = {
            centerX: printerPos.x,
            startY: printerPos.y - 50 * this.fitScale,
            finalY: printerPos.y - 50 * this.fitScale + scaledAnimDist,
            width: scaledWidth,
            height: scaledHeight,
            fontSize: config.fontSize || '20px',
            textPaddingTop: scaledPaddingTop,
            textPaddingSide: scaledPaddingSide,
            mask: config.mask || null,
            animationDuration: animationDuration,
            fallOffDuration: fallOffDuration,
            nextPaperDelay: nextPaperDelay,
            paperAlpha: paperAlpha,
            stepSize: scaledStepSize,
            _designX: printerDesignX,
            _designY: printerDesignY
        };

        this.currentPrintout = null;

        console.log(`${this.scene.key}: Paper printer design (${printerDesignX}, ${printerDesignY}) → screen (${printerPos.x.toFixed(0)}, ${printerPos.y.toFixed(0)})`);
    }

    /**
     * Setup click-to-advance navigation
     * VisionScene owns all step navigation -- parent ConfigurableScene key handlers
     * are removed to prevent race conditions.
     *
     * Navigation standard:
     *   Next step:   Click, Down, Space
     *   Prev step:   Up
     *   Next scene:  Right
     *   Prev scene:  Left
     */
    setupNavigation() {
        // Remove parent's key handlers to prevent dual-fire
        if (this._navKeyHandlers) {
            const keysToRemove = [
                ['keydown-SPACE', 'space'],
                ['keydown-DOWN', 'down'],
                ['keydown-UP', 'up'],
                ['keydown-RIGHT', 'right'],
                ['keydown-LEFT', 'left']
            ];
            keysToRemove.forEach(([event, key]) => {
                if (this._navKeyHandlers[key]) {
                    this.input.keyboard.off(event, this._navKeyHandlers[key]);
                }
            });
            console.log(`${this.scene.key}: Removed parent ConfigurableScene nav key handlers`);
        }

        // Click anywhere to advance step
        this.input.on('pointerdown', () => this.advanceTheme());

        // Step-level: Down/Space = next step, Up = prev step
        this.input.keyboard.on('keydown-SPACE', () => this.advanceTheme());
        this.input.keyboard.on('keydown-DOWN', () => this.advanceTheme());
        this.input.keyboard.on('keydown-UP', () => this.retreatTheme());

        // Scene-level: Right = next scene, Left = prev scene
        this.input.keyboard.on('keydown-RIGHT', () => this.transitionToNextScene());
        this.input.keyboard.on('keydown-LEFT', () => this.previousScene());

        console.log(`${this.scene.key}: Navigation setup (Down/Space/Click = next step, Up = prev step, Right = next scene, Left = prev scene)`);
    }

    /**
     * Advance to next theme or disk
     */
    async advanceTheme() {
        if (this.isTransitioning) {
            if (!this.cameras.main.isFading) {
                console.warn(`${this.scene.key}: Resetting stuck isTransitioning flag (camera not fading)`);
                this.isTransitioning = false;
            } else {
                console.log(`${this.scene.key}: Transition in progress, ignoring theme advance`);
                return;
            }
        }

        // Prevent double-clicks during animation
        if (this.isAnimating) {
            console.log(`${this.scene.key}: Animation in progress, ignoring click`);
            return;
        }

        const themesInDisk = this.themes[this.currentDisk].length;

        if (this.currentThemeIndex < themesInDisk - 1) {
            // Advance to next theme on current disk
            this.currentThemeIndex++;

            this.updateStepIndicator(this._visionGlobalStep());

            this.isAnimating = true;

            // Start right gears immediately (for transition effect)
            this.startRightGears();

            // Trigger paper fall immediately (don't wait)
            this.fadeOutCurrentPrintout();

            // Hide letter board characters first
            await this.hideCharacters();

            // Animate lens to opaque (hide current image)
            await this.animateLensOpacity('opaque');

            // Rotate disk to next position (60 degrees per theme) with left gears
            this.rotateDisk();

            // Show next theme (will handle lens transparency, right gears, printing)
            await this.showTheme(this.currentDisk, this.currentThemeIndex);

            console.log(`${this.scene.key}: Advanced to theme ${this.currentThemeIndex + 1}/${themesInDisk} (${this.currentDisk})`);
        } else {
            // End of disk reached
            if (this.currentDisk === 'utopia') {
                // Swap to dystopian disk
                await this.swapToDystopianDisk();
            } else {
                // Narrate the outro before transitioning
                const narr = (this.sceneConfig || {}).narration;
                this.narrateText(narr?.outro, { stepId: 'outro' });
                // End of all themes - transition to next scene
                this.transitionToNextScene();
            }
        }
    }

    /**
     * Go back to the previous theme on the current disk.
     * If already on the first theme, navigates to the previous scene.
     */
    async retreatTheme() {
        if (this.isTransitioning) {
            if (!this.cameras.main.isFading) {
                this.isTransitioning = false;
            } else {
                return;
            }
        }

        if (this.isAnimating) {
            console.log(`${this.scene.key}: Animation in progress, ignoring retreat`);
            return;
        }

        if (this.currentThemeIndex > 0) {
            this.currentThemeIndex--;

            this.updateStepIndicator(this._visionGlobalStep());

            this.isAnimating = true;

            this.startRightGears();
            this.fadeOutCurrentPrintout();
            await this.hideCharacters();
            await this.animateLensOpacity('opaque');
            this.rotateDisk(+60);
            await this.showTheme(this.currentDisk, this.currentThemeIndex);

            console.log(`${this.scene.key}: Retreated to theme ${this.currentThemeIndex + 1}/${this.themes[this.currentDisk].length} (${this.currentDisk})`);
        } else {
            // First theme on this disk — go to previous scene
            this.previousScene();
        }
    }

    /**
     * Rotate the visible disk by 60 degrees (one theme position)
     * @param {number} [degrees=-60] Rotation amount; negative = counter-clockwise (forward), positive = clockwise (backward)
     */
    rotateDisk(degrees = -60) {
        this.playSfx('diskClick');

        const activeDisk = this.currentDisk === 'utopia' ? this.utopianDisk : this.dystopianDisk;
        const sign = degrees >= 0 ? '+' : '-';
        const absVal = Math.abs(degrees);

        this.tweens.add({
            targets: [activeDisk, this.diskTemplate],
            angle: `${sign}=${absVal}`,
            duration: 400,
            ease: 'Power2'
        });

        // Note: Left gears already started by lens animation and will continue
        // through disk rotation until lens animation completes
    }

    /**
     * Fade out current printout (non-blocking)
     */
    fadeOutCurrentPrintout() {
        if (!this.currentPrintout) {
            return;
        }

        const transitionsConfig = this.deviceConfig.transitions || {};

        const fallDuration = this.paperPrinter.fallOffDuration || transitionsConfig.paperFallDuration || 600;
        const fallRotation = transitionsConfig.paperFallRotation !== undefined ? transitionsConfig.paperFallRotation : 15;
        const fallScale = transitionsConfig.paperFallScale !== undefined ? transitionsConfig.paperFallScale : 0.8;

        console.log(`${this.scene.key}: Paper fall - rotation: ${fallRotation}, scale: ${fallScale}, duration: ${fallDuration}, currentAngle: ${this.currentPrintout.angle}`);

        // Build tween config - animate position and alpha on container, scale on children
        const containerTween = {
            targets: this.currentPrintout,
            y: this.scale.height + 100,
            alpha: 0,
            duration: fallDuration,
            ease: 'Cubic.easeIn', // Stronger acceleration for gravity effect
            onComplete: () => {
                if (this.currentPrintout) {
                    this.currentPrintout.destroy();
                    this.currentPrintout = null;
                }
            }
        };

        // Only add angle to container if rotation is non-zero
        if (fallRotation !== 0) {
            containerTween.angle = fallRotation;
        }

        this.tweens.add(containerTween);

        // Scale the children directly to avoid position drift
        if (fallScale !== 1.0) {
            this.currentPrintout.each(child => {
                this.tweens.add({
                    targets: child,
                    scale: fallScale,
                    duration: fallDuration,
                    ease: 'Cubic.easeIn' // Match acceleration
                });
            });
        }
    }

    /**
     * Display a theme (disk rotation, title, printout)
     */
    async showTheme(diskType, themeIndex) {
        this.isAnimating = true;

        const theme = this.themes[diskType][themeIndex];

        // Narrate theme text if narration is enabled
        this.narrateText(theme.narration, { stepIndex: this._visionGlobalStep() });

        console.log(`${this.scene.key}: Showing theme ${themeIndex + 1}: ${theme.name} (${diskType}) - Image: ${theme.image}`);

        // Update selected image display (while lens is still opaque)
        if (this.selectedImage) {
            this.selectedImage.setTexture(theme.image);
        }

        if (theme.backgroundColor) {
            this._updateViewfinderBg(theme.backgroundColor);
        }

        // Now animate lens from opaque to transparent to reveal new image
        // (This also stops left gears after animation)
        await this.animateLensOpacity('transparent');

        // Start right gears for printer/title animation
        // (For first theme, or if not already started by advanceTheme)
        this.startRightGears();

        // Update title (single text or individual characters)
        // Note: Right gears continue running during this
        if (this.titleText) {
            // Original single text behavior
            this.titleText.setText(theme.name.toUpperCase());
        } else if (this.titleCharacters !== undefined) {
            // Individual character animation
            this.showTitleWithIndividualCharacters(theme.name.toUpperCase());
        }

        // Note: Paper already falling from advanceTheme() call (if applicable)

        // Add optional delay before printing next paper
        if (this.paperPrinter.nextPaperDelay > 0) {
            await new Promise(resolve => {
                this.time.delayedCall(this.paperPrinter.nextPaperDelay, resolve);
            });
        }

        // Print paper (right gears continue during this)
        await this.printBlurb(theme.blurb);

        // Stop right gears only after everything (title + paper) is complete
        this.stopRightGears();

        this.isAnimating = false;
    }

    /**
     * Print out a blurb on paper
     */
    printBlurb(blurbText) {
        return new Promise(resolve => {
            // Create paper background
            const paper = this.add.rectangle(
                this.paperPrinter.centerX,
                this.paperPrinter.startY,
                this.paperPrinter.width,
                this.paperPrinter.height,
                0xF5E6D3
            );
            paper.setAlpha(this.paperPrinter.paperAlpha);
            paper.setOrigin(0.5, 0);

            // Create blurb text
            const text = this.add.text(
                this.paperPrinter.centerX,
                this.paperPrinter.startY + this.paperPrinter.textPaddingTop,
                blurbText,
                {
                    fontFamily: 'Courier New, monospace',
                    fontSize: this.paperPrinter.fontSize,
                    color: '#333333',
                    align: 'center',
                    wordWrap: { width: this.paperPrinter.width - (this.paperPrinter.textPaddingSide * 2) }
                }
            );
            text.setOrigin(0.5, 0);

            // Group paper + text
            this.currentPrintout = this.add.container(0, 0, [paper, text]);

            // Start printer sound loop (AC2)
            this.printerSound = this.startLoopingSfx('paperPrint');

            if (this.paperPrinter.mask && this.paperPrinter.mask.enabled !== false) {
                const maskConfig = this.paperPrinter.mask;
                const scaledMaskW = maskConfig.width * this.fitScale;
                const scaledMaskH = maskConfig.height * this.fitScale;
                const maskX = this.paperPrinter.centerX - (scaledMaskW / 2) + (maskConfig.offsetX || 0) * this.fitScale;
                const maskY = this.paperPrinter.startY + (maskConfig.offsetY || 0) * this.fitScale;

                if (this._printerMaskGfx) {
                    this._printerMaskGfx.destroy();
                }
                this._printerMaskGfx = this.make.graphics();
                this._printerMaskGfx.fillStyle(0xffffff);
                this._printerMaskGfx.fillRect(maskX, maskY, scaledMaskW, scaledMaskH);
                this.currentPrintout.setMask(this._printerMaskGfx.createGeometryMask());

                console.log(`${this.scene.key}: Paper mask at (${maskX.toFixed(0)}, ${maskY.toFixed(0)}) size ${scaledMaskW.toFixed(0)}x${scaledMaskH.toFixed(0)}`);

                if (maskConfig.debugMask) {
                    const debugRect = this.add.rectangle(maskX, maskY, scaledMaskW, scaledMaskH);
                    debugRect.setOrigin(0, 0);
                    debugRect.setStrokeStyle(3, 0xff0000);
                    debugRect.setFillStyle(0xff0000, 0.2);
                    debugRect.setDepth(100);
                }
            }

            // Animate printout with line-by-line mechanical motion
            const totalDistance = this.paperPrinter.finalY - this.paperPrinter.startY;
            const totalDuration = this.paperPrinter.animationDuration;

            // Calculate steps for line-by-line motion (simulate printer lines)
            const lineHeight = this.paperPrinter.stepSize || 20;
            const numSteps = Math.ceil(totalDistance / lineHeight);
            const stepDistance = totalDistance / numSteps;
            const stepDuration = totalDuration / numSteps;

            // Create stepped animation
            let currentStep = 0;
            const animateStep = () => {
                if (currentStep >= numSteps) {
                    // Stop printer sound when animation completes (AC2)
                    this.stopLoopingSfx(this.printerSound);
                    this.printerSound = null;
                    resolve();
                    return;
                }

                currentStep++;

                this.tweens.add({
                    targets: [paper, text],
                    y: `+=${stepDistance}`,
                    duration: stepDuration * 0.7, // Quick movement
                    ease: 'Linear',
                    onComplete: () => {
                        // Brief pause between steps (printer pause)
                        this.time.delayedCall(stepDuration * 0.3, animateStep);
                    }
                });
            };

            // Start the stepped animation
            animateStep();
        });
    }

    /**
     * Swap from utopian to dystopian disk
     */
    async swapToDystopianDisk() {
        console.log(`${this.scene.key}: Swapping to dystopian disk`);

        this.isAnimating = true;

        // Get transitions config
        const transitionsConfig = this.deviceConfig.transitions || {};
        const completionPause = transitionsConfig.completionPause || 2000;
        const diskSwapPause = transitionsConfig.diskSwapPause || 500;

        // Pause after final utopian theme
        await new Promise(resolve => {
            this.time.delayedCall(completionPause, resolve);
        });

        // Hide characters and fade lens opaque
        await this.hideCharacters();
        await this.animateLensOpacity('opaque');

        // Clear current printout
        if (this.currentPrintout) {
            this.currentPrintout.destroy();
            this.currentPrintout = null;
        }

        // Narrate the utopia→dystopia transition
        const narration = (this.sceneConfig || {}).narration;
        this.narrateText(narration?.transition, { stepId: 'transition' });

        // Robot hand removes utopian disk
        await this.removeDisk();

        // Pause before bringing in new disk
        await new Promise(resolve => {
            this.time.delayedCall(diskSwapPause, resolve);
        });

        // Reset disk rotation to initial position
        const initialRotation = this.deviceConfig.diskInitialRotation || 0;
        const initialAngle = initialRotation * 360;
        this.dystopianDisk.setAngle(initialAngle);
        this.diskTemplate.setAngle(initialAngle);

        // Reset to first theme of dystopian disk
        this.currentDisk = 'dystopia';
        this.currentThemeIndex = 0;

        this.updateStepIndicator(this._visionGlobalStep());

        // Robot hand brings in dystopian disk (will call showTheme internally)
        await this.bringInDisk('dystopia');

        this.isAnimating = false;
    }

    /** Compute the 0-based global step index across both disks. */
    _visionGlobalStep() {
        if (this.currentDisk === 'utopia') return this.currentThemeIndex;
        return this.themes.utopia.length + this.currentThemeIndex;
    }

    /**
     * Transition to next scene after dystopian disk completes
     */
    transitionToNextScene() {
        console.log(`${this.scene.key}: All themes complete, transitioning to next scene`);

        if (this.isTransitioning) {
            console.warn(`${this.scene.key}: Already transitioning, ignoring`);
            return;
        }

        this.isTransitioning = true;

        // Get next scene from config or default
        const nextScene = this.sceneConfig?.navigation?.nextScene || 'AgentCoreOverviewScene';

        // Fade out and transition
        this.cameras.main.fadeOut(1000, 0, 0, 0);

        this.cameras.main.once('camerafadeoutcomplete', () => {
            if (window.sceneManager) {
                window.sceneManager.goToScene(nextScene);
            } else {
                this.scene.start(nextScene);
            }
        });
    }

    /**
     * Override repositionContent() to handle resize for all VisionScene elements.
     * Called by ConfigurableScene.handleResizeConfigurable() after updateLayoutMetrics().
     */
    repositionContent() {
        // Recompute screen-space device center from stored design coords
        const deviceScreen = this.designToScreen(this._deviceDesignX, this._deviceDesignY);
        const deviceX = deviceScreen.x;
        const deviceY = deviceScreen.y;

        // 1. Background: recompute COVER scale
        if (this.bgImage && !this.bgImage.destroyed) {
            const scaleX = this.scale.width / this.bgImage.width;
            const scaleY = this.scale.height / this.bgImage.height;
            this.bgImage.setScale(Math.max(scaleX, scaleY));
        }

        // 2. Device frame
        if (this.deviceFrame && !this.deviceFrame.destroyed) {
            this.deviceFrame.setPosition(deviceX, deviceY);
            if (this.deviceFrame._designScale !== undefined) {
                this.deviceFrame.setScale(this.designScaleToScreen(this.deviceFrame._designScale));
            }
        }

        // 3. Gears
        if (this.gears) {
            this.gears.forEach(gear => {
                if (!gear || gear.destroyed) return;
                if (gear._designX !== undefined) {
                    const pos = this.designToScreen(gear._designX, gear._designY);
                    gear.setPosition(pos.x, pos.y);
                    gear.setScale(this.designScaleToScreen(gear._designScale));
                }
            });
        }

        // 4. Disks
        const diskPos = this.designToScreen(this._diskDesignX, this._diskDesignY);
        this.diskX = diskPos.x;
        this.diskY = diskPos.y;

        [this.utopianDisk, this.dystopianDisk, this.diskTemplate].forEach(obj => {
            if (!obj || obj.destroyed) return;
            if (obj._designX !== undefined) {
                const pos = this.designToScreen(obj._designX, obj._designY);
                obj.setPosition(pos.x, pos.y);
                obj.setScale(this.designScaleToScreen(obj._designScale));
            }
        });

        // 5. Viewfinder
        if (this.viewfinderImage && !this.viewfinderImage.destroyed && this.viewfinderImage._designX !== undefined) {
            const pos = this.designToScreen(this.viewfinderImage._designX, this.viewfinderImage._designY);
            this.viewfinderImage.setPosition(pos.x, pos.y);
            this.viewfinderImage.setScale(this.designScaleToScreen(this.viewfinderImage._designScale));
        }

        // 6. Selected image + recreate circular mask
        if (this.selectedImage && !this.selectedImage.destroyed && this.selectedImage._designX !== undefined) {
            const siPos = this.designToScreen(this.selectedImage._designX, this.selectedImage._designY);
            this.selectedImage.setPosition(siPos.x, siPos.y);
            this.selectedImage.setScale(this.designScaleToScreen(this.selectedImage._designScale));
            this._createSelectedImageMask(siPos.x, siPos.y);
        }

        // 7. Lens
        if (this.lensImage && !this.lensImage.destroyed && this.lensImage._designX !== undefined) {
            const pos = this.designToScreen(this.lensImage._designX, this.lensImage._designY);
            this.lensImage.setPosition(pos.x, pos.y);
            this.lensImage.setScale(this.designScaleToScreen(this.lensImage._designScale));
        }

        // 8. Title characters
        if (this.titleCharacters && this.titleCharacters.length > 0) {
            this.titleCharacters.forEach(charText => {
                if (!charText || charText.destroyed) return;
                if (charText._designX !== undefined) {
                    const pos = this.designToScreen(charText._designX, charText._designY);
                    charText.setPosition(pos.x, pos.y);
                }
            });
        }
        if (this.titleText && !this.titleText.destroyed && this.titleText._designX !== undefined) {
            const pos = this.designToScreen(this.titleText._designX, this.titleText._designY);
            this.titleText.setPosition(pos.x, pos.y);
        }

        // 9. Paper printer params (recalculate screen-space positions)
        if (this.paperPrinter && this.paperPrinter._designX !== undefined) {
            const ppPos = this.designToScreen(this.paperPrinter._designX, this.paperPrinter._designY);
            const ppConfig = this.deviceConfig.paperPrinter || {};
            const width = ppConfig.width || 400;
            const height = ppConfig.height || 150;
            const animDist = ppConfig.animationDistance !== undefined ? ppConfig.animationDistance : 130;
            const stepSize = ppConfig.stepSize !== undefined ? ppConfig.stepSize : 20;
            const paddingTop = ppConfig.textPaddingTop !== undefined ? ppConfig.textPaddingTop : 20;
            const paddingSide = ppConfig.textPaddingSide !== undefined ? ppConfig.textPaddingSide : 20;

            this.paperPrinter.centerX = ppPos.x;
            this.paperPrinter.startY = ppPos.y - 50 * this.fitScale;
            this.paperPrinter.finalY = ppPos.y - 50 * this.fitScale + animDist * this.fitScale;
            this.paperPrinter.width = width * this.fitScale;
            this.paperPrinter.height = height * this.fitScale;
            this.paperPrinter.stepSize = stepSize * this.fitScale;
            this.paperPrinter.textPaddingTop = paddingTop * this.fitScale;
            this.paperPrinter.textPaddingSide = paddingSide * this.fitScale;
        }

        // 10. Current printout — if visible, reposition (can't resize mid-animation cleanly)
        if (this.currentPrintout && !this.currentPrintout.destroyed) {
            // Let current printout stay at its current position; next printout will use updated coords
        }
    }

    /**
     * Cleanup when scene shuts down
     */
    shutdown() {
        console.log(`${this.scene.key}: Shutdown called`);

        // Remove event listeners
        this.input.off('pointerdown');
        this.input.keyboard.off('keydown-SPACE');
        this.input.keyboard.off('keydown-DOWN');
        this.input.keyboard.off('keydown-UP');
        this.input.keyboard.off('keydown-RIGHT');
        this.input.keyboard.off('keydown-LEFT');

        // Cleanup audio references to prevent leaks across scene transitions
        this.stopLoopingSfx(this.gearSound);
        this.gearSound = null;
        this.stopLoopingSfx(this.printerSound);
        this.printerSound = null;

        // Cleanup mask graphics and related overlays
        if (this._selectedImageBg) {
            this._selectedImageBg.destroy();
            this._selectedImageBg = null;
        }
        if (this._selectedImageMaskDebug) {
            this._selectedImageMaskDebug.destroy();
            this._selectedImageMaskDebug = null;
        }
        if (this._selectedImageMaskGfx) {
            this._selectedImageMaskGfx.destroy();
            this._selectedImageMaskGfx = null;
        }
        if (this._printerMaskGfx) {
            this._printerMaskGfx.destroy();
            this._printerMaskGfx = null;
        }

        if (this.textures.exists('utopian-disk')) {
            this.textures.remove('utopian-disk');
        }
        if (this.textures.exists('dystopian-disk')) {
            this.textures.remove('dystopian-disk');
        }

        this.currentPrintout = null;
        this.diskImage = null;
        this.deviceFrame = null;
        this.titleText = null;
        this.bgImage = null;

        super.shutdown();
    }
}
