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

async function getLayoutMetrics(page) {
    return page.evaluate(() => {
        const scene = window.sceneManager?.getCurrentScene?.();
        if (!scene) return null;
        return {
            fitScale: scene.fitScale,
            offsetX: scene.offsetX,
            offsetY: scene.offsetY,
            coverScale: scene.coverScale,
            designWidth: scene.designWidth,
            designHeight: scene.designHeight,
            screenW: scene.cameras.main.width,
            screenH: scene.cameras.main.height
        };
    });
}

async function navigateToConfigurableScene(page) {
    await page.goto('/');
    await page.waitForFunction(() =>
        window.sceneManager &&
        typeof window.sceneManager.goToScene === 'function',
        null, { timeout: 30_000 }
    );
    await waitForActiveSceneKey(page, 'StartScene', 30_000);
    await page.keyboard.press('Space');
    const sceneOrder = await page.evaluate(() => window.sceneManager.sceneOrder.slice());
    await waitForActiveSceneKey(page, sceneOrder[0], 30_000);

    // Navigate to WorldScene (pure ConfigurableScene wrapper)
    await page.evaluate(() => window.sceneManager.goToScene('WorldScene'));
    await waitForActiveSceneKey(page, 'WorldScene', 30_000);
    await page.waitForTimeout(500);
}

test.describe('Story 12-1: Core Layout System', () => {

    test('[P0] layout metrics are correct at design resolution 1920x1080', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToConfigurableScene(page);

        const metrics = await getLayoutMetrics(page);
        expect(metrics).not.toBeNull();
        expect(metrics.designWidth).toBe(1920);
        expect(metrics.designHeight).toBe(1080);
        expect(metrics.fitScale).toBeCloseTo(1.0, 4);
        expect(metrics.offsetX).toBeCloseTo(0, 4);
        expect(metrics.offsetY).toBeCloseTo(0, 4);
        expect(metrics.coverScale).toBeCloseTo(1.0, 4);
    });

    test('[P0] designToScreen returns identity at design resolution', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToConfigurableScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene || !scene.designToScreen) return null;
            const center = scene.designToScreen(960, 540);
            const origin = scene.designToScreen(0, 0);
            const corner = scene.designToScreen(1920, 1080);
            const scaleResult = scene.designScaleToScreen(1.0);
            return { center, origin, corner, scaleResult };
        });

        expect(result).not.toBeNull();
        expect(result.center.x).toBeCloseTo(960, 1);
        expect(result.center.y).toBeCloseTo(540, 1);
        expect(result.origin.x).toBeCloseTo(0, 1);
        expect(result.origin.y).toBeCloseTo(0, 1);
        expect(result.corner.x).toBeCloseTo(1920, 1);
        expect(result.corner.y).toBeCloseTo(1080, 1);
        expect(result.scaleResult).toBeCloseTo(1.0, 4);
    });

    test('layout metrics correct at 1280x720 (same aspect ratio)', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 720 });
        await navigateToConfigurableScene(page);

        const metrics = await getLayoutMetrics(page);
        expect(metrics).not.toBeNull();
        expect(metrics.fitScale).toBeCloseTo(1280 / 1920, 4);
        expect(metrics.offsetX).toBeCloseTo(0, 1);
        expect(metrics.offsetY).toBeCloseTo(0, 1);
        expect(metrics.coverScale).toBeCloseTo(1280 / 1920, 4);
    });

    test('layout metrics correct at 2560x1440', async ({ page }) => {
        await page.setViewportSize({ width: 2560, height: 1440 });
        await navigateToConfigurableScene(page);

        const metrics = await getLayoutMetrics(page);
        expect(metrics).not.toBeNull();
        const expectedFit = Math.min(2560 / 1920, 1440 / 1080);
        expect(metrics.fitScale).toBeCloseTo(expectedFit, 4);
        expect(metrics.offsetX).toBeCloseTo(0, 1);
        expect(metrics.offsetY).toBeCloseTo(0, 1);
    });

    test('layout metrics correct at 3440x1440 (ultrawide)', async ({ page }) => {
        await page.setViewportSize({ width: 3440, height: 1440 });
        await navigateToConfigurableScene(page);

        const metrics = await getLayoutMetrics(page);
        expect(metrics).not.toBeNull();
        const expectedFit = Math.min(3440 / 1920, 1440 / 1080);
        const expectedOffsetX = (3440 - 1920 * expectedFit) / 2;
        expect(metrics.fitScale).toBeCloseTo(expectedFit, 4);
        expect(metrics.offsetX).toBeCloseTo(expectedOffsetX, 1);
        expect(metrics.offsetY).toBeCloseTo(0, 1);
        expect(metrics.coverScale).toBeCloseTo(Math.max(3440 / 1920, 1440 / 1080), 4);
    });

    test('designToScreen maps center correctly at 3440x1440', async ({ page }) => {
        await page.setViewportSize({ width: 3440, height: 1440 });
        await navigateToConfigurableScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene || !scene.designToScreen) return null;
            return scene.designToScreen(960, 540);
        });

        expect(result).not.toBeNull();
        expect(result.x).toBeCloseTo(3440 / 2, 1);
        expect(result.y).toBeCloseTo(1440 / 2, 1);
    });

    test('[P0] layout metrics recompute on resize', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToConfigurableScene(page);

        const before = await getLayoutMetrics(page);
        expect(before.fitScale).toBeCloseTo(1.0, 4);

        await page.setViewportSize({ width: 1280, height: 720 });
        await page.waitForTimeout(500);

        const after = await getLayoutMetrics(page);
        expect(after.fitScale).toBeCloseTo(1280 / 1920, 4);
        expect(after.screenW).toBe(1280);
        expect(after.screenH).toBe(720);
    });

    test('repositionContent exists and is callable', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToConfigurableScene(page);

        const hasMethod = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            return typeof scene?.repositionContent === 'function';
        });
        expect(hasMethod).toBe(true);
    });

    test('nav menu stays edge-anchored after resize', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToConfigurableScene(page);

        await page.setViewportSize({ width: 1280, height: 720 });
        await page.waitForTimeout(500);

        const navPos = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene?.navMenu?.container) return null;
            return {
                x: scene.navMenu.container.x,
                y: scene.navMenu.container.y,
                screenCenterX: scene.cameras.main.centerX,
                screenHeight: scene.cameras.main.height
            };
        });

        expect(navPos).not.toBeNull();
        expect(navPos.x).toBeCloseTo(navPos.screenCenterX, 1);
        expect(navPos.y).toBeCloseTo(navPos.screenHeight - 20, 1);
    });

    test('settings menu stays edge-anchored after resize', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToConfigurableScene(page);

        await page.setViewportSize({ width: 1280, height: 720 });
        await page.waitForTimeout(500);

        const settingsPos = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene?.settingsMenu?.button) return null;
            return {
                buttonX: scene.settingsMenu.button.x,
                buttonY: scene.settingsMenu.button.y,
                screenWidth: scene.cameras.main.width
            };
        });

        expect(settingsPos).not.toBeNull();
        const expectedX = settingsPos.screenWidth - 15 - 20;
        expect(settingsPos.buttonX).toBeCloseTo(expectedX, 1);
    });
});
