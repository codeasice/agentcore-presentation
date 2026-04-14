import { BaseScene } from './BaseScene';
import { handleError } from '../utils/errorHandler.js';

export function resolveSceneElementScale(configScale, worldScale, defaultScale = 1) {
    const base = configScale !== undefined ? configScale : defaultScale;
    const ws = worldScale !== undefined ? worldScale : 1;
    return base * ws;
}

export function resolveSceneElementDepth(configDepth, defaultDepth = 1) {
    return configDepth !== undefined ? configDepth : defaultDepth;
}

function isFiniteNumber(n) {
    return typeof n === 'number' && Number.isFinite(n);
}

function parsePoint(point, fallback) {
    if (Array.isArray(point) && point.length >= 2 && isFiniteNumber(point[0]) && isFiniteNumber(point[1])) {
        return { x: point[0], y: point[1] };
    }
    if (point && isFiniteNumber(point.x) && isFiniteNumber(point.y)) {
        return { x: point.x, y: point.y };
    }
    return fallback;
}

function normalize2D(x, y) {
    const len = Math.hypot(x, y);
    if (!len) return { x: 0, y: 0 };
    return { x: x / len, y: y / len };
}

function computeWorldPosOnPath(pathData, t) {
    const { start, end, perpOffset } = pathData;
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const along = { x: start.x + dx * t, y: start.y + dy * t };
    // Perpendicular unit vector
    const perp = normalize2D(-dy, dx);
    return {
        x: along.x + perp.x * (perpOffset || 0),
        y: along.y + perp.y * (perpOffset || 0)
    };
}

function hasValidPathConfig(cfg, worldWidth, worldHeight) {
    const path = cfg?.path;
    if (!path) return false;
    const start = parsePoint(path.start, null);
    const end = parsePoint(path.end, null);
    if (!start || !end) return false;
    // Allow identical points (will just not move), but at least be numeric.
    return isFiniteNumber(start.x) && isFiniteNumber(start.y) && isFiniteNumber(end.x) && isFiniteNumber(end.y) &&
        isFiniteNumber(worldWidth) && isFiniteNumber(worldHeight);
}

function pickScaleValue(scaleConfig, phaserMath) {
    // Supported formats:
    // - number: fixed
    // - [min, max]: random in range
    // - { min, max }: random in range
    if (Array.isArray(scaleConfig) && scaleConfig.length >= 2 && isFiniteNumber(scaleConfig[0]) && isFiniteNumber(scaleConfig[1])) {
        const min = Math.min(scaleConfig[0], scaleConfig[1]);
        const max = Math.max(scaleConfig[0], scaleConfig[1]);
        return phaserMath.FloatBetween(min, max);
    }
    if (scaleConfig && typeof scaleConfig === 'object' && isFiniteNumber(scaleConfig.min) && isFiniteNumber(scaleConfig.max)) {
        const min = Math.min(scaleConfig.min, scaleConfig.max);
        const max = Math.max(scaleConfig.min, scaleConfig.max);
        return phaserMath.FloatBetween(min, max);
    }
    if (isFiniteNumber(scaleConfig)) return scaleConfig;
    return undefined;
}

/**
 * Intro Scene
 * Beautiful animated intro with steampunk city and AgentCore balloon
 */
export class OpeningScene extends BaseScene {
    // Static flag to persist across scene restarts
    static presentationEverStarted = false;

    constructor(config = {}) {
        // Use provided sceneId or default to 'OpeningScene'
        const sceneId = config.sceneId || 'OpeningScene';
        super({ sceneId: sceneId });
        this.sceneConfig = null;
        this.configLoading = null;
        // World coordinate system - will be set based on background image size
        this.worldWidth = 1920; // Default, will be updated from actual image
        this.worldHeight = 1080; // Default, will be updated from actual image
        this.worldScale = 1; // Scale factor to convert world coords to screen coords
    }

    init(data) {
        // Ensure BaseScene initialization always runs (resets transition flag, restores state, wires StateService)
        super.init(data);

        // If this is a derived ConfigurableScene (non-intro), skip OpeningScene-specific config initialization.
        // ConfigurableScene.init() is responsible for loading its own config.
        if (this.configKey && this.configKey !== '1-opening') {
            this.fromStartScene = data?.fromStartScene || false;
            return;
        }

        // Use passed config data if available
        if (data && data.config) {
            this.sceneConfig = data.config;
        } else {
            // Try to get cached config first (synchronous)
            if (window.configManager) {
                const cachedConfig = window.configManager.configs['1-opening'] ||
                                    window.configManager.configs['OpeningScene'];
                if (cachedConfig) {
                    this.sceneConfig = cachedConfig;
                    console.log('OpeningScene: Using cached config from init()');
                } else {
                    // Start async load, but use default for now
                    // The config will be loaded in create() if not cached
                    this.sceneConfig = this.getDefaultConfig();
                    // Start async load in background
                    window.configManager.loadConfig('1-opening').then(loadedConfig => {
                        if (loadedConfig) {
                            this.sceneConfig = loadedConfig;
                            console.log('OpeningScene: Config loaded asynchronously after init()');
                        }
                    });
                }
            } else {
                this.sceneConfig = this.getDefaultConfig();
            }
        }

        // Store flag if coming from StartScene
        this.fromStartScene = data?.fromStartScene || false;
    }

    preload() {
        console.log('OpeningScene preload - starting with config:', this.sceneConfig?.sceneId);
        console.log('OpeningScene preload - configManager available:', !!window.configManager);

        // If this is a ConfigurableScene (has configKey), don't use OpeningScene's preload logic
        // ConfigurableScene will override preload() and handle its own config
        if (this.configKey && this.configKey !== '1-opening') {
            console.log(`OpeningScene preload - Detected ConfigurableScene (configKey: ${this.configKey}), skipping OpeningScene preload logic`);
            return; // Let ConfigurableScene handle it
        }

        // If sceneConfig is null, try to load it synchronously from cache
        if (!this.sceneConfig && window.configManager) {
            // Try to get cached config - check for configKey if this is a ConfigurableScene
            const configKey = this.configKey || this.scene.key?.toLowerCase();
            const cachedConfig = window.configManager.configs[configKey] ||
                                window.configManager.configs['1-opening'];
            if (cachedConfig) {
                this.sceneConfig = cachedConfig;
                console.log(`OpeningScene preload - Using cached config for ${configKey}`);
            } else {
                // Use default config if nothing is cached
                this.sceneConfig = this.getDefaultConfig();
                console.log('OpeningScene preload - Using default config (config not cached yet)');
            }
        } else if (!this.sceneConfig) {
            // No config at all, use default
            this.sceneConfig = this.getDefaultConfig();
            console.log('OpeningScene preload - Using default config (no configManager)');
        }

        console.log('Config background image path:', this.sceneConfig?.background?.image);

        // Add error handlers for asset loading
        this.load.on('filecomplete', (key, type, data) => {
            console.log(`Asset loaded: ${key} (${type})`);
            if (type === 'audio') {
                console.log(`Audio file loaded successfully: ${key}`);
            }
        });

        this.load.on('loaderror', (file) => {
            handleError(
                new Error(`Failed to load asset: ${file.key} from ${file.src}`),
                'OpeningScene.preload.loaderror',
                this
            );
            console.warn('Load error details:', file);
        });

        // Track all audio files being loaded
        this.load.on('fileprogress', (file, value) => {
            if (file.type === 'audio') {
                console.log(`Loading audio: ${file.key}, progress: ${(value * 100).toFixed(1)}%`);
            }
        });

        // Load assets based on config
        const bg = this.sceneConfig?.background || {};
        if (bg.image) {
            const imagePath = bg.image.startsWith('/') ? bg.image.slice(1) : bg.image;
            const textureKey = bg.textureKey || 'city-bg';
            console.log('Loading background image:', imagePath, 'as', textureKey);
            try {
                this.load.image(textureKey, imagePath);
            } catch (error) {
                handleError(error, `OpeningScene.preload.loadImage:${textureKey}`, this);
            }
        }

        // Load balloon assets
        if (this.sceneConfig?.balloon) {
            const balloon = this.sceneConfig.balloon;
            if (balloon.image) {
                const path = balloon.image.startsWith('/') ? balloon.image.slice(1) : balloon.image;
                const textureKey = balloon.textureKey || 'balloon';
                this.load.image(textureKey, path);
            }
            // Basket support removed (basket sprite no longer used)
            if (balloon.you && balloon.you.image) {
                const path = balloon.you.image.startsWith('/') ? balloon.you.image.slice(1) : balloon.you.image;
                const textureKey = balloon.you.textureKey || 'you-sprite';
                this.load.image(textureKey, path);
            }
            if (balloon.strings && balloon.strings.image) {
                const path = balloon.strings.image.startsWith('/') ? balloon.strings.image.slice(1) : balloon.strings.image;
                const textureKey = balloon.strings.textureKey || 'strings';
                this.load.image(textureKey, path);
            }
            // Load propeller image (support both old array format and new object format)
            const propellers = balloon.propellers;
            const propConfig = propellers?.items || propellers; // Support both formats
            if (propConfig && propConfig[0]) {
                const firstProp = propConfig[0];
                const path = firstProp.image.startsWith('/') ? firstProp.image.slice(1) : firstProp.image;
                const textureKey = propellers?.textureKey || 'propeller';
                console.log('Loading propeller image:', path, 'as', textureKey);
                this.load.image(textureKey, path);
            }
        }

        // Load title
        if (this.sceneConfig?.title) {
            // Title will be created as text, but could load image if needed
        }

        // Load city elements (generic: any key under cityElements)
        if (this.sceneConfig?.cityElements) {
            const elements = this.sceneConfig.cityElements;
            Object.entries(elements).forEach(([elementKey, element]) => {
                if (!element || !element.spritesheet) return;
                const path = element.spritesheet.startsWith('/') ? element.spritesheet.slice(1) : element.spritesheet;
                const textureKey = element.textureKey || elementKey;
                const frameWidth = element.frameWidth || 64;
                const frameHeight = element.frameHeight || 64;
                this.load.spritesheet(textureKey, path, {
                    frameWidth: frameWidth,
                    frameHeight: frameHeight
                });
            });
        }

        // Load details
        if (this.sceneConfig?.details) {
            if (this.sceneConfig.details.codestockBillboard && this.sceneConfig.details.codestockBillboard.image) {
                const path = this.sceneConfig.details.codestockBillboard.image.startsWith('/')
                    ? this.sceneConfig.details.codestockBillboard.image.slice(1)
                    : this.sceneConfig.details.codestockBillboard.image;
                const textureKey = this.sceneConfig.details.codestockBillboard.textureKey || 'codestock-billboard';
                this.load.image(textureKey, path);
            }

            // Optional occluders: lampposts
            if (this.sceneConfig.details.lampposts && this.sceneConfig.details.lampposts.image) {
                const path = this.sceneConfig.details.lampposts.image.startsWith('/')
                    ? this.sceneConfig.details.lampposts.image.slice(1)
                    : this.sceneConfig.details.lampposts.image;
                const textureKey = this.sceneConfig.details.lampposts.textureKey || 'lamppost';
                this.load.image(textureKey, path);
            }
        }

        // Load foreground layers (e.g. city-foreground.png)
        const foregroundLayers = this.sceneConfig?.foregroundLayers || this.sceneConfig?.foreground?.layers || [];
        if (Array.isArray(foregroundLayers)) {
            foregroundLayers.forEach((layer, idx) => {
                if (!layer?.image) return;
                const path = layer.image.startsWith('/') ? layer.image.slice(1) : layer.image;
                const textureKey = layer.textureKey || `foreground-${idx}`;
                this.load.image(textureKey, path);
            });
        }

        // Load audio
        // Support both old format (string) and new format (object)
        if (bg.music) {
            const musicConfig = typeof bg.music === 'string' ? { file: bg.music, key: 'intro-music' } : bg.music;
            const musicPath = musicConfig.file.startsWith('/') ? musicConfig.file.slice(1) : musicConfig.file;
            const musicKey = musicConfig.key || 'intro-music';
            console.log('Loading music:', musicPath, 'as', musicKey);
            this.load.audio(musicKey, musicPath);
        }
        if (bg.ambient) {
            const ambientConfig = typeof bg.ambient === 'string' ? { file: bg.ambient, key: 'city-ambient' } : bg.ambient;
            const ambientPath = ambientConfig.file.startsWith('/') ? ambientConfig.file.slice(1) : ambientConfig.file;
            const ambientKey = ambientConfig.key || 'city-ambient';
            console.log('Loading ambient:', ambientPath, 'as', ambientKey);
            console.log('Ambient file exists check - config says:', ambientConfig.file);

            // Add specific error handler for ambient BEFORE loading
            const ambientErrorHandler = (file) => {
                if (file.key === ambientKey) {
                    handleError(
                        new Error(`Failed to load ${ambientKey} from ${ambientPath}`),
                        'OpeningScene.preload.ambient',
                        this
                    );
                    console.warn('Requested path:', file.src);
                    console.warn('Expected path:', ambientPath);
                    console.warn('File object:', file);
                }
            };
            this.load.on('loaderror', ambientErrorHandler);

            // Add success handler
            const ambientSuccessHandler = (key, type) => {
                if (key === ambientKey && type === 'audio') {
                    console.log(`✅ ${ambientKey} audio loaded successfully`);
                    this.load.off('loaderror', ambientErrorHandler);
                }
            };
            this.load.on('filecomplete', ambientSuccessHandler);

            // Actually load the file
            try {
                this.load.audio(ambientKey, ambientPath);
                console.log(`Audio load request sent for ${ambientKey}`);
            } catch (error) {
                handleError(error, `OpeningScene.preload.loadAudio:${ambientKey}`, this);
            }
        } else {
            console.warn('No ambient file specified in config');
        }

        // Load propeller sounds (independent of sounds config)
        if (this.sceneConfig?.balloon && this.sceneConfig.balloon.propellers) {
            const propellers = this.sceneConfig.balloon.propellers;
            // Support both formats: array (old) or object with items (new)
            const propConfig = Array.isArray(propellers) ? propellers : (propellers?.items || []);
            console.log('Loading propeller sounds, propellers config:', propConfig);
            if (Array.isArray(propConfig) && propConfig.length > 0) {
                propConfig.forEach(prop => {
                    if (prop.sound) {
                        const propPath = prop.sound.startsWith('/') ? prop.sound.slice(1) : prop.sound;
                        const audioKey = `propeller-${prop.id}`;
                        console.log(`Loading propeller audio: key=${audioKey}, path=${propPath}`);
                        this.load.audio(audioKey, propPath);
                    } else {
                        console.warn(`Propeller ${prop.id} has no sound property in config`);
                    }
                });
            }
        } else {
            console.warn('No propellers found in sceneConfig.balloon during preload');
        }

        // Load other sounds
        if (this.sceneConfig?.sounds) {
            // Additional sounds can be loaded here from config
        }

        // Create smoke particle texture (simple circle)
        this.makeSmokeTexture();
    }

