import { test, expect } from '@playwright/test';

/**
 * Wait until the currently active Phaser scene matches expected key.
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

test.describe('URL Parameter Navigation', () => {
    test('can navigate directly to vision scene via URL parameter', async ({ page }) => {
        // Navigate with scene parameter
        await page.goto('http://localhost:3000/?scene=VisionScene');

        // Wait for scene manager to be ready
        await page.waitForFunction(() => {
            return window.sceneManager && typeof window.sceneManager.goToScene === 'function';
        }, null, { timeout: 30000 });

        // Wait for vision scene to become active
        await waitForActiveSceneKey(page, 'VisionScene', 30000);

        // Verify we're on vision scene
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('VisionScene');

        console.log('✓ Successfully navigated to vision scene via URL parameter');
    });

    test('can navigate directly to WorkshopScene via URL parameter', async ({ page }) => {
        await page.goto('http://localhost:3000/?scene=WorkshopScene');

        await page.waitForFunction(() => {
            return window.sceneManager && typeof window.sceneManager.goToScene === 'function';
        }, null, { timeout: 30000 });

        await waitForActiveSceneKey(page, 'WorkshopScene', 30000);

        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('WorkshopScene');

        console.log('✓ Successfully navigated to WorkshopScene via URL parameter');
    });

    test('can navigate directly to AgentPrimerScene via URL parameter', async ({ page }) => {
        await page.goto('http://localhost:3000/?scene=AgentPrimerScene');

        await page.waitForFunction(() => {
            return window.sceneManager && typeof window.sceneManager.goToScene === 'function';
        }, null, { timeout: 30000 });

        await waitForActiveSceneKey(page, 'AgentPrimerScene', 30000);

        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('AgentPrimerScene');

        console.log('✓ Successfully navigated to AgentPrimerScene via URL parameter');
    });

    test('shows error for invalid scene parameter', async ({ page }) => {
        await page.goto('http://localhost:3000/?scene=InvalidSceneName');

        await page.waitForFunction(() => {
            return window.sceneManager && typeof window.sceneManager.goToScene === 'function';
        }, null, { timeout: 30000 });

        // Wait a bit for error message to appear
        await page.waitForTimeout(1000);

        // Check if we're still on StartScene (should be, since invalid scene)
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('StartScene');

        console.log('✓ Invalid scene parameter handled gracefully');
    });

    test('works without scene parameter (normal flow)', async ({ page }) => {
        await page.goto('http://localhost:3000/');

        await page.waitForFunction(() => {
            return window.sceneManager && typeof window.sceneManager.goToScene === 'function';
        }, null, { timeout: 30000 });

        // Should be on StartScene with start button visible
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('StartScene');

        console.log('✓ Normal flow works without URL parameter');
    });

    test('[P0] can navigate to Scene Picker page via page parameter', async ({ page }) => {
        await page.goto('http://localhost:3000/?page=scenepicker');

        await page.waitForFunction(() => {
            return window.sceneManager && typeof window.sceneManager.goToScene === 'function';
        }, null, { timeout: 30000 });

        await waitForActiveSceneKey(page, 'ScenePicker', 30000);

        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('ScenePicker');

        console.log('✓ Successfully navigated to Scene Picker page via ?page=scenepicker');
    });
});
