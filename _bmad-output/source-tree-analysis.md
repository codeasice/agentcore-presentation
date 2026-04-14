# Source Tree Analysis

## Project Root Structure

```
agentcore-demo/
├── src/                          # Source code directory
│   ├── main.js                   # Entry point - Game initialization and Phaser config
│   ├── smoke-test-main.js        # Smoke test entry point
│   ├── managers/                  # Manager classes for orchestration
│   │   ├── SceneManager.js       # Handles scene transitions and navigation
│   │   └── ConfigManager.js      # Loads and manages scene configuration files
│   └── scenes/                    # Scene classes (Phaser scenes)
│       ├── BaseScene.js           # Base class for all scenes (common functionality)
│       ├── StartScene.js         # Start screen with loading animation
│       ├── OpeningScene.js          # Animated intro scene (steampunk balloon)
│       ├── ConfigurableScene.js   # Generic configurable scene (extends OpeningScene)
│       ├── OpenerScene.js         # Opening scene (extends ConfigurableScene)
│       ├── AboutScene.js   # Introduction content scene
│       ├── AgentPrimerScene.js    # Agent primer content scene
│       ├── UtopiaScene.js         # Utopia content scene
│       ├── ProblemScene.js        # Problem content scene
│       ├── AgentCoreOverviewScene.js  # AgentCore overview scene
│       ├── WorkshopScene.js       # Workshop content scene
│       ├── WorldScene.js          # World content scene
│       ├── ConclusionScene.js     # Conclusion content scene
│       └── SmokeTestScene.js      # Smoke test/debug scene
│
├── config/                        # Configuration files
│   └── scenes/                    # Scene configuration JSON files
│       ├── opening.json             # OpeningScene configuration
│       ├── opener.json            # OpenerScene configuration
│       ├── about.json      # AboutScene configuration
│       ├── agent-primer.json      # AgentPrimerScene configuration
│       ├── utopia.json             # UtopiaScene configuration
│       ├── problem.json            # ProblemScene configuration
│       ├── agentcore-overview.json # AgentCoreOverviewScene configuration
│       ├── workshop.json           # WorkshopScene configuration
│       ├── world.json              # WorldScene configuration
│       └── conclusion.json         # ConclusionScene configuration
│
├── public/                        # Static assets (served by Vite)
│   ├── assets/                    # Game assets
│   │   ├── audio/                 # Audio files (music, sound effects)
│   │   │   ├── intro-theme.mp3
│   │   │   ├── city-ambient.mp3
│   │   │   ├── propeller.mp3
│   │   │   └── [Steampunk music files]
│   │   └── intro/                 # Intro scene assets
│   │       ├── city-background.jpg
│   │       ├── balloon.png
│   │       ├── basket.png
│   │       ├── cloud.png
│   │       ├── propeller.png
│   │       └── [other intro assets]
│   ├── favicon.png                # Site favicon
│   └── loading.png                   # Loading screen image
│
├── _bmad/                         # BMAD methodology files (not part of app)
│   └── [BMAD workflow and agent definitions]
│
├── _bmad-output/                  # BMAD output directory
│   ├── analysis/                  # Analysis documents
│   ├── planning-artifacts/        # Planning artifacts
│   └── [generated documentation]
│
├── index.html                     # Main HTML entry point
├── smoke-test.html                # Smoke test HTML file
├── package.json                    # Node.js dependencies and scripts
├── package-lock.json              # Dependency lock file
├── vite.config.js                 # Vite build configuration
├── README.md                       # Project documentation
└── .gitignore                     # Git ignore patterns
```

## Critical Directories

### `src/` - Source Code
**Purpose**: Contains all application source code

**Key Files**:
- `main.js`: Application entry point, initializes Phaser game, creates managers
- `managers/`: Orchestration layer (scene management, configuration loading)
- `scenes/`: Phaser scene classes (presentation content)

**Entry Points**:
- `main.js` → Main application entry
- `smoke-test-main.js` → Smoke test entry

### `config/scenes/` - Scene Configuration
**Purpose**: JSON configuration files that define scene behavior

**Pattern**: Each scene has a corresponding JSON file
- Scene class: `src/scenes/OpeningScene.js`
- Configuration: `config/scenes/opening.json`

**Benefits**:
- Modify scene behavior without code changes
- Easy content updates
- Separation of content and logic

### `public/assets/` - Static Assets
**Purpose**: Game assets (images, audio) served by Vite

**Structure**:
- `audio/`: Music and sound effects
- `intro/`: Intro scene specific assets
- Other scene assets would go in `[scene-name]/` folders

**Loading**: Assets referenced in scene configs, loaded by Phaser

### `public/` - Public Root
**Purpose**: Files served directly by web server

**Key Files**:
- `index.html`: Main HTML entry point
- `favicon.png`: Site icon
- `loading.png`: Loading screen image

## Entry Points

### Primary Entry Point
**File**: `index.html` → `src/main.js`

**Flow**:
1. `index.html` loads
2. Script tag loads `src/main.js` (ES6 module)
3. `main.js` creates `Game` class
4. `Game` initializes `ConfigManager` and preloads configs
5. `Game` creates Phaser game instance with scene array
6. `SceneManager` handles scene transitions

### Smoke Test Entry Point
**File**: `smoke-test.html` → `src/smoke-test-main.js`

**Purpose**: Quick test/debug entry point

## Architecture Patterns

### Scene Inheritance Hierarchy
```
Phaser.Scene (base Phaser class)
  └── BaseScene (common functionality)
      └── OpeningScene (complex intro with animations)
          └── ConfigurableScene (generic configurable scene)
              └── [Content Scenes] (OpenerScene, AboutScene, etc.)
```

### Manager Pattern
- **SceneManager**: Orchestrates scene lifecycle and transitions
- **ConfigManager**: Handles configuration loading and caching

### Configuration-Driven Design
- Scenes defined in JSON files
- Behavior configurable without code changes
- Easy content management

## Integration Points

### Scene → Config
- Scenes load configs via `ConfigManager.loadConfig(sceneId)`
- Configs define visual elements, audio, transitions

### Manager → Scene
- `SceneManager` controls scene transitions
- Scenes register with `SceneManager` for navigation

### Asset Loading
- Assets defined in scene configs
- Phaser loader loads assets in `preload()` phase
- Assets cached by Phaser for reuse

## Build Output

**Directory**: `dist/` (generated by Vite, not in repo)

**Contents**:
- Bundled JavaScript
- Processed assets
- `index.html` (copied)
- Static assets (from `public/`)

## Development vs Production

### Development
- Vite dev server serves files
- Hot module replacement
- Source maps enabled

### Production
- `npm run build` creates `dist/`
- Static files ready for deployment
- Optimized and minified

## File Naming Conventions

### Scene Classes
- PascalCase: `OpeningScene.js`, `BaseScene.js`
- Matches class name exactly

### Configuration Files
- kebab-case: `opening.json`, `agent-primer.json`
- Lowercase, hyphens for word separation

### Asset Files
- kebab-case or lowercase: `city-background.jpg`, `intro-theme.mp3`
- Descriptive names

## Dependencies

### External (node_modules/)
- `phaser`: Game engine (^3.80.1)
- `vite`: Build tool (^5.0.0)

### Internal
- All code in `src/` uses ES6 modules
- No internal package dependencies
