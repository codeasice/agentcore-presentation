import { ConfigurableScene } from './ConfigurableScene';
import { handleError } from '../utils/errorHandler.js';
import { uiBridge } from '../bridge/UIBridge';

/**
 * Workshop Scene — Component Showcase Checklist
 *
 * Displays 9 AgentCore component cards in a scrollable checklist layout
 * with the robot character (idle) and conveyor belt preserved.
 * Data driven by public/config/scenes/6-workshop-components.json.
 */
export class WorkshopScene extends ConfigurableScene {
    constructor() {
        super({ sceneId: 'WorkshopScene', configKey: '6-workshop' });

        this.character = null;
        this.conveyorBelt = null;
        this.conveyorVignettes = [];
        this.beltMoving = false;
        this.entranceComplete = false;
        this.componentCards = [];
        this.componentData = null;
        this.cardContainer = null;
        this.scrollOffset = 0;
        this.selectedIndex = 0;
        this.expandedIndex = -1;
        this.currentTab = 0;
        this.NUM_TABS = 4;
        this._bridgeUnsubs = [];
        this.CARD_COLS = 3;
        this.CARD_ROWS = 3;
        this.architectureVisible = false;
    }

    preload() {
        super.preload();

        const config = this.sceneConfig || {};

        if (config.character?.spritesheets) {
            const standing = config.character.spritesheets['robot-standing'];
            if (standing) {
                this.load.spritesheet('robot-standing', standing.path, {
                    frameWidth: standing.frameWidth,
                    frameHeight: standing.frameHeight,
                });
            }
        }

        if (config.conveyorBelt?.texturePath) {
            this.load.image(
                config.conveyorBelt.textureKey || 'conveyor-belt-tile',
                config.conveyorBelt.texturePath
            );
        }
    }

    async create() {
        super.create();

        const config = this.sceneConfig || {};

        try {
            this.componentData = await window.configManager.loadConfig('6-workshop-components');
        } catch (err) {
            handleError(err, 'WorkshopScene.loadComponentData', this);
        }

        this.setupCardNavigation();
        this.createConveyorBelt(config);
        this.createCharacter(config);
        this.createCharacterAnimations(config);
        this.playEntranceSequence(config);
        this.events.once('shutdown', this.shutdown, this);
    }

    // ─── Conveyor Belt ───────────────────────────────────────────────

    createConveyorBelt(config) {
        const belt = config.conveyorBelt;
        if (!belt?.enabled) return;

        const textureKey = belt.textureKey || 'conveyor-belt-tile';
        if (!this.textures.exists(textureKey)) return;

        const cam = this.cameras.main;
        const pos = this.bgAlignedPosition(belt.x, belt.y);
        const ratio = this.bgCoverRatio();

        this.conveyorBelt = this.add.tileSprite(
            cam.centerX, pos.y, cam.width, belt.height * ratio, textureKey
        );
        this.conveyorBelt.setDepth(belt.depth || 50);

        if (belt.vignette?.enabled) {
            this._createBeltVignettes(belt);
        }
    }

    _createBeltVignettes(belt) {
        this.conveyorVignettes.forEach(v => v?.destroy());
        this.conveyorVignettes = [];

        const v = belt.vignette;
        const cam = this.cameras.main;
        const ratio = this.bgCoverRatio();
        const pos = this.bgAlignedPosition(belt.x, belt.y);
        const beltH = belt.height * ratio;
        const halfW = (v.width || 180) * ratio;
        const depth = (belt.depth || 50) + 1;
        const color = typeof v.color === 'string'
            ? parseInt(v.color.replace('0x', ''), 16) || 0x000000
            : v.color || 0x000000;

        const makeGradient = (x, flipX) => {
            const gfx = this.add.graphics();
            const steps = 20;
            for (let i = 0; i < steps; i++) {
                const t = i / steps;
                const alpha = flipX
                    ? v.alphaOuter * (1 - t) + v.alphaInner * t
                    : v.alphaInner * (1 - t) + v.alphaOuter * t;
                gfx.fillStyle(color, alpha);
                const sliceW = halfW / steps;
                gfx.fillRect(x + i * sliceW, pos.y - beltH / 2, sliceW, beltH);
            }
            gfx.setDepth(depth);
            return gfx;
        };

        this.conveyorVignettes.push(makeGradient(0, true));
        this.conveyorVignettes.push(makeGradient(cam.width - halfW, false));
    }