    /**
     * Create a simple smoke particle texture
     */
    makeSmokeTexture() {
        // Create a graphics object to draw the smoke particle
        const graphics = this.add.graphics();

        // Texture will be 32x32, so center is at (16, 16)
        const textureSize = 32;
        const centerX = textureSize / 2;
        const centerY = textureSize / 2;
        const radius = 16;

        // Draw a soft circle for smoke, centered in the texture
        // Slightly lighter gray to make smoke read a bit whiter while keeping tints visible.
        graphics.fillStyle(0xa8a8a8, 1);
        graphics.fillCircle(centerX, centerY, radius);

        // Generate texture from graphics
        graphics.generateTexture('smoke-particle', textureSize, textureSize);
        graphics.destroy();
    }

    /**
     * Create smoke particle emitter at a specific position (generic method)
     */
    createSmokeEmitterAt(x, y, smokeConfig, depth = null) {
        console.log(`🔍 createSmokeEmitterAt called at (${x}, ${y})`);
        console.log(`🔍 smoke-particle texture exists:`, this.textures.exists('smoke-particle'));

        const emitterX = x + (smokeConfig.offsetX !== undefined ? smokeConfig.offsetX : 0);
        const emitterY = y + (smokeConfig.offsetY !== undefined ? smokeConfig.offsetY : 0);
        const emitterDepth = depth !== null ? depth : (smokeConfig.depth !== undefined ? smokeConfig.depth : 10);

        console.log(`🔍 Creating particles at (${emitterX}, ${emitterY}) with depth ${emitterDepth}`);
        console.log(`🔍 Particle config:`, {
            speed: smokeConfig.speed,
            scale: smokeConfig.scale,
            alpha: smokeConfig.alpha,
            lifespan: smokeConfig.lifespan,
            frequency: smokeConfig.frequency,
            angleMin: smokeConfig.angleMin,
            angleMax: smokeConfig.angleMax,
            gravityY: smokeConfig.gravityY,
            gravityX: smokeConfig.gravityX,
            wind: smokeConfig.wind
        });

        // Create particle emitter
        // Handle scale - support both single value and start/end object
        let scaleStart, scaleEnd;
        if (smokeConfig.scale !== undefined) {
            if (typeof smokeConfig.scale === 'object' && smokeConfig.scale.start !== undefined) {
                // Scale object with start/end
                scaleStart = smokeConfig.scale.start;
                scaleEnd = smokeConfig.scale.end !== undefined ? smokeConfig.scale.end : scaleStart * 2;
            } else {
                // Single scale value (backward compatible)
                scaleStart = smokeConfig.scale;
                scaleEnd = scaleStart * 2;
            }
        } else {
            // Default values
            scaleStart = 0.5;
            scaleEnd = 1.0;
        }

        // Handle angle range - normalize if min > max (wrap-around case)
        let angleMin = smokeConfig.angleMin !== undefined ? smokeConfig.angleMin : 180;
        let angleMax = smokeConfig.angleMax !== undefined ? smokeConfig.angleMax : 360;

        // Normalize angles to 0-360 range
        angleMin = ((angleMin % 360) + 360) % 360;
        angleMax = ((angleMax % 360) + 360) % 360;

        // If min > max, it's a wrap-around range (e.g., 360 to 90 = 0 to 90)
        // Phaser expects min <= max, so we'll use the smaller range
        if (angleMin > angleMax) {
            // This is a wrap-around case - Phaser doesn't handle this well
            // We'll swap to make it work, but it won't be the full wrap-around range
            console.warn(`⚠️ Angle wrap-around detected (${angleMin} to ${angleMax}). Phaser requires min <= max. Using range 0 to ${angleMax}.`);
            angleMin = 0;
        }

        const finalAngleMin = angleMin;
        const finalAngleMax = angleMax;
        const finalGravityY = smokeConfig.gravityY !== undefined ? smokeConfig.gravityY : -20;
        const finalGravityX = smokeConfig.gravityX !== undefined ? smokeConfig.gravityX : (smokeConfig.wind !== undefined ? smokeConfig.wind : 0);
        const finalSpeed = smokeConfig.speed !== undefined ? smokeConfig.speed : 50;

        console.log(`🔍 Final particle config:`);
        console.log(`   Angle: ${finalAngleMin} to ${finalAngleMax} degrees`);
        console.log(`   Speed: ${finalSpeed} (min: ${finalSpeed}, max: ${finalSpeed * 1.5})`);
        console.log(`   GravityY: ${finalGravityY} (negative = up, positive = down)`);
        console.log(`   GravityX: ${finalGravityX} (negative = left, positive = right)`);
        console.log(`   ⚠️ NOTE: Strong gravityY will override angle direction!`);

        // Normalize blend mode (support string names from JSON)
        let blendMode = smokeConfig.blendMode;
        if (typeof blendMode === 'string') {
            const key = blendMode.toUpperCase();
            const map = {
                NORMAL: Phaser.BlendModes.NORMAL,
                SCREEN: Phaser.BlendModes.SCREEN,
                ADD: Phaser.BlendModes.ADD,
                MULTIPLY: Phaser.BlendModes.MULTIPLY,
                MULTIPLE: Phaser.BlendModes.MULTIPLY // common typo
            };
            blendMode = map[key] ?? Phaser.BlendModes.SCREEN;
        } else if (typeof blendMode !== 'number') {
            blendMode = Phaser.BlendModes.SCREEN;
        }

        const particles = this.add.particles(emitterX, emitterY, 'smoke-particle', {
            speed: { min: finalSpeed, max: finalSpeed * 1.5 },
            scale: { start: scaleStart, end: scaleEnd },
            alpha: { start: smokeConfig.alpha?.start !== undefined ? smokeConfig.alpha.start : 0.8, end: smokeConfig.alpha?.end !== undefined ? smokeConfig.alpha.end : 0 },
            lifespan: smokeConfig.lifespan !== undefined ? smokeConfig.lifespan : 2000,
            frequency: smokeConfig.frequency !== undefined ? smokeConfig.frequency : 50,
            tint: smokeConfig.tint !== undefined ? smokeConfig.tint : 0x666666,
            angle: { min: finalAngleMin, max: finalAngleMax },
            gravityY: finalGravityY, // Vertical gravity (negative = upward)
            gravityX: finalGravityX, // Wind effect (horizontal push) - supports both "wind" and "gravityX"
            blendMode,
            emitting: true
        });

        particles.setDepth(emitterDepth);
        console.log(`🔍 Particles created, emitting: ${particles.emitting}, alive count: ${particles.getAliveParticleCount()}`);
        return particles;
    }

    /**
     * Create smoke particle emitter for a propeller
     */
    createSmokeEmitter(propellerSprite, smokeConfig, index) {
        const depth = smokeConfig.depth !== undefined ? smokeConfig.depth : 10;

        // Use generic method
        const particles = this.createSmokeEmitterAt(propellerSprite.x, propellerSprite.y, smokeConfig, depth);

        // Store reference for updating position
        if (!this.smokeEmitters) {
            this.smokeEmitters = [];
        }
        // Calculate world position (will be updated when balloon moves)
        const worldX = (propellerSprite.x - this.cameras.main.centerX) / this.worldScale + this.worldWidth / 2;
        const worldY = (propellerSprite.y - this.cameras.main.centerY) / this.worldScale + this.worldHeight / 2;
        this.smokeEmitters.push({
            emitter: particles,
            propeller: propellerSprite,
            worldX: worldX,
            worldY: worldY,
            offsetX: smokeConfig.offsetX !== undefined ? smokeConfig.offsetX : 0,
            offsetY: smokeConfig.offsetY !== undefined ? smokeConfig.offsetY : 0,
            index: index
        });

        console.log(`✅ Created smoke emitter for propeller ${index}`);
    }

    /**
     * Create background smoke emitters
     */
    createBackgroundSmoke() {
        console.log('🔍 createBackgroundSmoke() called');
        const bg = this.sceneConfig.background || {};
        console.log('🔍 Background config:', bg);
        console.log('🔍 bg.smoke:', bg.smoke);
        console.log('🔍 bg.smoke?.enabled:', bg.smoke?.enabled);
        if (bg.smoke && bg.smoke.enabled) {
            const smokeConfig = bg.smoke;
            console.log('🔍 Smoke config enabled, creating particles...');

            // Support multiple smoke sources (array) or single source (object with x/y)
            const smokeSources = Array.isArray(smokeConfig.sources) ? smokeConfig.sources :
                                (smokeConfig.x !== undefined || smokeConfig.y !== undefined ? [smokeConfig] : []);

            if (!this.backgroundSmokeEmitters) {
                this.backgroundSmokeEmitters = [];
            }

            if (smokeSources.length === 0) {
                // Default: center of world
                const worldX = this.worldWidth / 2;
                const worldY = this.worldHeight / 2;
                const screenPos = this.worldToScreen(worldX, worldY);
                console.log(`Creating smoke at world (${worldX}, ${worldY}) -> screen (${screenPos.x}, ${screenPos.y}), worldScale: ${this.worldScale}`);
                const particles = this.createSmokeEmitterAt(screenPos.x, screenPos.y, smokeConfig);
                this.backgroundSmokeEmitters.push({ emitter: particles, worldX, worldY });
                console.log('✅ Created background smoke emitter at center');
            } else {
                // Create smoke at each configured position (treat as world coordinates)
                smokeSources.forEach((source, index) => {
                    const worldX = source.x !== undefined ? source.x : this.worldWidth / 2;
                    const worldY = source.y !== undefined ? source.y : this.worldHeight / 2;
                    const screenPos = this.worldToScreen(worldX, worldY);
                    console.log(`Creating smoke ${index} at world (${worldX}, ${worldY}) -> screen (${screenPos.x}, ${screenPos.y}), worldScale: ${this.worldScale}`);

                    // Check if source has its own complete config (has 'enabled' or multiple properties)
                    // If source has 'enabled' or looks like a complete config, use it independently
                    // Otherwise, merge with base config for backward compatibility
                    let sourceConfig;
                    if (source.enabled !== undefined || Object.keys(source).length > 3) {
                        // Source has complete config - use it independently
                        sourceConfig = { ...source };
                        // Remove x/y from config (they're used for position only)
                        delete sourceConfig.x;
                        delete sourceConfig.y;
                        console.log(`🔍 Source ${index} has independent config`);
                    } else {
                        // Source only has overrides - merge with base config
                        sourceConfig = {
                            ...smokeConfig,
                            ...source,
                            // Don't override x/y in the merged config
                            x: undefined,
                            y: undefined
                        };
                        console.log(`🔍 Source ${index} merged with base config`);
                    }

                    const particles = this.createSmokeEmitterAt(screenPos.x, screenPos.y, sourceConfig);
                    this.backgroundSmokeEmitters.push({ emitter: particles, worldX, worldY });
                    console.log(`✅ Created background smoke emitter ${index} at world (${worldX}, ${worldY})`);
                });
            }
        }
    }

