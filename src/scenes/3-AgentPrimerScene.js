import { ConfigurableScene } from './ConfigurableScene.js';

/**
 * Agent Primer Scene
 * Educational scene introducing AgentCore components with manual keyboard/click progression
 * Extends ConfigurableScene for JSON-driven configuration
 *
 * Story: 7-1-scene-framework-manual-progression
 * Components: 9 total (Runtime, Memory, Gateway, Browser, Code Interpreter, Identity, Policy, Observability, Evaluations)
 * Navigation: Spacebar/Click/A/D advances components, Left/Right arrows navigate scenes
 */
export class AgentPrimerScene extends ConfigurableScene {
    constructor() {
        super({
            sceneId: 'AgentPrimerScene',
            configKey: '3-agent-primer'
        });

        // Component state
        this._crossSectionDimmed = false;
        this.currentComponentIndex = 0;
        this.components = [];
        this.componentGraphics = [];
        this.componentGlows = [];
        this.componentSprites = []; // Story 7.5: Anatomical component sprites
        this.componentSidePanelLabels = []; // Story 7.7: Side panel labels (attachable/optional)
        this.textBlurb = null;
        this.pointerLine = null;

        // Workshop environment assets
        this.workshopBackground = null;
        this.projectionScreen = null;
        this.projectionBeam = null;

        // Automaton diagram assets (Story 7.4)
        this.automatonIntact = null;
        this.automatonCrossSection = null;
        this.blueprintOverlay = null;
        this.titleBlock = null;
        this.technicalNotations = null;

        // Entrance animation state (Story 7.7)
        this.isEntranceAnimationPlaying = false;
        this.entranceSkipRequested = false; // Track if user wants to skip entrance
        this.workshopAmbience = null;
        this.sawBladeVideo = null;
        this.sawBladeSprite = null;
    }

    init(data) {
        console.log(`${this.scene.key}: init() called with data:`, data);

        // Call parent init (loads config, restores state from StateService)
        super.init(data);

        // Reset entrance animation flags on every scene entry (Story 7.7: Always replay entrance)
        this.isEntranceAnimationPlaying = false;
        this.entranceSkipRequested = false;

        // Initialize component index from StateService if available
        if (window.stateService) {
            const state = window.stateService.getState();
            if (state.agentPrimer && typeof state.agentPrimer.currentComponentIndex === 'number') {
                this.currentComponentIndex = state.agentPrimer.currentComponentIndex;
                console.log(`${this.scene.key}: Restored component index from state: ${this.currentComponentIndex}`);
            } else {
                // Initialize agentPrimer state if not present
                this.currentComponentIndex = 0;
                window.stateService.updateState({
                    agentPrimer: {
                        currentComponentIndex: 0
                    }
                });
                console.log(`${this.scene.key}: Initialized agentPrimer state with index: 0`);
            }
        } else {
            this.currentComponentIndex = 0;
        }
    }

    /**
     * Preload workshop environment assets
     * Story 7.3: Workshop Environment Assets
     * Story 7.4: Automaton diagram assets
     */
    preload() {
        console.log(`${this.scene.key}: preload() called`);

        // CRITICAL: Access cached config from ConfigManager
        // ConfigurableScene loads config in init(), which caches it in configManager.configs
        // But preload() runs before init() completes, so we check cache directly
        if (!this.sceneConfig && window.configManager) {
            const configKey = this.configKey || '3-agent-primer';
            // Access cached config directly (synchronous)
            this.sceneConfig = window.configManager.configs[configKey];
            if (this.sceneConfig) {
                console.log(`${this.scene.key}: Using cached config from ConfigManager for ${configKey}`);
            } else {
                console.log(`${this.scene.key}: Config not cached yet, will use default config`);
            }
        }

        // Load workshop assets from config
        const config = this.sceneConfig || this.getDefaultConfig();

        if (config.assets) {
            // Load workshop background
            if (config.assets.background && config.assets.background.path) {
                console.log(`${this.scene.key}: Loading workshop background from ${config.assets.background.path}`);
                this.load.image('primer-workshop-bg', config.assets.background.path);
            }

            // Load projection screen
            if (config.assets.screen && config.assets.screen.path) {
                console.log(`${this.scene.key}: Loading projection screen from ${config.assets.screen.path}`);
                this.load.image('projection-screen', config.assets.screen.path);
            }

            // Load automaton diagrams (Story 7.4)
            if (config.assets.automatonIntact && config.assets.automatonIntact.path) {
                console.log(`${this.scene.key}: Loading intact automaton from ${config.assets.automatonIntact.path}`);
                this.load.image('automaton-intact', config.assets.automatonIntact.path);
            }

            if (config.assets.automatonCrossSection && config.assets.automatonCrossSection.path) {
                console.log(`${this.scene.key}: Loading cross-section automaton from ${config.assets.automatonCrossSection.path}`);
                this.load.image(`${this.scene.key}-cross-section`, config.assets.automatonCrossSection.path);
            }

            if (config.assets.blueprintOverlay && config.assets.blueprintOverlay.path) {
                console.log(`${this.scene.key}: Loading blueprint overlay from ${config.assets.blueprintOverlay.path}`);
                this.load.image('blueprint-overlay', config.assets.blueprintOverlay.path);
            }

            // Load saw blade video (Story 7.7)
            if (config.assets.sawBladeVideo && config.assets.sawBladeVideo.path) {
                console.log(`${this.scene.key}: Loading saw blade video from ${config.assets.sawBladeVideo.path}`);
                this.load.video('saw-blade-video', config.assets.sawBladeVideo.path);
            }

            // Load saw blade image (Story 7.7)
            if (config.assets.sawBladeImage && config.assets.sawBladeImage.path) {
                console.log(`${this.scene.key}: Loading saw blade image from ${config.assets.sawBladeImage.path}`);
                this.load.image('saw-blade-image', config.assets.sawBladeImage.path);
            }

            // Load Foundation & Input component sprites (Story 7.5)
            if (config.components) {
                config.components.forEach((component, index) => {
                    if (component.spritePath) {
                        const spriteKey = `${this.scene.key}-sprite-${index}`;
                        console.log(`${this.scene.key}: Loading component sprite ${component.name} from ${component.spritePath}`);
                        this.load.image(spriteKey, component.spritePath);
                    }
                });
            }

            // Load audio assets (Story 7.7)
            if (config.audio) {
                // Required audio
                if (config.audio.screenDescent && config.audio.screenDescent.path) {
                    console.log(`${this.scene.key}: Loading screen descent audio from ${config.audio.screenDescent.path}`);
                    this.load.audio('screen-descent', config.audio.screenDescent.path);
                }
                if (config.audio.projectorStart && config.audio.projectorStart.path) {
                    console.log(`${this.scene.key}: Loading projector start audio from ${config.audio.projectorStart.path}`);
                    this.load.audio('projector-start', config.audio.projectorStart.path);
                }
                if (config.audio.sawBladeCut && config.audio.sawBladeCut.path) {
                    console.log(`${this.scene.key}: Loading saw blade cut audio from ${config.audio.sawBladeCut.path}`);
                    this.load.audio('saw-blade-cut', config.audio.sawBladeCut.path);
                }
                if (config.audio.automatonReveal && config.audio.automatonReveal.path) {
                    console.log(`${this.scene.key}: Loading automaton reveal audio from ${config.audio.automatonReveal.path}`);
                    this.load.audio('automaton-reveal', config.audio.automatonReveal.path);
                }

                // Optional audio
                if (config.audio.componentClick && config.audio.componentClick.path && config.audio.componentClick.enabled) {
                    console.log(`${this.scene.key}: Loading component click audio from ${config.audio.componentClick.path}`);
                    this.load.audio('component-click', config.audio.componentClick.path);
                }
                if (config.audio.workshopAmbience && config.audio.workshopAmbience.path && config.audio.workshopAmbience.enabled) {
                    console.log(`${this.scene.key}: Loading workshop ambience audio from ${config.audio.workshopAmbience.path}`);
                    this.load.audio('workshop-ambience', config.audio.workshopAmbience.path);
                }
            }
        }
    }

    create() {
        console.log(`${this.scene.key}: create() called`);

        // Clear any existing component graphics before creating new ones
        this.componentGraphics = [];

        // Reset pointer line (Story 7.6: Fix for scene re-entry)
        this.pointerLine = null;

        // Call parent create (sets up background, navigation menu, settings menu, etc.)
        super.create();

        // Create workshop environment first (lowest depth layers)
        this.createWorkshopEnvironment();

        // Create automaton diagrams (Story 7.4)
        this.createAutomatonDiagrams();

        // Create component sprites (Story 7.5)
        this.createComponentSprites();

        // Load components from config
        const config = this.sceneConfig || this.getDefaultConfig();
        this.components = config.components || [];

        console.log(`${this.scene.key}: Loaded ${this.components.length} components from config`);

        // Create placeholder graphics for all components
        this.createPlaceholderGraphics();

        // Create amber glow overlays for all components
        this.createComponentGlows();

        // Create text blurb container (initially hidden)
        this.createTextBlurb();

        // Hide all interactive elements until entrance animation completes (Story 7.7)
        this.hideInteractiveElements();

        // Setup keyboard and click handlers for component navigation
        this.setupComponentNavigation();

        // Start entrance animation sequence (Story 7.7)
        this.playEntranceAnimations();
    }

    /**
     * Hide all interactive elements during entrance animation (Story 7.7)
     * Components, glows, sprites, text, blueprints should not be visible until entrance completes
     */
    hideInteractiveElements() {
        console.log(`${this.scene.key}: Hiding interactive elements for entrance animation`);

        // Hide all component graphics (check for null items)
        if (this.componentGraphics && Array.isArray(this.componentGraphics)) {
            this.componentGraphics.forEach(item => {
                if (item && item.graphic) item.graphic.setVisible(false);
                if (item && item.label) item.label.setVisible(false);
            });
        }

        // Hide all component glows (can be null for components with sprites)
        if (this.componentGlows && Array.isArray(this.componentGlows)) {
            this.componentGlows.forEach(glow => {
                if (glow) glow.setVisible(false);
            });
        }

        // Hide all component sprites (check for null)
        if (this.componentSprites && Array.isArray(this.componentSprites)) {
            this.componentSprites.forEach(sprite => {
                if (sprite) sprite.setVisible(false);
            });
        }

        // Hide connection lines (check for null)
        if (this.componentConnectionLines && Array.isArray(this.componentConnectionLines)) {
            this.componentConnectionLines.forEach(line => {
                if (line) line.setVisible(false);
            });
        }

        // Hide side panel labels (Story 7.7)
        if (this.componentSidePanelLabels && Array.isArray(this.componentSidePanelLabels)) {
            this.componentSidePanelLabels.forEach(label => {
                if (label) label.setVisible(false);
            });
        }

        // Hide text blurb
        if (this.textBlurb) {
            this.textBlurb.setVisible(false);
        }

        // Hide blueprint overlay
        if (this.blueprintOverlay) {
            this.blueprintOverlay.setVisible(false);
        }

        // Hide title block
        if (this.titleBlock) {
            this.titleBlock.setVisible(false);
        }

        // Hide technical notations
        if (this.technicalNotations) {
            this.technicalNotations.setVisible(false);
        }
    }

