import { ConfigurableScene } from './ConfigurableScene';
import { handleError } from '../utils/errorHandler.js';
import { CommandDisplay } from '../ui/CommandDisplay.js';
import { ProcessingIndicator } from '../ui/ProcessingIndicator.js';
import { uiBridge } from '../bridge/UIBridge';
import { AgentCoreService } from '../services/AgentCoreService.js';

/**
 * World Scene — Interactive Agent Playground
 *
 * Robot characters respond to typed commands via AgentCore backend.
 * Each robot maintains an action queue so rapid tool calls (e.g. "move right
 * 5 times") execute sequentially instead of cancelling each other.
 *
 * UI (CommandInput, PolicyToast, PresenceList) is rendered by Preact via UIBridge.
 */
export class WorldScene extends ConfigurableScene {
    constructor() {
        super({ sceneId: 'WorldScene', configKey: '7-world' });

        this.character = null;
        this.characterBaseX = 0;
        this.characterBaseY = 0;
        this.moveTween = null;

        /** @type {Map<string, {sprite, baseX, baseY, tween, label, scaleMult, queue}>} */
        this.robots = new Map();
        this._robotSpawnIndex = 0;
        this._localUserId = null;

        this.conveyorBelt = null;
        this.conveyorVignettes = [];
        this.beltMoving = false;
        this.entranceComplete = false;

        this.commandDisplay = null;
        this.processingIndicator = null;
        this.agentCoreService = null;

        this._bridgeUnsubs = [];
        this._ws = null;
    }

    // ─── Lifecycle ───────────────────────────────────────────────────

    preload() {
        super.preload();
        const config = this.sceneConfig || {};

        const sheets = config.character?.spritesheets;
        if (sheets) {
            Object.entries(sheets).forEach(([key, s]) => {
                if (!this.textures.exists(key)) {
                    this.load.spritesheet(key, s.path, {
                        frameWidth: s.frameWidth,
                        frameHeight: s.frameHeight,
                    });
                }
            });
        }

        const belt = config.conveyorBelt;
        if (belt?.texturePath && !this.textures.exists(belt.textureKey || 'conveyor-belt-tile')) {
            this.load.image(belt.textureKey || 'conveyor-belt-tile', belt.texturePath);
        }
    }

    create() {
        super.create();
        const config = this.sceneConfig || {};

        this._resolveLocalUserId();

        this.createConveyorBelt(config);
        this.createCharacter(config);
        this.createAllAnimations(config);

        this.playEntranceSequence(config);

        this.events.on('game:action-requested', (evt) => this.routeGameAction(evt));
        this.events.on('agentcore:policy-denial', (evt) => {
            uiBridge.emit('ui:policy-violation', { denials: evt.data?.denials || [] });
        });
        this.events.on('presence:update', (evt) => {
            const users = evt.data?.users || [];
            uiBridge.emit('ui:presence-update', {
                users,
                positions: this._collectRobotPositions(),
            });
            this._updatePresenceNames(users);
            const activeIds = users.map(u => typeof u === 'string' ? u : u.userId);
            for (const uid of activeIds) {
                if (uid !== this._localUserId && !this.robots.has(uid)) {
                    this.getOrCreateRobot(uid);
                }
            }
            this._removeDisconnectedRobots(activeIds);
        });
        this.events.once('shutdown', this.shutdown, this);
    }

    _resolveLocalUserId() {
        const auth = window.authService;
        const user = auth?.getUser?.();
        this._localUserId = user?.sub || user?.email || user?.name || 'local';
        this._localDisplayName = user?.name || user?.email || 'You';
    }

    /** Horizontal distance (screen px) for one move left/right when no target x is given. */
    _getMoveStepPixels() {
        const n = this.sceneConfig?.character?.moveStepPixels;
        if (typeof n === 'number' && Number.isFinite(n) && n > 0) return n;
        return 300;
    }

    update(time, delta) {
        if (this.beltMoving && this.conveyorBelt) {
            const speed = this.sceneConfig?.conveyorBelt?.speed || -240;
            this.conveyorBelt.tilePositionX += (speed * delta) / 1000;
        }
    }