    async create() {
        console.log('OpeningScene create - starting');
        console.log('Loader progress:', this.load.progress);
        console.log('Loader isLoading:', this.load.isLoading());
        console.log('Audio cache keys before setup:', this.cache.audio.getKeys());

        // Set background color early (for areas not covered by image)
        const bg = this.sceneConfig?.background || {};
        const bgColor = bg.color || '#000000';
        this.cameras.main.setBackgroundColor(bgColor);
        console.log(`OpeningScene: Set background color to ${bgColor}`);

        // Check if ambient was supposed to load
        if (bg.ambient) {
            // Support both old format (string) and new format (object)
            const ambientConfig = typeof bg.ambient === 'string' ? { file: bg.ambient, key: 'city-ambient' } : bg.ambient;
            const ambientPath = ambientConfig.file.startsWith('/') ? ambientConfig.file.slice(1) : ambientConfig.file;
            const ambientKey = ambientConfig.key || 'city-ambient';
            console.log('Expected ambient path:', ambientPath);
            console.log('Ambient in cache?', this.cache.audio.exists(ambientKey));
        }

        // Try to load config if not already loaded or if it doesn't have the new volume fields
        // But only for OpeningScene - ConfigurableScene should already have its config loaded
        const isConfigurableScene = this.configKey && this.configKey !== '1-opening';
        const needsConfigLoad = !isConfigurableScene &&
                               (!this.sceneConfig ||
                                !this.sceneConfig.background?.musicVolume ||
                                this.sceneConfig.sceneId === 'OpeningScene' ||
                                this.sceneConfig.sceneId === '1-opening');

        if (window.configManager && needsConfigLoad) {
            try {
                const loadedConfig = await window.configManager.loadConfig('1-opening');
                if (loadedConfig) {
                    this.sceneConfig = loadedConfig;
                    console.log('OpeningScene: Config loaded successfully');
                    console.log('Loaded config background:', JSON.stringify(this.sceneConfig.background, null, 2));
                }
            } catch (error) {
                console.warn('OpeningScene: Failed to load config, using defaults:', error);
            }
        } else if (isConfigurableScene) {
            console.log(`OpeningScene.create(): ConfigurableScene detected (configKey: ${this.configKey}), using existing sceneConfig`);
        }

        // Ensure config exists
        if (!this.sceneConfig) {
            this.sceneConfig = this.getDefaultConfig();
            console.log('Using default config');
        }

        // Debug: show what we have
        console.log('Final sceneConfig.background:', JSON.stringify(this.sceneConfig.background, null, 2));
        console.log('Final sceneConfig.balloon.propellers:', this.sceneConfig.balloon?.propellers);

        // Check if propeller audio needs to be loaded (in case config loaded after preload)
        if (this.sceneConfig.balloon?.propellers && !this.load.isLoading()) {
            let needsPropellerAudio = false;
            const propellers = this.sceneConfig.balloon.propellers;
            // Support both formats: array (old) or object with items (new)
            const propConfig = Array.isArray(propellers) ? propellers : (propellers?.items || []);
            if (Array.isArray(propConfig) && propConfig.length > 0) {
                propConfig.forEach(prop => {
                    if (prop.sound) {
                        const audioKey = `propeller-${prop.id}`;
                        if (!this.cache.audio.exists(audioKey)) {
                            needsPropellerAudio = true;
                            console.warn(`Propeller audio ${audioKey} missing from cache, but loader is done. Audio may not play.`);
                        }
                    }
                });
            }
        }

        // Wait a moment for any late-loading assets
        if (this.load.isLoading()) {
            console.log('Loader still active, waiting for completion...');
            this.load.once('complete', () => {
                console.log('Loader complete. Audio cache keys:', this.cache.audio.getKeys());
                // Double-check propeller audio after loader completes
                if (this.sceneConfig.balloon?.propellers) {
                    const propellers = this.sceneConfig.balloon.propellers;
                    const propConfig = propellers?.items || propellers;
                    if (Array.isArray(propConfig)) {
                        propConfig.forEach(prop => {
                            if (prop.sound) {
                                const audioKey = `propeller-${prop.id}`;
                                console.log(`After loader complete - propeller ${prop.id} audio exists: ${this.cache.audio.exists(audioKey)}`);
                            }
                        });
                    }
                }
                this.setupAudio();
            });
        }

        // Create parallax layers FIRST (sets worldScale)
        // Note: OpeningScene has its own background handling in createParallaxLayers()
        // DO NOT call this.setupBackground() as it would create a duplicate background
        this.createParallaxLayers();

        // Black overlay bars to hide content bleeding into letterbox/pillarbox areas
        this.createLetterboxOverlay();

        // Create background smoke if configured (needs worldScale to be set)
        this.createBackgroundSmoke();

        // Create city elements
        this.createCityElements();

        // Create balloon
        this.createBalloon();

        // Create title
        this.createTitle();

        // Create details
        this.createDetails();

        // Create foreground layers (for occlusion)
        this.createForegroundLayers();

        // Setup animations
        this.setupAnimations();

        // Setup audio (only if loader is done, otherwise it will be called in loader complete handler)
        if (!this.load.isLoading()) {
            this.setupAudio();
        } else {
            console.log('Loader still active, setupAudio will be called when loader completes');
        }

        // Setup controls (will show start button if needed)
        this.setupControls();

        // Create navigation menu (always shown, but may be hidden until presentation starts)
        if (this.presentationStarted) {
            this.createNavigationMenu();
        }

        // Create settings menu (always shown, includes sound and FPS toggles)
        this.createSettingsMenu();

        // Handle window resize to update background
        this.scale.on('resize', this.handleResize, this);

        // Initialize performance monitoring if enabled
        // Can be enabled via config or globally via window.enablePerformanceMonitoring
        const config = this.sceneConfig || {};
        const enableMonitoring = config.performance?.monitor || window.enablePerformanceMonitoring || false;
        const showOnScreen = config.performance?.showOnScreen || window.showPerformanceOnScreen || false;

        if (enableMonitoring) {
            this.initPerformanceMonitoring();
            if (showOnScreen && this.performanceMonitor) {
                this.performanceMonitor.enable(true);
            }
        }

        console.log('OpeningScene create - complete');
    }

    /**
     * Convert world coordinates to screen coordinates.
     *
     * Mathematically equivalent to ConfigurableScene.designToScreen() when
     * worldWidth/worldHeight match designWidth/designHeight (both 1920x1080).
     * Kept as a separate API because OpeningScene uses FIT-mode background
     * scaling (letterbox bars at non-16:9 ratios) and derives dimensions from
     * the actual background image, whereas ConfigurableScene uses fixed
     * design dimensions with COVER-mode backgrounds.
     *
     * See: Story 12-6 decision document for full analysis.
     */
    worldToScreen(worldX, worldY) {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        // Ensure worldScale is set (should be set by createParallaxLayers)
        const scale = this.worldScale || 1;
        const screenX = centerX + (worldX - this.worldWidth / 2) * scale;
        const screenY = centerY + (worldY - this.worldHeight / 2) * scale;
        return { x: screenX, y: screenY };
    }

    /**
     * Convert screen coordinates to world coordinates
     */
    screenToWorld(screenX, screenY) {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        const scale = this.worldScale || 1;
        const worldX = (screenX - centerX) / scale + this.worldWidth / 2;
        const worldY = (screenY - centerY) / scale + this.worldHeight / 2;
        return { x: worldX, y: worldY };
    }

    syncBalloonFromWorld() {
        if (!this.balloon || !this.balloonWorld) return;

        const balloonConfig = this.sceneConfig?.balloon || {};
        const screenPos = this.worldToScreen(this.balloonWorld.x, this.balloonWorld.y);
        this.balloon.setPosition(screenPos.x, screenPos.y);

        const balloonScale = resolveSceneElementScale(balloonConfig.scale, this.worldScale, 0.8);
        this.balloon.setScale(balloonScale);

        // Basket support removed (basket sprite no longer used)

        // You
        if (this.you) {
            const youConfig = balloonConfig.you || {};
            const offsetX = youConfig.offsetX !== undefined ? youConfig.offsetX : 0;
            const offsetY = youConfig.offsetY !== undefined ? youConfig.offsetY : 150;
            const youWorld = { x: this.balloonWorld.x + offsetX, y: this.balloonWorld.y + offsetY };
            const youScreen = this.worldToScreen(youWorld.x, youWorld.y);
            const youScale = resolveSceneElementScale(youConfig.scale, this.worldScale, 0.3);
            this.you.setPosition(youScreen.x, youScreen.y);
            this.you.setScale(youScale);
        }

        // Strings
        if (this.strings) {
            const stringsConfig = balloonConfig.strings || {};
            const offsetY = stringsConfig.offsetY !== undefined ? stringsConfig.offsetY : 50;
            const stringsWorld = { x: this.balloonWorld.x, y: this.balloonWorld.y + offsetY };
            const stringsScreen = this.worldToScreen(stringsWorld.x, stringsWorld.y);
            const stringsScale = resolveSceneElementScale(stringsConfig.scale, this.worldScale, 1.0);
            this.strings.setPosition(stringsScreen.x, stringsScreen.y);
            this.strings.setScale(stringsScale);
        }

        // Title (keep existing visual behavior but make it scale-stable)
        if (this.title) {
            this.title.x = screenPos.x;
            this.title.y = screenPos.y - 20 * (this.worldScale || 1);
        }

        // Propellers + smoke emitters
        const propellers = balloonConfig.propellers;
        const isArrayFormat = Array.isArray(propellers);
        const propConfig = isArrayFormat ? propellers : (propellers?.items || []);
        if (Array.isArray(propConfig) && propConfig.length > 0) {
            const defaultX = isArrayFormat ? -100 : (propellers?.defaultX !== undefined ? propellers.defaultX : -100);
            const defaultY = isArrayFormat ? 50 : (propellers?.defaultY !== undefined ? propellers.defaultY : 50);
            const defaultScale = isArrayFormat ? 1.0 : (propellers?.defaultScale !== undefined ? propellers.defaultScale : 1.0);

            if (this.propellerLeft && propConfig[0]) {
                const p = propConfig[0];
                const propWorld = {
                    x: this.balloonWorld.x + (p.x !== undefined ? p.x : defaultX),
                    y: this.balloonWorld.y + (p.y !== undefined ? p.y : defaultY)
                };
                const propScreen = this.worldToScreen(propWorld.x, propWorld.y);
                const propScale = resolveSceneElementScale(p.scale !== undefined ? p.scale : defaultScale, this.worldScale, defaultScale);
                this.propellerLeft.setPosition(propScreen.x, propScreen.y);
                this.propellerLeft.setScale(propScale);
            }

            if (this.propellerRight && propConfig[1]) {
                const p = propConfig[1];
                const propWorld = {
                    x: this.balloonWorld.x + (p.x !== undefined ? p.x : -defaultX),
                    y: this.balloonWorld.y + (p.y !== undefined ? p.y : defaultY)
                };
                const propScreen = this.worldToScreen(propWorld.x, propWorld.y);
                const propScale = resolveSceneElementScale(p.scale !== undefined ? p.scale : defaultScale, this.worldScale, defaultScale);
                this.propellerRight.setPosition(propScreen.x, propScreen.y);
                this.propellerRight.setScale(propScale);
            }
        }

        if (this.smokeEmitters) {
            this.smokeEmitters.forEach(smokeData => {
                if (smokeData.emitter && smokeData.propeller) {
                    smokeData.emitter.setPosition(
                        smokeData.propeller.x + (smokeData.offsetX || 0) * (this.worldScale || 1),
                        smokeData.propeller.y + (smokeData.offsetY || 0) * (this.worldScale || 1)
                    );
                }
            });
        }
    }

    handleResize(gameSize) {
        // Safety check: ensure camera exists
        if (!this.cameras || !this.cameras.main) {
            console.warn('OpeningScene.handleResize: Camera not available');
            return;
        }

        // Update background scale when window resizes
        if (this.bgLayer) {
            const centerX = this.cameras.main.centerX;
            const centerY = this.cameras.main.centerY;
            this.bgLayer.setPosition(centerX, centerY);

            const imgWidth = this.bgLayer.width;
            const imgHeight = this.bgLayer.height;
            const screenWidth = this.cameras.main.width;
            const screenHeight = this.cameras.main.height;

            // Update settings menu position if it exists
            if (this.settingsMenu) {
                const padding = 15;
                const buttonSize = 40;
                const menuWidth = this.settingsMenu.menuWidth || 200;
                const rightX = this.cameras.main.width - padding - buttonSize / 2;
                const topY = padding + buttonSize / 2;
                const menuHeight = this.settingsMenu.menuHeight || 100;
                // Menu container center is at menuX, so right edge is at menuX + menuWidth/2
                // Ensure right edge doesn't exceed screen: menuX + menuWidth/2 <= screenWidth - padding
                // Also ensure left edge doesn't go off screen: menuX - menuWidth/2 >= padding
                const maxMenuX = this.cameras.main.width - padding - menuWidth / 2; // Right edge constraint
                const minMenuX = padding + menuWidth / 2; // Left edge constraint
                const preferredMenuX = rightX - buttonSize / 2 - padding; // Preferred position (left of button)
                const menuX = Math.max(minMenuX, Math.min(maxMenuX, preferredMenuX));
                const menuY = topY + buttonSize / 2 + menuHeight / 2;

                if (this.settingsMenu.button) {
                    this.settingsMenu.button.setPosition(rightX, topY);
                }
                if (this.settingsMenu.icon) {
                    this.settingsMenu.icon.setPosition(rightX, topY);
                }
                if (this.settingsMenu.container) {
                    this.settingsMenu.container.setPosition(menuX, menuY);
                }

                // Update stored positions
                this.settingsMenu.menuX = menuX;
                this.settingsMenu.menuY = menuY;
            }

            // Legacy: Update old mute button position if it exists (for backward compatibility)
            if (this.muteButton) {
                const padding = 15;
                const buttonSize = 40;
                const x = padding + buttonSize / 2;
                const y = this.cameras.main.height - padding - buttonSize / 2;
                if (this.muteButton.bg) this.muteButton.bg.setPosition(x, y);
                if (this.muteButton.icon) this.muteButton.icon.setPosition(x, y);
            }

            // Use fit scale (maintain aspect ratio, may have letterboxing)
            const scaleX = screenWidth / imgWidth;
            const scaleY = screenHeight / imgHeight;
            const scale = Math.min(scaleX, scaleY); // Fit within screen

            this.bgLayer.setScale(scale);
            this.worldScale = scale;

            // Update all sprites/particles to new scale
            this.updateSpritesForResize();
        }

        this.updateLetterboxOverlay();
    }

