import { ConfigurableScene } from './ConfigurableScene';

/**
 * Conclusion Scene - Robot army marching formation with perspective grid.
 *
 * All visual parameters (formation size, perspective, grid, vignette) are
 * driven by the `robotArmy` block in 8-conclusion.json so they can be
 * tweaked without touching code.
 */
export class ConclusionScene extends ConfigurableScene {
    constructor() {
        super({ sceneId: 'ConclusionScene', configKey: '8-conclusion' });
        this.robots = [];
        this.gridGraphics = null;
        this.gridScrollOffset = 0;
        this._armyConfig = null;
    }

    // ── asset loading ──────────────────────────────────────────────

    preload() {
        super.preload();

        const cfg = this.sceneConfig || {};

        const qr = cfg.qrCode;
        if (qr?.enabled && qr.image) {
            const path = qr.image.startsWith('/') ? qr.image.slice(1) : qr.image;
            this.load.image(qr.textureKey || 'conclusion-qr', path);
        }

        const army = cfg.robotArmy;
        if (!army?.enabled) return;

        const ss = army.spritesheet;
        if (ss) {
            this.load.spritesheet(ss.key, ss.path, {
                frameWidth: ss.frameWidth,
                frameHeight: ss.frameHeight,
                endFrame: ss.totalFrames ? ss.totalFrames - 1 : undefined
            });
        }
    }

    // ── scene creation ─────────────────────────────────────────────

    create() {
        super.create();

        this._createQrCode();

        const army = (this.sceneConfig || {}).robotArmy;
        if (!army?.enabled) return;
        this._armyConfig = army;

        this._createMarchAnimation(army);
        this._createGroundGrid(army);
        this._spawnFormation(army);
    }

    // ── per-frame update (grid scroll) ─────────────────────────────

    update(time, delta) {
        if (super.update) super.update(time, delta);

        const army = this._armyConfig;
        if (!army?.groundGrid?.enabled || !this.gridGraphics) return;

        const anim = army.animation || {};
        const fps = anim.frameRate || 12;
        const totalFrames = (army.spritesheet?.totalFrames) || 33;
        const cycleDurationMs = (totalFrames / fps) * 1000;

        this.gridScrollOffset = (this.gridScrollOffset + delta / cycleDurationMs) % 1.0;
        this._drawGrid(army);
    }

    // ── QR code overlay ──────────────────────────────────────────────

    _createQrCode() {
        const qr = (this.sceneConfig || {}).qrCode;
        if (!qr?.enabled) return;

        const key = qr.textureKey || 'conclusion-qr';
        if (!this.textures.exists(key)) return;

        const pos = this.designToScreen(qr.x ?? 1700, qr.y ?? 900);
        const img = this.add.image(pos.x, pos.y, key);
        img.setScale(qr.scale ?? 0.25);
        img.setDepth(qr.depth ?? 150);
        img.setOrigin(0.5);

        img._designX = qr.x ?? 1700;
        img._designY = qr.y ?? 900;
        this._qrImage = img;
    }

    // ── perspective projection ──────────────────────────────────────

    /**
     * Project a (col, row) grid coordinate to screen space.
     * Returns { screenX, screenY, scale, perspFactor }.
     */
    _project(worldCol, worldRow, cfg) {
        const worldDepth = 1.0 + worldRow * cfg.rowSpacing;
        const perspFactor = Math.pow(1.0 / worldDepth, cfg.power);
        const scale = cfg.frontScale * perspFactor;

        const frontX = cfg.vpX + (worldCol * cfg.colSpacing);
        const screenX = frontX * perspFactor + cfg.vpX * (1 - perspFactor);
        const screenY = cfg.frontY + (cfg.horizonY - cfg.frontY) * (1 - perspFactor);

        return { screenX, screenY, scale, perspFactor };
    }

    // ── animation ──────────────────────────────────────────────────

    _createMarchAnimation(army) {
        const anim = army.animation || {};
        const ssKey = army.spritesheet?.key || 'robot-march';

        if (this.anims.exists(anim.key || 'march')) return;

        this.anims.create({
            key: anim.key || 'march',
            frames: this.anims.generateFrameNumbers(ssKey, {
                start: anim.startFrame ?? 0,
                end: anim.endFrame ?? 32
            }),
            frameRate: anim.frameRate || 12,
            repeat: anim.repeat ?? -1
        });
    }

    // ── formation ──────────────────────────────────────────────────

