import Phaser from 'phaser';

/**
 * Smoke Test Scene
 * Interactive testing environment for smoke particle parameters
 */
export class SmokeTestScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SmokeTestScene' });
        this.smokeEmitter = null;
        this.smokeEmitter2 = null;
        this.controls = null;
        this.controls2 = null;
    }

    preload() {
        // Create smoke particle texture
        this.makeSmokeTexture();
    }

    makeSmokeTexture() {
        const graphics = this.add.graphics();
        graphics.fillStyle(0xFFFFFF, 1);
        graphics.fillCircle(16, 16, 16);
        graphics.generateTexture('smoke-particle', 32, 32);
        graphics.destroy();
    }

    create() {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // Set background
        this.cameras.main.setBackgroundColor('#1a1a1a');

        // Initial smoke config (left side)
        this.smokeConfig = {
            x: centerX - 300,
            y: centerY + 200,
            scale: 0.5,
            speed: 50,
            frequency: 50,
            lifespan: 2000,
            alphaStart: 0.8,
            alphaEnd: 0,
            tint: 0x666666,
            gravityY: -20,
            gravityX: 0,
            angleMin: 180,
            angleMax: 360
        };

        // Second smoke config (right side)
        this.smokeConfig2 = {
            x: centerX + 300,
            y: centerY + 200,
            scale: 0.5,
            speed: 50,
            frequency: 50,
            lifespan: 2000,
            alphaStart: 0.8,
            alphaEnd: 0,
            tint: 0x666666,
            gravityY: -20,
            gravityX: 0,
            angleMin: 180,
            angleMax: 360
        };

        // Create initial smoke emitters
        this.updateSmoke();
        this.updateSmoke2();

        // Create UI controls for both
        this.createControls();
        this.createControls2();

        // Instructions
        this.add.text(centerX, 50, 'Smoke Parameter Tester', {
            fontSize: 32,
            fontFamily: 'Courier New',
            color: '#FFD700',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(centerX, 90, 'Compare two configurations side by side', {
            fontSize: 16,
            fontFamily: 'Courier New',
            color: '#FFFFFF'
        }).setOrigin(0.5);

        this.add.text(centerX, 110, 'Standalone Development Tool - Not part of the game', {
            fontSize: 12,
            fontFamily: 'Courier New',
            color: '#888888'
        }).setOrigin(0.5);

        // Labels for left and right
        this.add.text(centerX - 300, centerY + 250, 'LEFT', {
            fontSize: 20,
            fontFamily: 'Courier New',
            color: '#FFD700',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(centerX + 300, centerY + 250, 'RIGHT', {
            fontSize: 20,
            fontFamily: 'Courier New',
            color: '#FFD700',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Active particle count displays
        this.leftParticleCount = this.add.text(centerX - 300, centerY + 280, 'Active: 0', {
            fontSize: 16,
            fontFamily: 'Courier New',
            color: '#FFD700'
        }).setOrigin(0.5);

        this.rightParticleCount = this.add.text(centerX + 300, centerY + 280, 'Active: 0', {
            fontSize: 16,
            fontFamily: 'Courier New',
            color: '#00FF00'
        }).setOrigin(0.5);
    }

    update() {
        // Update particle counts in real-time
        if (this.smokeEmitter && this.leftParticleCount) {
            const count = this.smokeEmitter.getAliveParticleCount();
            this.leftParticleCount.setText(`Active: ${count}`);
        }

        if (this.smokeEmitter2 && this.rightParticleCount) {
            const count = this.smokeEmitter2.getAliveParticleCount();
            this.rightParticleCount.setText(`Active: ${count}`);
        }
    }

    createControls() {
        const startX = 50;
        const startY = 150;
        const spacing = 35;
        let yPos = startY;

        // Create HTML controls overlay (LEFT)
        const container = document.createElement('div');
        container.id = 'smoke-test-controls';
        container.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 350px;
            background: rgba(26, 26, 26, 0.9);
            border: 2px solid #FFD700;
            padding: 20px;
            font-family: 'Courier New', monospace;
            color: #FFFFFF;
            z-index: 1000;
            max-height: 90vh;
            overflow-y: auto;
        `;

        // Add title for left panel
        const leftTitle = document.createElement('h3');
        leftTitle.textContent = 'LEFT CONFIG';
        leftTitle.style.cssText = 'color: #FFD700; margin-bottom: 15px; text-align: center;';
        container.appendChild(leftTitle);

        // Helper function to create slider
        const createSlider = (label, key, min, max, step, value) => {
            const div = document.createElement('div');
            div.style.marginBottom = '15px';

            const labelEl = document.createElement('label');
            labelEl.textContent = `${label}: `;
            labelEl.style.display = 'block';
            labelEl.style.marginBottom = '5px';
            labelEl.style.color = '#FFD700';

            const slider = document.createElement('input');
            slider.type = 'range';
            slider.min = min;
            slider.max = max;
            slider.step = step;
            slider.value = value;
            slider.style.width = '100%';

            const valueDisplay = document.createElement('span');
            valueDisplay.textContent = value;
            valueDisplay.style.marginLeft = '10px';
            valueDisplay.style.color = '#FFD700';
            valueDisplay.style.fontWeight = 'bold';

            slider.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                valueDisplay.textContent = val;
                this.smokeConfig[key] = val;
                // For angle changes, we need to recreate the emitter
                // For other properties, we can update dynamically if possible
                if (key === 'angleMin' || key === 'angleMax') {
                    this.updateSmoke();
                } else {
                    this.updateSmoke();
                }
            });

            div.appendChild(labelEl);
            div.appendChild(slider);
            div.appendChild(valueDisplay);

            return div;
        };

        // Helper function to create color picker
        const createColorPicker = (label, key, value) => {
            const div = document.createElement('div');
            div.style.marginBottom = '15px';

            const labelEl = document.createElement('label');
            labelEl.textContent = `${label}: `;
            labelEl.style.display = 'block';
            labelEl.style.marginBottom = '5px';
            labelEl.style.color = '#FFD700';

            const colorInput = document.createElement('input');
            colorInput.type = 'color';
            colorInput.value = `#${value.toString(16).padStart(6, '0')}`;
            colorInput.style.width = '100%';
            colorInput.style.height = '30px';

            colorInput.addEventListener('input', (e) => {
                const hex = e.target.value;
                const val = parseInt(hex.replace('#', ''), 16);
                this.smokeConfig[key] = val;
                this.updateSmoke();
            });

            div.appendChild(labelEl);
            div.appendChild(colorInput);

            return div;
        };

        // Add sliders
        container.appendChild(createSlider('Speed (px/sec)', 'speed', 0, 300, 1, this.smokeConfig.speed));
        container.appendChild(createSlider('Frequency (particles/sec)', 'frequency', 1, 200, 1, this.smokeConfig.frequency));
        container.appendChild(createSlider('Lifespan (ms)', 'lifespan', 500, 5000, 100, this.smokeConfig.lifespan));
        container.appendChild(createSlider('Scale', 'scale', 0.1, 2, 0.1, this.smokeConfig.scale));
        container.appendChild(createSlider('Alpha Start', 'alphaStart', 0, 1, 0.1, this.smokeConfig.alphaStart));
        container.appendChild(createSlider('Alpha End', 'alphaEnd', 0, 1, 0.1, this.smokeConfig.alphaEnd));
        container.appendChild(createSlider('Gravity Y', 'gravityY', -100, 100, 1, this.smokeConfig.gravityY));
        container.appendChild(createSlider('Wind (gravityX)', 'gravityX', -100, 100, 1, this.smokeConfig.gravityX));
        container.appendChild(createSlider('Angle Min (degrees)', 'angleMin', 0, 360, 1, this.smokeConfig.angleMin));
        container.appendChild(createSlider('Angle Max (degrees)', 'angleMax', 0, 360, 1, this.smokeConfig.angleMax));

        // Color picker
        container.appendChild(createColorPicker('Tint Color', 'tint', this.smokeConfig.tint));

        // Position controls
        const posDiv = document.createElement('div');
        posDiv.style.marginTop = '20px';
        posDiv.style.paddingTop = '20px';
        posDiv.style.borderTop = '1px solid #FFD700';

        const posLabel = document.createElement('label');
        posLabel.textContent = 'Emitter Position:';
        posLabel.style.display = 'block';
        posLabel.style.marginBottom = '10px';
        posLabel.style.color = '#FFD700';

        const xSlider = document.createElement('input');
        xSlider.type = 'range';
        xSlider.min = 0;
        xSlider.max = this.cameras.main.width;
        xSlider.step = 10;
        xSlider.value = this.smokeConfig.x;
        xSlider.style.width = '100%';
        xSlider.style.marginBottom = '5px';

        const ySlider = document.createElement('input');
        ySlider.type = 'range';
        ySlider.min = 0;
        ySlider.max = this.cameras.main.height;
        ySlider.step = 10;
        ySlider.value = this.smokeConfig.y;
        ySlider.style.width = '100%';

        xSlider.addEventListener('input', (e) => {
            this.smokeConfig.x = parseInt(e.target.value);
            if (this.smokeEmitter) {
                this.smokeEmitter.setPosition(this.smokeConfig.x, this.smokeConfig.y);
            }
            if (this.emitterIndicator) {
                this.emitterIndicator.setPosition(this.smokeConfig.x, this.smokeConfig.y);
            }
        });

        ySlider.addEventListener('input', (e) => {
            this.smokeConfig.y = parseInt(e.target.value);
            if (this.smokeEmitter) {
                this.smokeEmitter.setPosition(this.smokeConfig.x, this.smokeConfig.y);
            }
            if (this.emitterIndicator) {
                this.emitterIndicator.setPosition(this.smokeConfig.x, this.smokeConfig.y);
            }
        });

        posDiv.appendChild(posLabel);
        posDiv.appendChild(document.createTextNode('X: '));
        posDiv.appendChild(xSlider);
        posDiv.appendChild(document.createTextNode('Y: '));
        posDiv.appendChild(ySlider);

        container.appendChild(posDiv);

        // Copy config button
        const copyButton = document.createElement('button');
        copyButton.textContent = 'Copy JSON Config';
        copyButton.style.cssText = `
            width: 100%;
            padding: 10px;
            margin-top: 20px;
            background: #2a2a2a;
            color: #FFD700;
            border: 2px solid #FFD700;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            font-size: 14px;
        `;
        copyButton.addEventListener('click', () => {
            const config = {
                enabled: true,
                scale: this.smokeConfig.scale,
                speed: this.smokeConfig.speed,
                frequency: this.smokeConfig.frequency,
                lifespan: this.smokeConfig.lifespan,
                alpha: {
                    start: this.smokeConfig.alphaStart,
                    end: this.smokeConfig.alphaEnd
                },
                tint: this.smokeConfig.tint,
                depth: 1
            };
            navigator.clipboard.writeText(JSON.stringify(config, null, 2));
            copyButton.textContent = 'Copied!';
            setTimeout(() => {
                copyButton.textContent = 'Copy JSON Config';
            }, 2000);
        });
        container.appendChild(copyButton);

        document.body.appendChild(container);
        this.controls = container;
    }

    createControls2() {
        // Create HTML controls overlay (RIGHT)
        const container = document.createElement('div');
        container.id = 'smoke-test-controls-2';
        container.style.cssText = `
            position: absolute;
            top: 0;
            right: 0;
            width: 350px;
            background: rgba(26, 26, 26, 0.9);
            border: 2px solid #00FF00;
            padding: 20px;
            font-family: 'Courier New', monospace;
            color: #FFFFFF;
            z-index: 1000;
            max-height: 90vh;
            overflow-y: auto;
        `;

        // Add title for right panel
        const rightTitle = document.createElement('h3');
        rightTitle.textContent = 'RIGHT CONFIG';
        rightTitle.style.cssText = 'color: #00FF00; margin-bottom: 15px; text-align: center;';
        container.appendChild(rightTitle);

        // Helper function to create slider
        const createSlider = (label, key, min, max, step, value) => {
            const div = document.createElement('div');
            div.style.marginBottom = '15px';

            const labelEl = document.createElement('label');
            labelEl.textContent = `${label}: `;
            labelEl.style.display = 'block';
            labelEl.style.marginBottom = '5px';
            labelEl.style.color = '#00FF00';

            const slider = document.createElement('input');
            slider.type = 'range';
            slider.min = min;
            slider.max = max;
            slider.step = step;
            slider.value = value;
            slider.style.width = '100%';

            const valueDisplay = document.createElement('span');
            valueDisplay.textContent = value;
            valueDisplay.style.marginLeft = '10px';
            valueDisplay.style.color = '#00FF00';
            valueDisplay.style.fontWeight = 'bold';

            slider.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                valueDisplay.textContent = val;
                this.smokeConfig2[key] = val;
                this.updateSmoke2();
            });

            div.appendChild(labelEl);
            div.appendChild(slider);
            div.appendChild(valueDisplay);

            return div;
        };

        // Helper function to create color picker
        const createColorPicker = (label, key, value) => {
            const div = document.createElement('div');
            div.style.marginBottom = '15px';

            const labelEl = document.createElement('label');
            labelEl.textContent = `${label}: `;
            labelEl.style.display = 'block';
            labelEl.style.marginBottom = '5px';
            labelEl.style.color = '#00FF00';

            const colorInput = document.createElement('input');
            colorInput.type = 'color';
            colorInput.value = `#${value.toString(16).padStart(6, '0')}`;
            colorInput.style.width = '100%';
            colorInput.style.height = '30px';

            colorInput.addEventListener('input', (e) => {
                const hex = e.target.value;
                const val = parseInt(hex.replace('#', ''), 16);
                this.smokeConfig2[key] = val;
                this.updateSmoke2();
            });

            div.appendChild(labelEl);
            div.appendChild(colorInput);

            return div;
        };

        // Add sliders
        container.appendChild(createSlider('Speed (px/sec)', 'speed', 0, 300, 1, this.smokeConfig2.speed));
        container.appendChild(createSlider('Frequency (particles/sec)', 'frequency', 1, 200, 1, this.smokeConfig2.frequency));
        container.appendChild(createSlider('Lifespan (ms)', 'lifespan', 500, 5000, 100, this.smokeConfig2.lifespan));
        container.appendChild(createSlider('Scale', 'scale', 0.1, 2, 0.1, this.smokeConfig2.scale));
        container.appendChild(createSlider('Alpha Start', 'alphaStart', 0, 1, 0.1, this.smokeConfig2.alphaStart));
        container.appendChild(createSlider('Alpha End', 'alphaEnd', 0, 1, 0.1, this.smokeConfig2.alphaEnd));
        container.appendChild(createSlider('Gravity Y', 'gravityY', -100, 100, 1, this.smokeConfig2.gravityY));
        container.appendChild(createSlider('Wind (gravityX)', 'gravityX', -100, 100, 1, this.smokeConfig2.gravityX));
        container.appendChild(createSlider('Angle Min (degrees)', 'angleMin', 0, 360, 1, this.smokeConfig2.angleMin));
        container.appendChild(createSlider('Angle Max (degrees)', 'angleMax', 0, 360, 1, this.smokeConfig2.angleMax));

        // Color picker
        container.appendChild(createColorPicker('Tint Color', 'tint', this.smokeConfig2.tint));

        // Position controls
        const posDiv = document.createElement('div');
        posDiv.style.marginTop = '20px';
        posDiv.style.paddingTop = '20px';
        posDiv.style.borderTop = '1px solid #00FF00';

        const posLabel = document.createElement('label');
        posLabel.textContent = 'Emitter Position:';
        posLabel.style.display = 'block';
        posLabel.style.marginBottom = '10px';
        posLabel.style.color = '#00FF00';

        const xSlider = document.createElement('input');
        xSlider.type = 'range';
        xSlider.min = 0;
        xSlider.max = this.cameras.main.width;
        xSlider.step = 10;
        xSlider.value = this.smokeConfig2.x;
        xSlider.style.width = '100%';
        xSlider.style.marginBottom = '5px';

        const ySlider = document.createElement('input');
        ySlider.type = 'range';
        ySlider.min = 0;
        ySlider.max = this.cameras.main.height;
        ySlider.step = 10;
        ySlider.value = this.smokeConfig2.y;
        ySlider.style.width = '100%';

        xSlider.addEventListener('input', (e) => {
            this.smokeConfig2.x = parseInt(e.target.value);
            if (this.smokeEmitter2) {
                this.smokeEmitter2.setPosition(this.smokeConfig2.x, this.smokeConfig2.y);
            }
            if (this.emitterIndicator2) {
                this.emitterIndicator2.setPosition(this.smokeConfig2.x, this.smokeConfig2.y);
            }
        });

        ySlider.addEventListener('input', (e) => {
            this.smokeConfig2.y = parseInt(e.target.value);
            if (this.smokeEmitter2) {
                this.smokeEmitter2.setPosition(this.smokeConfig2.x, this.smokeConfig2.y);
            }
            if (this.emitterIndicator2) {
                this.emitterIndicator2.setPosition(this.smokeConfig2.x, this.smokeConfig2.y);
            }
        });

        posDiv.appendChild(posLabel);
        posDiv.appendChild(document.createTextNode('X: '));
        posDiv.appendChild(xSlider);
        posDiv.appendChild(document.createTextNode('Y: '));
        posDiv.appendChild(ySlider);

        container.appendChild(posDiv);

        // Copy config button
        const copyButton = document.createElement('button');
        copyButton.textContent = 'Copy JSON Config';
        copyButton.style.cssText = `
            width: 100%;
            padding: 10px;
            margin-top: 20px;
            background: #2a2a2a;
            color: #00FF00;
            border: 2px solid #00FF00;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            font-size: 14px;
        `;
        copyButton.addEventListener('click', () => {
            const config = {
                enabled: true,
                scale: this.smokeConfig2.scale,
                speed: this.smokeConfig2.speed,
                frequency: this.smokeConfig2.frequency,
                lifespan: this.smokeConfig2.lifespan,
                alpha: {
                    start: this.smokeConfig2.alphaStart,
                    end: this.smokeConfig2.alphaEnd
                },
                tint: this.smokeConfig2.tint,
                depth: 1
            };
            navigator.clipboard.writeText(JSON.stringify(config, null, 2));
            copyButton.textContent = 'Copied!';
            setTimeout(() => {
                copyButton.textContent = 'Copy JSON Config';
            }, 2000);
        });
        container.appendChild(copyButton);

        document.body.appendChild(container);
        this.controls2 = container;
    }

    updateSmoke() {
        // Destroy existing emitter
        if (this.smokeEmitter) {
            this.smokeEmitter.destroy();
        }

        // Create new emitter with current config
        this.smokeEmitter = this.add.particles(
            this.smokeConfig.x,
            this.smokeConfig.y,
            'smoke-particle',
            {
                speed: {
                    min: this.smokeConfig.speed,
                    max: this.smokeConfig.speed * 1.5
                },
                scale: {
                    start: this.smokeConfig.scale,
                    end: this.smokeConfig.scale * 2
                },
                alpha: {
                    start: this.smokeConfig.alphaStart,
                    end: this.smokeConfig.alphaEnd
                },
                lifespan: this.smokeConfig.lifespan,
                frequency: this.smokeConfig.frequency,
                tint: this.smokeConfig.tint,
                angle: {
                    min: this.smokeConfig.angleMin,
                    max: this.smokeConfig.angleMax
                },
                gravityY: this.smokeConfig.gravityY,
                gravityX: this.smokeConfig.gravityX,
                blendMode: 'SCREEN',
                emitting: true
            }
        );

        // Draw emitter position indicator
        if (this.emitterIndicator) {
            this.emitterIndicator.destroy();
        }
        this.emitterIndicator = this.add.circle(
            this.smokeConfig.x,
            this.smokeConfig.y,
            5,
            0xFFD700
        );
        this.emitterIndicator.setDepth(100);
    }

    updateSmoke2() {
        // Destroy existing emitter
        if (this.smokeEmitter2) {
            this.smokeEmitter2.destroy();
        }

        // Create new emitter with current config
        this.smokeEmitter2 = this.add.particles(
            this.smokeConfig2.x,
            this.smokeConfig2.y,
            'smoke-particle',
            {
                speed: {
                    min: this.smokeConfig2.speed,
                    max: this.smokeConfig2.speed * 1.5
                },
                scale: {
                    start: this.smokeConfig2.scale,
                    end: this.smokeConfig2.scale * 2
                },
                alpha: {
                    start: this.smokeConfig2.alphaStart,
                    end: this.smokeConfig2.alphaEnd
                },
                lifespan: this.smokeConfig2.lifespan,
                frequency: this.smokeConfig2.frequency,
                tint: this.smokeConfig2.tint,
                angle: {
                    min: this.smokeConfig2.angleMin,
                    max: this.smokeConfig2.angleMax
                },
                gravityY: this.smokeConfig2.gravityY,
                gravityX: this.smokeConfig2.gravityX,
                blendMode: 'SCREEN',
                emitting: true
            }
        );

        // Draw emitter position indicator
        if (this.emitterIndicator2) {
            this.emitterIndicator2.destroy();
        }
        this.emitterIndicator2 = this.add.circle(
            this.smokeConfig2.x,
            this.smokeConfig2.y,
            5,
            0x00FF00
        );
        this.emitterIndicator2.setDepth(100);
    }

    shutdown() {
        // Clean up HTML controls
        if (this.controls && this.controls.parentNode) {
            this.controls.parentNode.removeChild(this.controls);
        }

        if (this.controls2 && this.controls2.parentNode) {
            this.controls2.parentNode.removeChild(this.controls2);
        }

        // Clean up emitters
        if (this.smokeEmitter) {
            this.smokeEmitter.destroy();
        }

        if (this.smokeEmitter2) {
            this.smokeEmitter2.destroy();
        }

        if (this.emitterIndicator) {
            this.emitterIndicator.destroy();
        }

        if (this.emitterIndicator2) {
            this.emitterIndicator2.destroy();
        }
    }
}
