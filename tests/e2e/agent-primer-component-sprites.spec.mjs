import { test, expect } from '@playwright/test';

/**
 * Test Suite: Agent Primer Component Sprites (Story 7.5)
 * Tests Foundation & Input group component sprites with anatomical positioning
 */

/**
 * Helper: Wait for active scene to be 'AgentPrimerScene'
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {number} timeout - Timeout in milliseconds (default: 10000)
 */
async function waitForAgentPrimerScene(page, timeout = 30_000) {
    await page.waitForFunction(
        () => {
            const sm = window.sceneManager;
            if (!sm || typeof sm.getCurrentScene !== 'function') return false;
            return sm.getCurrentScene?.()?.scene?.key === 'AgentPrimerScene';
        },
        { timeout }
    );
}

/**
 * Helper: Get component sprite alpha value
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {number} index - Component index
 * @returns {Promise<number>} Alpha value (0-1)
 */
async function getComponentSpriteAlpha(page, index) {
    return await page.evaluate((idx) => {
        const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
        if (!scene || !scene.componentSprites || !scene.componentSprites[idx]) {
            return null;
        }
        return scene.componentSprites[idx].alpha;
    }, index);
}

/**
 * Helper: Get component sprite position
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {number} index - Component index
 * @returns {Promise<{x: number, y: number}>} Position
 */
async function getComponentSpritePosition(page, index) {
    return await page.evaluate((idx) => {
        const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
        if (!scene || !scene.componentSprites || !scene.componentSprites[idx]) {
            return null;
        }
        return { x: scene.componentSprites[idx].x, y: scene.componentSprites[idx].y };
    }, index);
}

/**
 * Helper: Check if component sprite exists
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {number} index - Component index
 * @returns {Promise<boolean>} True if sprite exists
 */
async function componentSpriteExists(page, index) {
    return await page.evaluate((idx) => {
        const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
        if (!scene || !scene.componentSprites) {
            return false;
        }
        return scene.componentSprites[idx] !== null && scene.componentSprites[idx] !== undefined;
    }, index);
}

/**
 * Helper: Navigate to component by index
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {number} targetIndex - Target component index
 */
async function navigateToComponent(page, targetIndex) {
    const currentIndex = await page.evaluate(() => {
        const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
        return scene?.currentComponentIndex || 0;
    });

    // Navigate using right arrow key
    const steps = (targetIndex - currentIndex + 9) % 9;
    for (let i = 0; i < steps; i++) {
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(600); // Wait for transition
    }
}

