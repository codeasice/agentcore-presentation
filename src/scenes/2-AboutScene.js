import Phaser from 'phaser';
import { ConfigurableScene } from './ConfigurableScene';

/**
 * Introduction Scene - Two-part structure with manual transitions
 * Part 1: About Me (credentials)
 * Part 2: Tonight's Promise (agenda/expectations)
 */
export class AboutScene extends ConfigurableScene {
    constructor() {
        super({ sceneId: 'AboutScene', configKey: '2-about' });
        this.currentPart = 1; // Start with Part 1
    }

    preload() {
        // Call parent preload
        super.preload();

        console.log(`${this.scene.key}: Loading sign-thunk sound from assets/scenes/2-about/thunk.wav`);

        // Load sign thunk sound effect
        this.load.audio('sign-thunk', 'assets/scenes/2-about/thunk.wav');

        // Add complete listener to verify loading
        this.load.once('complete', () => {
            console.log(`${this.scene.key}: Preload complete. Checking sound cache...`);
            const sound = this.sound.get('sign-thunk');
            console.log(`${this.scene.key}: sign-thunk via sound.get():`, !!sound);

            // Check cache directly
            const cached = this.cache.audio.get('sign-thunk');
            console.log(`${this.scene.key}: sign-thunk in cache.audio:`, !!cached);

            // Show all cache entries
            console.log(`${this.scene.key}: All audio cache keys:`, this.cache.audio.entries.entries);
        });

        // Load balloon images for scene decoration
        this.load.image('about-balloon', 'assets/scenes/1-opening/balloon.png');
        this.load.image('about-balloon-front', 'assets/scenes/1-opening/balloon-front.png');

        // Load automaton spritesheet for Part 2
        const autoConf = (this.sceneConfig || {}).automaton || {};
        if (autoConf.spritesheet) {
            this.load.spritesheet('about-automaton', autoConf.spritesheet, {
                frameWidth: autoConf.frameWidth || 486,
                frameHeight: autoConf.frameHeight || 536
            });
        } else {
            this.load.image('about-automaton', 'assets/scenes/3-agent-primer/automaton-intact.png');
        }

        // Load sign image if configured
        const signConf = (this.sceneConfig || {}).sign || {};
        if (signConf.image) {
            this.load.image('about-sign', signConf.image);
        }

        // Load Cody sprite sheet for native Phaser animation
        this.load.atlas(
            'cody-basket',
            'assets/scenes/2-about/cody-in-basket-sheet.png',
            'assets/scenes/2-about/cody-in-basket-sheet.json'
        );
    }

