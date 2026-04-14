import Phaser from 'phaser';
import { BaseScene } from './BaseScene.js';

/**
 * Start Scene
 * Simple start screen with bouncing loading image and start button
 * Generic and non-configurable
 */
export class StartScene extends BaseScene {
    constructor() {
        super({ key: 'StartScene' });
        this._designWidth = 1920;
        this._designHeight = 1080;
        this._fitScale = 1;
        this._offsetX = 0;
        this._offsetY = 0;
    }

    computeLayoutMetrics() {
        const screenW = this.cameras.main.width;
        const screenH = this.cameras.main.height;
        this._fitScale = Math.min(screenW / this._designWidth, screenH / this._designHeight);
        this._offsetX = (screenW - this._designWidth * this._fitScale) / 2;
        this._offsetY = (screenH - this._designHeight * this._fitScale) / 2;
        this._uiScale = Math.max(screenW / this._designWidth, 0.55);
    }

    designToScreen(designX, designY) {
        return {
            x: designX * this._fitScale + this._offsetX,
            y: designY * this._fitScale + this._offsetY
        };
    }

    designScaleToScreen(designScale) {
        return designScale * this._fitScale;
    }

    preload() {
        const loadingFormats = ['loading.jpg', 'loading.png', 'loading.jpeg', 'loading.webp'];
        loadingFormats.forEach((path, index) => {
            this.load.image(`loading-${index}`, path);
        });
    }