    /**
     * Show all interactive elements after entrance animation (Story 7.7)
     * Reveal components, glows, sprites, text, blueprints after entrance completes
     */
    showInteractiveElements() {
        console.log(`${this.scene.key}: Showing interactive elements after entrance`);

        // Show all component graphics (but keep them dim initially) - check for null
        if (this.componentGraphics && Array.isArray(this.componentGraphics)) {
            this.componentGraphics.forEach(item => {
                if (item && item.graphic) item.graphic.setVisible(true);
                if (item && item.label) item.label.setVisible(true);
            });
        }

        // Show all component glows (will be at alpha 0, ready for highlighting) - can be null
        if (this.componentGlows && Array.isArray(this.componentGlows)) {
            this.componentGlows.forEach(glow => {
                if (glow) glow.setVisible(true);
            });
        }

        // Show all component sprites (at their configured anatomicalAlpha, ready for highlighting) - check for null
        if (this.componentSprites && Array.isArray(this.componentSprites)) {
            this.componentSprites.forEach(sprite => {
                if (sprite) sprite.setVisible(true);
            });
        }

        // Show connection lines - check for null
        if (this.componentConnectionLines && Array.isArray(this.componentConnectionLines)) {
            this.componentConnectionLines.forEach(line => {
                if (line) line.setVisible(true);
            });
        }

        // Show side panel labels (Story 7.7)
        if (this.componentSidePanelLabels && Array.isArray(this.componentSidePanelLabels)) {
            this.componentSidePanelLabels.forEach(label => {
                if (label) label.setVisible(true);
            });
        }

        // Text blurb stays hidden until first component is shown
        // (will be shown by updateComponentDisplay)

        // Show blueprint overlay
        if (this.blueprintOverlay) {
            this.blueprintOverlay.setVisible(true);
        }

        // Show title block
        if (this.titleBlock) {
            this.titleBlock.setVisible(true);
        }

        // Show technical notations
        if (this.technicalNotations) {
            this.technicalNotations.setVisible(true);
        }
    }

    /**
     * Cleanup when scene is shutdown
     */
    shutdown() {
        console.log(`${this.scene.key}: shutdown() called - cleaning up`);

        // Clean up component graphics
        if (this.componentGraphics && Array.isArray(this.componentGraphics)) {
            this.componentGraphics.forEach(item => {
                if (item.graphic && !item.graphic.destroyed) {
                    item.graphic.destroy();
                }
                if (item.label && !item.label.destroyed) {
                    item.label.destroy();
                }
            });
        }
        this.componentGraphics = [];

        // Clean up component glows
        if (this.componentGlows && Array.isArray(this.componentGlows)) {
            this.componentGlows.forEach(glow => {
                if (glow && !glow.destroyed) {
                    glow.destroy();
                }
            });
        }
        this.componentGlows = [];

        // Clean up component sprites (Story 7.5)
        if (this.componentSprites && Array.isArray(this.componentSprites)) {
            this.componentSprites.forEach(sprite => {
                if (sprite && !sprite.destroyed) {
                    sprite.destroy();
                }
            });
        }
        this.componentSprites = [];

        // Clean up component side panel labels (Story 7.7)
        if (this.componentSidePanelLabels && Array.isArray(this.componentSidePanelLabels)) {
            this.componentSidePanelLabels.forEach(label => {
                if (label && !label.destroyed) {
                    label.destroy();
                }
            });
        }
        this.componentSidePanelLabels = [];

        // Clean up text blurb
        if (this.textBlurb && !this.textBlurb.destroyed) {
            this.textBlurb.destroy();
        }
        this.textBlurb = null;

        // Clean up pointer line
        if (this.pointerLine && !this.pointerLine.destroyed) {
            this.pointerLine.destroy();
        }
        this.pointerLine = null;

        // Clean up workshop environment assets
        if (this.workshopBackground && !this.workshopBackground.destroyed) {
            this.workshopBackground.destroy();
        }
        this.workshopBackground = null;

        if (this.projectionScreen && !this.projectionScreen.destroyed) {
            this.projectionScreen.destroy();
        }
        this.projectionScreen = null;

        if (this.projectionBeam && !this.projectionBeam.destroyed) {
            this.projectionBeam.destroy();
        }
        this.projectionBeam = null;

        // Clean up automaton diagram assets (Story 7.4)
        if (this.automatonIntact && !this.automatonIntact.destroyed) {
            this.automatonIntact.destroy();
        }
        this.automatonIntact = null;

        if (this.automatonCrossSection && !this.automatonCrossSection.destroyed) {
            this.automatonCrossSection.destroy();
        }
        this.automatonCrossSection = null;

        if (this.blueprintOverlay && !this.blueprintOverlay.destroyed) {
            this.blueprintOverlay.destroy();
        }
        this.blueprintOverlay = null;

        if (this.titleBlock && !this.titleBlock.destroyed) {
            this.titleBlock.destroy();
        }
        this.titleBlock = null;

        if (this.technicalNotations && !this.technicalNotations.destroyed) {
            this.technicalNotations.destroy();
        }
        this.technicalNotations = null;

        // Clean up saw blade video (Story 7.7)
        if (this.sawBladeVideo && !this.sawBladeVideo.destroyed) {
            this.sawBladeVideo.destroy();
        }
        this.sawBladeVideo = null;

        // Clean up saw blade sprite (Story 7.7)
        if (this.sawBladeSprite && !this.sawBladeSprite.destroyed) {
            this.sawBladeSprite.destroy();
        }
        this.sawBladeSprite = null;

        // Clean up workshop ambience (Story 7.7)
        if (this.workshopAmbience) {
            this.workshopAmbience.stop();
            this.workshopAmbience.destroy();
        }
        this.workshopAmbience = null;

        // Remove keyboard event listeners to prevent duplicates
        if (this.input && this.input.keyboard) {
            this.input.keyboard.off('keydown-SPACE');
            this.input.keyboard.off('keydown-DOWN');
            this.input.keyboard.off('keydown-UP');
        }

        // Remove click listener
        if (this.input) {
            this.input.off('pointerdown');
        }

        // Call parent shutdown if it exists
        if (super.shutdown) {
            super.shutdown();
        }
    }

    /**
     * Create workshop environment assets (background, screen, beam)
     * Story 7.3: Workshop Environment Assets
     */
    createWorkshopEnvironment() {
        console.log(`${this.scene.key}: Creating workshop environment`);

        const config = this.sceneConfig || this.getDefaultConfig();

        // Create workshop background (depth 0 - furthest back)
        if (config.assets && config.assets.background) {
            const bgConfig = config.assets.background;
            this.workshopBackground = this.add.image(
                bgConfig.x || 0,
                bgConfig.y || 0,
                'primer-workshop-bg'
            );
            this.workshopBackground.setOrigin(0, 0);
            this.workshopBackground.setDepth(0);

            // Stretch to fill entire viewport
            const viewportWidth = this.cameras.main.width;
            const viewportHeight = this.cameras.main.height;
            this.workshopBackground.setDisplaySize(viewportWidth, viewportHeight);

            console.log(`${this.scene.key}: Workshop background stretched to ${viewportWidth}x${viewportHeight}`);
        }

        // Create projection beam (depth 1 - behind screen, disabled by default)
        if (config.assets && config.assets.projectionBeam && config.assets.projectionBeam.enabled) {
            this.createProjectionBeam();
        }

        // Create projection screen (depth 3 - in front of beam, below components)
        if (config.assets && config.assets.screen) {
            const screenConfig = config.assets.screen;
            const dX = this.designWidth / 2;
            const dY = screenConfig.y !== undefined ? screenConfig.y : this.designHeight / 2;
            const dScale = screenConfig.scale || 0.7;
            const pos = this.designToScreen(dX, dY);

            this.projectionScreen = this.add.image(pos.x, pos.y, 'projection-screen');
            this.projectionScreen.setOrigin(0.5, 0.5);
            this.projectionScreen.setDepth(3);
            this.projectionScreen.setScale(this.designScaleToScreen(dScale));
            this.projectionScreen._designX = dX;
            this.projectionScreen._designY = dY;
            this.projectionScreen._designScale = dScale;
            console.log(`${this.scene.key}: Projection screen created at (${pos.x}, ${pos.y}) with scale ${this.designScaleToScreen(dScale)}`);
        }
    }

    /**
     * Create projection beam using Phaser Graphics
     * Story 7.3: Task 3 - Projection beam effect
     */
    createProjectionBeam() {
        console.log(`${this.scene.key}: Creating projection beam`);

        const config = this.sceneConfig || this.getDefaultConfig();
        const beamConfig = config.assets?.projectionBeam || {};

        this.projectionBeam = this.add.graphics();
        this.projectionBeam.setDepth(1); // Behind screen and projector, above background

        // Get beam settings
        const color = beamConfig.color ? parseInt(beamConfig.color) : 0xFFD700;
        const alpha = beamConfig.alpha !== undefined ? beamConfig.alpha : 0.4;

        // Beam positions (if projector exists, use its position, otherwise use default left side)
        const projectorPos = {
            x: config.assets?.projector?.x || 300,
            y: config.assets?.projector?.y || 360
        };

        const screenPos = {
            x: config.assets?.screen?.x || 1280,
            y: config.assets?.screen?.y || 360
        };

        // Draw trapezoidal beam (wide at screen, narrow at projector)
        this.projectionBeam.fillStyle(color, alpha);

        // Create beam path (quad approximation for trapezoid)
        const beamHeight = 400; // Height of beam at screen
        const lensHeight = 40; // Height at projector lens

        this.projectionBeam.fillTriangle(
            projectorPos.x, projectorPos.y - lensHeight / 2,  // Top of lens
            projectorPos.x, projectorPos.y + lensHeight / 2,  // Bottom of lens
            screenPos.x - 600, screenPos.y - beamHeight / 2   // Top of screen
        );

        this.projectionBeam.fillTriangle(
            projectorPos.x, projectorPos.y + lensHeight / 2,  // Bottom of lens
            screenPos.x - 600, screenPos.y - beamHeight / 2,  // Top of screen
            screenPos.x - 600, screenPos.y + beamHeight / 2   // Bottom of screen
        );

        console.log(`${this.scene.key}: Projection beam created`);
    }

    /**
     * Create automaton diagram assets (intact, cross-section, blueprint overlay, title block, technical notations)
     * Story 7.4: Automaton Base Diagrams
     */
    createAutomatonDiagrams() {
        console.log(`${this.scene.key}: Creating automaton diagrams`);

        const config = this.sceneConfig || this.getDefaultConfig();

        // Calculate center position in design space
        const designCX = this.designWidth / 2;
        const designCY = config.assets?.automatonIntact?.y !== undefined
            ? config.assets.automatonIntact.y
            : this.designHeight / 2;
        const centerPos = this.designToScreen(designCX, designCY);
        const centerX = centerPos.x;
        const centerY = centerPos.y;

        // Create intact automaton (depth 4.5 - front layer, will fall away)
        if (config.assets && config.assets.automatonIntact) {
            const automatonConfig = config.assets.automatonIntact;
            const intactScale = automatonConfig.scale || 0.7;
            this.automatonIntact = this.add.image(centerX, centerY, 'automaton-intact');
            this.automatonIntact.setOrigin(0.5, 0.5);
            this.automatonIntact.setDepth(4.5);
            this.automatonIntact.setScale(this.designScaleToScreen(intactScale));
            this.automatonIntact.setAlpha(0);
            this.automatonIntact.setVisible(false);
            this.automatonIntact._designX = designCX;
            this.automatonIntact._designY = designCY;
            this.automatonIntact._designScale = intactScale;
            console.log(`${this.scene.key}: Intact automaton created (hidden initially for entrance)`);
        }

        // Create cross-section automaton (depth 3.5 - back layer, stays visible after fall)
        if (config.assets && config.assets.automatonCrossSection) {
            const crossSectionConfig = config.assets.automatonCrossSection;
            const csScale = crossSectionConfig.scale || 0.7;
            this.automatonCrossSection = this.add.image(centerX, centerY, `${this.scene.key}-cross-section`);
            this.automatonCrossSection.setOrigin(0.5, 0.5);
            this.automatonCrossSection.setDepth(3.5);
            this.automatonCrossSection.setScale(this.designScaleToScreen(csScale));
            this.automatonCrossSection.setVisible(false);
            this.automatonCrossSection._designX = designCX;
            this.automatonCrossSection._designY = designCY;
            this.automatonCrossSection._designScale = csScale;
            console.log(`${this.scene.key}: Cross-section automaton created (hidden)`);
        }

        // Create blueprint overlay (depth 4.5 - above automaton, aged parchment aesthetic)
        if (config.assets && config.assets.blueprintOverlay) {
            const overlayConfig = config.assets.blueprintOverlay;
            const bpScale = overlayConfig.scale || 1.0;
            const bpDesignX = overlayConfig.x !== undefined ? overlayConfig.x : designCX;
            const bpDesignY = overlayConfig.y !== undefined ? overlayConfig.y : designCY;
            const bpPos = this.designToScreen(bpDesignX, bpDesignY);
            this.blueprintOverlay = this.add.image(bpPos.x, bpPos.y, 'blueprint-overlay');
            this.blueprintOverlay.setOrigin(0.5, 0.5);
            this.blueprintOverlay.setDepth(4.5);
            this.blueprintOverlay.setScale(this.designScaleToScreen(bpScale));
            this.blueprintOverlay.setAlpha(overlayConfig.alpha !== undefined ? overlayConfig.alpha : 0.4);
            this.blueprintOverlay.setBlendMode(Phaser.BlendModes.MULTIPLY);
            this.blueprintOverlay._designX = bpDesignX;
            this.blueprintOverlay._designY = bpDesignY;
            this.blueprintOverlay._designScale = bpScale;
            console.log(`${this.scene.key}: Blueprint overlay created with MULTIPLY blend mode`);
        }

        // Create automaton mask if configured (clips intact robot + saw blade to a rectangle)
        this.createAutomatonMask();

        // Create title block (depth 5 - above blueprint overlay)
        this.createTitleBlock();

        // Create technical notations (depth 5 - dimension markers, labels)
        this.createTechnicalNotations();
    }