    // ─── Character ───────────────────────────────────────────────────

    createCharacter(config) {
        const charCfg = config.character;
        if (!charCfg) return;

        const sheetKey = charCfg.defaultSpritesheet || 'robot-standing';
        if (!this.textures.exists(sheetKey)) return;

        const pos = this.bgAlignedPosition(charCfg.x, charCfg.y);
        const ratio = this.bgCoverRatio();

        this.character = this.add.sprite(pos.x, pos.y, sheetKey, 0);
        this.character.setScale((charCfg.scale || 0.8) * ratio);
        this.character.setDepth(charCfg.depth || 100);
    }

    createCharacterAnimations(config) {
        const anims = config.character?.animations;
        if (!anims) return;

        const idle = anims.idle;
        if (idle && !this.anims.exists(idle.key)) {
            this.anims.create({
                key: idle.key,
                frames: this.anims.generateFrameNumbers(idle.spritesheet, {
                    start: idle.startFrame,
                    end: idle.endFrame,
                }),
                frameRate: idle.frameRate || 6,
                repeat: idle.repeat ?? -1,
                yoyo: idle.yoyo ?? true,
            });
        }
    }

    playIdleAnimation(config) {
        const idle = config.character?.animations?.idle;
        if (this.character && idle) {
            this.character.play(idle.key);
        }
    }

    // ─── Entrance Animation ──────────────────────────────────────────

    playEntranceSequence(config) {
        const entrance = config.conveyorBelt?.entrance;
        const charCfg = config.character;
        if (!entrance || !charCfg || !this.character) {
            this._onEntranceComplete(config);
            return;
        }

        const startDesignX = entrance.startOffsetX ?? -600;
        const targetDesignX = charCfg.x;
        const duration = entrance.duration ?? 3000;

        const startPos = this.bgAlignedPosition(startDesignX, charCfg.y);
        const targetPos = this.bgAlignedPosition(targetDesignX, charCfg.y);

        this.character.setPosition(startPos.x, startPos.y);
        this.beltMoving = true;

        this.playIdleAnimation(config);

        this.tweens.add({
            targets: this.character,
            x: targetPos.x,
            duration,
            ease: 'Power1',
            onComplete: () => {
                this.beltMoving = false;
                this._onEntranceComplete(config);
            },
        });
    }

    _onEntranceComplete(config) {
        this.entranceComplete = true;
        this.playIdleAnimation(config);
        this.createComponentCards();
        this.showArchitecture();
    }

    // ─── Component Cards ─────────────────────────────────────────────

    createComponentCards() {
        const components = this.componentData?.components;
        if (!components || components.length === 0) return;

        this.cardContainer = this.add.container(0, 0);
        this.cardContainer.setDepth(200);

        const cam = this.cameras.main;
        const gridTop = 30;
        const gridLeft = cam.width * 0.04;
        const gridWidth = cam.width * 0.92;
        const gridHeight = cam.height * 0.55;
        const cardW = (gridWidth - (this.CARD_COLS - 1) * 14) / this.CARD_COLS;
        const cardH = (gridHeight - (this.CARD_ROWS - 1) * 12) / this.CARD_ROWS;

        components.forEach((comp, i) => {
            const col = i % this.CARD_COLS;
            const row = Math.floor(i / this.CARD_COLS);
            const x = gridLeft + col * (cardW + 14);
            const y = gridTop + row * (cardH + 12);
            const card = this._createCard(comp, x, y, cardW, cardH, i);
            this.componentCards.push(card);
        });

        this.highlightCard(0);
    }

