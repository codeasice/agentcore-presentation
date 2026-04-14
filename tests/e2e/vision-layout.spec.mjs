import { test, expect } from '@playwright/test';

async function navigateToVisionScene(page) {
    await page.goto('/');
    await page.waitForFunction(
        () => {
            const sm = window.sceneManager;
            if (!sm || typeof sm.goToScene !== 'function') return false;
            return sm.getCurrentScene?.()?.scene?.key === 'StartScene';
        },
        null,
        { timeout: 30_000 }
    );
    await page.keyboard.press('Space');
    await page.waitForFunction(
        () => window.sceneManager?.getCurrentScene?.()?.scene?.key === 'OpeningScene',
        null,
        { timeout: 30_000 }
    );
    await page.waitForTimeout(1000);
    await page.keyboard.press('Space');
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.sceneManager.goToScene('VisionScene'));
    await page.waitForFunction(
        () => window.sceneManager?.getCurrentScene?.()?.scene?.key === 'VisionScene',
        null,
        { timeout: 45_000 }
    );
    await page.waitForTimeout(3000);
}

function closeTo(actual, expected, tolerance = 3) {
    return Math.abs(actual - expected) <= tolerance;
}

test.describe('Story 12-4: VisionScene Layout Migration', () => {
    test.setTimeout(120_000);

    test('[P0] design-space properties exist on VisionScene', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToVisionScene(page);

        const props = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;

            return {
                fitScale: scene.fitScale,
                offsetX: scene.offsetX,
                offsetY: scene.offsetY,
                designWidth: scene.designWidth,
                designHeight: scene.designHeight,
                hasDesignToScreen: typeof scene.designToScreen === 'function',
                hasDesignScaleToScreen: typeof scene.designScaleToScreen === 'function',
                hasRepositionContent: typeof scene.repositionContent === 'function',
                deviceDesignX: scene._deviceDesignX,
                deviceDesignY: scene._deviceDesignY,
                diskDesignX: scene._diskDesignX,
                diskDesignY: scene._diskDesignY,
                dtsCenter: scene.designToScreen(960, 540)
            };
        });

        expect(props).not.toBeNull();
        expect(props.designWidth).toBe(1920);
        expect(props.designHeight).toBe(1080);
        expect(props.hasDesignToScreen).toBe(true);
        expect(props.hasDesignScaleToScreen).toBe(true);
        expect(props.hasRepositionContent).toBe(true);
        expect(props.deviceDesignX).toBe(960);
        expect(props.deviceDesignY).toBe(540);
        expect(props.fitScale).toBeCloseTo(1, 1);
        expect(closeTo(props.dtsCenter.x, 960, 2)).toBe(true);
        expect(closeTo(props.dtsCenter.y, 540, 2)).toBe(true);
    });

    test('[P0] device frame uses _designX/_designY/_designScale', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToVisionScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene || !scene.deviceFrame) return null;

            return {
                hasDesignX: scene.deviceFrame._designX !== undefined,
                hasDesignY: scene.deviceFrame._designY !== undefined,
                hasDesignScale: scene.deviceFrame._designScale !== undefined,
                designX: scene.deviceFrame._designX,
                designY: scene.deviceFrame._designY,
                x: scene.deviceFrame.x,
                y: scene.deviceFrame.y
            };
        });

        expect(result).not.toBeNull();
        expect(result.hasDesignX).toBe(true);
        expect(result.hasDesignY).toBe(true);
        expect(result.hasDesignScale).toBe(true);
        expect(result.designX).toBe(960);
        expect(result.designY).toBe(540);
    });

    test('[P0] gears have _designX/_designY/_designScale', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToVisionScene(page);

        const gears = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene || !scene.gears) return null;

            return scene.gears.map((g, i) => ({
                index: i,
                hasDesignX: g._designX !== undefined,
                hasDesignY: g._designY !== undefined,
                hasDesignScale: g._designScale !== undefined,
                designX: g._designX,
                designY: g._designY
            }));
        });

        expect(gears).not.toBeNull();
        expect(gears.length).toBeGreaterThanOrEqual(3);
        for (const gear of gears) {
            expect(gear.hasDesignX).toBe(true);
            expect(gear.hasDesignY).toBe(true);
            expect(gear.hasDesignScale).toBe(true);
        }
    });

    test('[P0] disks and viewfinder have design coords', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToVisionScene(page);

        const result = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;

            return {
                utopianDisk: {
                    hasDesignX: scene.utopianDisk?._designX !== undefined,
                    hasDesignScale: scene.utopianDisk?._designScale !== undefined
                },
                dystopianDisk: {
                    hasDesignX: scene.dystopianDisk?._designX !== undefined,
                    hasDesignScale: scene.dystopianDisk?._designScale !== undefined
                },
                viewfinder: {
                    hasDesignX: scene.viewfinderImage?._designX !== undefined,
                    hasDesignScale: scene.viewfinderImage?._designScale !== undefined
                },
                selectedImage: {
                    hasDesignX: scene.selectedImage?._designX !== undefined,
                    hasDesignScale: scene.selectedImage?._designScale !== undefined
                },
                lens: {
                    hasDesignX: scene.lensImage?._designX !== undefined,
                    hasDesignScale: scene.lensImage?._designScale !== undefined
                }
            };
        });

        expect(result).not.toBeNull();
        expect(result.utopianDisk.hasDesignX).toBe(true);
        expect(result.utopianDisk.hasDesignScale).toBe(true);
        expect(result.viewfinder.hasDesignX).toBe(true);
        expect(result.viewfinder.hasDesignScale).toBe(true);
        expect(result.selectedImage.hasDesignX).toBe(true);
        expect(result.lens.hasDesignX).toBe(true);
    });

    test('[P0] repositionContent updates positions after resize', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 });
        await navigateToVisionScene(page);

        const before = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            return {
                deviceX: scene.deviceFrame?.x,
                deviceY: scene.deviceFrame?.y,
                diskX: scene.diskX,
                diskY: scene.diskY
            };
        });

        await page.setViewportSize({ width: 1280, height: 720 });
        await page.waitForTimeout(500);

        const after = await page.evaluate(() => {
            const scene = window.sceneManager?.getCurrentScene?.();
            if (!scene) return null;
            return {
                deviceX: scene.deviceFrame?.x,
                deviceY: scene.deviceFrame?.y,
                diskX: scene.diskX,
                diskY: scene.diskY,
                fitScale: scene.fitScale
            };
        });

        expect(before).not.toBeNull();
        expect(after).not.toBeNull();
        expect(after.fitScale).toBeLessThan(1);
        expect(after.deviceX).not.toBe(before.deviceX);
        expect(after.deviceY).not.toBe(before.deviceY);
    });

    test('[P1] renders at multiple resolutions without errors', async ({ page }) => {
        const resolutions = [
            { width: 1920, height: 1080 },
            { width: 2560, height: 1440 },
            { width: 1280, height: 720 },
            { width: 1024, height: 768 }
        ];

        for (const res of resolutions) {
            await page.setViewportSize(res);
            await navigateToVisionScene(page);

            const state = await page.evaluate(() => {
                const scene = window.sceneManager?.getCurrentScene?.();
                if (!scene) return null;
                return {
                    key: scene.scene.key,
                    fitScale: scene.fitScale,
                    deviceFrameExists: !!scene.deviceFrame && !scene.deviceFrame.destroyed,
                    gearsCount: scene.gears?.length || 0,
                    bgExists: !!scene.bgImage && !scene.bgImage.destroyed,
                    errors: []
                };
            });

            expect(state).not.toBeNull();
            expect(state.key).toBe('VisionScene');
            expect(state.deviceFrameExists).toBe(true);
            expect(state.gearsCount).toBeGreaterThanOrEqual(3);
            expect(state.bgExists).toBe(true);
        }
    });
});
