# Development Guide - Main

## Prerequisites

- **Node.js**: v16 or higher
- **npm**: Comes with Node.js (or use yarn/pnpm)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

This installs:
- `phaser` (^3.80.1) - Game engine
- `vite` (^5.0.0) - Build tool and dev server

## Development

### Start Development Server

```bash
npm run dev
```

This will:
- Start Vite development server
- Open browser at `http://localhost:3000`
- Enable hot module replacement
- Show source maps for debugging

### Development Server Configuration

From `vite.config.js`:
- **Port**: 3000
- **Auto-open**: Enabled (opens browser automatically)
- **Base path**: `./` (relative paths for deployment)

## Building for Production

### Build Command

```bash
npm run build
```

This creates:
- `dist/` directory with optimized production build
- Bundled JavaScript (minified)
- Processed assets
- Source maps (enabled in config)

### Build Configuration

From `vite.config.js`:
- **Output directory**: `dist/`
- **Assets directory**: `assets/`
- **Source maps**: Enabled (`sourcemap: true`)

### Preview Production Build

```bash
npm run preview
```

Starts a local server to preview the production build:
- Serves files from `dist/`
- Useful for testing production build locally

### Serve on Custom Port

```bash
npm run serve
```

Runs `vite preview --port 8080` for custom port testing.

## Project Structure

### Source Code
- `src/` - All source code
- `src/main.js` - Entry point
- `src/scenes/` - Scene classes
- `src/managers/` - Manager classes

### Configuration
- `config/scenes/` - Scene JSON configurations
- `vite.config.js` - Build configuration

### Assets
- `public/assets/` - Game assets (images, audio)
- Assets referenced in scene configs

## Development Workflow

### Creating a New Scene

1. **Create scene class** in `src/scenes/`:
   ```javascript
   import { ConfigurableScene } from './ConfigurableScene';

   export class MyScene extends ConfigurableScene {
       constructor() {
           super({ sceneId: 'MyScene', configKey: 'my-scene' });
       }
   }
   ```

2. **Create configuration file** in `config/scenes/my-scene.json`

3. **Register scene** in `src/main.js`:
   ```javascript
   import { MyScene } from './scenes/MyScene';

   scene: [
       // ... existing scenes
       MyScene
   ]
   ```

4. **Add to scene order** in `src/managers/SceneManager.js`:
   ```javascript
   this.sceneOrder = [
       // ... existing scenes
       'MyScene'
   ];
   ```

### Modifying Scene Content

- Edit JSON files in `config/scenes/` (no code changes needed)
- Changes reflect immediately in dev server (hot reload)

### Adding Assets

1. Place assets in `public/assets/[scene-name]/`
2. Reference in scene config JSON
3. Assets automatically served by Vite

## Testing

### Smoke Test

A smoke test entry point is available:
- File: `smoke-test.html` → `src/smoke-test-main.js`
- Quick test/debug entry point

### Browser DevTools

- Use browser DevTools console for debugging
- Phaser debug mode can be enabled in game config
- Monitor FPS in Phaser debug mode

## Common Development Tasks

### Adding New Audio

1. Place audio file in `public/assets/audio/`
2. Reference in scene config:
   ```json
   {
     "background": {
       "music": {
         "file": "assets/audio/my-music.mp3",
         "key": "my-music",
         "volume": 0.7
       }
     }
   }
   ```

### Adding New Images

1. Place image in `public/assets/[scene-name]/`
2. Reference in scene config:
   ```json
   {
     "background": {
       "image": "assets/[scene-name]/my-image.png",
       "textureKey": "my-image"
     }
   }
   ```

### Modifying Scene Transitions

Edit `transition` section in scene config:
```json
{
  "transition": {
    "type": "fade",
    "duration": 2000,
    "nextScene": "NextSceneName"
  }
}
```

## Environment Variables

Currently no environment variables used. If needed:
- Create `.env` file in project root
- Access via `import.meta.env` in Vite
- Add to `.gitignore` (already configured)

## Debugging Tips

1. **Console Logging**: Extensive console.log statements in scene classes
2. **Phaser Debug**: Enable debug mode in game config
3. **Browser DevTools**: Use for breakpoints and inspection
4. **Source Maps**: Enabled for easier debugging

## Performance Considerations

- **Asset Loading**: Assets loaded on-demand per scene
- **Memory Management**: Phaser handles texture caching
- **FPS Monitoring**: Use Phaser debug mode to monitor performance

## Troubleshooting

### Assets Not Loading
- Check file paths in scene configs (must start with `/` or relative to `public/`)
- Verify assets exist in `public/assets/`
- Check browser console for 404 errors

### Scene Not Appearing
- Verify scene registered in `src/main.js`
- Check scene order in `SceneManager.js`
- Verify scene config file exists and is valid JSON

### Build Errors
- Clear `node_modules/` and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`
- Check for syntax errors in source files

## Coordinate Systems

This project uses two mathematically equivalent coordinate systems for mapping design-space positions to screen-space positions. Both produce identical screen coordinates when given the same inputs, but serve different architectural roles.

### OpeningScene: World Coordinate System

- **API:** `worldToScreen(worldX, worldY)`, `screenToWorld(screenX, screenY)`
- **Scale factor:** `worldScale = Math.min(screenW / worldWidth, screenH / worldHeight)`
- **Dimensions:** `worldWidth` / `worldHeight` derived from the actual background image (currently 1920x1080)
- **Background mode:** FIT — maintains full image visibility, letterbox bars appear at non-16:9 aspect ratios
- **Used by:** OpeningScene and its parallax system (balloon, city elements, smoke emitters, foreground layers)

### ConfigurableScene: Design-Resolution System

- **API:** `designToScreen(designX, designY)`, `designToScreenScale(designScale)`
- **Scale factor:** `fitScale = Math.min(screenW / designWidth, screenH / designHeight)`
- **Dimensions:** Fixed `designWidth = 1920`, `designHeight = 1080`
- **Background mode:** COVER for backgrounds (no bars), FIT for content overlay
- **Used by:** All ConfigurableScene subclasses (AgentPrimer, Vision, AgentCoreOverview, etc.)

### Why Two Systems Coexist

The systems are **numerically identical** (same math, same 1920x1080 dimensions, same scale factor). They remain separate because:

1. **Different background scaling intent** — OpeningScene's FIT mode preserves the full parallax composition; ConfigurableScene's COVER mode fills the screen for content scenes
2. **Risk avoidance** — OpeningScene's parallax animation system (balloon paths, smoke emitters, city element repositioning) is complex and working correctly; unifying the API would risk breaking it with no functional benefit
3. **Historical** — OpeningScene's world system predates the design-resolution system and uses image-derived dimensions rather than fixed constants

**Decision reference:** See `_bmad-output/implementation-artifacts/12-6-align-opening-scene-optional.md` for the full analysis.

## Code Style

- **ES6 Modules**: Use `import/export` syntax
- **PascalCase**: Scene class names
- **kebab-case**: Configuration file names
- **Comments**: JSDoc-style comments for classes and methods

## Git Workflow

### Ignored Files (from `.gitignore`)
- `node_modules/` - Dependencies
- `dist/` - Build output
- `.env*` - Environment variables
- IDE files (`.vscode/`, `.idea/`)
- OS files (`.DS_Store`, `Thumbs.db`)
- Log files

### Committed Files
- Source code (`src/`)
- Configuration (`config/`, `vite.config.js`)
- Static assets (`public/`)
- Project files (`package.json`, `README.md`, etc.)
