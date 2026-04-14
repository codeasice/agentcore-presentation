# Reusable Scene System Design

## Overview

Create a reusable scene system for the web-based Phaser presentation that can be scripted and controlled. Each scene supports common features and can be configured via JSON/YAML scripts.

## Core Scene Features

All scenes support these common features:

### 1. Mouse/Button/Clicker Control
- **Next/Previous buttons** - Navigate through scene steps
- **Click anywhere** - Advance to next step
- **Keyboard shortcuts** - Space/Arrow keys for navigation
- **Clicker support** - Presentation remote control
- **Auto-advance** - Optional timer-based progression

### 2. Animations
- **Animated GIFs** - Pre-rendered animations
- **Sprite animations** - Phaser sprite sheet animations
- **Tween animations** - Smooth transitions
- **Particle effects** - Steam, sparks, etc.
- **Idle animations** - Character breathing, blinking

### 3. Camera Controls
- **Pan around screen** - Smooth camera movement
- **Zoom in/out** - Focus on specific elements
- **Follow target** - Camera follows character/object
- **Shake effect** - For dramatic moments
- **Fade transitions** - Between scenes/steps

### 4. Visual Effects
- **Blur background** - Focus on foreground
- **Depth of field** - Parallax layers
- **Lighting effects** - Dynamic shadows, highlights
- **Color grading** - Mood adjustments
- **Overlay effects** - Vignette, film grain

### 5. Text/Modal System
- **Text overlays** - Narration, instructions
- **Modal windows** - Code snippets, commands
- **Speech bubbles** - Character dialogue
- **Subtitles** - For accessibility
- **Typewriter effect** - Text appears gradually

### 6. Audio System
- **Background music** - Scene-specific tracks
- **Sound effects** - UI clicks, mechanical sounds
- **Voice narration** - Your voice or TTS
- **Ambient sounds** - Workshop sounds, city sounds
- **Audio mixing** - Volume control, fade in/out

### 7. Cutscenes
- **Pre-rendered sequences** - Video or animated sequences
- **Scripted animations** - Timeline-based
- **Camera choreography** - Cinematic movements
- **Transitions** - Fade, wipe, zoom

### 8. AI Command Control
- **Voice commands** - "Next scene", "Show code"
- **Agent control** - Agent can trigger scene changes
- **Automated progression** - Agent controls presentation flow
- **Interactive responses** - Agent responds to scene events

## Scene Types

### 1. Intro Scene
**Purpose:** Animated intro before presentation starts
**Features:**
- Looping animation
- AgentCore branding
- Steampunk theme
- Background music
- Auto-advance or click to start

### 2. Static Scene
**Purpose:** Display static content (images, text)
**Features:**
- Image display
- Text overlay
- Pan/zoom controls
- Background music
- Click to advance

### 3. Video Scene
**Purpose:** Play video content (Sora videos, cutscenes)
**Features:**
- Video playback
- Controls (play/pause/skip)
- Overlay text
- Background music fade
- Auto-advance when complete

### 4. Interactive Scene
**Purpose:** User interaction (workshop, game world)
**Features:**
- Clickable objects
- Character control
- Real-time updates
- Agent integration
- Multiple interaction points

### 5. Teaching Moment Scene
**Purpose:** Show code/commands (modals, diagrams)
**Features:**
- Modal window
- Code display
- Syntax highlighting
- Zoom/pan code
- Click to close/advance

### 6. Transition Scene
**Purpose:** Smooth transitions between major sections
**Features:**
- Fade effects
- Camera movement
- Text overlay
- Sound effects
- Duration control

## Scene Script Format

### JSON Configuration
```json
{
  "sceneId": "intro",
  "sceneType": "intro",
  "duration": 60,
  "autoAdvance": false,
  "background": {
    "image": "assets/intro-bg.jpg",
    "music": "assets/music/intro-theme.mp3",
    "volume": 0.7
  },
  "animations": [
    {
      "id": "logo",
      "type": "sprite",
      "sprite": "assets/sprites/logo.png",
      "x": 400,
      "y": 300,
      "animation": "fadeIn",
      "duration": 2000
    }
  ],
  "text": [
    {
      "id": "title",
      "content": "AgentCore: The Automaton Workshop",
      "x": 400,
      "y": 200,
      "style": {
        "fontSize": 48,
        "color": "#FFD700",
        "fontFamily": "Steampunk"
      },
      "animation": "typewriter",
      "delay": 1000
    }
  ],
  "controls": {
    "clickToAdvance": true,
    "keyboardShortcuts": true,
    "autoAdvance": false
  }
}
```

### YAML Configuration (Alternative)
```yaml
sceneId: intro
sceneType: intro
duration: 60
autoAdvance: false

background:
  image: assets/intro-bg.jpg
  music: assets/music/intro-theme.mp3
  volume: 0.7

animations:
  - id: logo
    type: sprite
    sprite: assets/sprites/logo.png
    x: 400
    y: 300
    animation: fadeIn
    duration: 2000

text:
  - id: title
    content: "AgentCore: The Automaton Workshop"
    x: 400
    y: 200
    style:
      fontSize: 48
      color: "#FFD700"
      fontFamily: "Steampunk"
    animation: typewriter
    delay: 1000

controls:
  clickToAdvance: true
  keyboardShortcuts: true
  autoAdvance: false
```

## Scene Manager Architecture