    create() {
        this.computeLayoutMetrics();

        this.cameras.main.setBackgroundColor('#1a1a1a');

        const urlParams = new URLSearchParams(window.location.search);
        const targetScene = urlParams.get('scene');
        const targetPage = urlParams.get('page');

        if (targetPage) {
            console.log(`StartScene: Page parameter detected: ${targetPage}`);
            if (targetPage === 'scenepicker' || targetPage === 'ScenePicker' || targetPage === 'navigator' || targetPage === 'Navigator') {
                this.time.delayedCall(1000, () => {
                    console.log('StartScene: Navigating to ScenePicker');
                    this.scene.start('ScenePicker');
                });
                return;
            }
        }

        if (targetScene && targetScene !== 'StartScene' && window.sceneManager) {
            console.log(`StartScene: URL parameter detected, navigating to scene: ${targetScene}`);
            this.time.delayedCall(500, () => {
                const sceneExists = window.sceneManager.game.scene.getScene(targetScene);
                if (sceneExists) {
                    console.log(`StartScene: Navigating to ${targetScene}`);
                    window.sceneManager.goToScene(targetScene);
                } else {
                    console.warn(`StartScene: Scene "${targetScene}" not found, valid scenes:`,
                        window.sceneManager.sceneOrder);
                    const errPos = this.designToScreen(960, 340);
                    this.add.text(errPos.x, errPos.y,
                        `Invalid scene: "${targetScene}"\n\nValid scenes:\n${window.sceneManager.sceneOrder.join('\n')}`,
                        {
                            fontSize: `${Math.round(16 * this._fitScale)}px`,
                            fontFamily: 'Courier New',
                            color: '#FF6666',
                            align: 'center'
                        }).setOrigin(0.5);
                }
            });
            return;
        }

        this.cameras.main.fadeIn(500, 0, 0, 0);

        let loadingTextureKey = 'loading';
        const loadingFormats = ['loading-0', 'loading-1', 'loading-2', 'loading-3', 'loading'];
        for (const key of loadingFormats) {
            if (this.textures.exists(key)) {
                loadingTextureKey = key;
                break;
            }
        }

        const imgPos = this.designToScreen(960, 440);
        this.loadingImage = this.add.image(imgPos.x, imgPos.y, loadingTextureKey);
        this.loadingImage.setOrigin(0.5);
        this.loadingImage.setScale(this.designScaleToScreen(0.25));

        this.velocityX = Phaser.Math.Between(50, 150);
        this.velocityY = Phaser.Math.Between(50, 150);
        if (Math.random() > 0.5) this.velocityX *= -1;
        if (Math.random() > 0.5) this.velocityY *= -1;

        this.rotationSpeed = Phaser.Math.Between(1, 3);
        this.tweens.add({
            targets: this.loadingImage,
            rotation: Math.PI * 2,
            duration: 2000 / this.rotationSpeed,
            ease: 'Linear',
            repeat: -1
        });

        const screenW = this.cameras.main.width;
        const screenH = this.cameras.main.height;
        const cx = screenW / 2;
        const s = this._uiScale;

        const buttonWidth = 300 * s;
        const buttonHeight = 60 * s;
        const fontSize = Math.round(24 * s);

        this.worldButtonBg = this.add.rectangle(cx, screenH * 0.56, buttonWidth, buttonHeight, 0x2a2a2a);
        this.worldButtonBg.setStrokeStyle(2, 0x66CCFF);
        this.worldButtonBg.setInteractive({ useHandCursor: true });

        this.worldButtonText = this.add.text(cx, screenH * 0.56, 'Go to World', {
            fontSize: `${fontSize}px`,
            fontFamily: 'Courier New',
            color: '#66CCFF',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.worldButtonBg.on('pointerover', () => {
            this.worldButtonBg.setFillStyle(0x3a3a3a);
            this.worldButtonBg.setStrokeStyle(3, 0x66CCFF);
        });

        this.worldButtonBg.on('pointerout', () => {
            this.worldButtonBg.setFillStyle(0x2a2a2a);
            this.worldButtonBg.setStrokeStyle(2, 0x66CCFF);
        });

        this.worldButtonBg.on('pointerdown', () => {
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                if (window.sceneManager) {
                    window.sceneManager.goToScene('WorldScene');
                } else {
                    this.scene.start('WorldScene');
                }
            });
        });

        this.buttonBg = this.add.rectangle(cx, screenH * 0.64, buttonWidth, buttonHeight, 0x2a2a2a);
        this.buttonBg.setStrokeStyle(2, 0xFFD700);
        this.buttonBg.setInteractive({ useHandCursor: true });

        this.buttonText = this.add.text(cx, screenH * 0.64, 'Start Presentation', {
            fontSize: `${fontSize}px`,
            fontFamily: 'Courier New',
            color: '#FFD700',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.buttonBg.on('pointerover', () => {
            this.buttonBg.setFillStyle(0x3a3a3a);
            this.buttonBg.setStrokeStyle(3, 0xFFD700);
        });

        this.buttonBg.on('pointerout', () => {
            this.buttonBg.setFillStyle(0x2a2a2a);
            this.buttonBg.setStrokeStyle(2, 0xFFD700);
        });

        this.buttonBg.on('pointerdown', () => {
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('OpeningScene', { fromStartScene: true });
            });
        });

        this.input.keyboard.once('keydown-SPACE', () => {
            this.buttonBg.emit('pointerdown');
        });

        this.input.keyboard.once('keydown-DOWN', () => {
            this.buttonBg.emit('pointerdown');
        });

        this.navInstructions = this.add.text(cx, screenH * 0.77,
            'Next Step \u2500 \u2193 Down / Space\n' +
            'Prev Step \u2500 \u2191 Up\n' +
            'Next Scene \u2500 \u2192 Right\n' +
            'Prev Scene \u2500 \u2190 Left',
            {
                fontSize: `${Math.round(20 * s)}px`,
                fontFamily: 'Courier New',
                color: '#888888',
                align: 'center',
                lineSpacing: 10
            }
        ).setOrigin(0.5);

        this._createResolutionWarning();

        this.createSettingsMenu();

        this.scale.on('resize', this.handleResize, this);
    }

    _getAspectLabel(w, h) {
        const ratio = w / h;
        const known = [
            [16, 9], [16, 10], [21, 9], [4, 3], [3, 2], [5, 4], [32, 9],
        ];
        for (const [a, b] of known) {
            if (Math.abs(ratio - a / b) < 0.02) return `${a}:${b}`;
        }
        return `${ratio.toFixed(2)}:1`;
    }

