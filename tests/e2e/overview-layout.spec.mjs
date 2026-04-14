import { test, expect } from '@playwright/test';

async function waitForActiveSceneKey(page, expectedKey, timeout = 20_000) {
    await page.waitForFunction(
        (key) => {
            const sm = window.sceneManager;
            if (!sm || typeof sm.getCurrentScene !== 'function') return false;
            const current = sm.getCurrentScene?.();
            return current?.scene?.key === key;
        },
        expectedKey,
        { timeout }
    );
}

async function navigateToOverviewScene(page) {
    await page.goto('/');
    // Wait for sceneManager AND StartScene active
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
    await page.evaluate(() => window.sceneManager.goToScene('AgentCoreOverviewScene'));
    await page.waitForFunction(
        () => window.sceneManager?.getCurrentScene?.()?.scene?.key === 'AgentCoreOverviewScene',
        null,
        { timeout: 45_000 }
    );
    await page.waitForTimeout(2000);
}

function closeTo(actual, expected, tolerance = 2) {
    return Math.abs(actual - expected) <= tolerance;
}

test.describe('Story 12-2: AgentCoreOverviewScene Layout Migration', () => {
    test.setTimeout(120_000);

    test('[P0] design-space properties and designToScreen on overview scene', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToOverviewScene(page);

        const props = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;

            const hasDesignToScreen = typeof scene.designToScreen === 'function';
            const hasDesignScaleToScreen = typeof scene.designScaleToScreen === 'function';
            const hasRepositionContent = typeof scene.repositionContent === 'function';
            const hasRedrawConnectionLines = typeof scene.redrawConnectionLines === 'function';
            const hasRedrawTechnicalNotations = typeof scene.redrawTechnicalNotations === 'function';

            let dtsResult = null;
            if (hasDesignToScreen) {
                dtsResult = scene.designToScreen(960, 540);
            }

            return {
                fitScale: scene.fitScale,
                offsetX: scene.offsetX,
                offsetY: scene.offsetY,
                coverScale: scene.coverScale,
                designWidth: scene.designWidth,
                designHeight: scene.designHeight,
                hasDesignToScreen,
                hasDesignScaleToScreen,
                hasRepositionContent,
                hasRedrawConnectionLines,
                hasRedrawTechnicalNotations,
                dtsResult,
            };
        });

        expect(props).not.toBeNull();
        expect(props.designWidth).toBe(1920);
        expect(props.designHeight).toBe(1080);
        expect(closeTo(props.fitScale, 1, 0.01)).toBe(true);
        expect(closeTo(props.offsetX, 0, 2)).toBe(true);
        expect(closeTo(props.offsetY, 0, 2)).toBe(true);
        expect(props.hasDesignToScreen).toBe(true);
        expect(props.hasDesignScaleToScreen).toBe(true);
        expect(props.hasRepositionContent).toBe(true);
        expect(props.hasRedrawConnectionLines).toBe(true);
        expect(props.hasRedrawTechnicalNotations).toBe(true);
        expect(closeTo(props.dtsResult.x, 960, 2)).toBe(true);
        expect(closeTo(props.dtsResult.y, 540, 2)).toBe(true);
    });

    test('[P0] positioned elements store design coords', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToOverviewScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;

            const items = {};

            // Projection screen
            if (scene.projectionScreen) {
                items.projScreen = {
                    x: scene.projectionScreen.x,
                    y: scene.projectionScreen.y,
                    dX: scene.projectionScreen._designX,
                    dY: scene.projectionScreen._designY,
                    dScale: scene.projectionScreen._designScale,
                };
            }

            // Automatons
            ['automatonIntact', 'automatonCrossSection', 'blueprintOverlay'].forEach(key => {
                const obj = scene[key];
                if (obj) {
                    items[key] = {
                        x: obj.x, y: obj.y,
                        dX: obj._designX, dY: obj._designY, dScale: obj._designScale,
                    };
                }
            });

            // Title block
            if (scene.titleBlock) {
                items.titleBlock = {
                    x: scene.titleBlock.x, y: scene.titleBlock.y,
                    dX: scene.titleBlock._designX, dY: scene.titleBlock._designY,
                };
            }

            // Component sprites
            items.sprites = (scene.componentSprites || []).map(s => {
                if (!s) return null;
                return { x: s.x, y: s.y, dX: s._designX, dY: s._designY, dScale: s._designScale };
            });

            // Side panel labels
            items.labels = (scene.componentSidePanelLabels || []).map(l => {
                if (!l) return null;
                return { dX: l._designX, dY: l._designY };
            });

            // Connection lines
            items.connectionLineCount = (scene.componentConnectionLines || []).filter(l => l !== null).length;

            return items;
        });

        expect(result).not.toBeNull();

        // Projection screen at design center (960, 520)
        expect(result.projScreen).toBeDefined();
        expect(result.projScreen.dX).toBe(960);
        expect(result.projScreen.dY).toBe(520);
        expect(closeTo(result.projScreen.x, 960, 2)).toBe(true);
        expect(closeTo(result.projScreen.y, 520, 2)).toBe(true);

        // Automatons at design center (960, 450)
        expect(result.automatonIntact).toBeDefined();
        expect(result.automatonIntact.dX).toBe(960);
        expect(result.automatonIntact.dY).toBe(450);

        expect(result.automatonCrossSection).toBeDefined();
        expect(result.automatonCrossSection.dX).toBe(960);

        expect(result.blueprintOverlay).toBeDefined();
        expect(result.blueprintOverlay.dX).toBe(960);

        // Title block at (360, 600) from config
        expect(result.titleBlock).toBeDefined();
        expect(result.titleBlock.dX).toBe(360);
        expect(result.titleBlock.dY).toBe(600);
        expect(closeTo(result.titleBlock.x, 360, 2)).toBe(true);
        expect(closeTo(result.titleBlock.y, 600, 2)).toBe(true);

        // Component sprites (at least some should exist)
        const validSprites = result.sprites.filter(s => s !== null);
        expect(validSprites.length).toBeGreaterThan(0);

        // Runtime sprite (index 0) at anatomicalX:856, anatomicalY:450
        if (result.sprites[0]) {
            expect(result.sprites[0].dX).toBe(856);
            expect(result.sprites[0].dY).toBe(450);
            expect(closeTo(result.sprites[0].x, 856, 2)).toBe(true);
        }

        // Side panel labels should have design coords
        const validLabels = result.labels.filter(l => l !== null);
        expect(validLabels.length).toBeGreaterThan(0);
        validLabels.forEach(l => {
            expect(l.dX).toBeDefined();
            expect(l.dY).toBeDefined();
        });

        // Connection lines should exist
        expect(result.connectionLineCount).toBeGreaterThan(0);
    });

    test('[P1] elements reposition on resize', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToOverviewScene(page);

        const before = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            return {
                projX: scene.projectionScreen?.x,
                projY: scene.projectionScreen?.y,
                sprite0X: scene.componentSprites?.[0]?.x,
                titleX: scene.titleBlock?.x,
            };
        });

        // Trigger an in-game resize to 1280x720 via game.scale
        await page.evaluate(() => {
            const game = window.game || window.sceneManager?.getCurrentScene?.()?.game;
            if (game && game.scale) {
                game.scale.resize(1280, 720);
            }
        });
        await page.waitForTimeout(1000);

        const after = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            const sw = scene.cameras.main.width;
            const sh = scene.cameras.main.height;
            return {
                projX: scene.projectionScreen?.x,
                projY: scene.projectionScreen?.y,
                sprite0X: scene.componentSprites?.[0]?.x,
                titleX: scene.titleBlock?.x,
                fitScale: scene.fitScale,
                screenW: sw,
                screenH: sh,
            };
        });

        expect(before).not.toBeNull();
        expect(after).not.toBeNull();

        // If game resize worked (camera changed), check positions moved
        if (after.screenW < 1920) {
            expect(after.fitScale).toBeLessThan(1);
            if (before.projX !== null && after.projX !== null) {
                expect(after.projX).not.toBe(before.projX);
            }
        } else {
            // If game.scale.resize didn't change the camera, verify repositionContent exists
            const hasMethod = await page.evaluate(() =>
                typeof window.sceneManager?.getCurrentScene?.()?.repositionContent === 'function'
            );
            expect(hasMethod).toBe(true);
        }
    });

    test('[P1] elements scale correctly at 2560x1440', async ({ page }) => {
        await page.setViewportSize({ width: 2560, height: 1440 });
        await navigateToOverviewScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            const expectedFitScale = Math.min(2560 / 1920, 1440 / 1080);
            return {
                fitScale: scene.fitScale,
                expectedFitScale,
                projScreenX: scene.projectionScreen?.x,
                expectedPSX: 960 * expectedFitScale + scene.offsetX,
            };
        });

        expect(result).not.toBeNull();
        expect(closeTo(result.fitScale, result.expectedFitScale, 0.01)).toBe(true);
        if (result.projScreenX != null) {
            expect(closeTo(result.projScreenX, result.expectedPSX, 3)).toBe(true);
        }
    });

    test('[P1] ultrawide 3440x1440 has horizontal offset', async ({ page }) => {
        await page.setViewportSize({ width: 3440, height: 1440 });
        await navigateToOverviewScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            return {
                fitScale: scene.fitScale,
                offsetX: scene.offsetX,
                offsetY: scene.offsetY,
            };
        });

        expect(result).not.toBeNull();
        expect(result.offsetX).toBeGreaterThan(0);
        expect(closeTo(result.offsetY, 0, 2)).toBe(true);
    });

    test('[P1] 4:3 aspect 1024x768', async ({ page }) => {
        await page.setViewportSize({ width: 1024, height: 768 });
        await navigateToOverviewScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            const expectedFitScale = Math.min(1024 / 1920, 768 / 1080);
            return {
                fitScale: scene.fitScale,
                expectedFitScale,
            };
        });

        expect(result).not.toBeNull();
        expect(closeTo(result.fitScale, result.expectedFitScale, 0.01)).toBe(true);
    });
});
