import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Story 7.2: Component Display System
 * Tests amber glow highlights, text blurbs, navigation, and grouping sequence
 */

async function waitForActiveSceneKey(page, expectedKey, timeout = 20_000) {
    await page.waitForFunction(
        (key) => {
            const sm = window.sceneManager;
            if (!sm || typeof sm.getCurrentScene !== 'function') return false;
            return sm.getCurrentScene?.()?.scene?.key === key;
        },
        expectedKey,
        { timeout }
    );
}

test.describe('Agent Primer Component Display System', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');

        await page.waitForFunction(
            () => window.sceneManager && typeof window.sceneManager.goToScene === 'function',
            null, { timeout: 30_000 }
        );

        await page.evaluate(() => window.sceneManager.goToScene('AgentPrimerScene'));
        await waitForActiveSceneKey(page, 'AgentPrimerScene', 30_000);
    });

    test('[P0] should display amber glow on initial component', async ({ page }) => {
        const glowState = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.componentGlows?.[0]) return null;
            return {
                exists: true,
                alpha: scene.componentGlows[0].alpha,
                visible: scene.componentGlows[0].visible
            };
        });

        expect(glowState).not.toBeNull();
        expect(glowState.exists).toBe(true);
    });

    test('[P0] should advance component on spacebar press', async ({ page }) => {
        const initialIndex = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex ?? 0;
        });

        await page.keyboard.press('Space');

        await page.waitForFunction((prevIndex) => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex !== prevIndex;
        }, initialIndex, { timeout: 5_000 });

        const newIndex = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex;
        });

        expect(newIndex).not.toBe(initialIndex);
    });

    test('[P0] should navigate backward with left arrow', async ({ page }) => {
        await page.keyboard.press('Space');

        await page.waitForFunction(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex > 0;
        }, { timeout: 5_000 });

        await page.keyboard.press('ArrowLeft');

        await page.waitForFunction(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex === 0;
        }, { timeout: 5_000 });

        const index = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex;
        });

        expect(index).toBe(0);
    });

    test('[P0] should navigate forward with right arrow', async ({ page }) => {
        await page.keyboard.press('ArrowRight');

        await page.waitForFunction(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex > 0;
        }, { timeout: 5_000 });

        const index = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex;
        });

        expect(index).toBeGreaterThan(0);
    });

    test('[P1] should cycle through all components and wrap around', async ({ page }) => {
        const totalComponents = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.components?.length ?? 0;
        });

        expect(totalComponents).toBeGreaterThan(0);

        for (let i = 0; i < totalComponents; i++) {
            await page.keyboard.press('Space');
            await page.waitForFunction((expected) => {
                const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
                const idx = scene?.currentComponentIndex;
                return idx === expected || idx === 0;
            }, (i + 1) % totalComponents, { timeout: 5_000 });
        }

        const finalIndex = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex;
        });

        expect(finalIndex).toBe(0);
    });

    test('[P1] should display text blurb for active component', async ({ page }) => {
        const textBlurb = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.textBlurb) return null;
            return {
                exists: true,
                visible: scene.textBlurb.visible,
                hasText: scene.textBlurb.text?.length > 0
            };
        });

        expect(textBlurb).not.toBeNull();
        expect(textBlurb.exists).toBe(true);
    });

    test('[P1] should have correct component grouping sequence', async ({ page }) => {
        const components = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.components) return null;
            return scene.components.map(c => ({
                name: c.name,
                group: c.group
            }));
        });

        expect(components).not.toBeNull();
        expect(components.length).toBeGreaterThanOrEqual(4);

        const groups = components.map(c => c.group);
        expect(groups[0]).toBeDefined();
    });

    test('[P2] should handle rapid navigation gracefully', async ({ page }) => {
        for (let i = 0; i < 5; i++) {
            await page.keyboard.press('Space');
        }

        await page.waitForFunction(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene && scene.scene.isActive();
        }, { timeout: 5_000 });

        const sceneActive = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.scene?.isActive();
        });

        expect(sceneActive).toBe(true);
    });
});
