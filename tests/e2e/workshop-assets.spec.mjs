/**
 * E2E Test: Workshop Environment Assets (Story 7.3)
 * Verifies that workshop background, projection screen, and beam are loaded correctly
 */

import { test, expect } from '@playwright/test';

/**
 * Helper: Wait for active scene to match expected key
 */
async function waitForActiveSceneKey(page, expectedSceneKey, timeoutMs = 10000) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeoutMs) {
        const activeSceneKey = await page.evaluate(() => {
            const game = window.game;
            if (!game || !game.scene) return null;
            const activeScenes = game.scene.getScenes(true);
            return activeScenes.length > 0 ? activeScenes[0].scene.key : null;
        });

        if (activeSceneKey === expectedSceneKey) {
            return true;
        }

        await page.waitForTimeout(100);
    }
    throw new Error(`Timeout waiting for scene "${expectedSceneKey}" (active scene: ${await page.evaluate(() => {
        const game = window.game;
        if (!game || !game.scene) return 'no-game';
        const activeScenes = game.scene.getScenes(true);
        return activeScenes.length > 0 ? activeScenes[0].scene.key : 'no-active-scene';
    })})`);
}

test.describe('Workshop Environment Assets (Story 7.3)', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000');
        await page.waitForTimeout(2000); // Wait for game to initialize
    });

    test('should load workshop background in Agent Primer scene', async ({ page }) => {
        // Navigate to Agent Primer scene via scene selector
        await page.click('text=Scene');
        await page.waitForTimeout(500);
        await page.click('text=Agent Primer');
        await page.waitForTimeout(1000);

        // Wait for Agent Primer scene to be active
        await waitForActiveSceneKey(page, 'AgentPrimerScene');

        // Verify workshop background asset is loaded
        const backgroundExists = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.getScene('AgentPrimerScene');
            return scene && scene.workshopBackground && !scene.workshopBackground.destroyed;
        });

        expect(backgroundExists).toBe(true);

        // Verify background has correct depth (should be 0)
        const backgroundDepth = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.getScene('AgentPrimerScene');
            return scene.workshopBackground.depth;
        });

        expect(backgroundDepth).toBe(0);
    });

    test('should load projection screen in Agent Primer scene', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.click('text=Scene');
        await page.waitForTimeout(500);
        await page.click('text=Agent Primer');
        await page.waitForTimeout(1000);

        // Wait for Agent Primer scene to be active
        await waitForActiveSceneKey(page, 'AgentPrimerScene');

        // Verify projection screen asset is loaded
        const screenExists = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.getScene('AgentPrimerScene');
            return scene && scene.projectionScreen && !scene.projectionScreen.destroyed;
        });

        expect(screenExists).toBe(true);

        // Verify screen has correct depth (should be 3)
        const screenDepth = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.getScene('AgentPrimerScene');
            return scene.projectionScreen.depth;
        });

        expect(screenDepth).toBe(3);
    });

    test('should position projection screen correctly', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.click('text=Scene');
        await page.waitForTimeout(500);
        await page.click('text=Agent Primer');
        await page.waitForTimeout(1000);

        // Wait for Agent Primer scene to be active
        await waitForActiveSceneKey(page, 'AgentPrimerScene');

        // Get screen position from config
        const screenPosition = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.getScene('AgentPrimerScene');
            return {
                x: scene.projectionScreen.x,
                y: scene.projectionScreen.y
            };
        });

        // Verify screen is positioned center-right (x > 1000)
        expect(screenPosition.x).toBeGreaterThan(1000);
        expect(screenPosition.y).toBeGreaterThan(0);
    });

    test('should not create projection beam when disabled in config', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.click('text=Scene');
        await page.waitForTimeout(500);
        await page.click('text=Agent Primer');
        await page.waitForTimeout(1000);

        // Wait for Agent Primer scene to be active
        await waitForActiveSceneKey(page, 'AgentPrimerScene');

        // Verify projection beam is null (disabled by default)
        const beamExists = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.getScene('AgentPrimerScene');
            return scene && scene.projectionBeam && !scene.projectionBeam.destroyed;
        });

        expect(beamExists).toBe(false);
    });

    test('should maintain correct depth ordering', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.click('text=Scene');
        await page.waitForTimeout(500);
        await page.click('text=Agent Primer');
        await page.waitForTimeout(1000);

        // Wait for Agent Primer scene to be active
        await waitForActiveSceneKey(page, 'AgentPrimerScene');

        // Get depths of all visual elements
        const depths = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.getScene('AgentPrimerScene');

            return {
                background: scene.workshopBackground?.depth || -1,
                screen: scene.projectionScreen?.depth || -1,
                firstComponent: scene.componentGraphics[0]?.graphic?.depth || -1,
                firstGlow: scene.componentGlows[0]?.depth || -1,
                textBlurb: scene.textBlurb?.depth || -1
            };
        });

        // Verify depth ordering: background < screen < components < glows/text
        expect(depths.background).toBe(0);
        expect(depths.screen).toBe(3);
        expect(depths.firstGlow).toBe(5);
        expect(depths.firstComponent).toBe(10);
        expect(depths.textBlurb).toBe(10);
    });
});
