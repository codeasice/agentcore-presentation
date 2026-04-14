import { test, expect } from '@playwright/test';

/**
 * Wait until the currently active Phaser scene matches expected key.
 * Uses deterministic polling (no hard waits).
 * @param {import('@playwright/test').Page} page
 * @param {string} expectedKey
 * @param {number} timeout
 */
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

/**
 * Get current active scene key (or null if not ready yet).
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<string|null>}
 */
async function getActiveSceneKey(page) {
    return await page.evaluate(() => window.sceneManager?.getCurrentScene?.()?.scene?.key ?? null);
}

test('[P0] should navigate through all scenes forward and backward', async ({ page }) => {
    // GIVEN: App is loaded and SceneManager is ready
    await page.goto('/');

    await page.waitForFunction(() => {
        return (
            window.sceneManager &&
            Array.isArray(window.sceneManager.sceneOrder) &&
            typeof window.sceneManager.goToScene === 'function' &&
            typeof window.sceneManager.nextScene === 'function' &&
            typeof window.sceneManager.previousScene === 'function'
        );
    }, null, { timeout: 30_000 });

    const sceneOrder = await page.evaluate(() => window.sceneManager.sceneOrder.slice());
    expect(sceneOrder.length).toBeGreaterThan(0);

    // Ensure we start from the StartScene and enter the presentation the same way a user would.
    await waitForActiveSceneKey(page, 'StartScene', 30_000);
    await page.keyboard.press('Space');
    await waitForActiveSceneKey(page, sceneOrder[0], 30_000);

    // WHEN: Navigate forward through all scenes
    for (let i = 1; i < sceneOrder.length; i++) {
        await page.evaluate(() => window.sceneManager.nextScene());
        await waitForActiveSceneKey(page, sceneOrder[i], 30_000);

        // Workshop overlays should not persist after leaving WorkshopScene.
        if (sceneOrder[i] !== 'WorkshopScene') {
            await expect(page.locator('#overlay-container')).toHaveCount(0);
            await expect(page.locator('#command-input-container')).toHaveCount(0);
            await expect(page.locator('#command-display-container')).toHaveCount(0);
        }
    }

    // THEN: We are on the last scene
    await expect.poll(() => getActiveSceneKey(page)).toBe(sceneOrder[sceneOrder.length - 1]);

    // WHEN: Navigate backward through all scenes
    for (let i = sceneOrder.length - 2; i >= 0; i--) {
        await page.evaluate(() => window.sceneManager.previousScene());
        await waitForActiveSceneKey(page, sceneOrder[i], 30_000);
    }

    // THEN: We are back on the first scene
    await expect.poll(() => getActiveSceneKey(page)).toBe(sceneOrder[0]);
});