    _spawnFormation(army) {
        const persp = army.perspective || {};
        const form = army.formation || {};
        const vig = army.vignette || {};

        const W = this.cameras.main.width;
        const H = this.cameras.main.height;

        const cfg = {
            vpX: W / 2,
            horizonY: H * (persp.horizonYRatio ?? 0.40),
            frontY: H * (persp.frontYRatio ?? 1.0),
            frontScale: persp.frontScale ?? 0.38,
            colSpacing: persp.colSpacing ?? 95,
            rowSpacing: persp.rowSpacing ?? 1.0,
            power: persp.power ?? 1.5
        };

        const numRows = form.numRows ?? 28;
        const numCols = form.numCols ?? 31;
        const backCutoff = form.backScaleCutoff ?? 0.012;
        const stagger = form.staggerAnimation !== false;
        const animKey = army.animation?.key || 'march';

        this.robots = [];

        for (let row = numRows - 1; row >= 0; row--) {
            for (let col = 0; col < numCols; col++) {
                const colOffset = col - (numCols - 1) / 2;
                const proj = this._project(colOffset, row, cfg);

                if (proj.scale < backCutoff) continue;
                if (proj.screenY < cfg.horizonY) continue;

                const sprite = this.add.sprite(proj.screenX, proj.screenY, army.spritesheet?.key || 'robot-march');
                sprite.setScale(proj.scale);
                sprite.setOrigin(0.5, 1);
                sprite.setDepth(10 + Math.round(proj.screenY));

                sprite.play(animKey);
                if (stagger) {
                    sprite.anims.setProgress(Math.random());
                }

                if (vig.enabled) {
                    sprite.setAlpha(this._calcVignette(1 - proj.perspFactor, vig));
                }

                this.robots.push(sprite);
            }
        }

        console.log(`ConclusionScene: Spawned ${this.robots.length} marching robots`);
    }

    _calcVignette(t, vig) {
        const fadeStart = vig.fadeStart ?? 0.4;
        const strength = vig.strength ?? 0.5;
        if (t <= fadeStart) return 1.0;
        const fadeT = (t - fadeStart) / (1 - fadeStart);
        return Math.max(1.0 - fadeT * strength, 0);
    }

    // ── ground grid ────────────────────────────────────────────────

    _createGroundGrid(army) {
        if (!army.groundGrid?.enabled) return;

        this.gridGraphics = this.add.graphics();
        this.gridGraphics.setDepth(5);
        this.gridScrollOffset = 0;
    }

    _drawGrid(army) {
        const g = this.gridGraphics;
        if (!g) return;

        const grid = army.groundGrid || {};
        const persp = army.perspective || {};

        const lineColor = parseInt(String(grid.lineColor || '0x888888').replace('0x', ''), 16);
        const lineAlpha = grid.lineAlpha ?? 0.35;
        const lineWidth = grid.lineWidth ?? 1.5;
        const tileSize = grid.tileSize ?? 1.2;
        const power = persp.power ?? 1.5;
        const colSpacing = persp.colSpacing ?? 95;

        const W = this.cameras.main.width;
        const H = this.cameras.main.height;
        const horizonY = H * (persp.horizonYRatio ?? 0.40);
        const vpX = W / 2;

        g.clear();
        g.lineStyle(lineWidth, lineColor, lineAlpha);

        // Horizontal lines (scrolling with march cycle)
        for (let i = -1; i <= 80; i++) {
            const depth = 1.0 + (i + this.gridScrollOffset) * tileSize;
            if (depth < 0.5) continue;

            const pf = Math.pow(1 / depth, power);
            const y = H + (horizonY - H) * (1 - pf);
            if (y < horizonY - 2 || y > H + 5) continue;

            const halfWidth = (W * 0.8) * pf;
            g.beginPath();
            g.moveTo(vpX - halfWidth, y);
            g.lineTo(vpX + halfWidth, y);
            g.strokePath();
        }

        // Vertical lines converging to vanishing point
        const numLines = Math.ceil(W / colSpacing) + 10;
        const farDepth = 1.0 + 60 * tileSize;
        const farPF = Math.pow(1 / farDepth, power);
        const farY = Math.max(H + (horizonY - H) * (1 - farPF), horizonY);

        for (let c = -numLines / 2; c <= numLines / 2; c++) {
            const frontX = vpX + c * colSpacing;
            const farX = vpX + (frontX - vpX) * farPF;
            g.beginPath();
            g.moveTo(frontX, H);
            g.lineTo(farX, farY);
            g.strokePath();
        }
    }
}
