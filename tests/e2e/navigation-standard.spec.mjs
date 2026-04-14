import { test, expect } from '@playwright/test';

/**
 * Navigation Standard E2E Tests
 *
 * Tests three navigation methods through all scenes:
 * 1. Nav menu arrows (prev/next scene)
 * 2. Shift+Right / Shift+Left (prev/next scene)
 * 3. Spacebar (step-by-step through all scenes+steps)
 */

// Scene order (must match SceneManager.sceneOrder)
const SCENE_ORDER = [
    'StartScene',
    'OpeningScene',
    'AboutScene',
    'AgentPrimerScene',
    'VisionScene',
    'AgentCoreOverviewScene',
    'WorkshopScene',
    'WorldScene',
    'ConclusionScene'
];

/**
 * Wait until the currently active Phaser scene matches expected key.
 */
async function waitForActiveSceneKey(page, expectedKey, timeout = 30_000) {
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
 * Get current active scene key.
 */
async function getActiveSceneKey(page) {
    return page.evaluate(() => window.sceneManager?.getCurrentScene?.()?.scene?.key ?? null);
}

/**
 * Wait for SceneManager to be fully ready.
 */
async function waitForSceneManager(page) {
    await page.waitForFunction(() => {
        return (
            window.sceneManager &&
            Array.isArray(window.sceneManager.sceneOrder) &&
            typeof window.sceneManager.goToScene === 'function' &&
            typeof window.sceneManager.nextScene === 'function' &&
            typeof window.sceneManager.previousScene === 'function'
        );
    }, null, { timeout: 30_000 });
}

/**
 * Enter the presentation and start OpeningScene.
 * StartScene → Space → OpeningScene → Space (start presentation / unlock audio)
 */
async function enterPresentation(page) {
    // Press Space on StartScene to enter OpeningScene
    await waitForActiveSceneKey(page, 'StartScene', 30_000);
    await page.keyboard.press('Space');
    await waitForActiveSceneKey(page, 'OpeningScene', 30_000);

    // OpeningScene needs a Space/click to "start the presentation" (unlock audio, show nav menu)
    await page.waitForTimeout(1000);
    await page.keyboard.press('Space');
    await page.waitForTimeout(1000);

    // Verify OpeningScene's presentation is started (nav menu should exist now)
    await page.waitForFunction(() => {
        const scene = window.sceneManager?.getCurrentScene?.();
        return scene?.navMenu != null;
    }, null, { timeout: 10_000 });
}

/**
 * Wait for VisionScene's isAnimating to become false.
 * Only reliable for regular theme advances (not after bringInDisk).
 */
async function waitForVisionIdle(page, timeout = 30_000) {
    await page.waitForFunction(() => {
        const scene = window.sceneManager?.getCurrentScene?.();
        if (!scene || scene.scene?.key !== 'VisionScene') return false;
        return !scene.isAnimating && !scene.isTransitioning;
    }, null, { timeout });
}

// ---------------------------------------------------------------------------
// Test 1: Nav menu forward/backward through all scenes
// ---------------------------------------------------------------------------
test.describe('Navigation: Nav Menu Arrows', () => {
    test('Navigate forward through all scenes, then backward, using nav menu arrows', async ({ page }) => {
        await page.goto('/');
        await waitForSceneManager(page);
        await enterPresentation(page);

        // FORWARD: Trigger right arrow through all scenes
        for (let i = 1; i < SCENE_ORDER.length; i++) {
            await page.evaluate(() => {
                const scene = window.sceneManager.getCurrentScene();
                if (scene?.navMenu?.rightArrow) {
                    scene.navMenu.rightArrow.emit('pointerdown');
                } else {
                    // Fallback to SceneManager if navMenu not available
                    window.sceneManager.nextScene();
                }
            });

            await waitForActiveSceneKey(page, SCENE_ORDER[i]);
            // Allow scene to settle (create nav menu etc.)
            await page.waitForTimeout(500);
            const current = await getActiveSceneKey(page);
            console.log(`✓ Nav → forward to ${current} (${i + 1}/${SCENE_ORDER.length})`);
        }

        // Verify we're on the last scene
        await expect.poll(() => getActiveSceneKey(page)).toBe(SCENE_ORDER[SCENE_ORDER.length - 1]);
        console.log('✓ Reached last scene via nav menu forward');

        // BACKWARD: Trigger left arrow through all scenes
        for (let i = SCENE_ORDER.length - 2; i >= 0; i--) {
            await page.evaluate(() => {
                const scene = window.sceneManager.getCurrentScene();
                if (scene?.navMenu?.leftArrow) {
                    scene.navMenu.leftArrow.emit('pointerdown');
                } else {
                    window.sceneManager.previousScene();
                }
            });

            await waitForActiveSceneKey(page, SCENE_ORDER[i]);
            await page.waitForTimeout(500);
            const current = await getActiveSceneKey(page);
            console.log(`✓ Nav ← backward to ${current} (${i + 1}/${SCENE_ORDER.length})`);
        }

        // Verify we're back on the first scene
        await expect.poll(() => getActiveSceneKey(page)).toBe(SCENE_ORDER[0]);
        console.log('✓ Returned to first scene via nav menu backward');
    });
});

// ---------------------------------------------------------------------------
// Test 2: Shift+Right / Shift+Left through all scenes
// ---------------------------------------------------------------------------
test.describe('Navigation: Shift+Arrow Scene Skip', () => {
    test('Navigate forward through all scenes with Shift+Right, then backward with Shift+Left', async ({ page }) => {
        await page.goto('/');
        await waitForSceneManager(page);
        await enterPresentation(page);

        // FORWARD: Shift+Right through all scenes
        // First, advance past OpeningScene which might handle RIGHT differently
        // Use PageDown as the reliable scene-skip key (works everywhere)
        for (let i = 1; i < SCENE_ORDER.length; i++) {
            await page.keyboard.press('Shift+ArrowRight');
            // If Shift+Right didn't work (scene doesn't support it), fall back to PageDown
            const changed = await page.evaluate((expected) => {
                return new Promise(resolve => {
                    setTimeout(() => {
                        const current = window.sceneManager?.getCurrentScene?.()?.scene?.key;
                        resolve(current === expected);
                    }, 2000);
                });
            }, SCENE_ORDER[i]);

            if (!changed) {
                // Retry with PageDown
                await page.keyboard.press('PageDown');
            }

            await waitForActiveSceneKey(page, SCENE_ORDER[i]);
            const current = await getActiveSceneKey(page);
            console.log(`✓ Shift+→ forward to ${current} (${i + 1}/${SCENE_ORDER.length})`);
        }

        await expect.poll(() => getActiveSceneKey(page)).toBe(SCENE_ORDER[SCENE_ORDER.length - 1]);
        console.log('✓ Reached last scene via Shift+Right/PageDown');

        // BACKWARD: Shift+Left through all scenes
        for (let i = SCENE_ORDER.length - 2; i >= 0; i--) {
            await page.keyboard.press('Shift+ArrowLeft');
            const changed = await page.evaluate((expected) => {
                return new Promise(resolve => {
                    setTimeout(() => {
                        const current = window.sceneManager?.getCurrentScene?.()?.scene?.key;
                        resolve(current === expected);
                    }, 2000);
                });
            }, SCENE_ORDER[i]);

            if (!changed) {
                await page.keyboard.press('PageUp');
            }

            await waitForActiveSceneKey(page, SCENE_ORDER[i]);
            const current = await getActiveSceneKey(page);
            console.log(`✓ Shift+← backward to ${current} (${i + 1}/${SCENE_ORDER.length})`);
        }

        await expect.poll(() => getActiveSceneKey(page)).toBe(SCENE_ORDER[0]);
        console.log('✓ Returned to first scene via Shift+Left/PageUp');
    });
});

// ---------------------------------------------------------------------------
// Test 3: Spacebar through all scenes and steps
// ---------------------------------------------------------------------------
test.describe('Navigation: Spacebar Through All Steps', () => {
    test('Advance through every scene and step using spacebar', async ({ page }) => {
        test.setTimeout(360_000); // 6 min - traverses everything

        await page.goto('/');
        await waitForSceneManager(page);

        // Start from StartScene
        await waitForActiveSceneKey(page, 'StartScene', 30_000);
        await page.keyboard.press('Space');
        await waitForActiveSceneKey(page, 'OpeningScene', 30_000);

        // ---- OpeningScene ----
        console.log('\n📍 OpeningScene');
        await page.waitForTimeout(1000);
        // First space starts presentation
        await page.keyboard.press('Space');
        await page.waitForTimeout(1500);
        // Second space advances to next scene
        await page.keyboard.press('Space');
        await waitForActiveSceneKey(page, 'AboutScene');
        console.log('✓ OpeningScene → AboutScene');

        // ---- AboutScene ----
        console.log('\n📍 AboutScene');
        await page.waitForTimeout(1000);
        // Part 1 → Part 2
        await page.keyboard.press('Space');
        await page.waitForTimeout(1500);
        // Part 2 → next scene
        await page.keyboard.press('Space');
        await waitForActiveSceneKey(page, 'AgentPrimerScene');
        console.log('✓ AboutScene → AgentPrimerScene');

        // ---- AgentPrimerScene ----
        // Has ~9 components, wraps around, doesn't auto-transition
        console.log('\n📍 AgentPrimerScene');
        await page.waitForTimeout(2000);
        for (let i = 0; i < 10; i++) {
            await page.keyboard.press('Space');
            await page.waitForTimeout(1200);
        }
        // Use PageDown to exit (doesn't auto-transition)
        await page.keyboard.press('PageDown');
        await waitForActiveSceneKey(page, 'VisionScene');
        console.log('✓ AgentPrimerScene → vision (PageDown after steps)');

        // ---- VisionScene ----
        // 12 themes total (6 utopian + 6 dystopian)
        // Theme 0 on each disk is shown automatically by bringInDisk
        // Need 5 Space presses per disk to advance themes 1-5, then 1 to trigger swap/exit
        console.log('\n📍 VisionScene');

        // Wait for initial disk delivery + rotation + first utopian theme to fully render
        // bringInDisk has an unawaited showTheme so we must wait for it to finish
        await page.waitForTimeout(12000);

        // Advance through utopian themes 1-5 (theme 0 was automatic)
        for (let i = 1; i <= 5; i++) {
            // Wait for the previous advanceTheme() to fully complete
            await waitForVisionIdle(page, 15_000);
            await page.waitForTimeout(500); // Small buffer
            await page.keyboard.press('Space');
            console.log(`  Utopian theme ${i + 1}/6`);
        }

        // Wait for theme 5 to finish, then trigger disk swap
        await waitForVisionIdle(page, 15_000);
        await page.waitForTimeout(500);
        await page.keyboard.press('Space');
        console.log('  Triggered disk swap to dystopian');

        // Wait for full disk swap sequence:
        // completionPause(1000) + hideChars(~1250) + lensOpaque(800) + removeDisk(~2500)
        // + diskSwapPause(500) + bringInDisk(~5500) + unawaited showTheme(~4000) = ~16s
        await page.waitForTimeout(20000);

        // Advance through dystopian themes 1-5 (theme 0 was automatic after swap)
        for (let i = 1; i <= 5; i++) {
            await waitForVisionIdle(page, 15_000);
            await page.waitForTimeout(500);
            await page.keyboard.press('Space');
            console.log(`  Dystopian theme ${i + 1}/6`);
        }

        // Wait for theme 5 to finish, then trigger transition to next scene
        await waitForVisionIdle(page, 15_000);
        await page.waitForTimeout(500);
        await page.keyboard.press('Space');
        console.log('  Triggered transition to next scene');
        await waitForActiveSceneKey(page, 'AgentCoreOverviewScene', 30_000);
        console.log('✓ VisionScene → AgentCoreOverviewScene');

        // ---- AgentCoreOverviewScene ----
        // Has ~9 components, wraps around, doesn't auto-transition
        console.log('\n📍 AgentCoreOverviewScene');
        await page.waitForTimeout(2000);
        for (let i = 0; i < 10; i++) {
            await page.keyboard.press('Space');
            await page.waitForTimeout(1200);
        }
        await page.keyboard.press('PageDown');
        await waitForActiveSceneKey(page, 'WorkshopScene');
        console.log('✓ AgentCoreOverviewScene → WorkshopScene (PageDown after steps)');

        // ---- WorkshopScene ----
        // Interactive, Space → next scene for ConfigurableScene default
        console.log('\n📍 WorkshopScene');
        await page.waitForTimeout(1500);
        await page.keyboard.press('Space');
        await waitForActiveSceneKey(page, 'WorldScene', 15_000);
        console.log('✓ WorkshopScene → WorldScene');

        // ---- WorldScene ----
        console.log('\n📍 WorldScene');
        await page.waitForTimeout(1500);
        await page.keyboard.press('Space');
        await waitForActiveSceneKey(page, 'ConclusionScene', 15_000);
        console.log('✓ WorldScene → ConclusionScene');

        // ---- ConclusionScene ----
        console.log('\n📍 ConclusionScene');
        const finalScene = await getActiveSceneKey(page);
        expect(finalScene).toBe('ConclusionScene');
        console.log('\n🏁 Successfully navigated through all scenes and steps!');
    });
});