    _createResolutionWarning() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;
        const targetRatio = this._designWidth / this._designHeight;
        const actualRatio = w / h;
        const match = Math.abs(actualRatio - targetRatio) < 0.02;

        const label = this._getAspectLabel(w, h);
        this.resolutionWarning = this.add.text(w / 2, h * 0.46,
            `Your aspect ratio is ${label}\n(app is designed for 16:9)\nYou may not have a good time!`,
            {
                fontSize: `${Math.round(28 * this._uiScale)}px`,
                fontFamily: 'Courier New',
                color: '#FF6666',
                align: 'center',
                backgroundColor: '#1a1a1aCC',
                padding: { x: 12, y: 6 }
            }
        ).setOrigin(0.5).setVisible(!match);
    }

    _updateResolutionWarning() {
        if (!this.resolutionWarning || this.resolutionWarning.destroyed) return;
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;
        const targetRatio = this._designWidth / this._designHeight;
        const actualRatio = w / h;
        const match = Math.abs(actualRatio - targetRatio) < 0.02;

        const label = this._getAspectLabel(w, h);
        this.resolutionWarning.setPosition(w / 2, h * 0.46);
        this.resolutionWarning.setFontSize(Math.round(28 * this._uiScale));
        this.resolutionWarning.setText(
            `Your aspect ratio is ${label}\n(app is designed for 16:9)\nYou may not have a good time!`
        );
        this.resolutionWarning.setVisible(!match);
    }

    handleResize() {
        if (!this.cameras || !this.cameras.main) return;
        this.computeLayoutMetrics();

        const screenW = this.cameras.main.width;
        const screenH = this.cameras.main.height;
        const cx = screenW / 2;
        const s = this._uiScale;
        const buttonWidth = 300 * s;
        const buttonHeight = 60 * s;
        const fontSize = Math.round(24 * s);

        if (this.worldButtonBg && !this.worldButtonBg.destroyed) {
            this.worldButtonBg.setPosition(cx, screenH * 0.56);
            this.worldButtonBg.setSize(buttonWidth, buttonHeight);
        }
        if (this.worldButtonText && !this.worldButtonText.destroyed) {
            this.worldButtonText.setPosition(cx, screenH * 0.56);
            this.worldButtonText.setFontSize(fontSize);
        }

        if (this.buttonBg && !this.buttonBg.destroyed) {
            this.buttonBg.setPosition(cx, screenH * 0.64);
            this.buttonBg.setSize(buttonWidth, buttonHeight);
        }
        if (this.buttonText && !this.buttonText.destroyed) {
            this.buttonText.setPosition(cx, screenH * 0.64);
            this.buttonText.setFontSize(fontSize);
        }

        if (this.navInstructions && !this.navInstructions.destroyed) {
            this.navInstructions.setPosition(cx, screenH * 0.77);
            this.navInstructions.setFontSize(Math.round(20 * s));
        }

        this._updateResolutionWarning();
    }

    update(time, delta) {
        if (!this.loadingImage || !this.cameras?.main) return;

        const screenWidth = this.cameras.main.width;
        const screenHeight = this.cameras.main.height;
        const scaledScale = this.designScaleToScreen(0.25);
        const imageWidth = this.loadingImage.width * scaledScale;
        const imageHeight = this.loadingImage.height * scaledScale;
        const halfWidth = imageWidth / 2;
        const halfHeight = imageHeight / 2;

        this.loadingImage.x += this.velocityX * (delta / 1000);
        this.loadingImage.y += this.velocityY * (delta / 1000);

        if (this.loadingImage.x <= halfWidth || this.loadingImage.x >= screenWidth - halfWidth) {
            this.velocityX *= -1;
            this.loadingImage.x = Phaser.Math.Clamp(this.loadingImage.x, halfWidth, screenWidth - halfWidth);
        }

        if (this.loadingImage.y <= halfHeight || this.loadingImage.y >= screenHeight - halfHeight) {
            this.velocityY *= -1;
            this.loadingImage.y = Phaser.Math.Clamp(this.loadingImage.y, halfHeight, screenHeight - halfHeight);
        }
    }
}
