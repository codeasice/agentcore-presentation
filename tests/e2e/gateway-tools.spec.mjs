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

test('[P0] should demonstrate Gateway/Tools activation and movement via tool output', async ({ page }) => {
    await page.goto('/');

    // Wait for SceneManager.
    await page.waitForFunction(() => {
        return (
            window.sceneManager &&
            typeof window.sceneManager.goToScene === 'function' &&
            typeof window.sceneManager.getCurrentScene === 'function'
        );
    }, null, { timeout: 30_000 });

    // Enter presentation, then jump to Workshop.
    await waitForActiveSceneKey(page, 'StartScene', 30_000);
    await page.keyboard.press('Space');
    await page.waitForFunction(() => window.sceneManager.getCurrentScene?.()?.scene?.key !== 'StartScene', null, { timeout: 30_000 });

    await page.evaluate(() => window.sceneManager.goToScene('WorkshopScene'));
    await waitForActiveSceneKey(page, 'WorkshopScene', 30_000);

    // Ensure UI is mounted.
    await expect(page.locator('#command-input-container')).toHaveCount(1);
    await expect(page.locator('#command-display-container')).toHaveCount(1);
    await expect(page.locator('#status-gauge-gateway')).toHaveCount(1);

    // WHEN: Presenter issues a gateway/tools + movement command.
    await page.fill('#command-input-field', 'move forward');
    await page.keyboard.press('Enter');

    // THEN: Gateway becomes active in StateService.
    await page.waitForFunction(() => {
        const state = window.stateService?.getState?.();
        return Boolean(state?.agentCore?.componentsEnabled?.gateway) && state?.agentCore?.gatewayStatus === 'active';
    }, null, { timeout: 30_000 });

    // Tool connected indicator should be visible.
    await expect(page.locator('#gateway-tools-indicator')).toHaveCount(1);
    await expect(page.locator('#gateway-tools-indicator')).toContainText(/connected/i);

    // Command should appear in CommandDisplay.
    await expect(page.locator('#command-display-container')).toContainText(/move forward/i);

    // Movement should occur (character x updates in state).
    await page.waitForFunction(() => {
        const state = window.stateService?.getState?.();
        return typeof state?.character?.x === 'number' && state.character.x !== 400;
    }, null, { timeout: 30_000 });

    // Gateway gauge should not be inactive.
    await expect(page.locator('#status-gauge-gateway .gauge-value')).not.toContainText(/inactive/i);

    // Teaching moment should show Gateway explanation at least once.
    await expect(page.locator('#teaching-moment')).toContainText(/agentcore gateway/i);
});

test('[P0] should translate agentcore tool output into WorkshopScene movement action', async ({ page }) => {
    await page.goto('/');

    // Wait for SceneManager.
    await page.waitForFunction(() => {
        return (
            window.sceneManager &&
            typeof window.sceneManager.goToScene === 'function' &&
            typeof window.sceneManager.getCurrentScene === 'function'
        );
    }, null, { timeout: 30_000 });

    // Enter presentation, then jump to Workshop.
    await waitForActiveSceneKey(page, 'StartScene', 30_000);
    await page.keyboard.press('Space');
    await page.waitForFunction(() => window.sceneManager.getCurrentScene?.()?.scene?.key !== 'StartScene', null, { timeout: 30_000 });

    await page.evaluate(() => window.sceneManager.goToScene('WorkshopScene'));
    await waitForActiveSceneKey(page, 'WorkshopScene', 30_000);

    // Ensure state is ready.
    await page.waitForFunction(() => Boolean(window.stateService?.getState?.()), null, { timeout: 30_000 });

    const before = await page.evaluate(() => window.stateService.getState().character.x);

    // WHEN: a tool output arrives.
    await page.evaluate(() => {
        const active = window.sceneManager.getCurrentScene?.();
        if (!active) {
            throw new Error('No active scene');
        }

        active.scene?.events?.emit?.('agentcore:tool-output', {
            type: 'agentcore:tool-output',
            data: {
                toolName: 'move_character',
                parameters: { x: 300, y: 500, duration: 200 },
                result: { success: true, newPosition: { x: 300, y: 500 } },
                timestamp: active.time?.now ?? 0
            },
            timestamp: active.time?.now ?? 0
        });
    });

    // THEN: character x should change in StateService.
    await page.waitForFunction((x0) => {
        const x = window.stateService?.getState?.()?.character?.x;
        return typeof x === 'number' && x !== x0;
    }, before, { timeout: 30_000 });
});

test('[P0] should show failure feedback when Gateway enable fails while connected', async ({ page }) => {
    await page.goto('/');

    await page.waitForFunction(() => {
        return (
            window.sceneManager &&
            typeof window.sceneManager.goToScene === 'function' &&
            typeof window.sceneManager.getCurrentScene === 'function'
        );
    }, null, { timeout: 30_000 });

    await waitForActiveSceneKey(page, 'StartScene', 30_000);
    await page.keyboard.press('Space');
    await page.waitForFunction(() => window.sceneManager.getCurrentScene?.()?.scene?.key !== 'StartScene', null, { timeout: 30_000 });

    await page.evaluate(() => window.sceneManager.goToScene('WorkshopScene'));
    await waitForActiveSceneKey(page, 'WorkshopScene', 30_000);

    // Force "connected" state and make enableComponent fail fast.
    await page.evaluate(() => {
        if (window.stateService?.updateState) {
            const current = window.stateService.getState();
            window.stateService.updateState({
                agentCore: {
                    ...current.agentCore,
                    isConnected: true
                }
            });
        }

        if (window.agentCoreService) {
            window.agentCoreService.isConnected = true;
            window.agentCoreService.enableComponent = async () => {
                throw new Error('Simulated gateway enable failure');
            };
        }
    });

    await page.fill('#command-input-field', 'connect tools');
    await page.keyboard.press('Enter');

    // Expect explicit failure state + visible presenter feedback.
    await page.waitForFunction(() => {
        const state = window.stateService?.getState?.();
        return state?.agentCore?.gatewayStatus === 'error';
    }, null, { timeout: 30_000 });

    await expect(page.locator('#gateway-tools-indicator')).toHaveCount(1);
    await expect(page.locator('#gateway-tools-indicator')).toContainText(/error|failed/i);
    await expect(page.locator('#command-display-container')).toContainText(/error/i);
    await expect(page.locator('#status-gauge-gateway .gauge-value')).toContainText(/error/i);
});