    /**
     * Update sprite positions and scales when window resizes
     */
    updateSpritesForResize() {
        // Update balloon + attachments from world coordinates (resize/fullscreen safe)
        if (this.balloon && this.balloonWorld) {
            this.syncBalloonFromWorld();
        } else if (this.balloon) {
            // Backward compatibility: if world state not initialized, fall back to config
            const balloonConfig = this.sceneConfig.balloon || {};
            const worldX = balloonConfig.x || this.worldWidth / 2;
            const worldY = balloonConfig.y || 200;
            this.balloonWorld = { x: worldX, y: worldY };
            this.syncBalloonFromWorld();
        }

        // Update smoke emitters
        if (this.smokeEmitters) {
            this.smokeEmitters.forEach(({ emitter, worldX, worldY }) => {
                const screenPos = this.worldToScreen(worldX, worldY);
                emitter.setPosition(screenPos.x, screenPos.y);
            });
        }

        // Update background smoke
        const bg = this.sceneConfig.background || {};
        if (bg.smoke && bg.smoke.enabled && this.backgroundSmokeEmitters) {
            this.backgroundSmokeEmitters.forEach(({ emitter, worldX, worldY }) => {
                const screenPos = this.worldToScreen(worldX, worldY);
                emitter.setPosition(screenPos.x, screenPos.y);
            });
        }

        // Update city elements scales when worldScale changes
        this.updateCityElementsForResize();

        // Update details (world-anchored) when worldScale changes
        this.updateDetailsForResize();

        // Update foreground layers (world-anchored) when worldScale changes
        this.updateForegroundLayersForResize();
    }

    updateDetailsForResize() {
        const details = this.sceneConfig?.details || {};
        const billboard = details.codestockBillboard;
        if (this.billboard && billboard) {
            const worldX = billboard.x !== undefined ? billboard.x : 600;
            const worldY = billboard.y !== undefined ? billboard.y : 400;
            const screenPos = this.worldToScreen(worldX, worldY);
            this.billboard.setPosition(screenPos.x, screenPos.y);
            this.billboard.setScale(resolveSceneElementScale(billboard.scale, this.worldScale, 0.6));
            this.billboard.setDepth(resolveSceneElementDepth(billboard.depth, 2));
        }

        const lamppostsCfg = details.lampposts;
        if (this.lampposts && lamppostsCfg && Array.isArray(lamppostsCfg.items)) {
            const defaultScale = lamppostsCfg.scale !== undefined ? lamppostsCfg.scale : 1.0;
            const defaultDepth = lamppostsCfg.depth !== undefined ? lamppostsCfg.depth : 3;
            this.lampposts.children.entries.forEach((sprite, idx) => {
                const item = lamppostsCfg.items[idx] || {};
                const worldX = item.x !== undefined ? item.x : 0;
                const worldY = item.y !== undefined ? item.y : 0;
                const screenPos = this.worldToScreen(worldX, worldY);
                sprite.setPosition(screenPos.x, screenPos.y);
                sprite.setScale(resolveSceneElementScale(item.scale !== undefined ? item.scale : defaultScale, this.worldScale, defaultScale));
                sprite.setDepth(resolveSceneElementDepth(item.depth, defaultDepth));
                if (item.alpha !== undefined) sprite.setAlpha(item.alpha);
            });
        }
    }

    updateForegroundLayersForResize() {
        if (!Array.isArray(this.foregroundLayers) || this.foregroundLayers.length === 0) return;
        const layers = this.sceneConfig?.foregroundLayers || this.sceneConfig?.foreground?.layers || [];
        this.foregroundLayers.forEach((img, idx) => {
            const cfg = layers[idx] || {};
            const worldX = cfg.x !== undefined ? cfg.x : this.worldWidth / 2;
            const worldY = cfg.y !== undefined ? cfg.y : this.worldHeight / 2;
            const screenPos = this.worldToScreen(worldX, worldY);
            img.setPosition(screenPos.x, screenPos.y);
            img.setScale(resolveSceneElementScale(cfg.scale, this.worldScale, 1.0));
            img.setDepth(resolveSceneElementDepth(cfg.depth, 5));
            if (cfg.alpha !== undefined) img.setAlpha(cfg.alpha);
            if (cfg.originX !== undefined || cfg.originY !== undefined) {
                img.setOrigin(cfg.originX !== undefined ? cfg.originX : 0.5, cfg.originY !== undefined ? cfg.originY : 0.5);
            }
        });
    }

    updateCityElementsForResize() {
        const elements = this.sceneConfig?.cityElements || {};

        const defaultsByKey = {
            vehicles: { scale: 1.0, depth: 1 },
            people: { scale: 0.5, depth: 1 },
            clouds: { scale: 1.0, depth: 0.5 },
            robots: { scale: 0.6, depth: 1 }
        };

        const updateGroup = (group, cfg, defaultScale = 1, defaultDepth = 1) => {
            if (!group || !cfg) return;
            const d = resolveSceneElementDepth(cfg.depth, defaultDepth);
            group.children.entries.forEach(sprite => {
                const baseScale = isFiniteNumber(sprite.__baseScale)
                    ? sprite.__baseScale
                    : (pickScaleValue(cfg.scale, Phaser.Math) ?? defaultScale);
                sprite.setScale(resolveSceneElementScale(baseScale, this.worldScale, baseScale));
                sprite.setDepth(d);
                // If sprite has world-space tracking, recompute screen position
                if (sprite.__pathMotion && sprite.__pathData) {
                    const worldPos = computeWorldPosOnPath(sprite.__pathData, sprite.__pathMotion.t || 0);
                    const screenPos = this.worldToScreen(worldPos.x, worldPos.y);
                    sprite.setPosition(screenPos.x, screenPos.y);
                } else {
                    const motion = sprite.__worldMotion;
                    const worldY = sprite.__worldY;
                    if (motion && typeof motion.x === 'number' && typeof worldY === 'number') {
                        const screenPos = this.worldToScreen(motion.x, worldY);
                        sprite.setPosition(screenPos.x, screenPos.y);
                    }
                }
            });
        };

        // Generic: update any created groups
        if (this.cityElementGroups) {
            Object.entries(this.cityElementGroups).forEach(([key, group]) => {
                const cfg = elements[key];
                const defaults = defaultsByKey[key] || { scale: 1.0, depth: 1 };
                updateGroup(group, cfg, defaults.scale, defaults.depth);
            });
        } else {
            // Backward compat (should not happen once generic path is used everywhere)
            updateGroup(this.vehicles, elements.vehicles, 1.0, 1);
            updateGroup(this.people, elements.people, 0.5, 1);
            updateGroup(this.clouds, elements.clouds, 1.0, 0.5);
            updateGroup(this.robots, elements.robots, 0.6, 1);
        }
    }

    createParallaxLayers() {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        const bg = this.sceneConfig.background || {};
        const textureKey = bg.textureKey || 'city-bg';

        // Set background color (for areas not covered by image)
        const bgColor = this.sceneConfig?.background?.color || '#000000';
        this.cameras.main.setBackgroundColor(bgColor);

        // Background layer (slowest)
        if (this.textures.exists(textureKey)) {
            const texture = this.textures.get(textureKey);

            // Check if it's Phaser's missing texture placeholder
            const isPlaceholder = texture && (
                texture.key === '__MISSING' ||
                texture.source?.[0]?.key === '__MISSING' ||
                (texture.width === 32 && texture.height === 32 && texture.frameTotal === 1)
            );

            if (isPlaceholder) {
                console.warn(`OpeningScene: ${textureKey} is Phaser's missing texture placeholder, using black background only`);
                // Use default world dimensions if no image
                this.worldWidth = 1920;
                this.worldHeight = 1080;
                this.worldScale = 1;
            } else {
                // Double-check texture is valid before using (not __MISSING)
                if (!this.isTextureValid(textureKey)) {
                    console.warn(`OpeningScene: ${textureKey} failed validation (likely __MISSING), using black background only`);
                    this.worldWidth = 1920;
                    this.worldHeight = 1080;
                    this.worldScale = 1;
                } else {
                    // Use the image - it exists and appears to be valid
                    this.bgLayer = this.add.image(centerX, centerY, textureKey);

                    // Get image dimensions - this becomes our "world" size
                    const imgWidth = this.bgLayer.width;
                    const imgHeight = this.bgLayer.height;

                    // Set world dimensions based on actual image size
                    this.worldWidth = imgWidth;
                    this.worldHeight = imgHeight;

                    // Use camera dimensions (which now match viewport with RESIZE mode)
                    const screenWidth = this.cameras.main.width;
                    const screenHeight = this.cameras.main.height;

                    // Calculate scale to fit screen (maintain aspect ratio, may have letterboxing)
                    // This ensures everything scales together
                    const scaleX = screenWidth / imgWidth;
                    const scaleY = screenHeight / imgHeight;
                    const scale = Math.min(scaleX, scaleY); // Use smaller scale to fit within screen (no cropping)

                    this.bgLayer.setScale(scale);
                    this.bgLayer.setDepth(0);

                    // Store world scale for converting coordinates
                    this.worldScale = scale;

                    console.log(`World size: ${imgWidth}x${imgHeight}, Screen: ${screenWidth}x${screenHeight}, Scale: ${scale}`);
                }
            }
        } else {
            // Fallback: solid color background if image not loaded
            console.warn(`OpeningScene: ${textureKey} texture not found, using black background only`);
            // Use default world dimensions if no image
            this.worldWidth = 1920;
            this.worldHeight = 1080;
            this.worldScale = 1;
        }
    }

    createLetterboxOverlay() {
        const OVERLAY_DEPTH = 500;
        const cam = this.cameras.main;
        const displayW = this.worldWidth * this.worldScale;
        const displayH = this.worldHeight * this.worldScale;
        const contentLeft = cam.centerX - displayW / 2;
        const contentRight = cam.centerX + displayW / 2;
        const contentTop = cam.centerY - displayH / 2;
        const contentBottom = cam.centerY + displayH / 2;

        const barColor = 0x202020;
        this._letterboxBars = {
            left:   this.add.rectangle(contentLeft / 2, cam.height / 2, Math.max(contentLeft, 0), cam.height, barColor).setOrigin(0.5).setDepth(OVERLAY_DEPTH),
            right:  this.add.rectangle((contentRight + cam.width) / 2, cam.height / 2, Math.max(cam.width - contentRight, 0), cam.height, barColor).setOrigin(0.5).setDepth(OVERLAY_DEPTH),
            top:    this.add.rectangle(cam.width / 2, contentTop / 2, cam.width, Math.max(contentTop, 0), barColor).setOrigin(0.5).setDepth(OVERLAY_DEPTH),
            bottom: this.add.rectangle(cam.width / 2, (contentBottom + cam.height) / 2, cam.width, Math.max(cam.height - contentBottom, 0), barColor).setOrigin(0.5).setDepth(OVERLAY_DEPTH),
        };

        const persisted = BaseScene.getPersistedLetterboxEnabled();
        const visible = persisted === null ? true : persisted;
        this.setLetterboxOverlayVisible(visible);
    }

    setLetterboxOverlayVisible(visible) {
        if (!this._letterboxBars) return;
        Object.values(this._letterboxBars).forEach(bar => bar.setVisible(visible));
    }

