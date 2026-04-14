# UI Component Inventory - Main

## Overview

This application uses **Phaser 3** for rendering, which uses a canvas-based approach rather than traditional DOM-based UI components. "Components" in this context refer to **scene classes** and **visual elements** within Phaser scenes.

## Scene Components (14 Total)

### Base Scene Classes

1. **BaseScene** (`src/scenes/BaseScene.js`)
   - Base class for all presentation scenes
   - Provides common functionality: background, audio, controls, navigation menu
   - All other scenes extend this

2. **ConfigurableScene** (`src/scenes/ConfigurableScene.js`)
   - Generic scene that loads configuration from JSON files
   - Extends `OpeningScene` to inherit world coordinates, particles, animations
   - Supports text, backgrounds, audio, transitions

### Specific Scene Implementations

3. **StartScene** (`src/scenes/StartScene.js`)
   - Start screen with bouncing loading image and start button
   - Generic and non-configurable

4. **OpeningScene** (`src/scenes/OpeningScene.js`)
   - Animated intro scene with steampunk balloon, city background
   - Complex animations, particle effects, audio management
   - World coordinate system, parallax effects

5. **OpenerScene** (`src/scenes/OpenerScene.js`)
   - Opening scene (extends ConfigurableScene)

6. **AboutScene** (`src/scenes/AboutScene.js`)
   - Introduction content scene (extends ConfigurableScene)

7. **AgentPrimerScene** (`src/scenes/AgentPrimerScene.js`)
   - Agent primer content scene (extends ConfigurableScene)

8. **UtopiaScene** (`src/scenes/UtopiaScene.js`)
   - Utopia content scene (extends ConfigurableScene)

9. **ProblemScene** (`src/scenes/ProblemScene.js`)
   - Problem content scene (extends ConfigurableScene)

10. **AgentCoreOverviewScene** (`src/scenes/AgentCoreOverviewScene.js`)
    - AgentCore overview content scene (extends ConfigurableScene)

11. **WorkshopScene** (`src/scenes/WorkshopScene.js`)
    - Workshop content scene (extends ConfigurableScene)

12. **WorldScene** (`src/scenes/WorldScene.js`)
    - World content scene (extends ConfigurableScene)

13. **ConclusionScene** (`src/scenes/ConclusionScene.js`)
    - Conclusion content scene (extends ConfigurableScene)

14. **SmokeTestScene** (`src/scenes/SmokeTestScene.js`)
    - Smoke test/debug scene

## Manager Components

### SceneManager (`src/managers/SceneManager.js`)
- Handles scene transitions
- Manages scene order and navigation
- Loads scene configurations

### ConfigManager (`src/managers/ConfigManager.js`)
- Loads and caches scene configuration files
- Provides default configurations
- Manages configuration lifecycle

## Visual Element Types

### Phaser Game Objects Used

1. **Images**: Background images, sprites, textures
2. **Text**: Phaser text objects for UI text
3. **Graphics**: Programmatically drawn shapes (rectangles, circles)
4. **Particles**: Particle systems for effects (smoke, etc.)
5. **Sprites**: Animated sprites (balloon, propellers, vehicles)
6. **Audio**: Music and sound effects via Phaser audio system
7. **Cameras**: Camera controls for pan, zoom, follow

## Component Patterns

### Inheritance Hierarchy
```
Phaser.Scene
  └── BaseScene
      └── OpeningScene
          └── ConfigurableScene
              ├── OpenerScene
              ├── AboutScene
              ├── AgentPrimerScene
              ├── UtopiaScene
              ├── ProblemScene
              ├── AgentCoreOverviewScene
              ├── WorkshopScene
              ├── WorldScene
              └── ConclusionScene
```

### Configuration-Driven Design
- Scenes are configured via JSON files in `config/scenes/`
- Behavior defined in configuration, not hardcoded
- Easy to modify scenes without code changes

## Reusable Elements

### Navigation Menu
- Collapsible menu at bottom center
- Hidden by default, shows on hover
- Scene navigation controls
- Implemented in `BaseScene`

### Audio Controls
- Mute/unmute button
- Volume controls
- Implemented in `OpeningScene` and available to other scenes

## Design System

### Visual Style
- **Theme**: Steampunk/Victorian
- **Color Palette**: Dark backgrounds (#1a1a1a), gold accents (#FFD700)
- **Typography**: Courier New monospace font
- **Aesthetic**: Industrial, mechanical, brass/copper tones

### Interaction Patterns
- Keyboard shortcuts (SPACE, ENTER, LEFT, RIGHT arrows)
- Navigation menu (hover to reveal)
- Click-to-advance (disabled in favor of menu)
- Auto-advance (configurable per scene)