    create(data) {
        console.log(`${this.scene.key}: create() called, starting Part 1`);

        const { width, height } = this.cameras.main;

        // Reset to Part 1 on scene create
        this.currentPart = 1;
        this.isTransitioning = false;

        const config = this.sceneConfig || {};
        if (config.background?.textureKey) {
            const textureKey = config.background.textureKey;
            if (this.textures.exists(textureKey)) {
                this._bgImage = this.add.image(width / 2, height / 2, textureKey);
                this._bgImage.setDisplaySize(width, height);
                this._bgImage.setDepth(config.background.depth || 0);

                if (config.background.tint) {
                    this._bgImage.setTint(parseInt(config.background.tint.replace('#', ''), 16));
                }

                console.log(`${this.scene.key}: Added background with texture ${textureKey}`);
            } else {
                console.warn(`${this.scene.key}: Background texture ${textureKey} not found`);
                this.cameras.main.setBackgroundColor(config.background?.color || '#1a1a1a');
            }
        } else {
            this.cameras.main.setBackgroundColor(config.background?.color || '#1a1a1a');
        }

        const overlay = config.background?.overlay || {};
        if (overlay.enabled !== false) {
            const overlayColor = parseInt((overlay.color || '#000000').replace('#', ''), 16);
            const overlayAlpha = overlay.alpha ?? 0.45;
            this._overlayRect = this.add.rectangle(width / 2, height / 2, width, height, overlayColor);
            this._overlayRect.setAlpha(overlayAlpha);
            this._overlayRect.setDepth((config.background.depth || 0) + 1);
        }

        // Create Cody animation from sprite sheet
        if (this.textures.exists('cody-basket') && !this.anims.exists('cody-idle')) {
            const codyConf = config.cody || {};
            const frameNames = this.textures.get('cody-basket').getFrameNames();
            frameNames.sort();
            this.anims.create({
                key: 'cody-idle',
                frames: frameNames.map(name => ({ key: 'cody-basket', frame: name })),
                frameRate: codyConf.frameRate ?? 12,
                repeat: -1,
                yoyo: true
            });
        }

        // Create navigation menu and settings menu (from BaseScene)
        this.createNavigationMenu();
        this.createSettingsMenu();

        // Create persistent balloon + cody (stay across parts, only signs change)
        this.createBalloonAndCody();

        // Initialize part-specific content
        this.createPart1();

        // Set up click handler for transitions (but not on nav area)
        // Remove any existing handlers first to prevent duplicates
        this.input.off('pointerdown');

        this.input.on('pointerdown', (pointer) => {
            // Bottom band reserved for nav (same behavior as other scenes)
            const navBandHeight = 110;
            if (pointer.y >= (height - navBandHeight)) return;
            this.handleClick();
        });

        // Remove parent ConfigurableScene handlers to prevent conflicts
        this.input.keyboard.off('keydown-SPACE');
        this.input.keyboard.off('keydown-DOWN');
        this.input.keyboard.off('keydown-UP');
        this.input.keyboard.off('keydown-RIGHT');
        this.input.keyboard.off('keydown-LEFT');

        // Step-level: Down/Space = next step, Up = prev step
        this.input.keyboard.on('keydown-SPACE', () => this.handleClick());
        this.input.keyboard.on('keydown-DOWN', () => this.handleClick());
        this.input.keyboard.on('keydown-UP', () => this.handleBack());

        // Scene-level: Right = next scene, Left = prev scene
        this.input.keyboard.on('keydown-RIGHT', () => this.transitionToNextScene());
        this.input.keyboard.on('keydown-LEFT', () => this.previousScene());

        // Step progress dots (Part 1 = step 0, Part 2 = step 1)
        this.createStepIndicator(2, 0);

        // Narrate step 0 (About Me) on scene enter
        this._scheduleEnterNarration();
    }

    createBalloonAndCody() {
        const bConf = (this.sceneConfig || {}).balloon || {};
        const cConf = (this.sceneConfig || {}).cody || {};

        const balloonDesignX = this.designWidth * (bConf.x ?? 0.25);
        const balloonDesignY = this.designHeight * (bConf.y ?? 0.08);
        const balloonDesignScale = bConf.scale ?? 0.35;

        const codyDesignX = this.designWidth * (cConf.x ?? 0.25);
        const codyDesignY = this.designHeight * (cConf.y ?? 0.25);
        const codyDesignScale = cConf.scale ?? 0.6;
        const codyDepth = cConf.depth ?? 10;

        this._balloonDesign = { x: balloonDesignX, y: balloonDesignY, scale: balloonDesignScale };
        this._codyDesign = { x: codyDesignX, y: codyDesignY, scale: codyDesignScale, depth: codyDepth };

        if (this.textures.exists('about-balloon')) {
            const pos = this.designToScreen(balloonDesignX, balloonDesignY);
            this.persistentBalloon = this.add.image(pos.x, pos.y, 'about-balloon');
            this.persistentBalloon.setScale(this.designScaleToScreen(balloonDesignScale));
            this.persistentBalloon.setDepth(5);
            this.persistentBalloon._baseY = pos.y;

            if (this.textures.exists('about-balloon-front')) {
                this.persistentBalloonFront = this.add.image(pos.x, pos.y, 'about-balloon-front');
                this.persistentBalloonFront.setScale(this.designScaleToScreen(balloonDesignScale));
                this.persistentBalloonFront.setDepth(50);
                this.persistentBalloonFront._baseY = pos.y;
            }
        }

        if (this.anims.exists('cody-idle')) {
            const codyPos = this.designToScreen(codyDesignX, codyDesignY);
            this.persistentCody = this.add.sprite(codyPos.x, codyPos.y, 'cody-basket');
            this.persistentCody.setScale(this.designScaleToScreen(codyDesignScale));
            this.persistentCody.setDepth(codyDepth);
            this.persistentCody.play('cody-idle');
            this.persistentCody._baseY = codyPos.y;
        }
    }