    shutdown() {
        this._bridgeUnsubs.forEach(fn => fn());
        this._bridgeUnsubs = [];

        if (this._ws) { this._ws.close(); this._ws = null; }

        this.stopMoveTween();

        this.robots.forEach((robot) => {
            robot.queue.length = 0;
            robot.sprite?.destroy();
            robot.label?.destroy();
            if (robot.tween) robot.tween.stop();
        });
        this.robots.clear();
        this._robotSpawnIndex = 0;

        if (this.commandDisplay) { this.commandDisplay.destroy(); this.commandDisplay = null; }
        if (this.processingIndicator) { this.processingIndicator.destroy(); this.processingIndicator = null; }

        if (this.conveyorBelt) { this.conveyorBelt.destroy(); this.conveyorBelt = null; }
        this.conveyorVignettes.forEach(v => v?.destroy());
        this.conveyorVignettes = [];

        if (this.character) { this.character.destroy(); this.character = null; }
        if (super.shutdown) super.shutdown();
    }

    // ─── Conveyor Belt ──────────────────────────────────────────────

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

    // ─── Entrance Animation ─────────────────────────────────────────

    playEntranceSequence(config) {
        const entrance = config.conveyorBelt?.entrance;
        const charCfg = config.character;
        if (!entrance || !charCfg || !this.character) {
            this._onEntranceComplete();
            return;
        }

        const startDesignX = entrance.startOffsetX ?? -600;
        const targetDesignX = charCfg.x;
        const duration = entrance.duration ?? 3000;

        const startPos = this.bgAlignedPosition(startDesignX, charCfg.y);
        const targetPos = this.bgAlignedPosition(targetDesignX, charCfg.y);

        this.character.setPosition(startPos.x, startPos.y);
        this.characterBaseX = startPos.x;
        this.characterBaseY = startPos.y;
        this.beltMoving = true;

        this.playAnimation('idle');

        this.moveTween = this.tweens.add({
            targets: this.character,
            x: targetPos.x,
            duration,
            ease: 'Power1',
            onComplete: () => {
                this.beltMoving = false;
                this.characterBaseX = targetPos.x;
                this.playAnimation('idle');
                this._onEntranceComplete();
            },
        });
    }

    _onEntranceComplete() {
        this.entranceComplete = true;
        this.initializeUI();
        this.setupBridgeListeners();
        this.connectWebSocket();

        // Register the local user's robot so it's ready for both manual and agent commands
        if (this._localUserId && this.character) {
            this.moveTween = null;
            this.robots.set(this._localUserId, {
                sprite: this.character,
                baseX: this.characterBaseX,
                baseY: this.characterBaseY,
                tween: null,
                label: null,
                indicator: null,
                scaleMult: 1,
                queue: [],
            });
            this._addLocalRobotLabel();
        }

        if (this._localUserId) {
            this._emitPositionUpdate(this._localUserId, this.characterBaseX, this.characterBaseY);
        }
        uiBridge.emit('ui:world-ready');

        if (window.gameControlBridge) {
            window.gameControlBridge.initialize(this);
        }

        this.ensureAgentCoreService();
        if (this.agentCoreService) {
            this.agentCoreService.identifyUser?.(this._localUserId, this._localDisplayName);
        }
        
    }

