import { test, expect } from '@playwright/test';

/**
 * E2E Test: Agent Primer - Theatrical Animation Sequences
 * Story: 7-7-theatrical-animation-sequences
 *
 * Tests entrance animation sequence:
 * - Screen descent with mechanical motion
 * - Projector activation with beam fade-in
 * - Intact automaton appearance
 * - Saw blade cutting animation
 * - Automaton reveal (cross-section)
 * - Component highlight animations (0.5s timing)
 * - User input disabled during entrance, enabled after
 */

test.describe('Agent Primer - Theatrical Animation Sequences', () => {
    test.beforeEach(async ({ page }) => {
        // Navigate to the game
        await page.goto('http://localhost:3000');

        // Wait for game to initialize
        await page.waitForSelector('canvas', { timeout: 10000 });

        // Wait a bit for Phaser to fully initialize
        await page.waitForTimeout(1000);
    });

    test('should play entrance animation sequence automatically on scene load', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for scene to start
        await page.waitForTimeout(500);

        // Check that entrance animation is playing (input should be disabled)
        const isEntranceAnimationPlaying = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            return scene ? scene.isEntranceAnimationPlaying === true : false;
        });

        expect(isEntranceAnimationPlaying).toBe(true);
    });

    test('should disable user input during entrance animations', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        await page.waitForTimeout(500);

        // Check keyboard input is disabled
        const keyboardEnabled = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            return scene && scene.input && scene.input.keyboard ? scene.input.keyboard.enabled : true;
        });

        expect(keyboardEnabled).toBe(false);
    });

    test('should show intact automaton initially during entrance', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for projector activation and automaton appearance (estimate 6-7 seconds)
        await page.waitForTimeout(7000);

        // Check intact automaton is visible
        const intactVisible = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            if (!scene || !scene.automatonIntact) return false;
            return scene.automatonIntact.visible && scene.automatonIntact.alpha > 0;
        });

        expect(intactVisible).toBe(true);
    });

    test('should reveal cross-section after saw blade animation', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for full entrance sequence (screen 3.5s + projector 1s + automaton 1.5s + pause 2s + saw 6s + reveal 0.5s = ~15s)
        await page.waitForTimeout(16000);

        // Check cross-section is visible
        const crossSectionVisible = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            if (!scene || !scene.automatonCrossSection) return false;
            return scene.automatonCrossSection.visible && scene.automatonCrossSection.alpha > 0;
        });

        expect(crossSectionVisible).toBe(true);

        // Check intact automaton is hidden
        const intactHidden = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            if (!scene || !scene.automatonIntact) return false;
            return scene.automatonIntact.alpha === 0;
        });

        expect(intactHidden).toBe(true);
    });

    test('should enable user input after entrance completes', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for full entrance sequence
        await page.waitForTimeout(16000);

        // Check entrance animation complete
        const isEntranceComplete = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            return scene ? scene.isEntranceAnimationPlaying === false : false;
        });

        expect(isEntranceComplete).toBe(true);

        // Check keyboard input is re-enabled
        const keyboardEnabled = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            return scene && scene.input && scene.input.keyboard ? scene.input.keyboard.enabled : false;
        });

        expect(keyboardEnabled).toBe(true);
    });

    test('should update StateService with entrance complete status', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for entrance to complete
        await page.waitForTimeout(16000);

        // Check StateService has entranceComplete flag
        const entranceCompleteState = await page.evaluate(() => {
            if (!window.stateService) return false;
            const state = window.stateService.getState();
            return state.agentPrimer && state.agentPrimer.entranceComplete === true;
        });

        expect(entranceCompleteState).toBe(true);
    });

    test('should emit entrance-complete event after animations finish', async ({ page }) => {
        // Set up event listener before starting scene
        const eventPromise = page.evaluate(() => {
            return new Promise((resolve) => {
                const game = window.game;
                if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                    const scene = game.scene.keys.AgentPrimerScene;
                    if (scene.scene && scene.scene.events) {
                        scene.scene.events.once('agentprimer:entrance-complete', (event) => {
                            resolve({
                                received: true,
                                type: event.type,
                                timestamp: event.timestamp
                            });
                        });
                    }
                }

                // Start scene
                game.scene.start('AgentPrimerScene');

                // Timeout after 20 seconds
                setTimeout(() => resolve({ received: false }), 20000);
            });
        });

        const result = await eventPromise;
        expect(result.received).toBe(true);
        expect(result.type).toBe('agentprimer:entrance-complete');
    });

    test('should allow component navigation after entrance completes', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for entrance to complete
        await page.waitForTimeout(16000);

        // Try to advance component with spacebar
        await page.keyboard.press('Space');
        await page.waitForTimeout(1000);

        // Check component index changed
        const componentIndex = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            return scene ? scene.currentComponentIndex : 0;
        });

        expect(componentIndex).toBe(1); // Should advance to component 1
    });

    test('should have component highlight animations with 0.5s timing', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for entrance to complete
        await page.waitForTimeout(16000);

        // Measure time for component highlight fade-in
        const fadeInDuration = await page.evaluate(() => {
            return new Promise((resolve) => {
                const game = window.game;
                const scene = game.scene.keys.AgentPrimerScene;

                if (!scene || !scene.componentGlows || !scene.componentGlows[1]) {
                    resolve(0);
                    return;
                }

                const startTime = Date.now();

                // Trigger component change
                scene.advanceComponent();

                // Check when glow alpha reaches target (0.7)
                const checkInterval = setInterval(() => {
                    const glow = scene.componentGlows[1];
                    if (glow && glow.alpha >= 0.65) { // Near target (accounting for tween)
                        clearInterval(checkInterval);
                        const duration = Date.now() - startTime;
                        resolve(duration);
                    }
                }, 50);

                // Timeout after 2 seconds
                setTimeout(() => {
                    clearInterval(checkInterval);
                    resolve(0);
                }, 2000);
            });
        });

        // Should be approximately 500ms (allow 100ms tolerance)
        expect(fadeInDuration).toBeGreaterThan(400);
        expect(fadeInDuration).toBeLessThan(700);
    });

    test('should load and play audio during entrance animations', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        await page.waitForTimeout(500);

        // Check audio assets are loaded
        const audioLoaded = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            if (!scene || !scene.cache || !scene.cache.audio) return false;

            const requiredSounds = [
                'screen-descent',
                'projector-start',
                'saw-blade-cut',
                'automaton-reveal'
            ];

            return requiredSounds.every(key => scene.cache.audio.exists(key));
        });

        expect(audioLoaded).toBe(true);
    });

    test('should handle scene reload gracefully', async ({ page }) => {
        // Navigate to Agent Primer scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.start('AgentPrimerScene');
            }
        });

        // Wait for partial entrance
        await page.waitForTimeout(5000);

        // Reload scene
        await page.evaluate(() => {
            const game = window.game;
            if (game && game.scene && game.scene.keys.AgentPrimerScene) {
                game.scene.stop('AgentPrimerScene');
                game.scene.start('AgentPrimerScene');
            }
        });

        await page.waitForTimeout(1000);

        // Check entrance animation restarted
        const isEntranceAnimationPlaying = await page.evaluate(() => {
            const game = window.game;
            const scene = game.scene.keys.AgentPrimerScene;
            return scene ? scene.isEntranceAnimationPlaying === true : false;
        });

        expect(isEntranceAnimationPlaying).toBe(true);
    });
});