    _createCard(comp, x, y, w, h, index) {
        const gfx = this.add.graphics();

        // Card background — dark brass panel
        gfx.fillStyle(0x1a1410, 0.88);
        gfx.fillRoundedRect(x, y, w, h, 10);
        // Border
        gfx.lineStyle(2, 0xB8860B, 0.7);
        gfx.strokeRoundedRect(x, y, w, h, 10);

        this.cardContainer.add(gfx);

        const pad = 12;
        const innerW = w - pad * 2;

        // Component name
        const nameText = this.add.text(x + pad, y + pad, comp.name, {
            fontSize: '20px',
            fontFamily: 'Georgia, serif',
            color: '#FFD700',
            fontStyle: 'bold',
            wordWrap: { width: innerW - 90 },
        });
        this.cardContainer.add(nameText);

        // Difficulty badge
        const diffColors = {
            'Easy': { bg: 0x2d5a27, text: '#7CFC00' },
            'Medium': { bg: 0x5a5327, text: '#FFD700' },
            'Medium-Hard': { bg: 0x5a3a1a, text: '#FFA500' },
            'Hard': { bg: 0x5a1a1a, text: '#FF6347' },
        };
        const dc = diffColors[comp.demoDifficulty] || diffColors['Medium'];
        const badgeX = x + w - pad - 80;
        const badgeY = y + pad;
        gfx.fillStyle(dc.bg, 0.9);
        gfx.fillRoundedRect(badgeX, badgeY, 76, 22, 6);
        const badgeLabel = this.add.text(badgeX + 38, badgeY + 11, comp.demoDifficulty, {
            fontSize: '12px',
            fontFamily: 'Arial',
            color: dc.text,
            align: 'center',
        }).setOrigin(0.5);
        this.cardContainer.add(badgeLabel);

        // Local dev indicator
        const localLabel = comp.localDev ? '✓ Local Dev' : '☁ AWS Only';
        const localColor = comp.localDev ? '#7CFC00' : '#AAAAAA';
        const localText = this.add.text(x + pad, y + pad + 28, localLabel, {
            fontSize: '13px',
            fontFamily: 'Arial',
            color: localColor,
        });
        this.cardContainer.add(localText);

        // Description
        const descText = this.add.text(x + pad, y + pad + 50, comp.description, {
            fontSize: '13px',
            fontFamily: 'Arial',
            color: '#CCCCCC',
            lineSpacing: 3,
            wordWrap: { width: innerW },
        });
        descText.setCrop(0, 0, innerW, h - pad * 2 - 55);
        this.cardContainer.add(descText);

        // Selection highlight (invisible until selected)
        const highlight = this.add.graphics();
        highlight.lineStyle(3, 0xFFD700, 0);
        highlight.strokeRoundedRect(x - 2, y - 2, w + 4, h + 4, 12);
        highlight.setVisible(false);
        this.cardContainer.add(highlight);

        // Click zone
        const zone = this.add.zone(x + w / 2, y + h / 2, w, h)
            .setInteractive({ useHandCursor: true })
            .setDepth(201);
        zone.on('pointerdown', () => {
            if (this.expandedIndex >= 0) return;
            this.openOverlayAt(index, 0);
        });

        return { gfx, nameText, badgeLabel, localText, descText, highlight, zone, component: comp };
    }