### Phaser Scene Structure
```javascript
class PresentationScene extends Phaser.Scene {
  constructor(config) {
    super({ key: config.sceneId });
    this.sceneConfig = config;
  }

  preload() {
    // Load assets based on scene config
  }

  create() {
    // Initialize scene based on config
    this.setupBackground();
    this.setupAnimations();
    this.setupText();
    this.setupControls();
    this.setupAudio();
  }

  update() {
    // Update animations, camera, etc.
  }

  // Reusable methods
  setupBackground() { }
  setupAnimations() { }
  setupText() { }
  setupControls() { }
  setupAudio() { }
  setupCamera() { }
  showModal() { }
  playCutscene() { }
}
```

### Scene Manager
```javascript
class SceneManager {
  constructor() {
    this.scenes = [];
    this.currentSceneIndex = 0;
    this.sceneConfigs = {};
  }

  loadSceneConfig(configPath) {
    // Load JSON/YAML scene configuration
  }

  registerScene(sceneClass, config) {
    // Register scene with Phaser
  }

  goToScene(sceneId) {
    // Transition to specific scene
  }

  nextScene() {
    // Advance to next scene
  }

  previousScene() {
    // Go back to previous scene
  }

  handleAICommand(command) {
    // Process AI commands for scene control
  }
}
```

## Implementation Plan

### Phase 1: Core Scene System
1. Create base `PresentationScene` class
2. Implement scene configuration loader (JSON/YAML)
3. Implement common features (background, text, controls)
4. Create scene manager
5. Test with simple intro scene

### Phase 2: Advanced Features
1. Camera controls (pan, zoom)
2. Animation system (sprites, tweens)
3. Modal system (code display)
4. Audio system (music, SFX, voice)
5. Cutscene system

### Phase 3: AI Integration
1. Voice command recognition
2. Agent control of scenes
3. Automated progression
4. Interactive responses

### Phase 4: Polish
1. Visual effects (blur, lighting)
2. Smooth transitions
3. Performance optimization
4. Accessibility features

## Scene Script Examples

### Intro Scene
```json
{
  "sceneId": "intro",
  "sceneType": "intro",
  "background": {
    "image": "assets/intro-bg.jpg",
    "music": "assets/music/intro-theme.mp3"
  },
  "animations": [
    {
      "id": "logo",
      "type": "sprite",
      "sprite": "assets/sprites/agentcore-logo.png",
      "animation": "fadeInRotate",
      "duration": 3000
    }
  ],
  "controls": {
    "clickToAdvance": true,
    "autoAdvance": false
  }
}
```

### Agent Primer Scene
```json
{
  "sceneId": "agent-primer",
  "sceneType": "static",
  "background": {
    "image": "assets/agent-components-bg.jpg",
    "music": "assets/music/ambient.mp3"
  },
  "text": [
    {
      "id": "title",
      "content": "What is an AI Agent?",
      "style": { "fontSize": 48 }
    },
    {
      "id": "components",
      "content": "Components: Brain, Memory, Tools, Guardrails",
      "style": { "fontSize": 24 }
    }
  ],
  "animations": [
    {
      "id": "component-diagram",
      "type": "sprite",
      "sprite": "assets/diagrams/agent-components.png",
      "animation": "fadeIn",
      "duration": 2000
    }
  ],
  "camera": {
    "pan": { "x": 0, "y": 0 },
    "zoom": 1.0
  },
  "controls": {
    "clickToAdvance": true,
    "keyboardShortcuts": true
  }
}
```

### Teaching Moment Scene
```json
{
  "sceneId": "runtime-command",
  "sceneType": "teaching",
  "background": {
    "blur": true,
    "image": "assets/workshop-bg.jpg"
  },
  "modal": {
    "title": "AgentCore Runtime Command",
    "content": "agentcore invoke '{\"prompt\": \"power up\"}'",
    "type": "code",
    "syntaxHighlighting": true,
    "position": "center"
  },
  "text": [
    {
      "id": "explanation",
      "content": "This command starts the AgentCore runtime and invokes the agent",
      "position": "bottom"
    }
  ],
  "controls": {
    "clickToClose": true,
    "escapeToClose": true
  }
}
```

### Video Scene (Sora Videos)
```json
{
  "sceneId": "catastrophic-failure",
  "sceneType": "video",
  "video": {
    "source": "assets/videos/agent-failure-sora.mp4",
    "autoplay": true,
    "loop": false
  },
  "text": [
    {
      "id": "narration",
      "content": "But what happens when agents fail?",
      "position": "overlay",
      "voice": "assets/voice/narration-failure.mp3"
    }
  ],
  "controls": {
    "skipAllowed": true,
    "autoAdvance": true,
    "advanceDelay": 5000
  }
}
```

## Benefits of Scripted Scene System

1. **Reusability** - Common features work across all scenes
2. **Maintainability** - Easy to update scenes via config files
3. **Flexibility** - Easy to add new scene types
4. **Non-technical editing** - Can edit scenes without code
5. **Version control** - Scene configs in Git
6. **Testing** - Easy to test individual scenes
7. **AI Control** - Agent can modify scenes dynamically
8. **Accessibility** - Easy to add accessibility features

## Next Steps

1. **Design scene configuration schema** - Finalize JSON/YAML structure
2. **Create base scene class** - Implement common features
3. **Build scene manager** - Handle scene transitions
4. **Create first scene** - Intro scene as proof of concept
5. **Test and iterate** - Refine based on usage