    updateLetterboxOverlay() {
        if (!this._letterboxBars) return;
        const cam = this.cameras.main;
        const displayW = this.worldWidth * this.worldScale;
        const displayH = this.worldHeight * this.worldScale;
        const contentLeft = cam.centerX - displayW / 2;
        const contentRight = cam.centerX + displayW / 2;
        const contentTop = cam.centerY - displayH / 2;
        const contentBottom = cam.centerY + displayH / 2;

        const { left, right, top, bottom } = this._letterboxBars;

        const leftW = Math.max(contentLeft, 0);
        left.setPosition(leftW / 2, cam.height / 2);
        left.setSize(leftW, cam.height);

        const rightW = Math.max(cam.width - contentRight, 0);
        right.setPosition(contentRight + rightW / 2, cam.height / 2);
        right.setSize(rightW, cam.height);

        const topH = Math.max(contentTop, 0);
        top.setPosition(cam.width / 2, topH / 2);
        top.setSize(cam.width, topH);

        const bottomH = Math.max(cam.height - contentBottom, 0);
        bottom.setPosition(cam.width / 2, contentBottom + bottomH / 2);
        bottom.setSize(cam.width, bottomH);
    }

    /**
     * Check if a texture is valid (not a placeholder)
     */
    isTextureValid(textureKey) {
        if (!this.textures.exists(textureKey)) {
            return false;
        }
        const texture = this.textures.get(textureKey);
        if (!texture) {
            return false;
        }

        // Check if it's Phaser's missing texture placeholder
        if (texture.key === '__MISSING' || texture.source?.[0]?.key === '__MISSING') {
            console.warn(`OpeningScene: Texture "${textureKey}" is __MISSING placeholder, skipping`);
            return false;
        }

        // Check if it's a 32x32 placeholder (Phaser's default missing texture size)
        // But be careful - some real images might be 32x32
        if (texture.width === 32 && texture.height === 32 && texture.frameTotal === 1) {
            // Could be a placeholder, check source
            const sourceKey = texture.source?.[0]?.key;
            if (sourceKey === '__MISSING' || !sourceKey) {
                console.warn(`OpeningScene: Texture "${textureKey}" appears to be a 32x32 placeholder, skipping`);
                return false;
            }
        }

        return true;
    }

    /**
     * Check if a spritesheet has valid frames
     */
    hasValidFrames(textureKey) {
        if (!this.textures.exists(textureKey)) {
            return false;
        }
        const texture = this.textures.get(textureKey);

        // First check if it's a missing texture placeholder
        if (texture && (texture.key === '__MISSING' || texture.source?.[0]?.key === '__MISSING')) {
            return false;
        }

        // Check if it's a spritesheet with frames
        if (texture && texture.frameTotal !== undefined) {
            return texture.frameTotal > 0;
        }
        // If not a spritesheet, check if it's a valid image (not 32x32 placeholder)
        return this.isTextureValid(textureKey);
    }

    createCityElements() {
        const elements = this.sceneConfig.cityElements || {};
        const buffer = this.worldWidth * 0.1;
        // Generic: any key under cityElements creates its own group
        this.cityElementGroups = {};

        const defaultsByKey = {
            vehicles: { scale: 1.0, depth: 1, frameCap: 3, defaultSpeed: [5000, 10000] },
            people: { scale: 0.5, depth: 1, frameCap: 3, defaultSpeed: [3000, 6000] },
            clouds: { scale: 1.0, depth: 0.5, frameCap: 2, defaultSpeed: [15000, 25000] },
            robots: { scale: 0.6, depth: 1, frameCap: 2, defaultSpeed: [4000, 8000] }
        };

        Object.entries(elements).forEach(([key, cfg]) => {
            if (!cfg) return;
            const textureKey = cfg.textureKey || key;
            if (!this.hasValidFrames(textureKey)) {
                console.warn(`OpeningScene: ${key} spritesheet "${textureKey}" has no valid frames, skipping`);
                return;
            }

            const texture = this.textures.get(textureKey);
            const maxFrame = Math.max(0, (texture?.frameTotal || 1) - 1);
            const defaults = defaultsByKey[key] || { scale: 1.0, depth: 1, frameCap: maxFrame, defaultSpeed: [5000, 10000] };
            const count = cfg.count || 1;

            const group = this.add.group();
            this.cityElementGroups[key] = group;
            // Backward-compat fields (other code may inspect these)
            if (key === 'vehicles') this.vehicles = group;
            if (key === 'people') this.people = group;
            if (key === 'clouds') this.clouds = group;
            if (key === 'robots') this.robots = group;

            const elementDepth = resolveSceneElementDepth(cfg.depth, defaults.depth);

            for (let i = 0; i < count; i++) {
                const cap = cfg.frameCap !== undefined ? cfg.frameCap : defaults.frameCap;
                const frame = Phaser.Math.Between(0, Math.min(maxFrame, cap));
                const baseScale = pickScaleValue(cfg.scale, Phaser.Math) ?? defaults.scale;
                const finalScale = resolveSceneElementScale(baseScale, this.worldScale, baseScale);

                if (hasValidPathConfig(cfg, this.worldWidth, this.worldHeight)) {
                    const path = cfg.path;
                    const start = parsePoint(path.start, { x: 0, y: 0 });
                    const end = parsePoint(path.end, { x: this.worldWidth, y: 0 });
                    const width = isFiniteNumber(path.width) ? path.width : 0;
                    const t0 = Math.random();
                    const perpOffset = width ? Phaser.Math.FloatBetween(-width, width) : 0;
                    const pathData = { start, end, width, perpOffset };
                    const worldPos = computeWorldPosOnPath(pathData, t0);
                    const screenPos = this.worldToScreen(worldPos.x, worldPos.y);

                    const sprite = this.add.sprite(screenPos.x, screenPos.y, textureKey, frame);
                    sprite.__pathData = pathData;
                    sprite.__pathMotion = {
                        t: t0,
                        dir: path?.yoyo === true ? (Math.random() < 0.5 ? 1 : -1) : 1
                    };
                    sprite.__baseScale = baseScale;
                    sprite.setDepth(elementDepth);
                    sprite.setScale(finalScale);
                    group.add(sprite);
                    continue;
                }

                const worldX = Phaser.Math.Between(-buffer, this.worldWidth + buffer);
                const yRange = cfg.yPositions || [this.worldHeight * 0.5, this.worldHeight * 0.5];
                const worldY = Phaser.Math.Between(...yRange);
                const screenPos = this.worldToScreen(worldX, worldY);
                const sprite = this.add.sprite(screenPos.x, screenPos.y, textureKey, frame);
                sprite.setDepth(elementDepth);
                sprite.__baseScale = baseScale;
                sprite.setScale(finalScale);
                sprite.__worldY = worldY;
                sprite.__worldMotion = {
                    x: worldX,
                    dir: cfg?.yoyo === true ? (Math.random() < 0.5 ? 1 : -1) : 1
                };
                group.add(sprite);
            }
        });
    }

    createBalloon() {
        const balloonConfig = this.sceneConfig.balloon || {};
        // Use world coordinates - convert to screen coordinates
        const worldX = balloonConfig.x !== undefined ? balloonConfig.x : this.worldWidth / 2;
        const worldY = balloonConfig.y !== undefined ? balloonConfig.y : 200;
        this.balloonWorld = { x: worldX, y: worldY };
        const screenPos = this.worldToScreen(worldX, worldY);
        const startX = screenPos.x;
        const startY = screenPos.y;
        const scale = resolveSceneElementScale(balloonConfig.scale, this.worldScale, 0.8);

        // Balloon
        const balloonTextureKey = balloonConfig.textureKey || 'balloon';
        const balloonDepth = balloonConfig.depth !== undefined ? balloonConfig.depth : 10;
        if (this.isTextureValid(balloonTextureKey)) {
            this.balloon = this.add.image(startX, startY, balloonTextureKey);
            this.balloon.setScale(scale);
            this.balloon.setDepth(balloonDepth);
        }

        // You
        if (balloonConfig.you) {
            const youTextureKey = balloonConfig.you.textureKey || 'you-sprite';
            const youDepth = balloonConfig.you.depth !== undefined ? balloonConfig.you.depth : 12;
            if (this.isTextureValid(youTextureKey)) {
                const youOffsetX = balloonConfig.you.offsetX !== undefined ? balloonConfig.you.offsetX : 0;
                const youOffsetY = balloonConfig.you.offsetY !== undefined ? balloonConfig.you.offsetY : 150;
                const youWorld = { x: this.balloonWorld.x + youOffsetX, y: this.balloonWorld.y + youOffsetY };
                const youScreen = this.worldToScreen(youWorld.x, youWorld.y);
                const youScale = resolveSceneElementScale(balloonConfig.you.scale, this.worldScale, 0.3);
                this.you = this.add.image(youScreen.x, youScreen.y, youTextureKey);
                this.you.setScale(youScale);
                this.you.setDepth(youDepth);
            }
        }

        // Strings
        if (balloonConfig.strings) {
            const stringsTextureKey = balloonConfig.strings.textureKey || 'strings';
            const stringsDepth = balloonConfig.strings.depth !== undefined ? balloonConfig.strings.depth : 9;
            if (this.isTextureValid(stringsTextureKey)) {
                const stringsOffsetY = balloonConfig.strings.offsetY !== undefined ? balloonConfig.strings.offsetY : 50;
                const stringsWorld = { x: this.balloonWorld.x, y: this.balloonWorld.y + stringsOffsetY };
                const stringsScreen = this.worldToScreen(stringsWorld.x, stringsWorld.y);
                const stringsScale = resolveSceneElementScale(balloonConfig.strings.scale, this.worldScale, 1.0);
                this.strings = this.add.image(stringsScreen.x, stringsScreen.y, stringsTextureKey);
                this.strings.setDepth(stringsDepth);
                this.strings.setScale(stringsScale);
            }
        }

        // Propellers
        const propellers = balloonConfig.propellers;
        if (propellers) {
            const propTextureKey = propellers.textureKey || 'propeller';
            const defaultX = propellers.defaultX !== undefined ? propellers.defaultX : -100;
            const defaultY = propellers.defaultY !== undefined ? propellers.defaultY : 50;
            const defaultScale = propellers.defaultScale !== undefined ? propellers.defaultScale : 1.0;
            const defaultDepth = propellers.defaultDepth !== undefined ? propellers.defaultDepth : 11;

            if (this.textures.exists(propTextureKey)) {
                console.log('Propeller texture found, creating propellers');
                const propConfig = propellers.items || propellers; // Support both formats
                console.log('Propeller config:', propConfig);
                this.smokeEmitters = [];

                if (Array.isArray(propConfig)) {
                    propConfig.forEach((prop, index) => {
                        const propWorldX = this.balloonWorld.x + (prop.x !== undefined ? prop.x : (index === 0 ? defaultX : -defaultX));
                        const propWorldY = this.balloonWorld.y + (prop.y !== undefined ? prop.y : defaultY);
                        const propScreen = this.worldToScreen(propWorldX, propWorldY);
                        const propScale = resolveSceneElementScale(prop.scale !== undefined ? prop.scale : defaultScale, this.worldScale, defaultScale);
                        const propDepth = prop.depth !== undefined ? prop.depth : defaultDepth;
                        console.log(`Creating propeller ${index} at world (${propWorldX}, ${propWorldY}) -> screen (${propScreen.x}, ${propScreen.y}) with scale ${propScale}`);
                        const propSprite = this.add.sprite(propScreen.x, propScreen.y, propTextureKey);
                        propSprite.setDepth(propDepth);
                        // Set origin to center for rotation
                        propSprite.setOrigin(0.5, 0.5);
                        // Apply scale
                        propSprite.setScale(propScale);
                        this[`propeller${index === 0 ? 'Left' : 'Right'}`] = propSprite;
                        console.log(`✅ Created propeller ${index === 0 ? 'Left' : 'Right'} with scale ${propScale}`);

                        // Create smoke emitter for this propeller if enabled
                        if (prop.smoke && prop.smoke.enabled) {
                            this.createSmokeEmitter(propSprite, prop.smoke, index);
                        }
                    });
                }
            } else {
                console.warn(`❌ Propeller texture ${propTextureKey} not found in cache. Available textures:`, this.textures.getTextureKeys());
            }
        }
    }

    createTitle() {
        const titleConfig = this.sceneConfig.title || {};
        const centerX = this.cameras.main.centerX;
        const titleY = (this.balloon?.y || this.cameras.main.centerY) - 20;
        const depth = resolveSceneElementDepth(titleConfig.depth, 13);

        if (titleConfig.text) {
            const style = titleConfig.style || {};
            this.title = this.add.text(centerX, titleY, titleConfig.text, {
                fontSize: style.fontSize || 72,
                fontFamily: style.fontFamily || 'Courier New',
                color: style.color || '#FFD700',
                stroke: style.stroke || '#8B4513',
                strokeThickness: style.strokeThickness || 4,
                fontStyle: 'bold'
            });
            this.title.setOrigin(0.5);
            this.title.setDepth(depth);
        } else {
            // Fallback title if config doesn't specify
            this.title = this.add.text(centerX, this.cameras.main.centerY, 'AgentCore', {
                fontSize: 72,
                fontFamily: 'Courier New',
                color: '#FFD700',
                stroke: '#8B4513',
                strokeThickness: 4,
                fontStyle: 'bold'
            });
            this.title.setOrigin(0.5);
            this.title.setDepth(depth);
        }
    }