    createPart1() {
        console.log(`${this.scene.key}: Creating Part 1 (About Me)`);

        this.part1Elements = [];
        this._signElements = [];

        const signConf = (this.sceneConfig || {}).sign || {};
        const p1 = signConf.part1 || {};
        const signs = p1.signs || [
            'CHIEF ARCHITECT, SOVRA\nLEAD AI STRATEGY & data initiatives',
            'FORMER CTO/VP\nstartups & federal space',
            'COFOUNDER\nKnoxDevs'
        ];

        const signDesignX = this.designWidth * 0.65;
        const signDesignStartY = this.designHeight * (p1.startY ?? 0.3);
        const signDesignSpacing = p1.spacing ?? 120;
        const signDesignW = 400;
        const signDesignH = 100;

        const signObjects = this.createSignObjects(signs, signDesignX, signDesignStartY, signDesignSpacing, signDesignW, signDesignH, 18);
        this.animateSignsSequentially(signObjects);

        this.part1Elements.push(
            ...signObjects.flatMap(s => [s.bg, s.text])
        );
    }

    createSignObjects(texts, designX, startY, spacing, designW, designH, fontSize) {
        const signConf = (this.sceneConfig || {}).sign || {};
        const useImage = signConf.image && this.textures.exists('about-sign');
        const signDepth = signConf.depth ?? 3;
        const signOffsetX = (signConf.offsetX || 0) * this.fitScale;
        const textOffsetY = (signConf.textOffsetY || 0) * this.fitScale;
        const textColor = signConf.textColor || '#ffd700';
        const textFont = signConf.textFont || 'Arial';

        const objects = [];
        texts.forEach((text, index) => {
            const designY = startY + index * spacing;
            const pos = this.designToScreen(designX, designY);
            const scaledW = designW * this.fitScale;
            const scaledH = designH * this.fitScale;

            let signBg;
            if (useImage) {
                signBg = this.add.image(pos.x + signOffsetX, pos.y, 'about-sign');
                const imgScale = this.designScaleToScreen(signConf.scale ?? 0.5);
                signBg.setScale(imgScale);
                signBg.setDepth(signDepth);
                signBg.setAlpha(0);
            } else {
                signBg = this.add.rectangle(pos.x, pos.y, scaledW, scaledH, 0x3a2a1a);
                signBg.setStrokeStyle(3, 0xb8860b);
                signBg.setDepth(signDepth);
                signBg.setAlpha(0);
            }

            const signText = this.add.text(pos.x, pos.y + textOffsetY, text, {
                fontSize: `${Math.round(fontSize * this.fitScale)}px`,
                color: textColor,
                align: 'center',
                fontFamily: textFont,
                lineSpacing: 4
            }).setOrigin(0.5);
            signText.setAlpha(0);
            signText.setDepth(signDepth + 1);

            objects.push({ bg: signBg, text: signText });
        });

        return objects;
    }

