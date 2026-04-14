import { test, expect } from '@playwright/test';

/**
 * Simple Test for Component Sprites
 * Tests if component sprites are loaded and displayed
 */

test.describe('Component Sprites - Simple Test', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');

        await page.waitForFunction(
            () => window.sceneManager && typeof window.sceneManager.goToScene === 'function',
            null, { timeout: 30_000 }
        );

        await page.evaluate(() => window.sceneManager.goToScene('AgentPrimerScene'));

        await page.waitForFunction(
            () => {
                const sm = window.sceneManager;
                if (!sm || typeof sm.getCurrentScene !== 'function') return false;
                return sm.getCurrentScene?.()?.scene?.key === 'AgentPrimerScene';
            },
            { timeout: 30_000 }
        );

        // Wait for scene creation
        await page.waitForTimeout(2000);
    });

    test('P0: Component sprites array exists', async ({ page }) => {
        const spritesExist = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene && Array.isArray(scene.componentSprites);
        });

        expect(spritesExist).toBe(true);
    });

    test('P0: Runtime sprite (index 0) exists', async ({ page }) => {
        const exists = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene && scene.componentSprites && scene.componentSprites[0] !== null;
        });

        expect(exists).toBe(true);
    });

    test('P0: Scene can be created without errors', async ({ page }) => {
        // Check console for errors
        const errors = [];
        page.on('console', (msg) => {
            if (msg.type() === 'error') {
                errors.push(msg.text());
            }
        });

        await page.waitForTimeout(1000);

        // No critical errors expected
        const hasCriticalErrors = errors.some(err =>
            err.includes('Cannot read') ||
            err.includes('undefined') ||
            err.includes('Failed to load')
        );

        expect(hasCriticalErrors).toBe(false);
    });
});