    createDetails() {
        const details = this.sceneConfig.details || {};

        // Codestock billboard
        if (details.codestockBillboard && this.isTextureValid('codestock-billboard')) {
            const billboard = details.codestockBillboard;
            const worldX = billboard.x !== undefined ? billboard.x : 600;
            const worldY = billboard.y !== undefined ? billboard.y : 400;
            const screenPos = this.worldToScreen(worldX, worldY);
            this.billboard = this.add.image(
                screenPos.x,
                screenPos.y,
                'codestock-billboard'
            );
            this.billboard.setScale(resolveSceneElementScale(billboard.scale, this.worldScale, 0.6));
            this.billboard.setDepth(resolveSceneElementDepth(billboard.depth, 2));
        }

        // Lampposts (optional occluders)
        if (details.lampposts) {
            const cfg = details.lampposts;
            const textureKey = cfg.textureKey || 'lamppost';
            if (Array.isArray(cfg.items) && cfg.items.length > 0 && this.isTextureValid(textureKey)) {
                this.lampposts = this.add.group();
                const defaultScale = cfg.scale !== undefined ? cfg.scale : 1.0;
                const defaultDepth = cfg.depth !== undefined ? cfg.depth : 3;
                cfg.items.forEach(item => {
                    const worldX = item.x !== undefined ? item.x : 0;
                    const worldY = item.y !== undefined ? item.y : 0;
                    const screenPos = this.worldToScreen(worldX, worldY);
                    const sprite = this.add.image(screenPos.x, screenPos.y, textureKey);
                    sprite.setScale(resolveSceneElementScale(item.scale !== undefined ? item.scale : defaultScale, this.worldScale, defaultScale));
                    sprite.setDepth(resolveSceneElementDepth(item.depth, defaultDepth));
                    if (item.alpha !== undefined) sprite.setAlpha(item.alpha);
                    this.lampposts.add(sprite);
                });
            }
        }
    }

    createForegroundLayers() {
        const layers = this.sceneConfig?.foregroundLayers || this.sceneConfig?.foreground?.layers || [];
        if (!Array.isArray(layers) || layers.length === 0) return;

        this.foregroundLayers = [];

        layers.forEach((layer, idx) => {
            if (!layer) return;
            const textureKey = layer.textureKey || `foreground-${idx}`;
            if (!this.isTextureValid(textureKey)) return;
            const worldX = layer.x !== undefined ? layer.x : this.worldWidth / 2;
            const worldY = layer.y !== undefined ? layer.y : this.worldHeight / 2;
            const screenPos = this.worldToScreen(worldX, worldY);
            const img = this.add.image(screenPos.x, screenPos.y, textureKey);
            if (layer.originX !== undefined || layer.originY !== undefined) {
                img.setOrigin(layer.originX !== undefined ? layer.originX : 0.5, layer.originY !== undefined ? layer.originY : 0.5);
            }
            img.setScale(resolveSceneElementScale(layer.scale, this.worldScale, 1.0));
            img.setDepth(resolveSceneElementDepth(layer.depth, 5));
            if (layer.alpha !== undefined) img.setAlpha(layer.alpha);
            this.foregroundLayers.push(img);
        });
    }

    setupAnimations() {
        const balloonConfig = this.sceneConfig.balloon || {};
        const movement = balloonConfig.movement || {};

        // Track previous position and bounce state to prevent jitter
        this.balloonPrevX = this.balloonWorld?.x || balloonConfig.x || movement.xRange?.[0] || 400;
        this.balloonBounceActive = false;
        const baseScale = balloonConfig.scale || 0.8;

        // Balloon horizontal movement (back and forth)
        if (this.balloon && movement.xRange) {
            this.tweens.add({
                targets: this.balloonWorld,
                x: { from: movement.xRange[0], to: movement.xRange[1] },
                duration: movement.xDuration || 8000,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1,
                onUpdate: () => {
                    this.syncBalloonFromWorld();

                    // Smooth bounce effect only when crossing edge threshold (not when already at edge)
                    if (movement.bounce && !this.balloonBounceActive) {
                        const bounceThreshold = 5; // world units from edge
                        const nearLeftEdge = this.balloonWorld.x <= movement.xRange[0] + bounceThreshold;
                        const nearRightEdge = this.balloonWorld.x >= movement.xRange[1] - bounceThreshold;
                        const wasNearLeft = this.balloonPrevX <= movement.xRange[0] + bounceThreshold;
                        const wasNearRight = this.balloonPrevX >= movement.xRange[1] - bounceThreshold;

                        // Only trigger bounce when entering the edge zone, not when already in it
                        if ((nearLeftEdge && !wasNearLeft) || (nearRightEdge && !wasNearRight)) {
                            this.balloonBounceActive = true;
                            const bounceIntensity = movement.bounceIntensity || 0.1;

                            // Smooth bounce tween
                            this.tweens.add({
                                targets: this.balloon,
                                scale: resolveSceneElementScale(baseScale * (1 + bounceIntensity), this.worldScale, baseScale),
                                duration: 200,
                                ease: 'Power2',
                                yoyo: true,
                                repeat: 1,
                                onComplete: () => {
                                    this.balloon.setScale(resolveSceneElementScale(baseScale, this.worldScale, baseScale));
                                    // Reset after a short delay to allow balloon to move away from edge
                                    this.time.delayedCall(500, () => {
                                        this.balloonBounceActive = false;
                                    });
                                }
                            });
                        }
                    }

                    this.balloonPrevX = this.balloonWorld.x;
                }
            });
        }

        // Balloon vertical floating
        if (this.balloon && movement.yRange) {
            this.tweens.add({
                targets: this.balloonWorld,
                y: { from: movement.yRange[0], to: movement.yRange[1] },
                duration: movement.yDuration || 3000,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1,
                onUpdate: () => {
                    this.syncBalloonFromWorld();
                }
            });
        }

        // Strings blowing in wind
        if (this.strings && balloonConfig.strings?.windEffect) {
            this.tweens.add({
                targets: this.strings,
                rotation: { from: -0.1, to: 0.1 },
                duration: balloonConfig.strings.windSpeed || 2000,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1
            });
        }

        // Propellers rotating
        if (this.propellerLeft || this.propellerRight) {
            const propellers = this.sceneConfig.balloon?.propellers;
            const animConfig = propellers?.animation || {};
            const animKey = animConfig.key || 'propeller-rotate';
            const frameRate = animConfig.frameRate !== undefined ? animConfig.frameRate : 30;
            const frameStart = animConfig.frameStart !== undefined ? animConfig.frameStart : 0;

            // Check if we have a spritesheet (multiple frames) or single image
            const propTextureKey = propellers?.textureKey || 'propeller';
            const propellerTexture = this.textures.get(propTextureKey);
            if (propellerTexture && propellerTexture.frameTotal > 1) {
                // It's a spritesheet, use animation
                const frameEnd = animConfig.frameEnd !== null && animConfig.frameEnd !== undefined
                    ? animConfig.frameEnd
                    : propellerTexture.frameTotal - 1;
                this.anims.create({
                    key: animKey,
                    frames: this.anims.generateFrameNumbers(propTextureKey, {
                        start: frameStart,
                        end: frameEnd
                    }),
                    frameRate: frameRate,
                    repeat: animConfig.repeat !== undefined ? animConfig.repeat : -1
                });

                if (this.propellerLeft) this.propellerLeft.play(animKey);
                if (this.propellerRight) this.propellerRight.play(animKey);
            } else {
                // It's a single image, rotate it continuously
                const propellers = this.sceneConfig.balloon?.propellers;
                const propConfig = Array.isArray(propellers) ? propellers : (propellers?.items || []);

                if (this.propellerLeft && propConfig[0]) {
                    const leftSpeed = propConfig[0].rotationSpeed !== undefined ? propConfig[0].rotationSpeed : 30;
                    this.tweens.add({
                        targets: this.propellerLeft,
                        angle: 360,
                        duration: (360 / leftSpeed) * 1000,
                        repeat: -1,
                        ease: 'Linear'
                    });
                }
                if (this.propellerRight && propConfig[1]) {
                    const rightSpeed = propConfig[1].rotationSpeed !== undefined ? propConfig[1].rotationSpeed : 30;
                    this.tweens.add({
                        targets: this.propellerRight,
                        angle: 360,
                        duration: (360 / rightSpeed) * 1000,
                        repeat: -1,
                        ease: 'Linear'
                    });
                }
            }
        }

        // Animate city elements
        this.animateCityElements();
    }

    animateCityElements() {
        const elements = this.sceneConfig.cityElements || {};
        const buffer = this.worldWidth * 0.1;

        const animateGroup = (group, cfg, defaultSpeedMin, defaultSpeedMax) => {
            if (!group) return;

            const shouldFlipWithDirection = () => {
                // Allow per-element opt-out (e.g., clouds)
                return (cfg?.path?.flipXWithDirection ?? cfg?.flipXWithDirection ?? true) !== false;
            };

            const setFacingFromDirection = (sprite, movingRight) => {
                if (!shouldFlipWithDirection() || !sprite?.setFlipX) return;
                // Convention: default art faces right; flip when moving left.
                sprite.setFlipX(!movingRight);
            };

            const pickDuration = () => {
                const speed = cfg?.speed;
                // Supported formats:
                // - number: fixed duration
                // - [min, max]: random duration in range
                // - { min, max }: random duration in range
                if (isFiniteNumber(speed)) return speed;
                if (Array.isArray(speed) && speed.length >= 2 && isFiniteNumber(speed[0]) && isFiniteNumber(speed[1])) {
                    const min = Math.min(speed[0], speed[1]);
                    const max = Math.max(speed[0], speed[1]);
                    return Phaser.Math.Between(min, max);
                }
                if (speed && typeof speed === 'object' && isFiniteNumber(speed.min) && isFiniteNumber(speed.max)) {
                    const min = Math.min(speed.min, speed.max);
                    const max = Math.max(speed.min, speed.max);
                    return Phaser.Math.Between(min, max);
                }
                return Phaser.Math.Between(defaultSpeedMin, defaultSpeedMax);
            };

            group.children.entries.forEach(sprite => {
                // Path-based movement: move along start->end, loop
                if (cfg?.path && sprite.__pathData && sprite.__pathMotion) {
                    const yoyo = cfg.path?.yoyo === true;
                    if (!isFiniteNumber(sprite.__pathMotion.dir)) {
                        sprite.__pathMotion.dir = 1; // 1 = toward end, -1 = toward start
                    }

                    const step = (fromT) => {
                        const d = pickDuration();
                        const targetT = sprite.__pathMotion.dir === 1 ? 1 : 0;
                        const dist = Math.abs(targetT - fromT);
                        const duration = Math.max(1, Math.floor(d * Math.max(0.0001, dist)));

                        // Flip sprite based on horizontal travel direction
                        const dx = (sprite.__pathData.end?.x ?? 0) - (sprite.__pathData.start?.x ?? 0);
                        const movingRight = dx * sprite.__pathMotion.dir > 0;
                        setFacingFromDirection(sprite, movingRight);

                        this.tweens.add({
                            targets: sprite.__pathMotion,
                            t: { from: fromT, to: targetT },
                            duration,
                            onUpdate: () => {
                                const worldPos = computeWorldPosOnPath(sprite.__pathData, sprite.__pathMotion.t);
                                const screenPos = this.worldToScreen(worldPos.x, worldPos.y);
                                sprite.setPosition(screenPos.x, screenPos.y);
                            },
                            onComplete: () => {
                                if (yoyo) {
                                    // Reverse direction at ends
                                    sprite.__pathMotion.dir = sprite.__pathMotion.dir === 1 ? -1 : 1;
                                    step(targetT);
                                } else {
                                    // Wrap: reset to start and go again
                                    sprite.__pathMotion.dir = 1;
                                    sprite.__pathMotion.t = 0;
                                    step(0);
                                }
                            }
                        });
                    };

                    const t0 = isFiniteNumber(sprite.__pathMotion.t) ? sprite.__pathMotion.t : 0;
                    step(t0);
                    return;
                }

                // Default movement: horizontal scroll across world width
                if (!sprite.__worldMotion || typeof sprite.__worldMotion.x !== 'number' || typeof sprite.__worldY !== 'number') {
                    const worldPos = this.screenToWorld(sprite.x, sprite.y);
                    sprite.__worldY = worldPos.y;
                    sprite.__worldMotion = { x: worldPos.x };
                }

                const minX = -buffer;
                const maxX = this.worldWidth + buffer;
                const span = Math.max(1, maxX - minX);
                const yoyo = cfg?.yoyo === true;
                if (!isFiniteNumber(sprite.__worldMotion.dir)) {
                    sprite.__worldMotion.dir = 1; // 1 = toward maxX, -1 = toward minX
                }

                const step = (fromX, toX) => {
                    const d = pickDuration();
                    const dist = Math.abs(toX - fromX);
                    const scaled = Math.max(1, Math.floor(d * (dist / span)));

                    // Flip sprite based on horizontal travel direction
                    setFacingFromDirection(sprite, toX >= fromX);

                    this.tweens.add({
                        targets: sprite.__worldMotion,
                        x: { from: fromX, to: toX },
                        duration: scaled,
                        onUpdate: () => {
                            const screenPos = this.worldToScreen(sprite.__worldMotion.x, sprite.__worldY);
                            sprite.setPosition(screenPos.x, screenPos.y);
                        },
                        onComplete: () => {
                            if (yoyo) {
                                // Reverse direction at ends
                                sprite.__worldMotion.dir = sprite.__worldMotion.dir === 1 ? -1 : 1;
                                const nextFrom = toX;
                                const nextTo = sprite.__worldMotion.dir === 1 ? maxX : minX;
                                step(nextFrom, nextTo);
                            } else {
                                // Wrap: reset to start and re-roll duration next pass
                                sprite.__worldMotion.dir = 1;
                                sprite.__worldMotion.x = minX;
                                step(minX, maxX);
                            }
                        }
                    });
                };

                // First leg: from currentX -> end (or start) depending on yoyo/dir
                const startX = isFiniteNumber(sprite.__worldMotion.x) ? sprite.__worldMotion.x : minX;
                const firstTo = sprite.__worldMotion.dir === 1 ? maxX : minX;
                step(startX, firstTo);
            });
        };

        const defaultsByKey = {
            vehicles: [5000, 10000],
            people: [3000, 6000],
            clouds: [15000, 25000],
            robots: [4000, 8000]
        };

        // Generic: animate any created group
        if (this.cityElementGroups) {
            Object.entries(this.cityElementGroups).forEach(([key, group]) => {
                const cfg = elements[key];
                const defaults = defaultsByKey[key] || [5000, 10000];
                animateGroup(group, cfg, defaults[0], defaults[1]);
            });
            return;
        }

        // Backward compat
        animateGroup(this.vehicles, elements.vehicles, 5000, 10000);
        animateGroup(this.people, elements.people, 3000, 6000);
        animateGroup(this.clouds, elements.clouds, 15000, 25000);
        animateGroup(this.robots, elements.robots, 4000, 8000);
    }