    highlightCard(index) {
        this.componentCards.forEach((card, i) => {
            const isActive = i === index;
            const dimAlpha = isActive ? 1.0 : 0.55;
            if (card.nameText) card.nameText.setAlpha(isActive ? 1.0 : 0.7);
            if (card.badgeLabel) card.badgeLabel.setAlpha(dimAlpha);
            if (card.localText) card.localText.setAlpha(dimAlpha);
            if (card.descText) card.descText.setAlpha(dimAlpha);
            if (card.gfx) card.gfx.setAlpha(isActive ? 1.0 : 0.6);

            if (card.highlight) {
                card.highlight.setVisible(isActive);
                if (isActive) {
                    card.highlight.clear();
                    const zone = card.zone;
                    card.highlight.lineStyle(3, 0xFFD700, 1);
                    card.highlight.strokeRoundedRect(
                        zone.x - zone.width / 2 - 2,
                        zone.y - zone.height / 2 - 2,
                        zone.width + 4,
                        zone.height + 4,
                        12
                    );
                }
            }
        });
    }

    // ─── Architecture Image Overlay ─────────────────────────────────

    showArchitecture() {
        this.architectureVisible = true;
        uiBridge.emit('ui:workshop-architecture-show');
        this.updateStepIndicator(0);
    }

    hideArchitecture() {
        this.architectureVisible = false;
        uiBridge.emit('ui:workshop-architecture-hide');
    }

    // ─── Expand / Collapse (delegated to Preact via UIBridge) ──────

    openOverlayAt(cardIndex, tabIndex) {
        const comp = this.componentCards[cardIndex]?.component;
        if (!comp) return;

        this.expandedIndex = cardIndex;
        this.currentTab = tabIndex;
        this.selectedIndex = cardIndex;
        this.highlightCard(cardIndex);
        this.updateStepIndicator(cardIndex + 1);

        this.events.emit('workshop:card-expanded', { index: cardIndex, component: comp });
        uiBridge.emit('ui:workshop-expand', { index: cardIndex, component: comp, tabIndex });
    }

    collapseCard() {
        if (this.expandedIndex >= 0) {
            this.events.emit('workshop:card-collapsed', { index: this.expandedIndex });
        }
        this.expandedIndex = -1;
        this.currentTab = 0;
        uiBridge.emit('ui:workshop-collapse');
    }

    // ─── Linear Navigation (cards x tabs) ─────────────────────────

    setupCardNavigation() {
        if (!this.input?.keyboard) return;

        if (this._navKeyHandlers) {
            const keysToRemove = [
                ['keydown-SPACE', 'space'],
                ['keydown-DOWN', 'down'],
                ['keydown-UP', 'up']
            ];
            keysToRemove.forEach(([event, key]) => {
                if (this._navKeyHandlers[key]) {
                    this.input.keyboard.off(event, this._navKeyHandlers[key]);
                }
            });
        }

        const isInputFocused = () => {
            const el = document.activeElement;
            return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
        };

        this.input.keyboard.on('keydown-DOWN', () => {
            if (isInputFocused()) return;
            this.advanceStep();
        });
        this.input.keyboard.on('keydown-SPACE', () => {
            if (isInputFocused()) return;
            this.advanceStep();
        });
        this.input.keyboard.on('keydown-UP', () => {
            if (isInputFocused()) return;
            this.retreatStep();
        });

        this._bridgeUnsubs.push(
            uiBridge.on('ui:workshop-closed', () => {
                this.expandedIndex = -1;
                this.currentTab = 0;
            }),
            uiBridge.on('ui:workshop-tab-clicked', ({ tabIndex }) => {
                this.currentTab = tabIndex;
            }),
            uiBridge.on('ui:workshop-architecture-closed', () => {
                this.architectureVisible = false;
            })
        );

        const cardCount = this.componentData?.components?.length || 9;
        this.createStepIndicator(cardCount + 1, 0);
    }

