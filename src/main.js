import Phaser from 'phaser';
import { render, h } from 'preact';
import { UIShell } from './ui/preact/UIShell';
import { uiBridge } from './bridge/UIBridge';
import { analyticsService } from './services/AnalyticsService';
import { StartScene } from './scenes/0-StartScene';
import { OpeningScene } from './scenes/1-OpeningScene';
import { AboutScene } from './scenes/2-AboutScene';
import { VisionScene } from './scenes/4-VisionScene';
import { AgentPrimerScene } from './scenes/3-AgentPrimerScene';
import { AgentCoreOverviewScene } from './scenes/5-AgentCoreOverviewScene';
import { WorkshopScene } from './scenes/6-WorkshopScene';
import { WorldScene } from './scenes/7-WorldScene';
import { ConclusionScene } from './scenes/8-ConclusionScene';
import { ScenePickerScene } from './scenes/ScenePickerScene';
import { SceneManager } from './managers/SceneManager';
import { ConfigManager } from './managers/ConfigManager';
import { GameControlBridge } from './bridge/GameControlBridge';
import { NarrationService } from './services/NarrationService';
import { PracticeNarrationProvider } from './services/PracticeNarrationProvider';
import { AuthService } from './services/AuthService';

// Game configuration
const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: 'game-container',
    backgroundColor: '#1a1a1a',
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    dom: {
        createContainer: true
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [
        StartScene,
        ScenePickerScene,
        OpeningScene,
        AboutScene,
        VisionScene,
        AgentPrimerScene,
        AgentCoreOverviewScene,
        WorkshopScene,
        WorldScene,
        ConclusionScene
    ],
    audio: {
        disableWebAudio: false
    }
};

// Initialize game
class Game {
    constructor() {
        console.log('Game: Initializing...');

        this.authService = new AuthService();
        window.authService = this.authService;

        this.configManager = new ConfigManager();
        window.configManager = this.configManager;

        this._boot();
    }

    async _boot() {
        try {
            await this.authService.init();
        } catch (err) {
            console.warn('Auth init failed (continuing with game):', err);
        }

        if (this.authService.mode === 'cognito' && !this.authService.isAuthenticated()) {
            this._showLoginOverlay();
            return;
        }

        await this._preloadAndStart();
    }

    async _preloadAndStart() {
        const configKeys = [
            '1-opening', '2-about', '3-agent-primer', '4-vision',
            '5-agentcore-overview', '6-workshop', '7-world', '8-conclusion'
        ];

        console.log('Preloading scene configs...');
        await Promise.all(
            configKeys.map(key =>
                this.configManager.loadConfig(key).catch(error => {
                    console.warn(`Failed to preload ${key} config:`, error);
                    return null;
                })
            )
        );
        console.log('All scene configs preloaded');
        this.startGame();
    }

    _showLoginOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'auth-login-overlay';
        overlay.style.cssText = `
            position:fixed; inset:0; z-index:99999;
            display:flex; align-items:center; justify-content:center;
            background:radial-gradient(ellipse at center, #2a1f0e 0%, #0d0a04 100%);
            font-family:Georgia,serif; color:#B8860B;
        `;