    setupAudio() {
        const bg = this.sceneConfig.background || {};

        // Initialize volume system
        this.volumeSettings = {
            global: bg.globalVolume !== undefined ? bg.globalVolume : 1.0,
            music: bg.musicVolume !== undefined ? bg.musicVolume : (bg.volume !== undefined ? bg.volume : 0.7),
            ambient: bg.ambientVolume !== undefined ? bg.ambientVolume : 0.3,
            effects: bg.effectsVolume !== undefined ? bg.effectsVolume : 0.5
        };

        // Track mute state
        this.isMuted = false;
        this.previousGlobalVolume = this.volumeSettings.global;

        // Track mute state
        this.isMuted = false;
        this.previousGlobalVolume = this.volumeSettings.global;

        console.log('Volume settings:', this.volumeSettings);
        console.log('Config background:', bg);

        // Create audio objects but don't play yet (wait for user interaction)
        // Background music
        if (this.cache.audio.exists('intro-music')) {
            const musicVolume = this.volumeSettings.music * this.volumeSettings.global;
            console.log('Creating music with calculated volume:', musicVolume, '(music:', this.volumeSettings.music, '× global:', this.volumeSettings.global, ')');
            this.music = this.sound.add('intro-music', {
                loop: true
            });
            // Set volume AFTER creation (Phaser sometimes ignores volume in constructor)
            this.music.setVolume(musicVolume);
            // Verify volume was set
            console.log('Music actual volume after setVolume:', this.music.volume);
            // Don't play yet - wait for user interaction
        } else {
            console.warn('Intro music not found in cache');
        }

        // Ambient city sounds - check if loaded or wait for load
        const createAmbientSound = () => {
            if (this.cache.audio.exists('city-ambient')) {
                const ambientVolume = this.volumeSettings.ambient * this.volumeSettings.global;
                console.log('Creating city ambient sound, volume:', ambientVolume);
                this.cityAmbient = this.sound.add('city-ambient', {
                    volume: ambientVolume,
                    loop: true
                });
                return true;
            }
            return false;
        };

        if (!createAmbientSound()) {
            console.warn('City ambient audio not found in cache. Available audio keys:',
                this.cache.audio.getKeys());
            // Wait for audio to finish loading
            this.load.once('filecomplete', (key, type) => {
                if (key === 'city-ambient' && type === 'audio') {
                    console.log('City ambient loaded, creating now');
                    createAmbientSound();
                }
            });
            // Also check after a short delay in case it's already loaded but cache check failed
            this.time.delayedCall(100, () => {
                if (!this.cityAmbient) {
                    createAmbientSound();
                }
            });
        }

        // Propeller sounds - will start after audio unlock
        if (this.sceneConfig.balloon?.propellers) {
            this.propellerSounds = [];
            const propellers = this.sceneConfig.balloon.propellers;
            // Support both formats: array (old) or object with items (new)
            const propConfig = Array.isArray(propellers) ? propellers : (propellers?.items || []);
            console.log('Setting up propeller sounds, propellers config:', propConfig);
            console.log('Available audio cache keys:', this.cache.audio.getKeys());

            if (Array.isArray(propConfig) && propConfig.length > 0) {
                propConfig.forEach((prop, index) => {
                const audioKey = `propeller-${prop.id}`;
                console.log(`Checking propeller ${prop.id}: sound=${prop.sound}, audioKey=${audioKey}, exists=${this.cache.audio.exists(audioKey)}`);

                if (prop.sound) {
                    if (this.cache.audio.exists(audioKey)) {
                        const effectVolume = (prop.volume || 0.1) * this.volumeSettings.effects * this.volumeSettings.global;
                        const propSound = this.sound.add(audioKey, {
                            volume: effectVolume,
                            loop: true
                        });
                        this.propellerSounds.push(propSound);
                        console.log(`✅ Added propeller sound ${audioKey} with volume ${effectVolume}`);
                    } else {
                        console.warn(`❌ Propeller audio ${audioKey} not found in cache. Expected path: ${prop.sound}`);
                    }
                } else {
                    console.warn(`⚠️ Propeller ${prop.id} has no sound property`);
                }
                });
            }

            console.log(`Total propeller sounds created: ${this.propellerSounds.length}`);
        } else {
            console.warn('No propellers config found in sceneConfig.balloon');
        }

        // Set flag to track if audio has been unlocked
        this.audioUnlocked = false;
    }

    /**
     * Set global volume (affects all sounds)
     */
    setGlobalVolume(volume) {
        this.volumeSettings.global = Phaser.Math.Clamp(volume, 0, 1);
        this.updateAllVolumes();
    }

    /**
     * Set music volume
     */
    setMusicVolume(volume) {
        this.volumeSettings.music = Phaser.Math.Clamp(volume, 0, 1);
        if (this.music) {
            this.music.setVolume(this.volumeSettings.music * this.volumeSettings.global);
        }
    }

    /**
     * Set ambient volume
     */
    setAmbientVolume(volume) {
        this.volumeSettings.ambient = Phaser.Math.Clamp(volume, 0, 1);
        if (this.cityAmbient) {
            this.cityAmbient.setVolume(this.volumeSettings.ambient * this.volumeSettings.global);
        }
    }

    /**
     * Set effects volume
     */
    setEffectsVolume(volume) {
        this.volumeSettings.effects = Phaser.Math.Clamp(volume, 0, 1);
        if (this.propellerSounds) {
            this.propellerSounds.forEach(sound => {
                if (sound) {
                    // Restore original relative volume
                    const originalVolume = sound.userData?.originalVolume || 0.1;
                    sound.setVolume(originalVolume * this.volumeSettings.effects * this.volumeSettings.global);
                }
            });
        }
    }

    /**
     * Update all volumes based on current settings
     */
    updateAllVolumes() {
        if (this.music) {
            this.music.setVolume(this.volumeSettings.music * this.volumeSettings.global);
        }
        if (this.cityAmbient) {
            this.cityAmbient.setVolume(this.volumeSettings.ambient * this.volumeSettings.global);
        }
        if (this.propellerSounds) {
            this.propellerSounds.forEach(sound => {
                if (sound) {
                    const originalVolume = sound.userData?.originalVolume || 0.1;
                    sound.setVolume(originalVolume * this.volumeSettings.effects * this.volumeSettings.global);
                }
            });
        }
    }

    /**
     * Unlock and start audio after user interaction
     */
    unlockAudio() {
        if (this.audioUnlocked) return;

        // Unlock Phaser's audio context
        if (this.sound.context && this.sound.context.state === 'suspended') {
            this.sound.context.resume().then(() => {
                console.log('Audio context unlocked, state:', this.sound.context.state);
                // Small delay to ensure context is fully ready
                this.time.delayedCall(100, () => {
                    this.startAudio();
                });
            }).catch(err => {
                handleError(err, 'OpeningScene.unlockAudio', this);
                // Try to start anyway
                this.startAudio();
            });
        } else {
            console.log('Audio context already active, starting audio');
            this.startAudio();
        }

        this.audioUnlocked = true;
    }

    /**
     * Start playing all audio
     */
    startAudio() {
        console.log('Starting audio playback...');

        // Start background music
        if (this.music) {
            // Re-apply volume in case it wasn't set correctly
            const musicVolume = this.volumeSettings.music * this.volumeSettings.global;
            this.music.setVolume(musicVolume);
            console.log('Playing background music, volume:', this.music.volume, '(target:', musicVolume, ')');
            if (!this.music.isPlaying) {
                this.music.play();
            }
        } else {
            console.warn('Background music not available');
        }

        // Start ambient sounds - try to create if not already created
        if (!this.cityAmbient && this.cache.audio.exists('city-ambient')) {
            console.log('Creating ambient sound late (in startAudio)');
            const ambientVolume = this.volumeSettings.ambient * this.volumeSettings.global;
            this.cityAmbient = this.sound.add('city-ambient', {
                volume: ambientVolume,
                loop: true
            });
        }

        if (this.cityAmbient) {
            // Re-apply volume
            const ambientVolume = this.volumeSettings.ambient * this.volumeSettings.global;
            this.cityAmbient.setVolume(ambientVolume);
            console.log('Playing city ambient, volume:', this.cityAmbient.volume, '(target:', ambientVolume, ')');
            if (!this.cityAmbient.isPlaying) {
                this.cityAmbient.play();
            } else {
                console.log('City ambient already playing');
            }
        } else {
            console.warn('City ambient sound not created. Cache keys:', this.cache.audio.getKeys());
            console.warn('Checking if ambient file exists in cache...');

            // Check cache again
            const allAudioKeys = this.cache.audio.getKeys();
            console.log('All audio keys in cache:', allAudioKeys);

            if (this.cache.audio.exists('city-ambient')) {
                console.log('✅ city-ambient EXISTS in cache, creating sound now');
                const ambientVolume = this.volumeSettings.ambient * this.volumeSettings.global;
                this.cityAmbient = this.sound.add('city-ambient', {
                    volume: ambientVolume,
                    loop: true
                });
                this.cityAmbient.play();
            } else {
                handleError(new Error('city-ambient NOT in cache'), 'OpeningScene.startAudio', this);
                console.warn('This means the file failed to load. Check:');
                console.warn('1. Browser Network tab for 404 or other errors');
                console.warn('2. File path: /assets/scenes/1-opening/city-ambient.mp3');
                console.warn('3. File exists in public/assets/scenes/1-opening/');

                // Try one more time after a delay in case it's still loading
                this.time.delayedCall(1000, () => {
                    if (this.cache.audio.exists('city-ambient') && !this.cityAmbient) {
                        console.log('Creating ambient sound after 1s delay');
                        const ambientVolume = this.volumeSettings.ambient * this.volumeSettings.global;
                        this.cityAmbient = this.sound.add('city-ambient', {
                            volume: ambientVolume,
                            loop: true
                        });
                        this.cityAmbient.play();
                    } else {
                        handleError(new Error('Ambient still not available after delay'), 'OpeningScene.startAudio', this);
                    }
                });
            }
        }

        // Start propeller sounds
        if (this.propellerSounds && this.propellerSounds.length > 0) {
            console.log('Playing', this.propellerSounds.length, 'propeller sounds');
            this.propellerSounds.forEach((propSound, index) => {
                if (propSound && !propSound.isPlaying) {
                    propSound.play();
                    console.log(`Propeller sound ${index} playing, volume:`, propSound.volume);
                }
            });
        } else {
            console.log('No propeller sounds to play');
        }



        console.log('Audio playback started');
    }