    /**
     * Animate signs sequentially with fold-down effect
     * @param {Array} signObjects - Array of {bg, text} objects
     */
    animateSignsSequentially(signObjects) {
        const config = this.sceneConfig || {};
        const animConfig = config.animation || {};
        const delay = animConfig.signAnimationDelay || 700;

        // Create timeline for sequential animation
        const timeline = this.add.timeline([
            {
                at: 0,
                run: () => this.animateSignFoldDown(signObjects[0], 0)
            },
            {
                at: delay, // 700ms after first
                run: () => this.animateSignFoldDown(signObjects[1], 1)
            },
            {
                at: delay * 2, // 1400ms after first
                run: () => this.animateSignFoldDown(signObjects[2], 2)
            }
        ]);

        timeline.play();
    }

    /**
     * Animate a single sign with fold-down effect
     * @param {Object} signObj - Object with bg and text properties
     * @param {number} index - Sign index for logging
     */
    animateSignFoldDown(signObj, index) {
        const { bg, text } = signObj;
        const config = this.sceneConfig || {};
        const animConfig = config.animation || {};
        const duration = animConfig.signAnimationDuration || 400;
        const soundLeadTime = animConfig.signSoundLeadTime || 50;

        const bgFinalY = bg.y;
        const textFinalY = text.y;
        const startOffsetY = -80 * this.fitScale;
        const bgTargetScaleX = bg.scaleX;
        const bgTargetScaleY = bg.scaleY;

        bg.setY(bgFinalY + startOffsetY);
        text.setY(textFinalY + startOffsetY);
        bg.setScale(bgTargetScaleX, bgTargetScaleY * 0.1);
        text.setScale(1, 0.1);
        bg.setAlpha(0);
        text.setAlpha(0);

        console.log(`${this.scene.key}: Animating sign ${index + 1} fold-down`);

        this.playSignThunk();

        this.time.delayedCall(soundLeadTime, () => {
            this.tweens.add({
                targets: text,
                y: textFinalY,
                scaleY: 1,
                alpha: 1,
                duration: duration,
                ease: 'Cubic.easeOut'
            });
            this.tweens.add({
                targets: bg,
                y: bgFinalY,
                scaleY: bgTargetScaleY,
                alpha: 1,
                duration: duration,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                    bg._baseY = bgFinalY;
                    text._baseY = textFinalY;
                    if (!this._signElements) this._signElements = [];
                    this._signElements.push(bg, text);
                }
            });
        });
    }

    /**
     * Play sign thunk sound effect with graceful fallback
     */
    playSignThunk() {
        const config = this.sceneConfig || {};
        const animConfig = config.animation || {};
        const volume = animConfig.signThunkVolume || 0.7;

        // Try to get sound from cache first
        const cached = this.cache.audio.get('sign-thunk');

        // Check if sound exists before playing
        if (cached) {
            console.log(`${this.scene.key}: Playing thunk from cache`);
            this.sound.play('sign-thunk', { volume: volume });
        } else if (this.sound.get('sign-thunk')) {
            console.log(`${this.scene.key}: Playing thunk from sound manager`);
            this.sound.play('sign-thunk', { volume: volume });
        } else {
            // Graceful degradation - no error, just skip sound
            console.warn(`${this.scene.key}: Sign thunk sound not loaded, skipping audio`);
            console.warn(`${this.scene.key}: Cache has:`, Object.keys(this.cache.audio.entries.entries));
        }
    }

    createPart2() {
        console.log(`${this.scene.key}: Creating Part 2 (Tonight's Promise)`);

        this.part2Elements = [];

        if (this.textures.exists('about-automaton')) {
            const aConf = (this.sceneConfig || {}).automaton || {};
            const ent = aConf.entrance || {};
            const autoDepth = aConf.depth ?? 10;

            const endDesignX = this.designWidth * (ent.endX ?? aConf.x ?? 0.2);
            const endDesignY = this.designHeight * (ent.endY ?? aConf.y ?? 0.75);
            const endScale = ent.endScale ?? aConf.scale ?? 0.4;

            const startDesignX = this.designWidth * (ent.startX ?? ent.endX ?? aConf.x ?? 0.2);
            const startDesignY = this.designHeight * (ent.startY ?? ent.endY ?? aConf.y ?? 0.75);
            const startScale = ent.startScale ?? endScale;

            this._automatonDesign = { x: endDesignX, y: endDesignY, scale: endScale };

            const startPos = this.designToScreen(startDesignX, startDesignY);
            const endPos = this.designToScreen(endDesignX, endDesignY);

            if (aConf.spritesheet) {
                const totalFrames = aConf.totalFrames || 42;
                if (!this.anims.exists('automaton-powerup')) {
                    this.anims.create({
                        key: 'automaton-powerup',
                        frames: this.anims.generateFrameNumbers('about-automaton', {
                            start: 0,
                            end: totalFrames - 1
                        }),
                        frameRate: aConf.frameRate ?? 16,
                        repeat: aConf.repeat ?? -1,
                        yoyo: aConf.yoyo ?? true
                    });
                }
                this.automatonSprite = this.add.sprite(startPos.x, startPos.y, 'about-automaton');
                this.automatonSprite.play('automaton-powerup');
            } else {
                this.automatonSprite = this.add.image(startPos.x, startPos.y, 'about-automaton');
            }

            this.automatonSprite.setScale(this.designScaleToScreen(startScale));
            this.automatonSprite.setDepth(autoDepth);
            this.automatonSprite._baseY = startPos.y;

            const duration = ent.duration ?? 0;
            const needsTween = duration > 0 && (
                startPos.x !== endPos.x ||
                startPos.y !== endPos.y ||
                startScale !== endScale
            );

            if (needsTween) {
                const endScreenScale = this.designScaleToScreen(endScale);
                this.tweens.add({
                    targets: this.automatonSprite,
                    x: endPos.x,
                    y: endPos.y,
                    scale: endScreenScale,
                    duration: duration,
                    ease: ent.ease || 'Power2',
                    onUpdate: () => {
                        this.automatonSprite._baseY = this.automatonSprite.y;
                    },
                    onComplete: () => {
                        this.automatonSprite._baseY = endPos.y;
                        this._automatonDesign = { x: endDesignX, y: endDesignY, scale: endScale };
                    }
                });
            }
        }

        const signConf2 = (this.sceneConfig || {}).sign || {};
        const p2 = signConf2.part2 || {};
        const promiseSigns = p2.signs || [
            "This is a live, interactive demo\n(not a video)",
            "I'll build an \"automaton\" agent in front of you\nYou'll see the commands + what's behind the curtain",
            "Expect rough edges — we'll handle failure modes\n\nGOAL: make AgentCore tangible, not theoretical"
        ];

        const signDesignX = this.designWidth * 0.65;
        const signDesignStartY = this.designHeight * (p2.startY ?? 0.25);
        const signDesignSpacing = p2.spacing ?? 140;
        const signDesignW = 500;
        const signDesignH = 120;

        const promiseSignObjects = this.createSignObjects(promiseSigns, signDesignX, signDesignStartY, signDesignSpacing, signDesignW, signDesignH, 20);
        this.animateSignsSequentially(promiseSignObjects);

        if (this.automatonSprite) this.part2Elements.push(this.automatonSprite);
        this.part2Elements.push(
            ...promiseSignObjects.flatMap(s => [s.bg, s.text])
        );
    }

    repositionContent() {
        super.repositionContent();

        const { width, height } = this.cameras.main;

        if (this._bgImage && !this._bgImage.destroyed) {
            this._bgImage.setPosition(width / 2, height / 2);
            this._bgImage.setDisplaySize(width, height);
        }
        if (this._overlayRect && !this._overlayRect.destroyed) {
            this._overlayRect.setPosition(width / 2, height / 2);
            this._overlayRect.setSize(width, height);
        }

        if (this._balloonDesign && this.persistentBalloon && !this.persistentBalloon.destroyed) {
            const pos = this.designToScreen(this._balloonDesign.x, this._balloonDesign.y);
            this.persistentBalloon.setPosition(pos.x, pos.y);
            this.persistentBalloon.setScale(this.designScaleToScreen(this._balloonDesign.scale));
            this.persistentBalloon._baseY = pos.y;

            if (this.persistentBalloonFront && !this.persistentBalloonFront.destroyed) {
                this.persistentBalloonFront.setPosition(pos.x, pos.y);
                this.persistentBalloonFront.setScale(this.designScaleToScreen(this._balloonDesign.scale));
                this.persistentBalloonFront._baseY = pos.y;
            }
        }
        if (this._codyDesign && this.persistentCody && !this.persistentCody.destroyed) {
            const pos = this.designToScreen(this._codyDesign.x, this._codyDesign.y);
            this.persistentCody.setPosition(pos.x, pos.y);
            this.persistentCody.setScale(this.designScaleToScreen(this._codyDesign.scale));
            this.persistentCody._baseY = pos.y;
        }
        if (this._automatonDesign && this.automatonSprite && !this.automatonSprite.destroyed) {
            const pos = this.designToScreen(this._automatonDesign.x, this._automatonDesign.y);
            this.automatonSprite.setPosition(pos.x, pos.y);
            this.automatonSprite.setScale(this.designScaleToScreen(this._automatonDesign.scale));
            this.automatonSprite._baseY = pos.y;
        }
    }

    update(time) {
        const bobOffset = Math.sin(time * Math.PI / 2000) * 8 * this.fitScale;
        const targets = [this.persistentBalloon, this.persistentBalloonFront, this.persistentCody, this.automatonSprite];
        for (const obj of targets) {
            if (obj && !obj.destroyed && obj._baseY !== undefined) {
                obj.y = obj._baseY + bobOffset;
            }
        }
        if (this._signElements) {
            for (const obj of this._signElements) {
                if (obj && !obj.destroyed && obj._baseY !== undefined) {
                    obj.y = obj._baseY + bobOffset;
                }
            }
        }
    }

    handleClick() {
        if (this.currentPart === 1) {
            this.transitionToPart2();
        } else if (this.currentPart === 2) {
            this.transitionToNextScene();
        }
    }

    handleBack() {
        if (this.currentPart === 2) {
            this.transitionToPart1();
        } else {
            this.previousScene();
        }
    }

    transitionToPart1() {
        console.log(`${this.scene.key}: Transitioning back to Part 1`);

        this._signElements = [];

        const elementsToRemove = [...(this.part2Elements || [])];
        elementsToRemove.forEach(element => {
            if (element && !element.destroyed) {
                this.tweens.add({
                    targets: element,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => element.destroy()
                });
            }
        });

        this.time.delayedCall(500, () => {
            this.currentPart = 1;
            this.updateStepIndicator(0);
            this.automatonSprite = null;
            this.createPart1();
            this.narrateStep(0);
        });
    }

    transitionToPart2() {
        console.log(`${this.scene.key}: Transitioning to Part 2`);

        this._signElements = [];

        // Fade out Part 1 elements
        this.part1Elements.forEach(element => {
            this.tweens.add({
                targets: element,
                alpha: 0,
                duration: 500,
                onComplete: () => element.destroy()
            });
        });

        // Wait for fade out, then create Part 2
        this.time.delayedCall(500, () => {
            this.currentPart = 2;
            this.updateStepIndicator(1);
            this.createPart2();
            this.narrateStep(1);
        });
    }

    transitionToNextScene() {
        console.log(`${this.scene.key}: Transitioning to next scene`);

        // Use the normal scene transition from ConfigurableScene
        const config = this.sceneConfig || {};
        const nextScene = config.transition?.nextScene || 'AgentPrimerScene';

        // Prevent multiple clicks
        if (this.isTransitioning) return;
        this.isTransitioning = true;

        if (window.sceneManager) {
            window.sceneManager.goToScene(nextScene);
        } else {
            this.scene.start(nextScene);
        }
    }
}