        const inputStyle = `
            width:100%; padding:12px 16px; border:2px solid #B8860B; border-radius:8px;
            background:#1a1408; color:#FFD700; font-size:16px; font-family:Georgia,serif;
            outline:none; box-sizing:border-box;
        `.trim();
        const btnPrimary = `
            width:100%; padding:12px 28px; border:2px solid #B8860B; border-radius:8px;
            background:#2a1f0e; color:#FFD700; font-size:16px; font-family:Georgia,serif;
            cursor:pointer; transition:background 0.2s;
        `.trim();
        const btnGoogle = `
            display:inline-flex; align-items:center; justify-content:center; gap:10px;
            width:100%; padding:12px 28px; border:2px solid #555; border-radius:8px;
            background:#1a1408; color:#8B7355; font-size:14px; font-family:Georgia,serif;
            cursor:pointer; transition:background 0.2s, border-color 0.2s;
        `.trim();
        const googleSvg = `<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

        const showPasswordless = this.authService.passwordlessEnabled;

        const container = document.createElement('div');
        container.style.cssText = 'text-align:center; max-width:420px; padding:40px;';

        let otpSession = null;
        let otpEmail = null;

        const renderEmailScreen = () => {
            container.innerHTML = `
                <h1 style="font-size:28px; margin-bottom:8px; color:#FFD700;">AgentCore Demo</h1>
                <p style="font-size:14px; color:#8B7355; margin-bottom:28px;">Sign in to begin the interactive presentation</p>
                ${showPasswordless ? `
                    <input id="auth-email" type="email" placeholder="Enter your email" style="${inputStyle}" />
                    <div id="auth-error" style="color:#f87171; font-size:13px; min-height:20px; margin:8px 0;"></div>
                    <button id="auth-send-code" style="${btnPrimary}">Send Code</button>
                    <div style="display:flex; align-items:center; gap:12px; margin:20px 0;">
                        <hr style="flex:1; border:none; border-top:1px solid #555;"/>
                        <span style="color:#8B7355; font-size:12px;">or</span>
                        <hr style="flex:1; border:none; border-top:1px solid #555;"/>
                    </div>
                ` : ''}
                <button id="auth-google-btn" style="${btnGoogle}">${googleSvg} Sign in with Google</button>
                <p style="font-size:11px; color:#cc3333; margin-top:8px; text-align:center;">Google sign-in requires the user to be added to a test group</p>
            `;

            container.querySelector('#auth-google-btn').addEventListener('click', () => {
                this.authService.loginAsync();
            });

            if (showPasswordless) {
                const emailInput = container.querySelector('#auth-email');
                const sendBtn = container.querySelector('#auth-send-code');
                const errorEl = container.querySelector('#auth-error');

                emailInput.focus();

                const doSend = async () => {
                    const email = emailInput.value.trim();
                    if (!email) { errorEl.textContent = 'Please enter your email.'; return; }
                    errorEl.textContent = '';
                    sendBtn.disabled = true;
                    sendBtn.textContent = 'Sending...';
                    try {
                        const result = await this.authService.initiateOtp(email);
                        otpSession = result.session;
                        otpEmail = email;
                        renderCodeScreen();
                    } catch (err) {
                        errorEl.textContent = err.message || 'Failed to send code.';
                        sendBtn.disabled = false;
                        sendBtn.textContent = 'Send Code';
                    }
                };

                sendBtn.addEventListener('click', doSend);
                emailInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSend(); });
            }
        };

        const renderCodeScreen = () => {
            container.innerHTML = `
                <h1 style="font-size:28px; margin-bottom:8px; color:#FFD700;">Check your email</h1>
                <p style="font-size:14px; color:#8B7355; margin-bottom:28px;">We sent a code to <strong style="color:#FFD700;">${otpEmail}</strong></p>
                <input id="auth-code" type="text" inputmode="numeric" maxlength="8" placeholder="00000000"
                    style="${inputStyle} text-align:center; font-size:28px; letter-spacing:6px;" />
                <div id="auth-error" style="color:#f87171; font-size:13px; min-height:20px; margin:8px 0;"></div>
                <button id="auth-verify" style="${btnPrimary}">Verify</button>
                <button id="auth-back" style="
                    background:none; border:none; color:#8B7355; font-size:13px;
                    font-family:Georgia,serif; cursor:pointer; margin-top:16px; padding:8px;
                ">&#8592; Back</button>
            `;

            const codeInput = container.querySelector('#auth-code');
            const verifyBtn = container.querySelector('#auth-verify');
            const errorEl = container.querySelector('#auth-error');
            const backBtn = container.querySelector('#auth-back');

            codeInput.focus();

            const doVerify = async () => {
                const code = codeInput.value.trim();
                if (code.length < 6) { errorEl.textContent = 'Enter the full code.'; return; }
                errorEl.textContent = '';
                verifyBtn.disabled = true;
                verifyBtn.textContent = 'Verifying...';
                try {
                    await this.authService.verifyOtp(otpEmail, otpSession, code);
                    overlay.remove();
                    this._preloadAndStart();
                } catch (err) {
                    errorEl.textContent = 'Invalid code. Please try again.';
                    codeInput.value = '';
                    codeInput.focus();
                    verifyBtn.disabled = false;
                    verifyBtn.textContent = 'Verify';
                }
            };

            verifyBtn.addEventListener('click', doVerify);
            codeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doVerify(); });
            backBtn.addEventListener('click', () => renderEmailScreen());
        };

        renderEmailScreen();
        overlay.appendChild(container);
        document.body.appendChild(overlay);
    }

    startGame() {
        console.log('Game: Creating Phaser game instance...');
        this.game = new Phaser.Game(config);
        console.log('Game: Phaser game created');

        // Hide loading message when game is ready
        this.game.events.once('ready', () => {
            const loadingDiv = document.querySelector('.loading');
            if (loadingDiv) {
                loadingDiv.style.display = 'none';
            }
        });

        this.sceneManager = new SceneManager(this.game);

        // Story 2.4: Create GameControlBridge (singleton)
        this.gameControlBridge = new GameControlBridge(this.game);

        // Optional narration service (off by default, enable with ?narrate=true or N key)
        this.narrationService = new NarrationService();

        const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        this.practiceNarrationProvider = new PracticeNarrationProvider(backendUrl);

        // Make managers globally accessible
        window.gameInstance = this;
        window.game = this; // For testing
        window.phaserGame = this.game; // Phaser.Game instance for E2E tests
        window.sceneManager = this.sceneManager;
        window.gameControlBridge = this.gameControlBridge; // Story 2.4: Make bridge accessible
        window.narrationService = this.narrationService;
        window.practiceNarrationProvider = this.practiceNarrationProvider;

        // Make performance monitoring helpers globally accessible
        import('./utils/PerformanceMonitor.js').then(module => {
            window.enablePerformanceMonitoringOnAllScenes = module.enablePerformanceMonitoringOnAllScenes;
            window.getCurrentScenePerformance = module.getCurrentScenePerformance;
            console.log('Performance monitoring helpers loaded. Use:');
            console.log('  enablePerformanceMonitoringOnAllScenes(true) - Enable FPS monitoring');
            console.log('  getCurrentScenePerformance() - Get current scene FPS report');
        });

        // Mount Preact UI layer alongside the Phaser canvas
        const uiRoot = document.getElementById('ui-root');
        if (uiRoot) {
            render(h(UIShell, null), uiRoot);
        }

        console.log('AgentCore Presentation initialized');
        console.log('Game: Active scenes:', this.game.scene.getScenes(true).map(s => s.scene.key));
    }
}

// Initialize analytics
analyticsService.init();
window.analytics = analyticsService;

// Capture unhandled JS errors
window.addEventListener('error', (event) => {
    analyticsService.captureError(event.message, event.filename, {
        line: event.lineno,
        col: event.colno,
    });
});

window.addEventListener('unhandledrejection', (event) => {
    analyticsService.captureError(
        event.reason?.message || String(event.reason),
        'unhandledrejection'
    );
});

// Start game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new Game();
    });
} else {
    new Game();
}

export default Game;