    setupControls() {
        const controls = this.sceneConfig.controls || {};

        // Track if presentation has started (audio unlocked)
        // Check if presentation was ever started (persists across scene restarts)
        this.presentationStarted = OpeningScene.presentationEverStarted;
        this.justStarted = false; // Flag to prevent advance on start click
        this.isTransitioning = false; // Prevent multiple transitions

        // Always auto-start — the Start Presentation button lives only on Scene 0 (StartScene).
        // The user has already interacted to reach this scene (either via StartScene or nav).
        this.time.delayedCall(100, () => {
            this.startPresentation();
        });

        // Note: click-anywhere is disabled - use navigation menu instead
        // Keyboard shortcuts and navigation menu are the only ways to navigate

        // Keyboard shortcuts (only after presentation started)
        if (controls.keyboardShortcuts) {
            // Down/Space = next step (start presentation or transition to next scene)
            ['SPACE', 'DOWN'].forEach(key => {
                this.input.keyboard.on(`keydown-${key}`, () => {
                    if (this.presentationStarted) {
                        this.transitionToStart();
                    } else {
                        this.startPresentation();
                    }
                });
            });

            // Right arrow = next scene (only after presentation started)
            this.input.keyboard.on('keydown-RIGHT', () => {
                if (this.presentationStarted) {
                    this.transitionToStart();
                }
            });

            // Left arrow = previous scene (disabled on OpeningScene - can't go back)
            this.input.keyboard.on('keydown-LEFT', () => {
                if (this.presentationStarted) {
                    console.log('OpeningScene: Cannot go back further than OpeningScene');
                }
            });
        }
    }

    /**
     * Show start button to begin presentation
     */
    showStartButton() {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // Create start button background
        const buttonBg = this.add.rectangle(centerX, centerY + 200, 300, 80, 0x2a2a2a, 0.9);
        buttonBg.setStrokeStyle(3, 0xFFD700);
        buttonBg.setDepth(100);
        buttonBg.setInteractive({ useHandCursor: true });

        // Create start button text
        const buttonText = this.add.text(centerX, centerY + 200, 'Start Presentation', {
            fontSize: 32,
            fontFamily: 'Courier New',
            color: '#FFD700',
            fontStyle: 'bold'
        });
        buttonText.setOrigin(0.5);
        buttonText.setDepth(101);
        buttonText.setInteractive({ useHandCursor: true });

        // Click handler
        const startHandler = () => {
            // Set flag to prevent advance on this click
            this.justStarted = true;

            // Destroy button
            buttonBg.destroy();
            buttonText.destroy();
            this.startButton = null;

            // Start presentation
            this.startPresentation();
        };

        buttonBg.on('pointerdown', startHandler);
        buttonText.on('pointerdown', startHandler);

        buttonBg.on('pointerover', () => {
            buttonBg.setFillStyle(0x3a3a3a, 0.9);
        });
        buttonBg.on('pointerout', () => {
            buttonBg.setFillStyle(0x2a2a2a, 0.9);
        });

        // Store references for cleanup
        this.startButton = { bg: buttonBg, text: buttonText };
    }

    /**
     * Start the presentation (unlock audio and enable controls)
     */
    startPresentation() {
        if (this.presentationStarted) return;

        this.presentationStarted = true;
        // Persist the flag so it never shows again, even if scene restarts
        OpeningScene.presentationEverStarted = true;
        console.log('Presentation started - unlocking audio');

        // Unlock and start audio
        this.unlockAudio();

        // Create navigation menu now that presentation has started
        if (!this.navMenu) {
            this.createNavigationMenu();

            // Nav menu is now Preact (NavMenu.jsx) — no Phaser position update needed.
        }

        // Button should already be destroyed by the handler, but clean up just in case
        if (this.startButton) {
            this.startButton.bg.destroy();
            this.startButton.text.destroy();
            this.startButton = null;
        }

        // Show hint after a delay (if configured)
        if (this.sceneConfig.controls && this.sceneConfig.controls.showHint) {
            this.time.delayedCall(
                this.sceneConfig.controls.hintDelay || 5000,
                () => {
                    this.showHint();
                }
            );
        }
    }

    /**
     * Create mute/unmute toggle button at bottom left
     */
    createMuteButton() {
        const padding = 15;
        const buttonSize = 40;
        const x = padding + buttonSize / 2;
        const y = this.cameras.main.height - padding - buttonSize / 2;

        // Create button background - very transparent and subtle
        const buttonBg = this.add.rectangle(x, y, buttonSize, buttonSize, 0x000000, 0.2);
        buttonBg.setStrokeStyle(1, 0x888888, 0.3);
        buttonBg.setDepth(100);
        buttonBg.setInteractive({ useHandCursor: true });

        // Create mute icon (🔇) or unmute icon (🔊) - smaller and more subtle
        const iconText = this.add.text(x, y, '🔊', {
            fontSize: 20,
            fontFamily: 'Arial',
            alpha: 0.5
        });
        iconText.setOrigin(0.5);
        iconText.setDepth(101);
        iconText.setInteractive({ useHandCursor: true });

        // Click handler - stop propagation to prevent scene advance
        const toggleHandler = (pointer, localX, localY, event) => {
            // Stop event propagation so it doesn't trigger scene advance
            if (event) {
                event.stopPropagation();
            }
            this.toggleMute();
            // Update icon
            iconText.setText(this.isMuted ? '🔇' : '🔊');
        };

        buttonBg.on('pointerdown', toggleHandler);
        iconText.on('pointerdown', toggleHandler);

        // Hover effects - slightly more visible on hover
        buttonBg.on('pointerover', () => {
            buttonBg.setFillStyle(0x000000, 0.4);
            buttonBg.setStrokeStyle(1, 0xaaaaaa, 0.5);
            iconText.setAlpha(0.7);
        });
        buttonBg.on('pointerout', () => {
            buttonBg.setFillStyle(0x000000, 0.2);
            buttonBg.setStrokeStyle(1, 0x888888, 0.3);
            iconText.setAlpha(0.5);
        });

        // Store references
        this.muteButton = { bg: buttonBg, icon: iconText };
    }

    /**
     * Toggle mute/unmute state
     */
    toggleMute() {
        this.isMuted = !this.isMuted;

        if (this.isMuted) {
            // Save current volume and mute
            this.previousGlobalVolume = this.volumeSettings.global;
            this.setGlobalVolume(0);
            console.log('Audio muted');
        } else {
            // Restore previous volume
            this.setGlobalVolume(this.previousGlobalVolume);
            console.log('Audio unmuted, volume:', this.previousGlobalVolume);
        }

        // Update mute button icon if it exists (legacy support)
        if (this.muteButton && this.muteButton.icon) {
            this.muteButton.icon.setText(this.isMuted ? '🔇' : '🔊');
        }

        // Update settings menu if it exists
        if (this.settingsMenu && this.settingsMenu.soundText) {
            const muteState = (this.volumeSettings && this.volumeSettings.global === 0) || this.isMuted;
            this.settingsMenu.soundText.setText(muteState ? 'OFF' : 'ON');
            this.settingsMenu.soundText.setColor(muteState ? '#FF6B6B' : '#4ECDC4');
        }
    }

    showHint() {
        const hintText = this.sceneConfig.controls?.hintText || 'Click or press SPACE to begin';
        this.hint = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.height - 50,
            hintText,
            {
                fontSize: 24,
                color: '#FFD700',
                fontFamily: 'Courier New',
                stroke: '#000000',
                strokeThickness: 2
            }
        );
        this.hint.setOrigin(0.5);
        this.hint.setDepth(100);

        // Blink effect
        this.tweens.add({
            targets: this.hint,
            alpha: { from: 1, to: 0.5 },
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
    }

    transitionToStart() {
        // Prevent multiple transitions
        if (this.isTransitioning) {
            console.warn('OpeningScene: Already transitioning, ignoring duplicate call');
            return;
        }
        this.isTransitioning = true;

        const transition = this.sceneConfig.transition || {};
        const duration = transition.duration || 2000;

        console.log(`OpeningScene: Starting transition to ${transition.nextScene || 'next scene'}`);

        // Fade out music
        if (this.music) {
            this.tweens.add({
                targets: this.music,
                volume: 0,
                duration: duration,
                onComplete: () => {
                    this.music.stop();
                }
            });
        }

        // Balloon + all attached objects drift off screen together
        if (this.balloon && transition.balloonExit && this.balloonWorld) {
            const exit = transition.balloonExit;
            const exitDuration = exit.duration || duration;
            const exitRotation = exit.rotation || 0;

            // Stop ongoing drift/animation tweens so they don't fight the exit
            this.tweens.killTweensOf(this.balloonWorld);
            if (this.strings) this.tweens.killTweensOf(this.strings);
            if (this.propellerLeft) this.tweens.killTweensOf(this.propellerLeft);
            if (this.propellerRight) this.tweens.killTweensOf(this.propellerRight);

            // Tween the world-space position; syncBalloonFromWorld keeps
            // all children (you, strings, propellers, title) locked in place.
            this.tweens.add({
                targets: this.balloonWorld,
                x: exit.x ?? 1000,
                y: exit.y ?? -100,
                duration: exitDuration,
                ease: 'Power2',
                onUpdate: () => {
                    this.syncBalloonFromWorld();
                }
            });

            // Apply rotation to all balloon-group sprites
            const balloonParts = [
                this.balloon, this.you, this.strings, this.title,
                this.propellerLeft, this.propellerRight
            ].filter(Boolean);
            balloonParts.forEach(obj => {
                this.tweens.add({
                    targets: obj,
                    rotation: exitRotation,
                    duration: exitDuration,
                    ease: 'Power2'
                });
            });
        }

        // Fade out scene
        this.cameras.main.fadeOut(duration, 0, 0, 0);

        // Transition to first scene
        this.cameras.main.once('camerafadeoutcomplete', () => {
            const nextScene = transition.nextScene;

            console.log(`OpeningScene: Fade out complete, transitioning to ${nextScene || 'next scene'}`);

            // Only transition if nextScene is specified and exists
            if (nextScene) {
                if (window.sceneManager) {
                    console.log(`OpeningScene: Using SceneManager to go to ${nextScene}`);
                    // Use a small delay to ensure fade is complete
                    setTimeout(() => {
                        const success = window.sceneManager.goToScene(nextScene);
                        if (!success) {
                            console.warn(`OpeningScene: Scene ${nextScene} not found. Staying on OpeningScene.`);
                            // Fade back in to stay on intro scene
                            this.cameras.main.fadeIn(duration, 0, 0, 0);
                        } else {
                            console.log(`OpeningScene: Successfully transitioned to ${nextScene}`);
                        }
                    }, 50);
                } else {
                    console.warn('OpeningScene: No SceneManager available, cannot transition');
                    this.cameras.main.fadeIn(duration, 0, 0, 0);
                }
            } else {
                // No next scene specified - just fade back in
                console.log('OpeningScene: No next scene specified. Staying on OpeningScene.');
                this.cameras.main.fadeIn(duration, 0, 0, 0);
            }
        });
    }

    getDefaultConfig() {
        return {
            sceneId: 'OpeningScene',
            sceneType: 'intro',
            background: {
                image: 'assets/scenes/1-opening/city-background',
                music: 'assets/scenes/1-opening/intro-theme.mp3',
                ambient: 'assets/scenes/1-opening/city-ambient.mp3',
                volume: 0.7
            },
            balloon: {
                image: 'assets/scenes/1-opening/balloon',
                x: 400,
                y: 200,
                scale: 0.8,
                movement: {
                    xRange: [200, 600],
                    yRange: [180, 220],
                    xDuration: 8000,
                    yDuration: 3000,
                    bounce: true,
                    bounceIntensity: 0.1
                },
                propellers: [
                    {
                        id: 'left',
                        image: 'assets/scenes/1-opening/propeller',
                        x: -100,
                        y: 50,
                        scale: 1.0,
                        rotationSpeed: 30,
                        sound: 'assets/scenes/1-opening/propeller.mp3',
                        volume: 0.1
                    },
                    {
                        id: 'right',
                        image: 'assets/scenes/1-opening/propeller',
                        x: 100,
                        y: 50,
                        scale: 1.0,
                        rotationSpeed: 30,
                        sound: 'assets/scenes/1-opening/propeller.mp3',
                        volume: 0.1
                    }
                ]
            },
            title: {
                text: 'AgentCore',
                style: {
                    fontSize: 72,
                    color: '#FFD700'
                }
            },
            controls: {
                clickToAdvance: true,
                keyboardShortcuts: ['SPACE', 'ENTER'],
                showHint: true,
                hintText: 'Click or press SPACE to begin',
                hintDelay: 5000
            }
        };
    }

    /**
     * Cleanup when scene is stopped
     * Override BaseScene.stop() to also stop OpeningScene-specific audio
     */
    stop() {
        console.log(`OpeningScene.stop() called for ${this.scene.key}`);

        // Stop cityAmbient
        if (this.cityAmbient) {
            console.log(`Stopping cityAmbient in ${this.scene.key}`);
            this.cityAmbient.stop();
            this.cityAmbient.destroy();
            this.cityAmbient = null;
        }

        // Stop all propeller sounds
        if (this.propellerSounds && Array.isArray(this.propellerSounds)) {
            console.log(`Stopping ${this.propellerSounds.length} propeller sounds in ${this.scene.key}`);
            this.propellerSounds.forEach(sound => {
                if (sound) {
                    sound.stop();
                    sound.destroy();
                }
            });
            this.propellerSounds = [];
        }

        // Call parent stop() to handle music and ambient
        super.stop();
    }
}