    _addLocalRobotLabel() {
        if (!this.character || !this._localUserId) return;
        const ratio = this.bgCoverRatio();
        const baseDepth = this.sceneConfig?.character?.depth || 100;
        const spriteHalfH = (this.character.height * this.character.scaleY) / 2;
        const label = this.add.text(this.characterBaseX, this.characterBaseY - spriteHalfH - 12 * ratio, 'YOU', {
            fontSize: `${Math.round(14 * ratio)}px`,
            fontFamily: 'Arial',
            color: '#FFD700',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setDepth(baseDepth + 200);

        const robot = this.robots.get(this._localUserId);
        if (robot) {
            robot.label = label;
        }
    }

    // ─── Character ───────────────────────────────────────────────────

    createCharacter(config) {
        const c = config.character;
        if (!c) return;
        const sheetKey = c.defaultSpritesheet || 'robot-standing';
        if (!this.textures.exists(sheetKey)) return;

        const pos = this.bgAlignedPosition(c.x, c.y);
        const ratio = this.bgCoverRatio();

        this.characterBaseX = pos.x;
        this.characterBaseY = pos.y;
        this.character = this.add.sprite(pos.x, pos.y, sheetKey, 0);
        this.character.setScale((c.scale || 0.8) * ratio);
        this.character.setDepth((c.depth || 100) + 50);
    }

    createAllAnimations(config) {
        const anims = config.character?.animations;
        if (!anims) return;

        Object.values(anims).forEach((a) => {
            if (!a.key || this.anims.exists(a.key)) return;
            this.anims.create({
                key: a.key,
                frames: this.anims.generateFrameNumbers(a.spritesheet, {
                    start: a.startFrame,
                    end: a.endFrame,
                }),
                frameRate: a.frameRate || 10,
                repeat: a.repeat ?? 0,
                yoyo: a.yoyo ?? false,
            });
        });
    }

    playAnimation(name) {
        const anims = this.sceneConfig?.character?.animations;
        const a = anims?.[name];
        if (!this.character || !a) return;

        const ratio = this.bgCoverRatio();
        this.character.setFlipX(name === 'walkLeft');

        if (a.scale != null) this.character.setScale(a.scale * ratio);
        else this.character.setScale((this.sceneConfig.character.scale || 0.8) * ratio);

        const baseX = this.characterBaseX;
        const baseY = this.characterBaseY;
        this.character.setPosition(
            baseX + (a.offsetX || 0) * ratio,
            baseY + (a.offsetY || 0) * ratio
        );

        this.character.play(a.key);

        if (a.repeat === 0) {
            this.character.once('animationcomplete', () => this.playAnimation('idle'));
        }
    }

    moveCharacterTo(targetX, duration = 1500) {
        if (!this.character) return;
        this.stopMoveTween();

        const direction = targetX > this.character.x ? 'walkRight' : 'walkLeft';
        this.playAnimation(direction);

        const localRobot = this._localUserId ? this.robots.get(this._localUserId) : null;

        this.moveTween = this.tweens.add({
            targets: this.character,
            x: targetX,
            duration,
            ease: 'Power2',
            onUpdate: () => {
                if (localRobot?.label) localRobot.label.setX(this.character.x);
            },
            onComplete: () => {
                this.characterBaseX = targetX;
                if (localRobot) localRobot.baseX = targetX;
                if (localRobot?.label) localRobot.label.setX(targetX);
                this.playAnimation('idle');
                this.events.emit('character:move-complete');
                if (this._localUserId) {
                    this._emitPositionUpdate(this._localUserId, targetX, this.characterBaseY);
                }
            },
        });
    }

    stopMoveTween() {
        if (this.moveTween) {
            this.moveTween.stop();
            this.moveTween = null;
        }
    }

    // ─── WebSocket (receive push actions from backend) ─────────────

    connectWebSocket() {
        const apiUrl = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000`;
        const wsUrl = apiUrl.replace(/^http/, 'ws') + '/ws';
        try {
            this._ws = new WebSocket(wsUrl);
            this._ws.onopen = () => {
                if (this._localUserId && this._ws?.readyState === WebSocket.OPEN) {
                    this._ws.send(JSON.stringify({ type: 'identify', userId: this._localUserId, displayName: this._localDisplayName }));
                }
            };
            this._ws.onmessage = (evt) => {
                try {
                    const msg = JSON.parse(evt.data);
                    if (msg.type === 'game:action') {
                        this.events.emit('game:action-requested', {
                            userId: msg.userId || 'default',
                            data: { actionType: msg.actionType, actionData: msg.actionData || {} }
                        });
                    } else if (msg.type === 'presence:update') {
                        this.events.emit('presence:update', {
                            data: { users: msg.users || [] }
                        });
                    }
                } catch (_) { /* ignore malformed messages */ }
            };
            this._ws.onclose = () => {
                this._ws = null;
                if (this.scene.isActive()) {
                    this.time.delayedCall(3000, () => this.connectWebSocket());
                }
            };
            this._ws.onerror = () => this._ws?.close();
        } catch (_) { /* backend may not be running */ }
    }

    // ─── UI Components ───────────────────────────────────────────────

    initializeUI() {
        const stateService = window.stateService || null;
        this.commandDisplay = new CommandDisplay(this, stateService);
        this.commandDisplay.show();
        this.processingIndicator = new ProcessingIndicator(this, stateService);

        uiBridge.emit('ui:focus-command-input');
    }

    // ─── Bridge Listeners (Preact → Phaser) ─────────────────────────

    setupBridgeListeners() {
        this._bridgeUnsubs.push(
            uiBridge.on('command:typed', (evt) => {
                this.handleCommand(evt.data?.command || '');

                if (window.stateService) {
                    const currentVoiceState = window.stateService.getState().voice;
                    const commandHistory = [...(currentVoiceState.commandHistory || []), {
                        text: evt.data?.command,
                        confidence: 1.0,
                        timestamp: Date.now(),
                        source: 'typed'
                    }];
                    window.stateService.updateState({
                        voice: {
                            ...currentVoiceState,
                            lastCommand: evt.data?.command,
                            commandHistory,
                            typedFallbackActive: true
                        }
                    });
                }

                this.events.emit('command:typed', evt);
            })
        );

    }

    // ─── Command Handling ────────────────────────────────────────────

    handleCommand(rawCommand) {
        const raw = rawCommand.trim();
        if (!raw) return;
        if (!this.agentCoreService) {
            this.ensureAgentCoreService();
        }
        if (!this.agentCoreService) {
            return;
        }

        this.events.emit('agentcore:processing-started');

        const TIMEOUT_MS = 30000;
        const timeout = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Agent response timed out (>30s).')), TIMEOUT_MS)
        );

        Promise.race([
            this.agentCoreService.sendCommand(raw, 'typed', 1.0),
            timeout,
        ]).then((result) => {
            this.events.emit('agentcore:processing-complete');
            if (result?.response) {
                uiBridge.emit('ui:agent-response', { text: result.response });
            }
        }).catch((err) => {
            this.events.emit('agentcore:processing-complete');
            uiBridge.emit('ui:agent-response', { text: err.message, error: true });
        });
    }

    ensureAgentCoreService() {
        try {
            if (window.agentCoreService) {
                this.agentCoreService = window.agentCoreService;
                return;
            }
            const stateService = window.stateService || null;
            this.agentCoreService = new AgentCoreService(this, stateService);
            this.agentCoreService.connect?.().catch(() => {});
        } catch (e) {
            console.error('WorldScene: Could not initialize AgentCoreService', e);
            this.agentCoreService = null;
        }
    }

    // ─── Multi-Robot Management ─────────────────────────────────────

    getOrCreateRobot(userId) {
        if (this.robots.has(userId)) return this.robots.get(userId);

        const config = this.sceneConfig || {};
        const charCfg = config.character;
        if (!charCfg) return null;

        const sheetKey = charCfg.defaultSpritesheet || 'robot-standing';
        if (!this.textures.exists(sheetKey)) return null;

        const cam = this.cameras.main;
        const ratio = this.bgCoverRatio();
        const basePos = this.bgAlignedPosition(charCfg.x, charCfg.y);
        const offsetX = this._robotSpawnIndex * 150 * ratio;
        const spawnX = Math.min(basePos.x + offsetX, cam.width - 100);
        this._robotSpawnIndex++;

        const isLocal = userId === this._localUserId;
        const remoteCfg = charCfg.remoteRobots || {};
        const scaleMult = isLocal ? 1 : (remoteCfg.scaleFactor ?? 0.8);
        const baseDepth = charCfg.depth || 100;

        const sprite = this.add.sprite(spawnX, basePos.y, sheetKey, 0);
        sprite.setScale((charCfg.scale || 0.8) * ratio * scaleMult);

        if (isLocal) {
            sprite.setDepth(baseDepth + 50);
        } else {
            sprite.setDepth(baseDepth - 10 + this._robotSpawnIndex);
            sprite.setAlpha(remoteCfg.alpha ?? 0.5);
        }

        const idleAnim = charCfg.animations?.idle;
        if (idleAnim) sprite.play(idleAnim.key);

        const displayName = isLocal ? 'YOU' : (this._presenceNames?.get(userId) || userId.substring(0, 8));
        const labelColor = isLocal ? '#FFD700' : '#AAAAAA';
        const spriteHalfH = (sprite.height * sprite.scaleY) / 2;
        const label = this.add.text(spawnX, basePos.y - spriteHalfH - 12 * ratio, displayName, {
            fontSize: `${Math.round(14 * ratio)}px`,
            fontFamily: 'Arial',
            color: labelColor,
            fontStyle: isLocal ? 'bold' : 'normal',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setDepth(isLocal ? baseDepth + 200 : baseDepth - 10);

        if (!isLocal && label) {
            label.setAlpha(remoteCfg.alpha ?? 0.5);
        }

        if (isLocal) {
            const robot = { sprite, baseX: spawnX, baseY: basePos.y, tween: null, label, scaleMult, queue: [] };
            this.robots.set(userId, robot);
            return robot;
        }

        const robot = { sprite, baseX: spawnX, baseY: basePos.y, tween: null, label, scaleMult, queue: [] };
        this.robots.set(userId, robot);
        return robot;
    }

    // ─── Game Action Routing ─────────────────────────────────────────

    /** Max queued actions per robot to prevent runaway accumulation. */
    static MAX_QUEUE_DEPTH = 10;

    routeGameAction(evt) {
        const userId = evt?.userId || 'default';
        const { actionType, actionData } = evt?.data || {};

        const effectiveUserId = (userId === 'default' && this._localUserId)
            ? this._localUserId
            : userId;

        if (effectiveUserId === this._localUserId && !this.robots.has(effectiveUserId) && this.character) {
            this.executeGameAction(evt);
            return;
        }

        const robot = this.getOrCreateRobot(effectiveUserId);
        if (!robot) {
            this.executeGameAction(evt);
            return;
        }

        if (actionType === 'idle') {
            robot.queue.length = 0;
            this.stopRobotTween(effectiveUserId);
            this.playRobotAnimation(effectiveUserId, 'idle');
            return;
        }

        if (robot.queue.length >= WorldScene.MAX_QUEUE_DEPTH) return;

        robot.queue.push({ actionType, actionData });
        console.log(`[queue] enqueued ${actionType} for ${effectiveUserId}, qLen=${robot.queue.length}, tween=${!!robot.tween}, animating=${!!robot._animating}`);
        if (!robot.tween && !robot._animating) {
            this._processQueue(effectiveUserId);
        }
    }

    _processQueue(userId) {
        const robot = this.robots.get(userId);
        if (!robot || robot.queue.length === 0) {
            console.log(`[queue] _processQueue(${userId}): nothing to process, robot=${!!robot}, qLen=${robot?.queue?.length}`);
            return;
        }

        const { actionType, actionData } = robot.queue.shift();

        switch (actionType) {
            case 'move': {
                const cam = this.cameras.main;
                let targetX;
                if (actionData?.x != null) {
                    targetX = actionData.x;
                } else if (actionData?.direction === 'right') {
                    const step = this._getMoveStepPixels();
                    targetX = Math.min((robot.tween ? robot.sprite.x : robot.baseX) + step, cam.width - 100);
                } else if (actionData?.direction === 'left') {
                    const step = this._getMoveStepPixels();
                    targetX = Math.max((robot.tween ? robot.sprite.x : robot.baseX) - step, 100);
                }
                if (targetX != null) {
                    console.log(`[queue] moving ${userId} to x=${targetX}, baseX=${robot.baseX}, spriteX=${robot.sprite.x}`);
                    this.moveRobotTo(userId, targetX, actionData?.duration || 1500);
                } else {
                    this._processQueue(userId);
                }
                break;
            }
            case 'gesture':
                this._playQueuedAnimation(userId, 'gesture');
                break;
            case 'powerup':
                this._playQueuedAnimation(userId, 'powerup');
                break;
            case 'say':
                this._showSpeechBubble(userId, actionData?.text || '');
                this._processQueue(userId);
                break;
            default:
                this._processQueue(userId);
        }
    }

    playRobotAnimation(userId, name) {
        const robot = this.robots.get(userId);
        if (!robot) return;

        const anims = this.sceneConfig?.character?.animations;
        const a = anims?.[name];
        if (!a) return;

        const ratio = this.bgCoverRatio();
        const sm = robot.scaleMult ?? 1;
        robot.sprite.setFlipX(name === 'walkLeft');

        if (a.scale != null) robot.sprite.setScale(a.scale * ratio * sm);
        else robot.sprite.setScale((this.sceneConfig.character.scale || 0.8) * ratio * sm);

        robot.sprite.setPosition(
            robot.baseX + (a.offsetX || 0) * ratio,
            robot.baseY + (a.offsetY || 0) * ratio
        );

        robot.sprite.play(a.key);

        if (a.repeat === 0) {
            robot.sprite.once('animationcomplete', () => this.playRobotAnimation(userId, 'idle'));
        }
    }

    _playQueuedAnimation(userId, name) {
        const robot = this.robots.get(userId);
        if (!robot) return;

        robot._animating = true;
        this.playRobotAnimation(userId, name);

        const anims = this.sceneConfig?.character?.animations;
        const a = anims?.[name];
        if (a?.repeat === 0) {
            robot.sprite.once('animationcomplete', () => {
                robot._animating = false;
                this._processQueue(userId);
            });
        } else {
            robot._animating = false;
            this._processQueue(userId);
        }
    }

    _showSpeechBubble(userId, text) {
        if (!text) return;
        const robot = this.robots.get(userId);
        const sprite = robot?.sprite || this.character;
        if (!sprite) return;

        const cfg = this.sceneConfig?.character?.speechBubble || {};
        const maxChars = cfg.maxChars ?? 140;
        const baseDuration = cfg.baseDuration ?? 6000;
        const perCharMs = cfg.perCharMs ?? 30;
        const maxExtra = cfg.maxExtraDuration ?? 4000;
        const floatDesign = cfg.floatDistance ?? 200;

        const ratio = this.bgCoverRatio();
        const baseDepth = (this.sceneConfig?.character?.depth || 100) + 300;
        const spriteHalfH = (sprite.height * sprite.scaleY) / 2;
        const startY = sprite.y - spriteHalfH - 24 * ratio;

        const fontSize = Math.round(16 * ratio);
        const padX = 12 * ratio;
        const padY = 8 * ratio;
        const maxWidth = 280 * ratio;

        const label = this.add.text(sprite.x, startY, text.slice(0, maxChars), {
            fontSize: `${fontSize}px`,
            fontFamily: 'Georgia, serif',
            color: '#1a0e00',
            wordWrap: { width: maxWidth },
            align: 'center',
        }).setOrigin(0.5, 1).setDepth(baseDepth + 1);

        const bounds = label.getBounds();
        const bg = this.add.graphics();
        bg.setDepth(baseDepth);
        const bx = bounds.x - padX;
        const by = bounds.y - padY;
        const bw = bounds.width + padX * 2;
        const bh = bounds.height + padY * 2;
        const r = 8 * ratio;
        bg.fillStyle(0xf5e6c8, 0.92);
        bg.fillRoundedRect(bx, by, bw, bh, r);
        bg.lineStyle(2 * ratio, 0x5c3a1e, 0.8);
        bg.strokeRoundedRect(bx, by, bw, bh, r);

        const floatDistance = floatDesign * ratio;
        const duration = baseDuration + Math.min(text.length * perCharMs, maxExtra);

        this.tweens.add({
            targets: [label, bg],
            y: `-=${floatDistance}`,
            alpha: 0,
            duration,
            ease: 'Cubic.easeOut',
            onComplete: () => {
                label.destroy();
                bg.destroy();
            },
        });
    }

    moveRobotTo(userId, targetX, duration = 1500) {
        const robot = this.robots.get(userId);
        if (!robot) return;

        this.stopRobotTween(userId);
        const direction = targetX > robot.sprite.x ? 'walkRight' : 'walkLeft';
        this.playRobotAnimation(userId, direction);

        robot.tween = this.tweens.add({
            targets: robot.sprite,
            x: targetX,
            duration,
            ease: 'Power2',
            onUpdate: () => {
                if (robot.label) robot.label.setX(robot.sprite.x);
            },
            onComplete: () => {
                robot.baseX = targetX;
                robot.tween = null;
                if (robot.label) robot.label.setX(targetX);
                if (robot.indicator) robot.indicator.setX(targetX);
                this.playRobotAnimation(userId, 'idle');
                this._emitPositionUpdate(userId, targetX, robot.baseY);
                this._processQueue(userId);
            },
        });
    }

    stopRobotTween(userId) {
        const robot = this.robots.get(userId);
        if (robot?.tween) {
            robot.tween.stop();
            robot.tween = null;
        }
    }

    _updatePresenceNames(users) {
        if (!this._presenceNames) this._presenceNames = new Map();
        for (const u of users) {
            if (typeof u === 'string') continue;
            if (u.userId && u.displayName) {
                this._presenceNames.set(u.userId, u.displayName);
                const robot = this.robots.get(u.userId);
                if (robot?.label && u.userId !== this._localUserId) {
                    robot.label.setText(u.displayName);
                }
            }
        }
    }

    _collectRobotPositions() {
        const positions = {};
        for (const [uid, robot] of this.robots) {
            positions[uid] = {
                x: Math.round(robot.sprite?.x ?? robot.baseX),
                y: Math.round(robot.sprite?.y ?? robot.baseY),
            };
        }
        return positions;
    }

    _emitPositionUpdate(userId, x, y) {
        uiBridge.emit('ui:robot-position', {
            userId,
            x: Math.round(x),
            y: Math.round(y),
        });
    }

    _removeDisconnectedRobots(activeUsers) {
        const activeSet = new Set(activeUsers);
        for (const [userId, robot] of this.robots) {
            if (userId === this._localUserId) continue;
            if (activeSet.has(userId)) continue;
            if (robot.tween) robot.tween.stop();
            robot.sprite?.destroy();
            robot.label?.destroy();
            this.robots.delete(userId);
        }
    }

    // ─── Legacy Single-Character Action Execution ────────────────────

    executeGameAction(evt) {
        const { actionType, actionData } = evt?.data || {};
        switch (actionType) {
            case 'move': {
                const cam = this.cameras.main;
                if (actionData?.x != null) {
                    this.moveCharacterTo(actionData.x, actionData.duration || 1500);
                } else if (actionData?.direction === 'right') {
                    const step = this._getMoveStepPixels();
                    this.moveCharacterTo(Math.min(this.character.x + step, cam.width - 100));
                } else if (actionData?.direction === 'left') {
                    const step = this._getMoveStepPixels();
                    this.moveCharacterTo(Math.max(this.character.x - step, 100));
                }
                break;
            }
            case 'gesture':
                this.playAnimation('gesture');
                break;
            case 'powerup':
                this.playAnimation('powerup');
                break;
            case 'idle':
                this.stopMoveTween();
                this.playAnimation('idle');
                break;
            case 'say':
                this._showSpeechBubble(this._localUserId, actionData?.text || '');
                break;
            default:
                console.warn('WorldScene: Unknown action', actionType);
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
            this.character.setPosition(this.characterBaseX, charPos.y);
            this.characterBaseY = charPos.y;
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
}
