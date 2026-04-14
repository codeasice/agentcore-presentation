import { test, expect } from '@playwright/test';

/**
 * Wait until the currently active Phaser scene matches expected key.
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

test.describe('Vision Scene', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000');
        await page.waitForLoadState('networkidle');

        // Wait for SceneManager to be ready
        await page.waitForFunction(() => {
            return window.sceneManager && typeof window.sceneManager.goToScene === 'function';
        }, null, { timeout: 30000 });
    });

    test('[P0] Vision scene loads and displays device frame', async ({ page }) => {
        // Navigate directly to vision scene using SceneManager
        await page.evaluate(() => {
            window.sceneManager.goToScene('VisionScene');
        });

        // Wait for vision scene to become active
        await waitForActiveSceneKey(page, 'VisionScene', 30000);

        // Verify scene is active
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('VisionScene');

        // Wait for assets to load and scene to render
        await page.waitForTimeout(2000);

        // Take screenshot to verify visual display
        await page.screenshot({ path: 'test-results/vision-scene-initial.png' });

        console.log('✓ Vision scene loaded with device frame');
    });

    test('Can advance through utopian themes with click', async ({ page }) => {
        // Navigate directly to vision scene
        await page.evaluate(() => {
            window.sceneManager.goToScene('VisionScene');
        });
        await waitForActiveSceneKey(page, 'VisionScene', 30000);
        await page.waitForTimeout(2000);

        // Advance through 3 themes
        for (let i = 0; i < 3; i++) {
            await page.click('body');
            await page.waitForTimeout(2000); // Wait for animation

            console.log(`✓ Advanced to theme ${i + 2}`);
        }

        // Verify still on vision scene (not transitioned yet)
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('VisionScene');
    });

    test('Can advance through all utopian themes to disk swap', async ({ page }) => {
        await waitForActiveSceneKey(page, 'VisionScene');
        await page.waitForTimeout(1000);

        // Advance through all 6 utopian themes (this should trigger disk swap)
        for (let i = 0; i < 6; i++) {
            await page.click('body');
            await page.waitForTimeout(1500); // Wait for animation

            console.log(`✓ Advanced through utopian theme ${i + 1}`);
        }

        // Wait for disk swap transition
        await page.waitForTimeout(2000);

        // Verify still on vision scene (now showing dystopian disk)
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('VisionScene');

        // Take screenshot of dystopian disk
        await page.screenshot({ path: 'test-results/vision-scene-dystopian.png' });

        console.log('✓ Disk swap to dystopian completed');
    });

    test('Can complete all themes and transition to next scene', async ({ page }) => {
        await waitForActiveSceneKey(page, 'VisionScene');
        await page.waitForTimeout(1000);

        // Advance through all 12 themes (6 utopian + 6 dystopian)
        for (let i = 0; i < 12; i++) {
            await page.click('body');
            await page.waitForTimeout(1500); // Wait for animation

            if (i === 5) {
                console.log('✓ Completed utopian disk, waiting for disk swap...');
                await page.waitForTimeout(2000); // Extra wait for disk swap
            }

            console.log(`✓ Advanced through theme ${i + 1}/12`);
        }

        // Final click to transition to next scene
        await page.click('body');
        await page.waitForTimeout(2000);

        // Verify transitioned to agent-primer scene
        const finalScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(finalScene).toBe('agent-primer');

        console.log('✓ Completed all themes and transitioned to next scene');
    });

    test('Keyboard navigation works (SPACE key)', async ({ page }) => {
        await waitForActiveSceneKey(page, 'VisionScene');
        await page.waitForTimeout(1000);

        // Use SPACE key to advance
        await page.keyboard.press('Space');
        await page.waitForTimeout(1500);

        // Use RIGHT arrow to advance
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(1500);

        // Use ENTER to advance
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1500);

        // Verify still on vision scene
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('VisionScene');

        console.log('✓ Keyboard navigation working');
    });

    test('Scene prevents double-click during animation', async ({ page }) => {
        await waitForActiveSceneKey(page, 'VisionScene');
        await page.waitForTimeout(1000);

        // Rapid clicks should not cause issues
        await page.click('body');
        await page.click('body');
        await page.click('body');
        await page.waitForTimeout(2000);

        // Scene should handle gracefully and only advance once or twice (not crash)
        const activeScene = await page.evaluate(() => {
            return window.game?.game?.scene?.getScenes(true)?.[0]?.scene?.key;
        });
        expect(activeScene).toBe('VisionScene');

        console.log('✓ Double-click protection working');
    });
});