    /**
     * Create a rectangular geometry mask for the automaton intact sprite and saw blade.
     * Config: assets.automatonMask { enabled, x, y, width, height, debug }
     * x/y are offsets relative to the automaton center. width/height define the rectangle.
     * When debug is true, a visible stroke rectangle is drawn so you can see the mask bounds.
     */
    createAutomatonMask() {
        const config = this.sceneConfig || this.getDefaultConfig();
        const maskConfig = config.assets?.automatonMask;

        if (!maskConfig || !maskConfig.enabled) {
            return;
        }

        // Store design-space mask params for recreation on resize
        const refDesignX = this.automatonIntact?._designX ?? (this.designWidth / 2);
        const refDesignY = this.automatonIntact?._designY ?? (config.assets?.automatonIntact?.y || this.designHeight / 2);
        const maskW = maskConfig.width || 600;
        const maskH = maskConfig.height || 700;
        const offsetX = maskConfig.x || 0;
        const offsetY = maskConfig.y || 0;

        this._maskDesignX = refDesignX + offsetX;
        this._maskDesignY = refDesignY + offsetY;
        this._maskDesignW = maskW;
        this._maskDesignH = maskH;

        const scaledW = maskW * this.fitScale;
        const scaledH = maskH * this.fitScale;
        const pos = this.designToScreen(this._maskDesignX, this._maskDesignY);
        const rectX = pos.x - scaledW / 2;
        const rectY = pos.y - scaledH / 2;

        console.log(`${this.scene.key}: Creating automaton mask at (${rectX}, ${rectY}) size ${scaledW}x${scaledH}`);

        this.automatonMaskShape = this.make.graphics({ add: false });
        this.automatonMaskShape.fillStyle(0xffffff);
        this.automatonMaskShape.fillRect(rectX, rectY, scaledW, scaledH);

        this.automatonMask = this.automatonMaskShape.createGeometryMask();

        if (this.automatonIntact) {
            this.automatonIntact.setMask(this.automatonMask);
            console.log(`${this.scene.key}: Mask applied to automatonIntact`);
        }

        if (maskConfig.debug) {
            this.automatonMaskDebug = this.add.graphics();
            this.automatonMaskDebug.lineStyle(2, 0x00ff00, 1);
            this.automatonMaskDebug.strokeRect(rectX, rectY, scaledW, scaledH);
            this.automatonMaskDebug.setDepth(100);
            console.log(`${this.scene.key}: Mask debug rectangle visible (green outline)`);
        }
    }

    /**
     * Apply the automaton mask to a game object (used for saw blade when created later).
     * No-op if mask is not configured/enabled.
     * @param {Phaser.GameObjects.GameObject} gameObject
     */
    applyAutomatonMask(gameObject) {
        if (this.automatonMask && gameObject && typeof gameObject.setMask === 'function') {
            gameObject.setMask(this.automatonMask);
        }
    }

    /**
     * Create title block in bottom right corner with Victorian styling
     * Story 7.4: Task 4 - Title block with technical information
     */
    createTitleBlock() {
        console.log(`${this.scene.key}: Creating title block`);

        const config = this.sceneConfig || this.getDefaultConfig();
        const titleBlockConfig = config.titleBlock || {};

        // Get design-space position (default to bottom right corner)
        const dX = titleBlockConfig.x !== undefined ? titleBlockConfig.x : this.designWidth - 420;
        const dY = titleBlockConfig.y !== undefined ? titleBlockConfig.y : this.designHeight - 170;
        const pos = this.designToScreen(dX, dY);

        // Create container for title block
        this.titleBlock = this.add.container(pos.x, pos.y);
        this.titleBlock.setDepth(5);
        this.titleBlock._designX = dX;
        this.titleBlock._designY = dY;

        // Background panel - no fill, just border
        const panel = this.add.graphics();
        panel.fillStyle(0x1a1a1a, 0);
        panel.fillRect(0, 0, 267, 100);
        panel.lineStyle(2, 0xB8860B, 0.5);
        panel.strokeRect(0, 0, 267, 100);

        const titleText = this.add.text(10, 12, 'ANATOMICAL DIAGRAM', {
            fontFamily: 'Georgia, serif',
            fontSize: '14px',
            color: '#B8860B',
            fontStyle: 'bold',
            alpha: 0.5
        });

        const subtitleText = this.add.text(10, 32, 'AI AGENT COMPONENTS', {
            fontFamily: 'Georgia, serif',
            fontSize: '12px',
            color: '#B8860B',
            alpha: 0.5
        });

        const scaleText = this.add.text(10, 54, 'SCALE: NOT TO SCALE', {
            fontFamily: 'Georgia, serif',
            fontSize: '11px',
            color: '#B8860B',
            alpha: 0.5
        });

        const workshopText = this.add.text(10, 74, 'WORKSHOP: AGENTCORE LABORATORY', {
            fontFamily: 'Georgia, serif',
            fontSize: '11px',
            color: '#B8860B',
            alpha: 0.5
        });

        this.titleBlock.add([panel, titleText, subtitleText, scaleText, workshopText]);

        console.log(`${this.scene.key}: Title block created at (${pos.x}, ${pos.y})`);
    }

    /**
     * Create technical notations and dimension markers for automaton
     * Story 7.4: Task 5 - Technical notations and dimension markers
     * Story 7.6: Made configurable via technicalNotations config
     */
    createTechnicalNotations() {
        console.log(`${this.scene.key}: Creating technical notations`);

        const config = this.sceneConfig || this.getDefaultConfig();
        const notationsConfig = config.technicalNotations || {};

        // Check if notations are disabled
        if (notationsConfig.enabled === false) {
            console.log(`${this.scene.key}: Technical notations disabled in config`);
            return;
        }

        // Only create notations if automaton exists
        if (!this.automatonIntact) {
            console.log(`${this.scene.key}: No automaton found, skipping technical notations`);
            return;
        }

        const automatonBounds = this.automatonIntact.getBounds();

        // Get configurable offsets
        const heightOffset = notationsConfig.heightLineOffset !== undefined ? notationsConfig.heightLineOffset : 50;
        const widthOffset = notationsConfig.widthLineOffset !== undefined ? notationsConfig.widthLineOffset : 30;
        const heightLabel = notationsConfig.heightLabel || '2.4m';
        const widthLabel = notationsConfig.widthLabel || '1.2m';
        const frontViewLabel = notationsConfig.frontViewLabel || 'FRONT VIEW';
        const frontViewOffsetX = notationsConfig.frontViewOffsetX !== undefined ? notationsConfig.frontViewOffsetX : 50;
        const frontViewOffsetY = notationsConfig.frontViewOffsetY !== undefined ? notationsConfig.frontViewOffsetY : 50;

        // Create container for notations
        this.technicalNotations = this.add.container(0, 0);
        this.technicalNotations.setDepth(5);

        // Height dimension line (left side)
        const heightLine = this.add.graphics();
        heightLine.lineStyle(1, 0xB8860B, 0.8);
        heightLine.beginPath();
        heightLine.moveTo(automatonBounds.left - heightOffset, automatonBounds.top);
        heightLine.lineTo(automatonBounds.left - (heightOffset - 20), automatonBounds.top);
        heightLine.moveTo(automatonBounds.left - (heightOffset - 10), automatonBounds.top);
        heightLine.lineTo(automatonBounds.left - (heightOffset - 10), automatonBounds.bottom);
        heightLine.moveTo(automatonBounds.left - heightOffset, automatonBounds.bottom);
        heightLine.lineTo(automatonBounds.left - (heightOffset - 20), automatonBounds.bottom);
        heightLine.strokePath();

        const heightText = this.add.text(
            automatonBounds.left - (heightOffset + 12.5),
            (automatonBounds.top + automatonBounds.bottom) / 2,
            heightLabel,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '14px',
                color: '#B8860B'
            }
        );
        heightText.setOrigin(0.5, 0.5);
        heightText.setAngle(-90);

        // Width dimension line (bottom)
        const widthLine = this.add.graphics();
        widthLine.lineStyle(1, 0xB8860B, 0.8);
        widthLine.beginPath();
        widthLine.moveTo(automatonBounds.left, automatonBounds.bottom + widthOffset);
        widthLine.lineTo(automatonBounds.left, automatonBounds.bottom + heightOffset);
        widthLine.moveTo(automatonBounds.left, automatonBounds.bottom + (widthOffset + 10));
        widthLine.lineTo(automatonBounds.right, automatonBounds.bottom + (widthOffset + 10));
        widthLine.moveTo(automatonBounds.right, automatonBounds.bottom + widthOffset);
        widthLine.lineTo(automatonBounds.right, automatonBounds.bottom + heightOffset);
        widthLine.strokePath();