    advanceStep() {
        if (!this.entranceComplete) return;
        const numCards = this.componentCards.length;
        if (numCards === 0) return;

        // Architecture overlay visible → close it and highlight first card
        if (this.architectureVisible) {
            this.hideArchitecture();
            this.selectedIndex = 0;
            this.highlightCard(0);
            this.updateStepIndicator(1);
            return;
        }

        // Overlay closed → open current card at first tab
        if (this.expandedIndex < 0) {
            this.openOverlayAt(this.selectedIndex, 0);
            return;
        }

        // More tabs in this card → advance tab
        if (this.currentTab < this.NUM_TABS - 1) {
            this.currentTab++;
            uiBridge.emit('ui:workshop-tab', { tabIndex: this.currentTab });
            return;
        }

        // Last tab → close overlay, highlight next card (or transition out)
        const nextCard = this.expandedIndex + 1;
        this.collapseCard();

        if (nextCard >= numCards) {
            this.transitionToNextScene();
            return;
        }

        this.selectedIndex = nextCard;
        this.highlightCard(nextCard);
        this.updateStepIndicator(nextCard + 1);
    }

    retreatStep() {
        if (!this.entranceComplete) return;

        // Architecture overlay visible → go to previous scene
        if (this.architectureVisible) {
            this.hideArchitecture();
            this.previousScene();
            return;
        }

        // Overlay closed → reopen previous card at its last tab, or show architecture
        if (this.expandedIndex < 0) {
            const prevCard = this.selectedIndex - 1;
            if (prevCard < 0) {
                this.showArchitecture();
                return;
            }
            this.selectedIndex = prevCard;
            this.highlightCard(prevCard);
            this.updateStepIndicator(prevCard + 1);
            this.openOverlayAt(prevCard, this.NUM_TABS - 1);
            return;
        }

        // More tabs to go back → retreat tab
        if (this.currentTab > 0) {
            this.currentTab--;
            uiBridge.emit('ui:workshop-tab', { tabIndex: this.currentTab });
            return;
        }

        // First tab → close overlay, stay on same card highlighted
        this.collapseCard();
    }

    // ─── Update Loop ─────────────────────────────────────────────────

    update(time, delta) {
        if (this.beltMoving && this.conveyorBelt) {
            const config = this.sceneConfig?.conveyorBelt;
            const speed = config?.speed || -240;
            this.conveyorBelt.tilePositionX += (speed * delta) / 1000;
        }
    }

    // ─── Resize ──────────────────────────────────────────────────────

    repositionContent() {
        super.repositionContent();

        const cam = this.cameras.main;
        const config = this.sceneConfig || {};
        const ratio = this.bgCoverRatio();

        if (this.character && config.character) {
            const charPos = this.bgAlignedPosition(config.character.x, config.character.y);
            this.character.setPosition(charPos.x, charPos.y);
            this.character.setScale((config.character.scale || 0.8) * ratio);
        }

        if (this.conveyorBelt && config.conveyorBelt) {
            const belt = config.conveyorBelt;
            const pos = this.bgAlignedPosition(belt.x, belt.y);
            this.conveyorBelt.setPosition(cam.centerX, pos.y);
            this.conveyorBelt.setSize(cam.width, belt.height * ratio);

            if (belt.vignette?.enabled) {
                this._createBeltVignettes(belt);
            }
        }
    }

    // ─── Shutdown ────────────────────────────────────────────────────

    shutdown() {
        this.collapseCard();
        this._bridgeUnsubs.forEach(fn => fn());
        this._bridgeUnsubs = [];

        if (this.conveyorBelt) {
            this.conveyorBelt.destroy();
            this.conveyorBelt = null;
        }
        this.conveyorVignettes.forEach(v => v.destroy());
        this.conveyorVignettes = [];

        if (this.character) {
            this.character.destroy();
            this.character = null;
        }

        this.componentCards.forEach(card => {
            Object.values(card).forEach(obj => {
                if (obj && typeof obj.destroy === 'function' && !obj.destroyed) obj.destroy();
            });
        });
        this.componentCards = [];

        if (this.cardContainer) {
            this.cardContainer.destroy(true);
            this.cardContainer = null;
        }

        if (super.shutdown) super.shutdown();
    }
}