test.describe('Agent Primer Component Sprites (Story 7.5)', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');

        await page.waitForFunction(
            () => window.sceneManager && typeof window.sceneManager.goToScene === 'function',
            null, { timeout: 30_000 }
        );

        await page.evaluate(() => window.sceneManager.goToScene('AgentPrimerScene'));
        await waitForAgentPrimerScene(page);

        // Wait for scene creation to complete
        await page.waitForTimeout(1000);
    });

    test('P0: Component sprites are loaded and displayed', async ({ page }) => {
        // Verify all 4 component sprites exist (Runtime, Memory, Gateway, Browser)
        const runtimeExists = await componentSpriteExists(page, 0);
        const memoryExists = await componentSpriteExists(page, 1);
        const gatewayExists = await componentSpriteExists(page, 2);
        const browserExists = await componentSpriteExists(page, 3);

        expect(runtimeExists).toBe(true);
        expect(memoryExists).toBe(true);
        expect(gatewayExists).toBe(true);
        expect(browserExists).toBe(true);
    });

    test('P0: Runtime sprite covers full automaton outline', async ({ page }) => {
        // Navigate to Runtime component (index 0)
        await navigateToComponent(page, 0);

        // Verify Runtime sprite exists
        const exists = await componentSpriteExists(page, 0);
        expect(exists).toBe(true);

        // Verify Runtime sprite position (should be centered on automaton)
        const position = await getComponentSpritePosition(page, 0);
        expect(position).not.toBeNull();
        expect(position.x).toBeCloseTo(1280, 10); // Center of screen
        expect(position.y).toBeCloseTo(450, 10); // Automaton center

        // Verify Runtime sprite alpha (should be subtle ~0.3 when not highlighted)
        const alpha = await getComponentSpriteAlpha(page, 0);
        expect(alpha).toBeGreaterThan(0);
        expect(alpha).toBeLessThanOrEqual(1.0);
    });

    test('P0: Memory sprite appears in head region', async ({ page }) => {
        // Navigate to Memory component (index 1)
        await navigateToComponent(page, 1);

        // Verify Memory sprite exists
        const exists = await componentSpriteExists(page, 1);
        expect(exists).toBe(true);

        // Verify Memory sprite position (should be in head/cranium region)
        const position = await getComponentSpritePosition(page, 1);
        expect(position).not.toBeNull();
        expect(position.x).toBeCloseTo(1280, 10); // Centered horizontally
        expect(position.y).toBeLessThan(300); // Upper portion (head region)

        // Verify Memory sprite is visible
        const alpha = await getComponentSpriteAlpha(page, 1);
        expect(alpha).toBeGreaterThan(0);
    });

    test('P0: Gateway sprite shows neural pathways', async ({ page }) => {
        // Navigate to Gateway component (index 2)
        await navigateToComponent(page, 2);

        // Verify Gateway sprite exists
        const exists = await componentSpriteExists(page, 2);
        expect(exists).toBe(true);

        // Verify Gateway sprite position (should overlay automaton interior)
        const position = await getComponentSpritePosition(page, 2);
        expect(position).not.toBeNull();
        expect(position.x).toBeCloseTo(1280, 10); // Centered on automaton
        expect(position.y).toBeCloseTo(450, 10); // Center position

        // Verify Gateway sprite is visible
        const alpha = await getComponentSpriteAlpha(page, 2);
        expect(alpha).toBeGreaterThan(0);
    });

    test('P0: Browser sprite appears in RIGHT side panel', async ({ page }) => {
        // Navigate to Browser component (index 3)
        await navigateToComponent(page, 3);

        // Verify Browser sprite exists
        const exists = await componentSpriteExists(page, 3);
        expect(exists).toBe(true);

        // Verify Browser sprite position (should be on RIGHT side panel)
        const position = await getComponentSpritePosition(page, 3);
        expect(position).not.toBeNull();
        expect(position.x).toBeGreaterThan(1500); // Right side of automaton
        expect(position.y).toBeCloseTo(450, 50); // Vertically centered

        // Verify Browser sprite is visible
        const alpha = await getComponentSpriteAlpha(page, 3);
        expect(alpha).toBeGreaterThan(0);
    });

    test('P0: Component sprite brightens when highlighted', async ({ page }) => {
        // Navigate to Runtime component (index 0)
        await navigateToComponent(page, 0);

        // Wait for highlight animation to complete
        await page.waitForTimeout(600);

        // Verify Runtime sprite is brighter when highlighted
        const alphaHighlighted = await getComponentSpriteAlpha(page, 0);
        expect(alphaHighlighted).toBeGreaterThan(0.5); // Should be close to 1.0

        // Navigate to next component (Memory)
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(600);

        // Verify Runtime sprite dims after deselecting
        const alphaDimmed = await getComponentSpriteAlpha(page, 0);
        expect(alphaDimmed).toBeLessThan(alphaHighlighted); // Should return to ~0.3
    });

    test('P0: Component sprite alpha transitions smoothly', async ({ page }) => {
        // Navigate to Memory component (index 1)
        await navigateToComponent(page, 1);

        // Get initial alpha (should be highlighted)
        await page.waitForTimeout(600);
        const alphaInitial = await getComponentSpriteAlpha(page, 1);

        // Navigate away
        await page.keyboard.press('ArrowRight');

        // Check alpha during transition (should be animating)
        await page.waitForTimeout(250); // Mid-transition
        const alphaMidTransition = await getComponentSpriteAlpha(page, 1);

        // Wait for transition to complete
        await page.waitForTimeout(400);
        const alphaFinal = await getComponentSpriteAlpha(page, 1);

        // Verify smooth transition: initial (high) -> mid (changing) -> final (low)
        expect(alphaInitial).toBeGreaterThan(alphaMidTransition);
        expect(alphaMidTransition).toBeGreaterThan(alphaFinal);
        expect(alphaFinal).toBeLessThan(0.8); // Should be dimmed
    });

    test('P1: Component navigation cycles through all 4 sprites', async ({ page }) => {
        // Navigate through all Foundation & Input components
        const componentsToTest = [0, 1, 2, 3]; // Runtime, Memory, Gateway, Browser

        for (const index of componentsToTest) {
            await navigateToComponent(page, index);
            await page.waitForTimeout(600);

            // Verify sprite exists and is highlighted
            const exists = await componentSpriteExists(page, index);
            expect(exists).toBe(true);

            const alpha = await getComponentSpriteAlpha(page, index);
            expect(alpha).toBeGreaterThan(0.5); // Should be highlighted
        }
    });

    test('P1: Browser side panel label is displayed', async ({ page }) => {
        // Navigate to Browser component (index 3)
        await navigateToComponent(page, 3);
        await page.waitForTimeout(600);

        // Verify side panel label exists in scene
        const labelExists = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene) return false;

            // Check if any text object contains the side panel label
            const textObjects = scene.children.list.filter(child =>
                child.type === 'Text' &&
                child.text.includes('ATTACHABLE TOOL')
            );

            return textObjects.length > 0;
        });

        expect(labelExists).toBe(true);
    });

    test('P1: Component sprites have correct depth ordering', async ({ page }) => {
        // Verify component sprites are at depth 6 (above automaton, below glow)
        const depths = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene || !scene.componentSprites) {
                return [];
            }

            return scene.componentSprites
                .filter(sprite => sprite !== null)
                .map(sprite => sprite.depth);
        });

        // All sprites should be at depth 6
        expect(depths.every(d => d === 6)).toBe(true);
    });

    test('P2: Amber glow and sprite brightness work together', async ({ page }) => {
        // Navigate to Memory component
        await navigateToComponent(page, 1);
        await page.waitForTimeout(600);

        // Check that both glow and sprite are highlighted
        const glowAlpha = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.componentGlows?.[1]?.alpha || 0;
        });

        const spriteAlpha = await getComponentSpriteAlpha(page, 1);

        // Both should be visible (glow ~0.7, sprite ~1.0)
        expect(glowAlpha).toBeGreaterThan(0.5);
        expect(spriteAlpha).toBeGreaterThan(0.5);

        // Navigate away
        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(600);

        // Both should be dimmed
        const glowAlphaAfter = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.componentGlows?.[1]?.alpha || 0;
        });

        const spriteAlphaAfter = await getComponentSpriteAlpha(page, 1);

        expect(glowAlphaAfter).toBeLessThan(0.3);
        expect(spriteAlphaAfter).toBeLessThan(0.8);
    });

    test('P2: Component sprites persist across navigation', async ({ page }) => {
        // Navigate through several components
        await navigateToComponent(page, 0);
        await page.waitForTimeout(300);
        await navigateToComponent(page, 2);
        await page.waitForTimeout(300);
        await navigateToComponent(page, 3);
        await page.waitForTimeout(300);
        await navigateToComponent(page, 1);
        await page.waitForTimeout(600);

        // Verify all sprites still exist
        const allExist = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            if (!scene || !scene.componentSprites) {
                return false;
            }

            // Check first 4 sprites (Foundation & Input groups)
            for (let i = 0; i < 4; i++) {
                if (!scene.componentSprites[i]) {
                    return false;
                }
            }

            return true;
        });

        expect(allExist).toBe(true);
    });

    test('P2: Runtime sprite has low alpha for subtle overlay', async ({ page }) => {
        // Navigate to Runtime component
        await navigateToComponent(page, 0);
        await page.waitForTimeout(100); // Before highlight animation starts

        // Get config alpha for Runtime (should be ~0.3)
        const configAlpha = await page.evaluate(() => {
            const scene = window.phaserGame?.scene?.getScene('AgentPrimerScene');
            return scene?.components?.[0]?.anatomicalAlpha;
        });

        expect(configAlpha).toBeLessThanOrEqual(0.5); // Subtle overlay
    });

    test('P2: Memory sprite positioned in head region', async ({ page }) => {
        // Verify Memory sprite Y position is in upper portion (head)
        const position = await getComponentSpritePosition(page, 1);

        expect(position).not.toBeNull();
        expect(position.y).toBeLessThan(300); // Head region (upper portion)
    });

    test('P2: Gateway sprite positioned at automaton center', async ({ page }) => {
        // Verify Gateway sprite position overlays automaton
        const position = await getComponentSpritePosition(page, 2);

        expect(position).not.toBeNull();
        expect(position.x).toBeCloseTo(1280, 20); // Centered horizontally
        expect(position.y).toBeCloseTo(450, 20); // Centered vertically
    });

    test('P2: Browser sprite positioned on right side panel', async ({ page }) => {
        // Verify Browser sprite is to the right of automaton center
        const position = await getComponentSpritePosition(page, 3);

        expect(position).not.toBeNull();
        expect(position.x).toBeGreaterThan(1500); // Right side panel
    });
});