        const widthText = this.add.text(
            (automatonBounds.left + automatonBounds.right) / 2,
            automatonBounds.bottom + widthOffset - 5,
            widthLabel,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '14px',
                color: '#B8860B'
            }
        );
        widthText.setOrigin(0.5, 1);

        // Front view label (top left) - Story 7.6: Styled to match side panel labels, configurable position
        const frontViewLabelText = this.add.text(
            automatonBounds.left - (heightOffset + frontViewOffsetX),
            automatonBounds.top - frontViewOffsetY,
            frontViewLabel,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '14px',
                color: '#B8860B',  // Brass color (same as side panel labels)
                fontStyle: 'italic'
            }
        );

        // Add all notation elements to container
        this.technicalNotations.add([
            heightLine, heightText,
            widthLine, widthText,
            frontViewLabelText
        ]);

        console.log(`${this.scene.key}: Technical notations created with offsets: height=${heightOffset}, width=${widthOffset}`);
    }

    /**
     * Create component sprites (anatomical positioning on automaton)
     * Story 7.5: Component Illustrations - Foundation & Input Groups
     */
    createComponentSprites() {
        console.log(`${this.scene.key}: Creating component sprites`);

        const config = this.sceneConfig || this.getDefaultConfig();
        const components = config.components || [];

        // Clear any existing sprites
        if (this.componentSprites && Array.isArray(this.componentSprites)) {
            this.componentSprites.forEach(sprite => {
                if (sprite && !sprite.destroyed) {
                    sprite.destroy();
                }
            });
        }
        this.componentSprites = [];

        // Initialize connection lines array
        this.componentConnectionLines = [];

        // Create array to store component sprites
        components.forEach((component, index) => {
            if (component.spritePath && component.anatomicalX !== undefined && component.anatomicalY !== undefined) {
                const spriteKey = `${this.scene.key}-sprite-${index}`;
                const dScale = component.anatomicalScale || 1.0;
                const spritePos = this.designToScreen(component.anatomicalX, component.anatomicalY);

                const sprite = this.add.image(spritePos.x, spritePos.y, spriteKey);
                sprite.setOrigin(0.5, 0.5);
                sprite.setDepth(6);
                sprite.setScale(this.designScaleToScreen(dScale));
                sprite.setAlpha(component.anatomicalAlpha || 0.5);
                sprite._designX = component.anatomicalX;
                sprite._designY = component.anatomicalY;
                sprite._designScale = dScale;

                this.componentSprites[index] = sprite;

                console.log(`${this.scene.key}: Created sprite for ${component.name} at (${spritePos.x}, ${spritePos.y}), size: ${sprite.width}x${sprite.height}, displaySize: ${sprite.displayWidth}x${sprite.displayHeight}`);

                // Initialize connection line slot
                this.componentConnectionLines[index] = null;

                // Create side panel label and connection line for Browser (index 3)
                if (index === 3 && component.sidePanelLabel && component.attachmentX !== undefined && component.attachmentY !== undefined) {
                    this.componentConnectionLines[index] = this.createSidePanelConnectionLine(component);
                    this.createSidePanelLabel(component);
                }

                // Create side panel label and connection line for Code Interpreter (index 4) - Story 7.6
                if (index === 4 && component.sidePanelLabel && component.attachmentX !== undefined && component.attachmentY !== undefined) {
                    this.componentConnectionLines[index] = this.createSidePanelConnectionLine(component);
                    this.createSidePanelLabel(component);
                }

                // Create leader line for Policy callout (index 6) - Story 7.6
                if (index === 6 && component.calloutX !== undefined && component.neckX !== undefined) {
                    this.componentConnectionLines[index] = this.createPolicyCalloutLeaderLine(component);
                }

                // Create probe lines for Evaluations cart (index 8) - Story 7.6
                if (index === 8 && component.probeTargets && component.probeOffsets) {
                    this.componentConnectionLines[index] = this.createProbeLines(component);
                }
            } else {
                // No sprite for this component (placeholder for future components)
                this.componentSprites[index] = null;
                this.componentConnectionLines[index] = null;
            }
        });

        console.log(`${this.scene.key}: Component sprites created`);
    }

    /**
     * Create dotted connection line for side panel components (Browser, Code Interpreter)
     * Story 7.5: Task 5 - Side panel connection lines
     * Story 7.6: Return graphics object for alpha synchronization
     * @param {object} componentConfig - Component configuration with attachment points
     * @returns {Phaser.GameObjects.Graphics} The connection line graphics object
     */
    createSidePanelConnectionLine(componentConfig) {
        const line = this.add.graphics();
        line.setDepth(5.5);
        this._drawSidePanelLine(line, componentConfig);
        console.log(`${this.scene.key}: Created connection line for ${componentConfig.name}`);
        return line;
    }

    _drawSidePanelLine(line, componentConfig) {
        line.clear();
        const initialAlpha = componentConfig.anatomicalAlpha !== undefined ? componentConfig.anatomicalAlpha : 0.8;
        line.lineStyle(3, 0xB8860B, initialAlpha);

        const start = this.designToScreen(componentConfig.anatomicalX, componentConfig.anatomicalY);
        const end = this.designToScreen(componentConfig.attachmentX, componentConfig.attachmentY);
        const segments = 20;
        const dx = (end.x - start.x) / segments;
        const dy = (end.y - start.y) / segments;

        for (let i = 0; i < segments; i += 2) {
            line.beginPath();
            line.moveTo(start.x + i * dx, start.y + i * dy);
            line.lineTo(start.x + (i + 1) * dx, start.y + (i + 1) * dy);
            line.strokePath();
        }
    }

    /**
     * Create side panel label for external tool components
     * Story 7.5: Task 4 - Side panel label
     * Story 7.6: Added labelOffsetY configuration support
     * @param {object} componentConfig - Component configuration with label text
     */
    createSidePanelLabel(componentConfig) {
        const offsetY = componentConfig.labelOffsetY !== undefined ? componentConfig.labelOffsetY : 200;
        const dX = componentConfig.anatomicalX;
        const dY = componentConfig.anatomicalY + offsetY;
        const pos = this.designToScreen(dX, dY);

        const label = this.add.text(pos.x, pos.y, componentConfig.sidePanelLabel, {
            fontFamily: 'Georgia, serif',
            fontSize: '14px',
            color: '#B8860B',
            fontStyle: 'italic',
            align: 'center',
            wordWrap: { width: 300 }
        });
        label.setOrigin(0.5, 0);
        label.setDepth(6);
        label._designX = dX;
        label._designY = dY;

        this.componentSidePanelLabels.push(label);

        console.log(`${this.scene.key}: Created side panel label for ${componentConfig.name} with offsetY: ${offsetY}`);
    }

    /**
     * Create leader line from Policy callout to neck position
     * Story 7.6: Task 3 - Policy callout with leader line
     * @param {object} componentConfig - Component configuration with callout and neck positions
     */
    createPolicyCalloutLeaderLine(componentConfig) {
        const line = this.add.graphics();
        line.setDepth(5.5);
        this._drawPolicyLeaderLine(line, componentConfig);
        console.log(`${this.scene.key}: Created leader line for Policy callout`);
        return line;
    }

    _drawPolicyLeaderLine(line, componentConfig) {
        line.clear();
        const callout = this.designToScreen(componentConfig.calloutX, componentConfig.calloutY);
        const neck = this.designToScreen(componentConfig.neckX, componentConfig.neckY);

        line.lineStyle(2, 0xB8860B, 0.9);
        line.beginPath();
        line.moveTo(callout.x, callout.y);
        line.lineTo(neck.x, neck.y);
        line.strokePath();

        const angle = Math.atan2(neck.y - callout.y, neck.x - callout.x);
        line.fillStyle(0xB8860B, 0.9);
        line.fillTriangle(
            neck.x, neck.y,
            neck.x - 10 * Math.cos(angle - Math.PI / 6),
            neck.y - 10 * Math.sin(angle - Math.PI / 6),
            neck.x - 10 * Math.cos(angle + Math.PI / 6),
            neck.y - 10 * Math.sin(angle + Math.PI / 6)
        );
    }

    /**
     * Create probe lines from testing cart to automaton
     * Story 7.6: Task 5 - Evaluations probe lines
     * @param {object} componentConfig - Component configuration with probe targets and offsets
     * @returns {Phaser.GameObjects.Graphics} The probe lines graphics object
     */
    createProbeLines(componentConfig) {
        const probeLines = this.add.graphics();
        probeLines.setDepth(5.5);
        this._drawProbeLines(probeLines, componentConfig);
        console.log(`${this.scene.key}: Created probe lines for Evaluations`);
        return probeLines;
    }

    _drawProbeLines(graphics, componentConfig) {
        graphics.clear();
        const initialAlpha = componentConfig.anatomicalAlpha !== undefined ? componentConfig.anatomicalAlpha : 0.8;

        componentConfig.probeTargets.forEach((target, i) => {
            const start = this.designToScreen(
                componentConfig.anatomicalX + componentConfig.probeOffsets[i].x,
                componentConfig.anatomicalY + componentConfig.probeOffsets[i].y
            );
            const end = this.designToScreen(target.x, target.y);

            graphics.lineStyle(2, 0xB8860B, initialAlpha);
            const segments = 15;
            const dx = (end.x - start.x) / segments;
            const dy = (end.y - start.y) / segments;

            for (let j = 0; j < segments; j += 2) {
                graphics.beginPath();
                graphics.moveTo(start.x + j * dx, start.y + j * dy);
                graphics.lineTo(start.x + (j + 1) * dx, start.y + (j + 1) * dy);
                graphics.strokePath();
            }
        });
    }

    /**
     * Create placeholder graphics for components without anatomical sprites
     * Uses Phaser Graphics with colored rectangles
     * Story 7.5: Only create placeholders for components that don't have sprites yet
     */
    createPlaceholderGraphics() {
        console.log(`${this.scene.key}: Creating placeholder graphics for ${this.components.length} components`);

        // Clear any existing graphics
        this.componentGraphics.forEach(graphic => {
            if (graphic && !graphic.destroyed) {
                graphic.destroy();
            }
        });
        this.componentGraphics = [];

        // Create graphics for each component
        this.components.forEach((component, index) => {
            // Skip creating placeholder if component has anatomical sprite
            if (component.spritePath && component.anatomicalX !== undefined) {
                console.log(`${this.scene.key}: Skipping placeholder for ${component.name} - has anatomical sprite`);
                this.componentGraphics.push(null); // Keep array aligned
                return;
            }

            const graphic = this.add.graphics();

            // Fill with component color (or use default gradient)
            const color = component.color ? parseInt(component.color.replace('#', ''), 16) : this.getComponentColor(index);
            graphic.fillStyle(color, 1);

            // Draw rectangle at component position
            const x = component.position?.x || 400;
            const y = component.position?.y || 300;
            const width = component.width || 150;
            const height = component.height || 100;

            graphic.fillRect(x - width / 2, y - height / 2, width, height);
            graphic.setDepth(10);

            // Add component label
            const label = this.add.text(x, y, component.name || `Component ${index}`, {
                fontSize: '20px',
                fontFamily: 'Arial',
                color: '#FFFFFF',
                align: 'center'
            });
            label.setOrigin(0.5);
            label.setDepth(11);

            // Store graphic and label for later manipulation
            this.componentGraphics.push({
                graphic: graphic,
                label: label,
                component: component
            });

            console.log(`${this.scene.key}: Created placeholder graphic for ${component.name} at (${x}, ${y})`);
        });
    }

    /**
     * Get color for component based on index (gradient)
     * @param {number} index - Component index (0-8)
     * @returns {number} Color as hex number
     */
    getComponentColor(index) {
        const colors = [
            0xFF0000, // Red
            0xFF7F00, // Orange
            0xFFFF00, // Yellow
            0x00FF00, // Green
            0x00FFFF, // Cyan
            0x0000FF, // Blue
            0x7F00FF, // Purple
            0xFF00FF, // Magenta
            0xFF7F7F  // Light Red
        ];
        return colors[index % colors.length];
    }

    /**
     * Create amber glow overlays for each component
     * Task 1: Amber glow highlight system
     * Story 7.6: Skip glow rectangles for components with anatomical sprites
     */
    createComponentGlows() {
        console.log(`${this.scene.key}: Creating amber glow overlays for ${this.components.length} components`);

        // Clear any existing glows
        this.componentGlows.forEach(glow => {
            if (glow && !glow.destroyed) {
                glow.destroy();
            }
        });
        this.componentGlows = [];

        // Get glow settings from config
        const config = this.sceneConfig || this.getDefaultConfig();
        const glowColor = config.glowColor ? parseInt(config.glowColor) : 0xFFBF00;
        const glowAlpha = config.glowAlpha !== undefined ? config.glowAlpha : 0.7;

        // Create glow graphics for each component
        this.components.forEach((component, index) => {
            // Story 7.6: Skip creating glow rectangles for components with anatomical sprites
            // The sprites will brighten (alpha change) instead
            if (component.spritePath && component.anatomicalX !== undefined) {
                console.log(`${this.scene.key}: Skipping glow rectangle for ${component.name} - has anatomical sprite`);
                this.componentGlows.push(null); // Keep array aligned
                return;
            }

            const glow = this.add.graphics();

            // Fill with warm amber color
            glow.fillStyle(glowColor, glowAlpha);

            // Calculate glow rectangle (slightly larger than component)
            const x = component.position?.x || 400;
            const y = component.position?.y || 300;
            const width = component.width || 150;
            const height = component.height || 100;

            // Draw glow rectangle with 10px padding
            glow.fillRect(x - width / 2 - 10, y - height / 2 - 10, width + 20, height + 20);

            // Set depth below text, above component
            glow.setDepth(5);

            // Start invisible (will fade in when component is selected)
            glow.setAlpha(0);

            this.componentGlows.push(glow);

            console.log(`${this.scene.key}: Created amber glow for ${component.name}`);
        });
    }

    /**
     * Show component highlight with fade-in tween
     * Task 1: Amber glow highlight system
     * Story 7.5: Brighten component sprite on highlight
     * Story 7.6: Handle null glows for components with sprites, add pulsing animation
     * @param {number} index - Component index
     */
    showComponentHighlight(index) {
        if (index < 0 || index >= this.componentGlows.length) {
            return;
        }

        const glow = this.componentGlows[index];
        const config = this.sceneConfig || this.getDefaultConfig();
        const glowAlpha = config.glowAlpha !== undefined ? config.glowAlpha : 0.7;

        // Story 7.6: Only tween glow if it exists (null for components with sprites)
        if (glow) {
            // Cancel any existing tweens on this glow
            this.tweens.killTweensOf(glow);

            // Fade in amber glow (0.5 seconds)
            this.tweens.add({
                targets: glow,
                alpha: { from: 0, to: glowAlpha },
                duration: 500,
                ease: 'Sine.easeInOut'
            });
        }

        // Story 7.5: Brighten component sprite when highlighted
        // Story 7.6: Add pulsing animation loop (alpha 0.8-1.0, scale +/- configurable %), connection lines to 1.0
        if (this.componentSprites && this.componentSprites[index]) {
            const sprite = this.componentSprites[index];
            const connectionLine = this.componentConnectionLines[index];
            this.tweens.killTweensOf(sprite);
            if (connectionLine) {
                this.tweens.killTweensOf(connectionLine);
            }

            // Get configurable pulse scale percentage (default 1%)
            const pulsePercent = config.pulseScalePercent !== undefined ? config.pulseScalePercent : 1;
            const scaleMultiplier = pulsePercent / 100;

            // Store original scale for restoration
            const originalScale = sprite.scaleX;
            const minScale = originalScale * (1 - scaleMultiplier); // e.g., -1%
            const maxScale = originalScale * (1 + scaleMultiplier); // e.g., +1%

            // Initial fade in to 1.0 for both sprite and connection line
            this.tweens.add({
                targets: sprite,
                alpha: { from: sprite.alpha, to: 1.0 },
                duration: 500,
                ease: 'Sine.easeInOut',
                onComplete: () => {
                    // Story 7.7: Optional component highlight sound
                    const audioConfig = config.audio?.componentClick;
                    if (audioConfig?.enabled && this.cache.audio.exists('component-click')) {
                        const volume = audioConfig.volume !== undefined ? audioConfig.volume : 0.2;
                        this.sound.play('component-click', { volume });
                    }

                    // After initial fade in, start pulsing loop for sprite only
                    this.tweens.add({
                        targets: sprite,
                        alpha: { from: 1.0, to: 0.8 },
                        scaleX: { from: minScale, to: maxScale },
                        scaleY: { from: minScale, to: maxScale },
                        duration: 1000,
                        ease: 'Sine.easeInOut',
                        yoyo: true,
                        repeat: -1 // Loop forever
                    });
                }
            });

            // Connection line fades to 1.0 and stays there (no pulsing)
            if (connectionLine) {
                this.tweens.add({
                    targets: connectionLine,
                    alpha: { from: connectionLine.alpha, to: 1.0 },
                    duration: 500,
                    ease: 'Sine.easeInOut'
                });
            }
        }
    }

    /**
     * Hide component highlight with fade-out tween
     * Task 1: Amber glow highlight system
     * Story 7.5: Dim component sprite when not highlighted
     * Story 7.6: Handle null glows for components with sprites
     * @param {number} index - Component index
     */
    hideComponentHighlight(index) {
        if (index < 0 || index >= this.componentGlows.length) {
            return;
        }

        const glow = this.componentGlows[index];

        // Story 7.6: Only tween glow if it exists (null for components with sprites)
        if (glow) {
            // Cancel any existing tweens on this glow
            this.tweens.killTweensOf(glow);

            // Fade out amber glow (0.5 seconds)
            this.tweens.add({
                targets: glow,
                alpha: { from: glow.alpha, to: 0 },
                duration: 500,
                ease: 'Sine.easeInOut'
            });
        }

        // Story 7.5: Dim component sprite when not highlighted
        // Story 7.6: Reset scale to original configured value, sync connection line alpha
        if (this.componentSprites && this.componentSprites[index]) {
            const config = this.sceneConfig || this.getDefaultConfig();
            const component = this.components[index];
            const targetAlpha = component?.anatomicalAlpha !== undefined ? component.anatomicalAlpha : 0.5;
            const rawScale = component?.anatomicalScale !== undefined ? component.anatomicalScale : 1.0;
            const targetScale = this.designScaleToScreen(rawScale);
            const connectionLine = this.componentConnectionLines[index];

            this.tweens.killTweensOf(this.componentSprites[index]);
            if (connectionLine) {
                this.tweens.killTweensOf(connectionLine);
            }

            // Fade out sprite
            this.tweens.add({
                targets: this.componentSprites[index],
                alpha: { from: this.componentSprites[index].alpha, to: targetAlpha },
                scaleX: { from: this.componentSprites[index].scaleX, to: targetScale },
                scaleY: { from: this.componentSprites[index].scaleY, to: targetScale },
                duration: 500,
                ease: 'Sine.easeInOut'
            });

            // Fade out connection line (if it exists)
            if (connectionLine) {
                this.tweens.add({
                    targets: connectionLine,
                    alpha: { from: connectionLine.alpha, to: targetAlpha },
                    duration: 500,
                    ease: 'Sine.easeInOut'
                });
            }
        }
    }

    /**
     * Create text blurb container with Victorian styling
     * Task 2: Component text blurb system
     * Story 7.5: Reduced by 25% for better screen layout
     */
    createTextBlurb() {
        console.log(`${this.scene.key}: Creating text blurb container`);

        // Get font from config
        const config = this.sceneConfig || this.getDefaultConfig();
        const fontFamily = config.textBlurbFont || 'Georgia, serif';

        // Create container for text blurb
        const container = this.add.container(0, 0);

        // Semi-transparent dark panel background (reduced by 25%: 400x200 -> 300x150)
        const panel = this.add.graphics();
        panel.fillStyle(0x1a1a1a, 0.85);
        panel.fillRoundedRect(0, 0, 300, 150, 10);

        // Component name (reduced by 25%: 36px -> 27px)
        const nameText = this.add.text(15, 15, '', {
            fontFamily: fontFamily,
            fontSize: '27px',
            color: '#FFD700',
            fontStyle: 'bold'
        });

        // Anatomical analogy (reduced by 25%: 24px -> 18px)
        const analogyText = this.add.text(15, 50, '', {
            fontFamily: fontFamily,
            fontSize: '18px',
            color: '#B8860B',
            fontStyle: 'italic'
        });

        // Key function (reduced by 25%: 18px -> 14px, wordWrap 360 -> 270)
        const functionText = this.add.text(15, 80, '', {
            fontFamily: fontFamily,
            fontSize: '14px',
            color: '#D4AF37',
            wordWrap: { width: 270 }
        });

        // Add all elements to container
        container.add([panel, nameText, analogyText, functionText]);
        container.setDepth(10);
        container.setAlpha(0); // Start invisible

        // Store references to text elements for easy updating
        container.nameText = nameText;
        container.analogyText = analogyText;
        container.functionText = functionText;

        this.textBlurb = container;

        console.log(`${this.scene.key}: Text blurb container created (300x150)`);
    }

    /**
     * Update text blurb content
     * Task 2: Component text blurb system
     * @param {object} componentData - Component metadata
     */
    updateTextBlurbContent(componentData) {
        if (!this.textBlurb) {
            return;
        }

        this.textBlurb.nameText.setText(componentData.name || '');
        this.textBlurb.analogyText.setText(componentData.anatomicalAnalogy || '');
        this.textBlurb.functionText.setText(componentData.keyFunction || '');
    }

    /**
     * Position text blurb beside component
     * Task 2: Component text blurb system
     * Story 7.5: Use anatomical positions for components with sprites
     * Story 7.6: Support separate blurb positioning via blurbX/blurbY config
     * @param {number} index - Component index
     */
    positionTextBlurb(index) {
        if (!this.textBlurb || index < 0 || index >= this.components.length) {
            return;
        }

        const component = this.components[index];

        // Get design-space position
        let designX, designY;
        if (component.blurbX !== undefined && component.blurbY !== undefined) {
            designX = component.blurbX;
            designY = component.blurbY;
        } else {
            designX = component.anatomicalX !== undefined ? component.anatomicalX : (component.position?.x || 400);
            designY = component.anatomicalY !== undefined ? component.anatomicalY : (component.position?.y || 300);
        }

        // Convert to screen coords before applying offset/clamping
        const screenPos = this.designToScreen(designX, designY);
        const x = screenPos.x;
        const y = screenPos.y;

        const screenWidth = this.cameras.main.width;
        let blurbX, blurbY;

        if (x > screenWidth / 2) {
            blurbX = x - (component.width || 150) / 2 - 450;
        } else {
            blurbX = x + (component.width || 150) / 2 + 20;
        }

        blurbY = y - 75;

        blurbX = Math.max(20, Math.min(screenWidth - 320, blurbX));
        blurbY = Math.max(20, Math.min(this.cameras.main.height - 170, blurbY));

        this.textBlurb.setPosition(blurbX, blurbY);
    }

    /**
     * Show text blurb with fade-in
     * Task 2: Component text blurb system
     */
    showTextBlurb() {
        if (!this.textBlurb) {
            return;
        }

        // Ensure visible (Story 7.7 - may be hidden from entrance animation)
        this.textBlurb.setVisible(true);

        // Cancel any existing tweens
        this.tweens.killTweensOf(this.textBlurb);

        // Fade in text blurb
        this.tweens.add({
            targets: this.textBlurb,
            alpha: { from: 0, to: 1 },
            duration: 500,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Hide text blurb with fade-out
     * Task 2: Component text blurb system & Task 6: Text blurb fade-out on navigation
     */
    hideTextBlurb() {
        if (!this.textBlurb) {
            return;
        }

        // Cancel any existing tweens
        this.tweens.killTweensOf(this.textBlurb);

        // Fade out text blurb
        this.tweens.add({
            targets: this.textBlurb,
            alpha: { from: this.textBlurb.alpha, to: 0 },
            duration: 500,
            ease: 'Sine.easeInOut'
        });
    }

    /**
     * Draw elegant curved pointer line connecting text to component
     * Task 3: Elegant pointer line
     * Story 7.5: Updated for smaller text blurb and edge-based positioning
     * @param {object} textBlurbPos - { x, y } position of text blurb
     * @param {object} componentPos - { x, y } position of component edge
     */
    drawPointerLine(textBlurbPos, componentPos) {
        if (!this.pointerLine) {
            this.pointerLine = this.add.graphics();
            this.pointerLine.setDepth(11); // Above text blurb
        } else {
            this.pointerLine.clear();
        }

        const config = this.sceneConfig || this.getDefaultConfig();
        const pointerColor = config.pointerColor ? parseInt(config.pointerColor) : 0xB8860B;

        // Determine if blurb is left or right of component by comparing centers
        const blurbCenterX = textBlurbPos.x + 150; // Center of 300px wide blurb
        const componentX = componentPos.x; // This is already the edge position
        const blurbOnLeft = blurbCenterX < componentX;

        // Start from appropriate edge of blurb
        const startX = blurbOnLeft ? (textBlurbPos.x + 300) : textBlurbPos.x; // Right edge if left, left edge if right
        const startY = textBlurbPos.y + 75; // Middle of text blurb (150/2 = 75)
        const endX = componentPos.x;
        const endY = componentPos.y;

        // Calculate control point for bezier curve
        const controlX = (startX + endX) / 2;
        const controlY = (startY + endY) / 2 - 30; // Curve slightly upward

        // Draw elegant curved line using Phaser path API
        this.pointerLine.lineStyle(3, pointerColor, 0.9);

        const curve = new Phaser.Curves.QuadraticBezier(
            new Phaser.Math.Vector2(startX, startY),
            new Phaser.Math.Vector2(controlX, controlY),
            new Phaser.Math.Vector2(endX, endY)
        );

        curve.draw(this.pointerLine);

        // Add arrowhead at component end
        const angle = Math.atan2(endY - controlY, endX - controlX);
        this.pointerLine.fillStyle(pointerColor, 0.9);
        this.pointerLine.fillTriangle(
            endX, endY,
            endX - 10 * Math.cos(angle - Math.PI / 6),
            endY - 10 * Math.sin(angle - Math.PI / 6),
            endX - 10 * Math.cos(angle + Math.PI / 6),
            endY - 10 * Math.sin(angle + Math.PI / 6)
        );
    }

    /**
     * Helper: Wait for tween completion (Promise-based)
     * Task 4: Component display coordination
     * @param {number} duration - Duration in milliseconds
     * @returns {Promise} Resolves after duration
     */
    waitForTween(duration) {
        return new Promise(resolve => {
            this.time.delayedCall(duration, resolve);
        });
    }

    /**
     * Skip entrance animation instantly (Story 7.7 enhancement)
     * Sets all entrance elements to their final state immediately
     */
    skipEntranceAnimation() {
        if (!this.isEntranceAnimationPlaying) {
            return; // Already complete
        }

        console.log(`${this.scene.key}: Skipping entrance animation`);
        this.entranceSkipRequested = true;

        // Kill all active tweens
        this.tweens.killAll();

        // Stop all entrance-related audio
        if (this.workshopAmbience && this.workshopAmbience.isPlaying) {
            this.workshopAmbience.stop();
        }
        this.sound.stopAll();

        // Destroy saw blade if it exists
        if (this.sawBladeVideo) {
            this.sawBladeVideo.destroy();
            this.sawBladeVideo = null;
        }
        if (this.sawBladeSprite) {
            this.sawBladeSprite.destroy();
            this.sawBladeSprite = null;
        }

        // Set all entrance elements to final state
        if (this.projectionScreen) {
            const screenDesignY = this.projectionScreen._designY ?? (this.sceneConfig?.assets?.screen?.y ?? this.designHeight / 2);
            this.projectionScreen.setY(this.designToScreen(this.designWidth / 2, screenDesignY).y);
            this.projectionScreen.setAlpha(1);
            this.projectionScreen.setVisible(true);
        }

        if (this.projectionBeam) {
            this.projectionBeam.setAlpha(1);
            this.projectionBeam.setVisible(true);
        }

        if (this.automatonIntact) {
            // Make intact version invisible (it has "fallen away")
            this.automatonIntact.setAlpha(0);
            this.automatonIntact.setVisible(false);
        }

        if (this.automatonCrossSection) {
            // Make cross-section visible and fully revealed
            this.automatonCrossSection.setVisible(true);
            this.automatonCrossSection.setAlpha(1);
        }

        // Complete the entrance
        this.completeEntranceAnimations();
    }

    /**
     * Play entrance animation sequence (Story 7.7)
     * Sequence: Screen descent → Projector activation → Automaton appearance → Pause → Saw blade cut → Front half falls → Automaton reveal
     */
    playEntranceAnimations() {
        console.log(`${this.scene.key}: Starting entrance animation sequence`);

        // Set entrance animation flag (but keep keyboard enabled for skip detection)
        this.isEntranceAnimationPlaying = true;
        this.entranceSkipRequested = false;

        // Ensure both automatons start in correct state (blank screen)
        if (this.automatonIntact) {
            this.automatonIntact.setAlpha(0);
            this.automatonIntact.setVisible(false);
        }
        if (this.automatonCrossSection) {
            this.automatonCrossSection.setVisible(false); // Hidden until projector turns on
            this.automatonCrossSection.setAlpha(1); // Already at full alpha, just hidden
        }

        // Sequence: Screen descent → Projector → Automaton → Pause → Saw blade → Front falls → Reveal
        this.animateScreenDescent()
            .then(() => this.animateProjectorActivation())
            .then(() => this.animateAutomatonAppearance())
            .then(() => this.waitForTween(2000)) // Brief pause (2 seconds)
            .then(() => {
                // Make cross-section visible now (behind intact), before saw blade
                if (this.automatonCrossSection) {
                    this.automatonCrossSection.setVisible(true);
                }
                return this.animateSawBladeCut();
            })
            .then(() => this.animateFrontHalfFalling())
            .then(() => this.animateAutomatonReveal())
            .then(() => this.completeEntranceAnimations())
            .catch(error => {
                console.error(`${this.scene.key}: Entrance animation error:`, error);
                // Gracefully complete even on error
                this.completeEntranceAnimations();
            });
    }

    /**
     * Animate screen descent from top (Story 7.7 Task 1)
     * Duration: 3.5 seconds with mechanical easing
     */
    animateScreenDescent() {
        return new Promise(resolve => {
            // Check for skip request
            if (this.entranceSkipRequested) {
                resolve();
                return;
            }

            console.log(`${this.scene.key}: Animating screen descent`);

            const config = this.sceneConfig || this.getDefaultConfig();
            const animConfig = config.animations?.screenDescent || {};

            // Play ratcheting sound
            if (this.cache.audio.exists('screen-descent')) {
                const volume = config.audio?.screenDescent?.volume !== undefined ? config.audio.screenDescent.volume : 0.4;
                this.sound.play('screen-descent', { volume });
            }

            if (this.projectionScreen) {
                const finalY = this.projectionScreen.y;
                const rawStartY = animConfig.startY !== undefined ? animConfig.startY : -800;
                const startY = this.designToScreen(this.designWidth / 2, rawStartY).y;

                this.projectionScreen.setY(startY);

                this.tweens.add({
                    targets: this.projectionScreen,
                    y: finalY,
                    duration: animConfig.duration || 3500,
                    ease: animConfig.ease || 'Sine.easeInOut',
                    onComplete: resolve
                });
            } else {
                // No screen, skip animation
                resolve();
            }
        });
    }

    /**
     * Animate projector activation (Story 7.7 Task 2)
     * Duration: 1-2 seconds with beam fade-in
     */
    animateProjectorActivation() {
        return new Promise(resolve => {
            // Check for skip request
            if (this.entranceSkipRequested) {
                resolve();
                return;
            }

            console.log(`${this.scene.key}: Animating projector activation`);

            const config = this.sceneConfig || this.getDefaultConfig();
            const animConfig = config.animations?.projectorActivation || {};

            // Play projector startup sound
            if (this.cache.audio.exists('projector-start')) {
                const volume = config.audio?.projectorStart?.volume !== undefined ? config.audio.projectorStart.volume : 0.3;
                this.sound.play('projector-start', { volume });
            }

            // Fade in projection beam (if exists)
            if (this.projectionBeam) {
                this.tweens.add({
                    targets: this.projectionBeam,
                    alpha: { from: 0, to: animConfig.beamAlpha !== undefined ? animConfig.beamAlpha : 0.4 },
                    duration: animConfig.duration || 1000,
                    ease: 'Sine.easeIn',
                    onComplete: resolve
                });
            } else {
                // No beam, just wait for sound to finish
                this.time.delayedCall(animConfig.duration || 1000, resolve);
            }
        });
    }

    /**
     * Animate intact automaton appearance (Story 7.7 Task 3)
     * Duration: 1.5 seconds fade-in
     * Automaton appears AFTER projector activates
     */
    animateAutomatonAppearance() {
        return new Promise(resolve => {
            // Check for skip request
            if (this.entranceSkipRequested) {
                resolve();
                return;
            }

            console.log(`${this.scene.key}: Animating intact automaton appearance`);

            const config = this.sceneConfig || this.getDefaultConfig();
            const animConfig = config.animations?.automatonAppearance || {};

            // Fade in intact automaton (projector now on, so image appears on screen)
            if (this.automatonIntact) {
                this.automatonIntact.setVisible(true); // Make visible now
                this.tweens.add({
                    targets: this.automatonIntact,
                    alpha: { from: 0, to: 1 },
                    duration: animConfig.duration || 1500,
                    ease: 'Sine.easeIn',
                    onComplete: resolve
                });
            } else {
                resolve();
            }
        });
    }

    /**
     * Animate saw blade cutting through automaton (Story 7.7 Task 4)
     * Duration: 6 seconds vertical cut with spinning blade
     */
    animateSawBladeCut() {
        return new Promise(resolve => {
            // Check for skip request
            if (this.entranceSkipRequested) {
                resolve();
                return;
            }

            console.log(`${this.scene.key}: Animating saw blade cut`);
            console.log(`${this.scene.key}: Cache checks - video exists: ${this.cache.video && this.cache.video.exists('saw-blade-video')}, texture exists: ${this.textures.exists('saw-blade-image')}`);

            const config = this.sceneConfig || this.getDefaultConfig();
            const animConfig = config.animations?.sawBladeCut || {};
            const imageConfig = config.assets?.sawBladeImage || {};

            // Play cutting sound (separate from video audio)
            if (this.cache.audio.exists('saw-blade-cut')) {
                const volume = config.audio?.sawBladeCut?.volume !== undefined ? config.audio.sawBladeCut.volume : 0.5;
                this.sound.play('saw-blade-cut', { volume });
            }

            if (this.cache.video && this.cache.video.exists('saw-blade-video')) {
                console.log(`${this.scene.key}: Using video for saw blade`);
                const vidDX = imageConfig.x !== undefined ? imageConfig.x : this.designWidth / 2;
                const vidDY = imageConfig.y !== undefined ? imageConfig.y : (config.assets?.automatonIntact?.y || this.designHeight / 2);
                const vidPos = this.designToScreen(vidDX, vidDY);
                const vidDScale = imageConfig.scale || 1.0;

                this.sawBladeVideo = this.add.video(vidPos.x, vidPos.y, 'saw-blade-video');
                this.sawBladeVideo.setOrigin(0.5, 0.5);
                this.sawBladeVideo.setDepth(5);
                this.sawBladeVideo.setScale(this.designScaleToScreen(vidDScale));
                this.sawBladeVideo.setMute(true);

                this.applyAutomatonMask(this.sawBladeVideo);

                this.sawBladeVideo.play();

                this.sawBladeVideo.once('complete', () => {
                    console.log(`${this.scene.key}: Saw blade video completed`);
                    if (this.sawBladeVideo) {
                        this.sawBladeVideo.destroy();
                        this.sawBladeVideo = null;
                    }
                    resolve();
                });

                this.time.delayedCall(animConfig.duration || 6000, () => {
                    if (this.sawBladeVideo) {
                        this.sawBladeVideo.destroy();
                        this.sawBladeVideo = null;
                    }
                    resolve();
                });
            } else if (this.textures.exists('saw-blade-image')) {
                console.log(`${this.scene.key}: Using spinning image for saw blade`);
                const sawDX = imageConfig.x !== undefined ? imageConfig.x : this.designWidth / 2;
                const sawDScale = imageConfig.scale || 0.3;
                const automatonDY = config.assets?.automatonIntact?.y || this.designHeight / 2;

                const sawStartDY = imageConfig.startY !== undefined ? imageConfig.startY : -100;
                const startPos = this.designToScreen(sawDX, sawStartDY);

                this.sawBladeSprite = this.add.image(startPos.x, startPos.y, 'saw-blade-image');
                this.sawBladeSprite.setOrigin(0.5, 0.5);
                this.sawBladeSprite.setDepth(4);
                this.sawBladeSprite.setScale(this.designScaleToScreen(sawDScale));

                this.applyAutomatonMask(this.sawBladeSprite);

                const duration = animConfig.duration || 6000;
                const rawEndY = imageConfig.endY !== undefined ? imageConfig.endY : (automatonDY + 500);
                const endPos = this.designToScreen(sawDX, rawEndY);

                this.tweens.add({
                    targets: this.sawBladeSprite,
                    angle: 360,
                    duration: 200,
                    repeat: -1,
                    ease: 'Linear'
                });

                this.tweens.add({
                    targets: this.sawBladeSprite,
                    y: endPos.y,
                    duration: duration,
                    ease: 'Linear',
                    onComplete: () => {
                        if (this.sawBladeSprite) {
                            this.sawBladeSprite.destroy();
                            this.sawBladeSprite = null;
                        }
                        resolve();
                    }
                });
            } else {
                // No video or image available, just wait for audio duration
                console.log(`${this.scene.key}: No saw blade video or image available, audio only`);
                this.time.delayedCall(animConfig.duration || 6000, resolve);
            }
        });
    }

    /**
     * Animate front half of automaton falling down off screen (Story 7.7 enhancement)
     * Duration: 1 second dramatic fall
     * Front half slides down and fades out after saw blade cuts through
     */
    animateFrontHalfFalling() {
        return new Promise(resolve => {
            // Check for skip request
            if (this.entranceSkipRequested) {
                resolve();
                return;
            }

            console.log(`${this.scene.key}: Animating front half falling`);

            const config = this.sceneConfig || this.getDefaultConfig();
            const animConfig = config.animations?.frontHalfFalling || {};

            if (this.automatonIntact) {
                console.log(`${this.scene.key}: Intact automaton found, alpha: ${this.automatonIntact.alpha}, y: ${this.automatonIntact.y}`);

                this.tweens.add({
                    targets: this.automatonIntact,
                    y: `+=${400 * this.fitScale}`,
                    alpha: { from: 1, to: 0 }, // Fade out as it falls
                    scale: { from: this.automatonIntact.scaleX, to: this.automatonIntact.scaleX * 0.9 }, // Slight scale reduction
                    duration: animConfig.duration || 1000, // 1 second fall
                    ease: 'Quad.easeIn', // Accelerating fall (gravity)
                    onComplete: () => {
                        console.log(`${this.scene.key}: Front half falling complete`);
                        resolve();
                    }
                });
            } else {
                console.log(`${this.scene.key}: No intact automaton found to animate falling`);
                resolve();
            }
        });
    }

    /**
     * Animate automaton reveal (Story 7.7 Task 5)
     * Transition: Cross-section is already visible behind, just needs to be shown
     * Duration: instant (no animation needed, front already fell)
     */
    animateAutomatonReveal() {
        return new Promise(resolve => {
            // Check for skip request
            if (this.entranceSkipRequested) {
                resolve();
                return;
            }

            console.log(`${this.scene.key}: Animating automaton reveal`);

            const config = this.sceneConfig || this.getDefaultConfig();

            // Play reveal sound
            if (this.cache.audio.exists('automaton-reveal')) {
                const volume = config.audio?.automatonReveal?.volume !== undefined ? config.audio.automatonReveal.volume : 0.4;
                this.sound.play('automaton-reveal', { volume });
            }

            // Cross-section should already be visible behind the intact one
            // Just ensure it's visible (should already be at full alpha)
            if (this.automatonCrossSection) {
                this.automatonCrossSection.setVisible(true);
                this.automatonCrossSection.setAlpha(1);
            }

            // Resolve immediately since no animation needed
            resolve();
        });
    }

    /**
     * Complete entrance animations (Story 7.7)
     * Re-enable user input, show interactive elements, and update state
     */
    completeEntranceAnimations() {
        console.log(`${this.scene.key}: Entrance animations complete`);

        // Re-enable user input
        this.isEntranceAnimationPlaying = false;
        if (this.input && this.input.keyboard) {
            this.input.keyboard.enabled = true;
        }

        // Show all interactive elements (components, glows, sprites, etc.)
        this.showInteractiveElements();

        // Update StateService
        if (window.stateService) {
            const currentState = window.stateService.getState();
            window.stateService.updateState({
                agentPrimer: {
                    ...currentState.agentPrimer,
                    entranceComplete: true
                }
            });
        }

        // Emit event
        this.events.emit('agentprimer:entrance-complete', {
            type: 'agentprimer:entrance-complete',
            timestamp: this.time.now
        });

        // Show initial component display
        this.updateComponentDisplay();

        // Create step progress dots
        this.createStepIndicator(this.components.length, this.currentComponentIndex);

        // Optional: Start workshop ambience loop
        this.startWorkshopAmbience();
    }

    /**
     * Start workshop ambience loop (Story 7.7 Task 7 - Optional)
     * Low volume background atmosphere
     */
    startWorkshopAmbience() {
        const config = this.sceneConfig || this.getDefaultConfig();

        if (config.audio?.workshopAmbience?.enabled && this.cache.audio.exists('workshop-ambience')) {
            const volume = config.audio.workshopAmbience.volume !== undefined ? config.audio.workshopAmbience.volume : 0.15;
            this.workshopAmbience = this.sound.add('workshop-ambience', {
                loop: true,
                volume: volume
            });
            this.workshopAmbience.play();
            console.log(`${this.scene.key}: Workshop ambience started at ${Math.round(volume * 100)}% volume`);
        }
    }


    /**
     * Recreate automaton geometry mask from stored design-space params.
     * Destroys old mask shape/debug and rebuilds at current layout metrics.
     */
    recreateAutomatonMask() {
        if (this._maskDesignW === undefined) return;

        if (this.automatonMaskShape) {
            this.automatonMaskShape.destroy();
            this.automatonMaskShape = null;
        }
        if (this.automatonMaskDebug) {
            this.automatonMaskDebug.destroy();
            this.automatonMaskDebug = null;
        }

        const scaledW = this._maskDesignW * this.fitScale;
        const scaledH = this._maskDesignH * this.fitScale;
        const pos = this.designToScreen(this._maskDesignX, this._maskDesignY);
        const rectX = pos.x - scaledW / 2;
        const rectY = pos.y - scaledH / 2;

        this.automatonMaskShape = this.make.graphics({ add: false });
        this.automatonMaskShape.fillStyle(0xffffff);
        this.automatonMaskShape.fillRect(rectX, rectY, scaledW, scaledH);

        this.automatonMask = this.automatonMaskShape.createGeometryMask();

        if (this.automatonIntact && !this.automatonIntact.destroyed) {
            this.automatonIntact.setMask(this.automatonMask);
        }
        if (this.sawBladeSprite && !this.sawBladeSprite.destroyed) {
            this.sawBladeSprite.setMask(this.automatonMask);
        }
        if (this.sawBladeVideo && !this.sawBladeVideo.destroyed) {
            this.sawBladeVideo.setMask(this.automatonMask);
        }

        const config = this.sceneConfig || this.getDefaultConfig();
        if (config.assets?.automatonMask?.debug) {
            this.automatonMaskDebug = this.add.graphics();
            this.automatonMaskDebug.lineStyle(2, 0x00ff00, 1);
            this.automatonMaskDebug.strokeRect(rectX, rectY, scaledW, scaledH);
            this.automatonMaskDebug.setDepth(100);
        }
    }

    redrawConnectionLines() {
        const config = this.sceneConfig || this.getDefaultConfig();
        const components = config.components || [];

        components.forEach((component, index) => {
            const line = this.componentConnectionLines?.[index];
            if (!line || line.destroyed) return;

            if ((index === 3 || index === 4) && component.attachmentX !== undefined) {
                this._drawSidePanelLine(line, component);
            } else if (index === 6 && component.calloutX !== undefined) {
                this._drawPolicyLeaderLine(line, component);
            } else if (index === 8 && component.probeTargets) {
                this._drawProbeLines(line, component);
            }
        });
    }

    repositionSidePanelLabels() {
        this.componentSidePanelLabels.forEach(label => {
            if (!label || label.destroyed) return;
            if (label._designX !== undefined) {
                const pos = this.designToScreen(label._designX, label._designY);
                label.setPosition(pos.x, pos.y);
            }
        });
    }

    redrawTechnicalNotations() {
        if (this.technicalNotations && !this.technicalNotations.destroyed) {
            this.technicalNotations.destroy();
            this.technicalNotations = null;
        }
        this.createTechnicalNotations();
    }

    redrawPointerLine() {
        if (!this.textBlurb || !this.pointerLine || this.currentComponentIndex === undefined) return;
        const componentData = this.components[this.currentComponentIndex];
        if (!componentData) return;

        const textBlurbPos = { x: this.textBlurb.x, y: this.textBlurb.y };
        const designCompX = componentData.anatomicalX !== undefined ? componentData.anatomicalX : (componentData.position?.x || 400);
        const designCompY = componentData.anatomicalY !== undefined ? componentData.anatomicalY : (componentData.position?.y || 300);
        const compScreenPos = this.designToScreen(designCompX, designCompY);

        const sprite = this.componentSprites[this.currentComponentIndex];
        const componentWidth = sprite ? sprite.displayWidth : (componentData.width || 150);
        const screenCenterX = this.cameras.main.width / 2;
        const blurbOnLeft = textBlurbPos.x < screenCenterX;
        const edgeOffsetX = blurbOnLeft ? -(componentWidth / 2) : (componentWidth / 2);

        const arrowOffX = (componentData.arrowOffsetX || 0) * this.fitScale;
        const arrowOffY = (componentData.arrowOffsetY || 0) * this.fitScale;
        this.drawPointerLine(textBlurbPos, { x: compScreenPos.x + edgeOffsetX + arrowOffX, y: compScreenPos.y + arrowOffY });
    }

    /**
     * Story 12-3: Override repositionContent() for responsive layout.
     * Called by ConfigurableScene when viewport resizes.
     */
    repositionContent() {
        const vw = this.cameras.main.width;
        const vh = this.cameras.main.height;

        if (this.workshopBackground && !this.workshopBackground.destroyed) {
            this.workshopBackground.setDisplaySize(vw, vh);
        }

        [this.projectionScreen, this.automatonIntact, this.automatonCrossSection, this.blueprintOverlay].forEach(obj => {
            if (!obj || obj.destroyed) return;
            if (obj._designX !== undefined) {
                const pos = this.designToScreen(obj._designX, obj._designY);
                obj.setPosition(pos.x, pos.y);
            }
            if (obj._designScale !== undefined) {
                obj.setScale(this.designScaleToScreen(obj._designScale));
            }
        });

        if (this.componentSprites) {
            this.componentSprites.forEach((sprite, index) => {
                if (!sprite || sprite.destroyed) return;
                this.tweens.killTweensOf(sprite);
                if (sprite._designX !== undefined) {
                    const pos = this.designToScreen(sprite._designX, sprite._designY);
                    sprite.setPosition(pos.x, pos.y);
                    if (sprite._designScale !== undefined) {
                        sprite.setScale(this.designScaleToScreen(sprite._designScale));
                    }
                }
                if (index !== this.currentComponentIndex) {
                    const component = this.components[index];
                    sprite.setAlpha(component?.anatomicalAlpha !== undefined ? component.anatomicalAlpha : 0.5);
                }
            });

            const idx = this.currentComponentIndex;
            if (idx !== undefined && this.componentSprites[idx] && !this.componentSprites[idx].destroyed) {
                const sprite = this.componentSprites[idx];
                const config = this.sceneConfig || this.getDefaultConfig();
                const pulsePercent = config.pulseScalePercent !== undefined ? config.pulseScalePercent : 1;
                const scaleMultiplier = pulsePercent / 100;
                const baseScale = sprite.scaleX;

                this.tweens.add({
                    targets: sprite,
                    alpha: { from: 1.0, to: 0.8 },
                    scaleX: { from: baseScale * (1 - scaleMultiplier), to: baseScale * (1 + scaleMultiplier) },
                    scaleY: { from: baseScale * (1 - scaleMultiplier), to: baseScale * (1 + scaleMultiplier) },
                    duration: 1000,
                    ease: 'Sine.easeInOut',
                    yoyo: true,
                    repeat: -1
                });
            }
        }

        this.redrawConnectionLines();
        this.repositionSidePanelLabels();

        if (this.titleBlock && !this.titleBlock.destroyed && this.titleBlock._designX !== undefined) {
            const pos = this.designToScreen(this.titleBlock._designX, this.titleBlock._designY);
            this.titleBlock.setPosition(pos.x, pos.y);
        }

        this.redrawTechnicalNotations();
        this.recreateAutomatonMask();

        if (this.textBlurb && !this.textBlurb.destroyed && this.textBlurb.alpha > 0 && this.currentComponentIndex !== undefined) {
            this.positionTextBlurb(this.currentComponentIndex);
            this.redrawPointerLine();
        }
    }

    /**
     * Setup keyboard and click handlers for component navigation
     * Spacebar/Click: advance component
     * A: previous component
     * D: next component
     * Left/Right arrows: scene navigation (handled by ConfigurableScene/BaseScene)
     */
    setupComponentNavigation() {
        console.log(`${this.scene.key}: Setting up component navigation`);

        // Helper to check if input element has focus
        const isInputFocused = () => {
            const activeElement = document.activeElement;
            return !!(activeElement && (
                activeElement.tagName === 'INPUT' ||
                activeElement.tagName === 'TEXTAREA' ||
                activeElement.isContentEditable
            ));
        };

        // Remove any existing listeners first (prevent duplicates)
        if (this.input && this.input.keyboard) {
            this.input.keyboard.off('keydown-SPACE');
            this.input.keyboard.off('keydown-DOWN');
            this.input.keyboard.off('keydown-UP');
        }
        if (this.input) {
            this.input.off('pointerdown');
        }

        // Down/Space handler (advance component or skip entrance)
        const advanceHandler = (keyName) => () => {
            if (isInputFocused()) return;
            if (this.isEntranceAnimationPlaying) {
                console.log(`${this.scene.key}: ${keyName} pressed during entrance, skipping animation`);
                this.skipEntranceAnimation();
                return;
            }
            console.log(`${this.scene.key}: ${keyName} pressed, advancing component`);
            this.advanceComponent();
        };

        this.input.keyboard.on('keydown-SPACE', advanceHandler('Space'));
        this.input.keyboard.on('keydown-DOWN', advanceHandler('Down'));

        // Up arrow handler (previous component or skip entrance)
        this.input.keyboard.on('keydown-UP', () => {
            if (isInputFocused()) return;
            if (this.isEntranceAnimationPlaying) {
                console.log(`${this.scene.key}: Up pressed during entrance, skipping animation`);
                this.skipEntranceAnimation();
                return;
            }
            console.log(`${this.scene.key}: Up pressed, going to previous component`);
            this.previousComponent();
        });

        // Click handler (advance component or skip entrance)
        // Only advance if not clicking on interactive UI elements
        this.input.on('pointerdown', (pointer) => {
            // Check if entrance animation is playing - if so, skip it
            if (this.isEntranceAnimationPlaying) {
                console.log(`${this.scene.key}: Click detected during entrance, skipping animation`);
                this.skipEntranceAnimation();
                return;
            }

            // Check if click is on navigation menu or settings menu
            const isOnNavigation = pointer.y > this.cameras.main.height - 100; // Bottom 100px reserved for nav
            const isOnSettings = pointer.x > this.cameras.main.width - 80 && pointer.y < 80; // Top-right corner

            // Check if pointer is over any interactive game object
            const objectsUnderPointer = this.input.hitTestPointer(pointer);
            const hasInteractiveObject = objectsUnderPointer.some(obj =>
                obj.input && obj.input.enabled && obj !== this.cameras.main
            );

            // Only advance component if clicking on empty space (not on UI elements)
            if (!isOnNavigation && !isOnSettings && !hasInteractiveObject) {
                console.log(`${this.scene.key}: Click detected on empty space, advancing component`);
                this.advanceComponent();
            } else {
                console.log(`${this.scene.key}: Click detected on UI element, ignoring`);
            }
        });

        console.log(`${this.scene.key}: Component navigation setup complete`);
    }

    /**
     * Advance to next component (wraps at end)
     */
    advanceComponent() {
        this.currentComponentIndex = (this.currentComponentIndex + 1) % this.components.length;
        this.updateComponentIndex();
    }

    /**
     * Go to previous component (wraps at beginning)
     */
    previousComponent() {
        this.currentComponentIndex = (this.currentComponentIndex - 1 + this.components.length) % this.components.length;
        this.updateComponentIndex();
    }

    /**
     * Go to next component (same as advance)
     */
    nextComponent() {
        this.advanceComponent();
    }

    /**
     * Update component index in StateService and emit event
     */
    updateComponentIndex() {
        // Clamp to valid range (0-8)
        this.currentComponentIndex = Math.max(0, Math.min(this.components.length - 1, this.currentComponentIndex));

        this.updateStepIndicator(this.currentComponentIndex);

        console.log(`${this.scene.key}: Component index updated to ${this.currentComponentIndex}`);

        // Update StateService
        if (window.stateService) {
            const state = window.stateService.getState();
            window.stateService.updateState({
                agentPrimer: {
                    ...state.agentPrimer,
                    currentComponentIndex: this.currentComponentIndex
                }
            });
        }

        // Emit event
        const component = this.components[this.currentComponentIndex];
        this.events.emit('agentprimer:component-changed', {
            type: 'agentprimer:component-changed',
            data: {
                index: this.currentComponentIndex,
                component: component
            },
            timestamp: this.time.now
        });

        // Update visual display
        this.updateComponentDisplay();
    }

    /**
     * Update component display (highlight current, dim others)
     * Task 4: Component display coordination
     */
    async updateComponentDisplay() {
        console.log(`${this.scene.key}: Updating component display for index ${this.currentComponentIndex}`);

        const newIndex = this.currentComponentIndex;
        const oldIndex = this.previousComponentIndex !== undefined ? this.previousComponentIndex : -1;

        // Dim cross-section to configured alpha on first component display
        if (!this._crossSectionDimmed && this.automatonCrossSection && !this.automatonCrossSection.destroyed) {
            this._crossSectionDimmed = true;
            const csConfig = (this.sceneConfig || {}).assets?.automatonCrossSection || {};
            const targetAlpha = csConfig.componentAlpha ?? 1;
            if (targetAlpha < 1) {
                this.tweens.add({
                    targets: this.automatonCrossSection,
                    alpha: targetAlpha,
                    duration: 500,
                    ease: 'Sine.easeInOut'
                });
            }
        }

        // Sequence: fade out previous → fade in new highlight → show text blurb → draw pointer

        // 1. Fade out previous highlight and text (if exists)
        if (oldIndex >= 0 && oldIndex !== newIndex) {
            this.hideComponentHighlight(oldIndex);
            this.hideTextBlurb();
            await this.waitForTween(500); // Wait for fade out
        }

        // 2. Fade in new highlight
        this.showComponentHighlight(newIndex);

        // 3. Update text blurb content
        const componentData = this.components[newIndex];
        this.updateTextBlurbContent(componentData);

        // 4. Narrate the component (if narration enabled)
        this.narrateText(componentData.narration, { stepIndex: newIndex });

        // 5. Position text blurb beside component
        this.positionTextBlurb(newIndex);

        // 6. Show text blurb
        this.showTextBlurb();

        // 7. Draw pointer line to component edge (not center)
        const textBlurbPos = {
            x: this.textBlurb.x,
            y: this.textBlurb.y
        };
        const designCompX = componentData.anatomicalX !== undefined ? componentData.anatomicalX : (componentData.position?.x || 400);
        const designCompY = componentData.anatomicalY !== undefined ? componentData.anatomicalY : (componentData.position?.y || 300);
        const compScreenPos = this.designToScreen(designCompX, designCompY);
        const componentCenterX = compScreenPos.x;
        const componentCenterY = compScreenPos.y;

        // Calculate component edge position based on blurb side
        // Get sprite width to calculate edge offset
        const sprite = this.componentSprites[newIndex];
        const componentWidth = sprite ? sprite.displayWidth : (componentData.width || 150);

        // If blurb is on left side of screen, point to left edge of component
        // If blurb is on right side, point to right edge of component
        const screenCenterX = this.cameras.main.width / 2;
        const blurbOnLeft = textBlurbPos.x < screenCenterX;
        const edgeOffsetX = blurbOnLeft ? -(componentWidth / 2) : (componentWidth / 2);

        const arrowOffX = (componentData.arrowOffsetX || 0) * this.fitScale;
        const arrowOffY = (componentData.arrowOffsetY || 0) * this.fitScale;
        const componentPos = {
            x: componentCenterX + edgeOffsetX + arrowOffX,
            y: componentCenterY + arrowOffY
        };
        this.drawPointerLine(textBlurbPos, componentPos);

        // 7. Update component graphics/sprites alpha (dim/highlight)
        this.componentGraphics.forEach((item, index) => {
            if (!item) return; // Skip null entries (components with anatomical sprites)

            if (index === newIndex) {
                // Highlight current component
                item.graphic.setAlpha(1);
                item.label.setAlpha(1);
                item.label.setScale(1.2);
            } else {
                // Dim other components
                item.graphic.setAlpha(0.3);
                item.label.setAlpha(0.5);
                item.label.setScale(1);
            }
        });

        // 8. Emit completion event
        this.events.emit('agentprimer:component-displayed', {
            type: 'agentprimer:component-displayed',
            data: {
                index: newIndex,
                component: componentData,
                groupName: componentData.group
            },
            timestamp: this.time.now
        });

        // Store previous index for next transition
        this.previousComponentIndex = newIndex;
    }

    /**
     * Get default config if no JSON config loaded
     */
    getDefaultConfig() {
        return {
            sceneId: 'AgentPrimerScene',
            background: {
                color: '#1a1a1a'
            },
            assets: {
                background: {
                    path: 'assets/scenes/3-agent-primer/workshop-background.png',
                    x: 0,
                    y: 0,
                    scale: 1.0
                },
                screen: {
                    path: 'assets/scenes/3-agent-primer/projection-screen.png',
                    x: 1280,
                    y: 720,
                    scale: 0.5
                },
                projectionBeam: {
                    enabled: false,
                    color: '0xFFD700',
                    alpha: 0.4,
                    dustParticles: false
                }
            },
            text: [
                {
                    content: 'Agent Primer',
                    fontSize: '48px',
                    color: '#FFD700',
                    y: 50
                },
                {
                    content: 'Use Spacebar/Click to advance • A/D to navigate components • Arrow keys to change scenes',
                    fontSize: '20px',
                    color: '#CCCCCC',
                    y: 550
                }
            ],
            components: [
                { id: 0, name: 'Runtime', position: { x: 200, y: 200 }, width: 150, height: 100, color: '0xff0000', group: 'Foundation' },
                { id: 1, name: 'Memory', position: { x: 400, y: 200 }, width: 150, height: 100, color: '0xff7f00', group: 'Foundation' },
                { id: 2, name: 'Gateway', position: { x: 600, y: 200 }, width: 150, height: 100, color: '0xffff00', group: 'Input' },
                { id: 3, name: 'Browser', position: { x: 800, y: 200 }, width: 150, height: 100, color: '0x00ff00', group: 'Input' },
                { id: 4, name: 'Code Interpreter', position: { x: 200, y: 350 }, width: 150, height: 100, color: '0x00ffff', group: 'Processing' },
                { id: 5, name: 'Identity', position: { x: 400, y: 350 }, width: 150, height: 100, color: '0x0000ff', group: 'Processing' },
                { id: 6, name: 'Policy', position: { x: 600, y: 350 }, width: 150, height: 100, color: '0x7f00ff', group: 'Monitoring' },
                { id: 7, name: 'Observability', position: { x: 800, y: 350 }, width: 150, height: 100, color: '0xff00ff', group: 'Monitoring' },
                { id: 8, name: 'Evaluations', position: { x: 400, y: 500 }, width: 150, height: 100, color: '0xff7f7f', group: 'Monitoring' }
            ],
            navigation: {
                bottom: true,
                keyboard: true
            },
            controls: {
                keyboardShortcuts: true
            },
            transition: {
                fadeIn: 500,
                fadeOut: 500
            }
        };
    }
}
