import { test, expect } from '@playwright/test';

async function navigateToPrimerScene(page) {
    await page.goto('/');
    await page.waitForFunction(
        () => {
            const sm = window.sceneManager;
            if (!sm || typeof sm.goToScene !== 'function') return false;
            return sm.getCurrentScene?.()?.scene?.key === 'StartScene';
        },
        null,
        { timeout: 30_000 }
    );
    await page.keyboard.press('Space');
    await page.waitForFunction(
        () => window.sceneManager?.getCurrentScene?.()?.scene?.key === 'OpeningScene',
        null,
        { timeout: 30_000 }
    );
    await page.waitForTimeout(1000);
    await page.keyboard.press('Space');
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.sceneManager.goToScene('AgentPrimerScene'));
    await page.waitForFunction(
        () => window.sceneManager?.getCurrentScene?.()?.scene?.key === 'AgentPrimerScene',
        null,
        { timeout: 45_000 }
    );
    await page.waitForTimeout(2000);
}

function closeTo(actual, expected, tolerance = 2) {
    return Math.abs(actual - expected) <= tolerance;
}

test.describe('Story 12-3: AgentPrimerScene Layout Migration', () => {
    test.setTimeout(120_000);

    test('[P0] design-space properties exist on primer scene', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const props = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            return {
                hasDesignToScreen: typeof scene.designToScreen === 'function',
                hasDesignScaleToScreen: typeof scene.designScaleToScreen === 'function',
                hasRepositionContent: typeof scene.repositionContent === 'function',
                hasRedrawConnectionLines: typeof scene.redrawConnectionLines === 'function',
                hasRecreateAutomatonMask: typeof scene.recreateAutomatonMask === 'function',
                designWidth: scene.designWidth,
                designHeight: scene.designHeight,
                fitScale: scene.fitScale,
            };
        });

        expect(props).not.toBeNull();
        expect(props.hasDesignToScreen).toBe(true);
        expect(props.hasDesignScaleToScreen).toBe(true);
        expect(props.hasRepositionContent).toBe(true);
        expect(props.hasRedrawConnectionLines).toBe(true);
        expect(props.hasRecreateAutomatonMask).toBe(true);
        expect(props.designWidth).toBe(1920);
        expect(props.designHeight).toBe(1080);
        expect(props.fitScale).toBeGreaterThan(0);
    });

    test('[P0] projectionScreen stores design-space coords', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const screen = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene?.projectionScreen) return null;
            const ps = scene.projectionScreen;
            return {
                _designX: ps._designX,
                _designY: ps._designY,
                _designScale: ps._designScale,
            };
        });

        expect(screen).not.toBeNull();
        expect(screen._designX).toBe(960);
        expect(screen._designY).toBe(520);
        expect(screen._designScale).toBeCloseTo(1.1, 1);
    });

    test('[P0] automaton images store design-space coords', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const auto = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            const get = (obj) => obj ? { dX: obj._designX, dY: obj._designY, dS: obj._designScale } : null;
            return {
                intact: get(scene.automatonIntact),
                crossSection: get(scene.automatonCrossSection),
                blueprint: get(scene.blueprintOverlay),
            };
        });

        expect(auto).not.toBeNull();
        expect(auto.intact.dX).toBe(960);
        expect(auto.intact.dY).toBe(450);
        expect(auto.crossSection.dX).toBe(960);
        expect(auto.crossSection.dY).toBe(450);
        expect(auto.blueprint.dX).toBe(960);
        expect(auto.blueprint.dY).toBe(450);
    });

    test('[P0] titleBlock stores design-space coords', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const tb = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene?.titleBlock) return null;
            return {
                _designX: scene.titleBlock._designX,
                _designY: scene.titleBlock._designY,
            };
        });

        expect(tb).not.toBeNull();
        expect(tb._designX).toBe(360);
        expect(tb._designY).toBe(600);
    });

    test('[P0] component sprites store design-space coords', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const sprites = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene?.componentSprites) return null;
            return scene.componentSprites
                .filter(s => s && !s.destroyed)
                .map(s => ({
                    dX: s._designX,
                    dY: s._designY,
                    dS: s._designScale,
                }));
        });

        expect(sprites).not.toBeNull();
        expect(sprites.length).toBeGreaterThan(0);
        for (const sprite of sprites) {
            expect(sprite.dX).toBeDefined();
            expect(sprite.dY).toBeDefined();
            expect(sprite.dS).toBeDefined();
        }
    });

    test('[P0] automaton mask design-space params stored', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const mask = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            return {
                maskDesignX: scene._maskDesignX,
                maskDesignY: scene._maskDesignY,
                maskDesignW: scene._maskDesignW,
                maskDesignH: scene._maskDesignH,
                hasMaskShape: !!scene.automatonMaskShape,
                hasMask: !!scene.automatonMask,
            };
        });

        expect(mask).not.toBeNull();
        expect(mask.maskDesignX).toBeDefined();
        expect(mask.maskDesignY).toBeDefined();
        expect(mask.maskDesignW).toBe(1100);
        expect(mask.maskDesignH).toBe(708);
        expect(mask.hasMaskShape).toBe(true);
        expect(mask.hasMask).toBe(true);
    });

    test('[P1] elements reposition on resize', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const before = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene?.projectionScreen) return null;
            return {
                psX: scene.projectionScreen.x,
                psY: scene.projectionScreen.y,
                fitScale: scene.fitScale,
            };
        });
        expect(before).not.toBeNull();

        await page.evaluate(() => {
            const game = window.game || window.sceneManager?.getCurrentScene?.()?.game;
            if (game && game.scale) game.scale.resize(1280, 720);
        });
        await page.waitForTimeout(1000);

        const after = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene?.projectionScreen) return null;
            return {
                psX: scene.projectionScreen.x,
                psY: scene.projectionScreen.y,
                fitScale: scene.fitScale,
                screenW: scene.cameras.main.width,
                bgW: scene.workshopBackground?.displayWidth,
                bgH: scene.workshopBackground?.displayHeight,
            };
        });
        expect(after).not.toBeNull();

        if (after.screenW < 1920) {
            expect(after.fitScale).toBeLessThan(before.fitScale);
            expect(closeTo(after.bgW, after.screenW, 5)).toBe(true);
        } else {
            const hasMethod = await page.evaluate(() =>
                typeof window.sceneManager?.getCurrentScene?.()?.repositionContent === 'function'
            );
            expect(hasMethod).toBe(true);
        }
    });

    test('[P1] mask recreated on resize', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        await page.evaluate(() => {
            const game = window.game || window.sceneManager?.getCurrentScene?.()?.game;
            if (game && game.scale) game.scale.resize(2560, 1440);
        });
        await page.waitForTimeout(1000);

        const mask = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            return {
                hasMaskShape: !!scene.automatonMaskShape,
                hasMask: !!scene.automatonMask,
                maskDesignW: scene._maskDesignW,
                maskDesignH: scene._maskDesignH,
            };
        });

        expect(mask).not.toBeNull();
        expect(mask.hasMaskShape).toBe(true);
        expect(mask.hasMask).toBe(true);
        expect(mask.maskDesignW).toBe(1100);
        expect(mask.maskDesignH).toBe(708);
    });

    test('[P1] multi-resolution positioning (3440x1440, 1024x768)', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToPrimerScene(page);

        const resolutions = [
            { w: 3440, h: 1440 },
            { w: 1024, h: 768 },
        ];

        for (const { w, h } of resolutions) {
            await page.evaluate(([rw, rh]) => {
                const game = window.game || window.sceneManager?.getCurrentScene?.()?.game;
                if (game && game.scale) game.scale.resize(rw, rh);
            }, [w, h]);
            await page.waitForTimeout(1000);

            const result = await page.evaluate(() => {
                const scene = window.sceneManager?.getCurrentScene?.();
                if (!scene) return null;
                return {
                    fitScale: scene.fitScale,
                    hasReposition: typeof scene.repositionContent === 'function',
                    bgW: scene.workshopBackground?.displayWidth,
                    bgH: scene.workshopBackground?.displayHeight,
                    vw: scene.cameras.main.width,
                    vh: scene.cameras.main.height,
                };
            });

            expect(result).not.toBeNull();
            expect(result.fitScale).toBeGreaterThan(0);
            expect(closeTo(result.bgW, result.vw, 5)).toBe(true);
            expect(closeTo(result.bgH, result.vh, 5)).toBe(true);
        }
    });
});
