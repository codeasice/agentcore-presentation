import { BaseScene } from './BaseScene.js';

/**
 * Scene Picker Scene
 * Development/testing utility for scene navigation and status
 * Shows list of all scenes with click-to-navigate functionality
 */
export class ScenePickerScene extends BaseScene {
    constructor() {
        super({
            key: 'ScenePicker',
            sceneId: 'ScenePicker'
        });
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

    create() {
        this.computeLayoutMetrics();

        this.cameras.main.setBackgroundColor('#1a1a2e');
        this.cameras.main.fadeIn(500, 0, 0, 0);

        const titlePos = this.designToScreen(960, 60);
        this._titleText = this.add.text(titlePos.x, titlePos.y, 'Scene Picker', {
            fontSize: `${Math.round(48 * this._fitScale)}px`,
            fontFamily: 'Georgia, serif',
            color: '#FFD700',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        const state = window.stateService?.getState?.();
        const previousScene = state?.presentation?.previousScene || 'Unknown';
        this._previousScene = previousScene;

        const subPos = this.designToScreen(960, 110);
        this._subtitleText = this.add.text(subPos.x, subPos.y, `Previous Scene: ${previousScene}`, {
            fontSize: `${Math.round(20 * this._fitScale)}px`,
            fontFamily: 'Courier New',
            color: '#CCCCCC'
        }).setOrigin(0.5);

        const sceneOrder = window.sceneManager?.sceneOrder || [];
        this._gridItems = [];

        const designStartY = 160;
        const designItemHeight = 50;
        const designItemWidth = 600;

        sceneOrder.forEach((sceneKey, index) => {
            const designY = designStartY + index * designItemHeight;
            const pos = this.designToScreen(960, designY);
            const scaledW = designItemWidth * this._fitScale;
            const scaledH = (designItemHeight - 5) * this._fitScale;
            const isCurrent = sceneKey === previousScene;

            const bg = this.add.rectangle(pos.x, pos.y, scaledW, scaledH, isCurrent ? 0x3a3a5a : 0x2a2a3a);
            bg.setStrokeStyle(2, isCurrent ? 0xFFD700 : 0x4a4a5a);
            bg.setInteractive({ useHandCursor: true });

            const textX = pos.x - scaledW / 2 + 20 * this._fitScale;
            const text = this.add.text(
                textX, pos.y,
                `${index}. ${sceneKey}${isCurrent ? ' \u2190 you were here' : ''}`,
                {
                    fontSize: `${Math.round(20 * this._fitScale)}px`,
                    fontFamily: 'Courier New',
                    color: isCurrent ? '#FFD700' : '#FFFFFF'
                }
            ).setOrigin(0, 0.5);

            bg.on('pointerover', () => {
                if (!isCurrent) {
                    bg.setFillStyle(0x3a3a3a);
                    bg.setStrokeStyle(3, 0x6a6a7a);
                }
            });
            bg.on('pointerout', () => {
                if (!isCurrent) {
                    bg.setFillStyle(0x2a2a3a);
                    bg.setStrokeStyle(2, 0x4a4a5a);
                }
            });
            bg.on('pointerdown', () => {
                if (window.sceneManager) {
                    console.log(`ScenePicker: Navigating to ${sceneKey}`);
                    window.sceneManager.goToScene(sceneKey);
                }
            });

            this._gridItems.push({ bg, text, designY });
        });

        const closePos = this.designToScreen(960, 1020);
        const closeBtnW = 200 * this._fitScale;
        const closeBtnH = 50 * this._fitScale;

        this._closeButton = this.add.rectangle(closePos.x, closePos.y, closeBtnW, closeBtnH, 0x2a2a3a);
        this._closeButton.setStrokeStyle(2, 0xFFD700);
        this._closeButton.setInteractive({ useHandCursor: true });

        this._closeText = this.add.text(closePos.x, closePos.y, 'Return', {
            fontSize: `${Math.round(24 * this._fitScale)}px`,
            fontFamily: 'Courier New',
            color: '#FFD700'
        }).setOrigin(0.5);

        this._closeButton.on('pointerover', () => {
            this._closeButton.setFillStyle(0x3a3a3a);
            this._closeButton.setStrokeStyle(3, 0xFFD700);
        });
        this._closeButton.on('pointerout', () => {
            this._closeButton.setFillStyle(0x2a2a3a);
            this._closeButton.setStrokeStyle(2, 0xFFD700);
        });
        this._closeButton.on('pointerdown', () => {
            if (previousScene && previousScene !== 'ScenePicker' && previousScene !== 'Unknown') {
                window.sceneManager?.goToScene(previousScene);
            } else {
                window.sceneManager?.goToScene('StartScene');
            }
        });

        this.input.keyboard.on('keydown-ESC', () => {
            this._closeButton.emit('pointerdown');
        });

        const instrPos = this.designToScreen(960, 1060);
        this._instrText = this.add.text(instrPos.x, instrPos.y, 'Click a scene to navigate \u2022 ESC to return', {
            fontSize: `${Math.round(14 * this._fitScale)}px`,
            fontFamily: 'Courier New',
            color: '#888888'
        }).setOrigin(0.5);

        this.scale.on('resize', this.handleResize, this);
    }

    handleResize() {
        if (!this.cameras || !this.cameras.main) return;
        this.computeLayoutMetrics();

        const designItemWidth = 600;

        if (this._titleText && !this._titleText.destroyed) {
            const p = this.designToScreen(960, 60);
            this._titleText.setPosition(p.x, p.y);
            this._titleText.setFontSize(Math.round(48 * this._fitScale));
        }
        if (this._subtitleText && !this._subtitleText.destroyed) {
            const p = this.designToScreen(960, 110);
            this._subtitleText.setPosition(p.x, p.y);
            this._subtitleText.setFontSize(Math.round(20 * this._fitScale));
        }

        if (this._gridItems) {
            const scaledW = designItemWidth * this._fitScale;
            this._gridItems.forEach((item) => {
                if (item.bg && !item.bg.destroyed) {
                    const p = this.designToScreen(960, item.designY);
                    item.bg.setPosition(p.x, p.y);
                    item.bg.setSize(scaledW, (50 - 5) * this._fitScale);
                }
                if (item.text && !item.text.destroyed) {
                    const p = this.designToScreen(960, item.designY);
                    item.text.setPosition(p.x - scaledW / 2 + 20 * this._fitScale, p.y);
                    item.text.setFontSize(Math.round(20 * this._fitScale));
                }
            });
        }

        if (this._closeButton && !this._closeButton.destroyed) {
            const p = this.designToScreen(960, 1020);
            this._closeButton.setPosition(p.x, p.y);
            this._closeButton.setSize(200 * this._fitScale, 50 * this._fitScale);
        }
        if (this._closeText && !this._closeText.destroyed) {
            const p = this.designToScreen(960, 1020);
            this._closeText.setPosition(p.x, p.y);
            this._closeText.setFontSize(Math.round(24 * this._fitScale));
        }
        if (this._instrText && !this._instrText.destroyed) {
            const p = this.designToScreen(960, 1060);
            this._instrText.setPosition(p.x, p.y);
            this._instrText.setFontSize(Math.round(14 * this._fitScale));
        }
    }

    shutdown() {
        this.input.keyboard.off('keydown-ESC');
        super.shutdown();
    }
}
