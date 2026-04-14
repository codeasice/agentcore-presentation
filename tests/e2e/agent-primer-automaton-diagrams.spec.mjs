import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Story 7.4: Automaton Base Diagrams
 * Tests intact automaton, cross-section, blueprint overlay, positioning, and depth ordering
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

test.describe('Agent Primer Automaton Diagrams', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');

        await page.waitForFunction(
            () => window.sceneManager && typeof window.sceneManager.goToScene === 'function',
            null, { timeout: 30_000 }
        );

        await page.evaluate(() => window.sceneManager.goToScene('AgentPrimerScene'));
        await waitForActiveSceneKey(page, 'AgentPrimerScene', 30_000);
    });

    test('[P0] should display intact automaton on load', async ({ page }) => {
        const intact = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.automatonIntact) return null;
            return {
                exists: true,
                visible: scene.automatonIntact.visible,
                alpha: scene.automatonIntact.alpha,
                depth: scene.automatonIntact.depth
            };
        });

        expect(intact).not.toBeNull();
        expect(intact.exists).toBe(true);
        expect(intact.visible).toBe(true);
        expect(intact.alpha).toBeGreaterThan(0);
    });

    test('[P0] should have cross-section initially hidden', async ({ page }) => {
        const crossSection = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.automatonCrossSection) return null;
            return {
                exists: true,
                alpha: scene.automatonCrossSection.alpha
            };
        });

        expect(crossSection).not.toBeNull();
        expect(crossSection.alpha).toBe(0);
    });

    test('[P0] should center automaton on projection screen', async ({ page }) => {
        const position = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.automatonIntact) return null;
            return {
                x: scene.automatonIntact.x,
                y: scene.automatonIntact.y
            };
        });

        expect(position).not.toBeNull();
        expect(position.x).toBeGreaterThan(800);
        expect(position.x).toBeLessThan(1800);
        expect(position.y).toBeGreaterThan(100);
    });

    test('[P1] should maintain correct depth ordering', async ({ page }) => {
        const depths = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene) return null;
            return {
                background: scene.workshopBackground?.depth ?? -1,
                screen: scene.projectionScreen?.depth ?? -1,
                intact: scene.automatonIntact?.depth ?? -1,
                crossSection: scene.automatonCrossSection?.depth ?? -1
            };
        });

        expect(depths).not.toBeNull();
        expect(depths.background).toBeLessThan(depths.screen);
        expect(depths.screen).toBeLessThanOrEqual(depths.intact);
    });

    test('[P1] should scale automaton appropriately', async ({ page }) => {
        const scale = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.automatonIntact) return null;
            return {
                scaleX: scene.automatonIntact.scaleX,
                scaleY: scene.automatonIntact.scaleY,
                displayWidth: scene.automatonIntact.displayWidth
            };
        });

        expect(scale).not.toBeNull();
        expect(scale.scaleX).toBeGreaterThan(0);
        expect(scale.scaleX).toBeLessThan(2);
        expect(scale.displayWidth).toBeGreaterThan(500);
    });

    test('[P1] should display components over automaton after navigation', async ({ page }) => {
        await page.keyboard.press('Space');

        await page.waitForFunction(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.currentComponentIndex > 0 || scene?.componentGlows?.[0]?.alpha > 0;
        }, { timeout: 5_000 });

        const componentVisible = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene?.componentGlows) return false;
            return scene.componentGlows.some(glow => glow && glow.alpha > 0);
        });

        expect(componentVisible).toBe(true);
    });

    test('[P2] should display workshop environment elements', async ({ page }) => {
        const env = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene) return null;
            return {
                hasBackground: scene.workshopBackground != null && !scene.workshopBackground.destroyed,
                hasScreen: scene.projectionScreen != null && !scene.projectionScreen.destroyed
            };
        });

        expect(env).not.toBeNull();
        expect(env.hasBackground).toBe(true);
        expect(env.hasScreen).toBe(true);
    });

    test('[P2] should render at different viewport sizes without errors', async ({ page }) => {
        const viewports = [
            { width: 1920, height: 1080 },
            { width: 2560, height: 1440 }
        ];

        for (const vp of viewports) {
            await page.setViewportSize(vp);

            await page.waitForFunction(() => {
                const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
                return scene?.automatonIntact?.visible;
            }, { timeout: 5_000 });

            const intact = await page.evaluate(() => {
                const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
                return scene?.automatonIntact?.visible && !scene.automatonIntact.destroyed;
            });

            expect(intact).toBe(true);
        }
    });
});
