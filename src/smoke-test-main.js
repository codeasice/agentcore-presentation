import Phaser from 'phaser';
import { SmokeTestScene } from './scenes/SmokeTestScene';

// Smoke Test configuration - standalone, separate from main game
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
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [
        SmokeTestScene
    ],
    audio: {
        disableWebAudio: false
    }
};

// Initialize smoke test app
class SmokeTestApp {
    constructor() {
        console.log('SmokeTestApp: Creating Phaser instance...');
        this.game = new Phaser.Game(config);
        console.log('SmokeTestApp: Phaser game created');

        // Hide loading message when game is ready
        this.game.events.once('ready', () => {
            const loadingDiv = document.querySelector('.loading');
            if (loadingDiv) {
                loadingDiv.style.display = 'none';
            }
        });

        console.log('Smoke Parameter Tester initialized');
    }
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new SmokeTestApp();
    });
} else {
    new SmokeTestApp();
}

export default SmokeTestApp;
