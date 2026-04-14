# Animated Intro Scene Design

## Overview

Beautiful animated intro scene that plays before the presentation starts. Steampunk cityscape with "AgentCore" title on an air balloon/blimp that moves dynamically.

## Visual Elements

### Background: Steampunk City View
- **Buildings:** Victorian-era steampunk architecture
  - Brass and copper details
  - Gears and pipes visible
  - Steam coming from chimneys
  - Warm lighting (golden hour)
  - Parallax layers for depth

- **Vehicles/People:**
  - Steampunk vehicles moving across screen
  - Airships flying in background
  - People walking on streets (small, animated)
  - Mechanical carriages
  - Flying machines

- **Clouds:**
  - Animated clouds drifting
  - Steam clouds from buildings
  - Atmospheric depth

- **Robots:**
  - Automatons visible in city
  - Some walking, some working
  - Friendly, helpful appearance
  - Integrated into city life

### Foreground: AgentCore Air Balloon/Blimp

- **Balloon Structure:**
  - Large steampunk air balloon/blimp
  - Brass and copper framework
  - Steam-powered design
  - Visible propellers on sides
  - Ropes/strings hanging down

- **"AgentCore" Title:**
  - Made of puffy, 3D-style letters
  - Attached to/integrated with balloon
  - Letters bounce slightly with balloon movement
  - Steampunk font style
  - Warm colors (gold, brass, copper)

- **Movement:**
  - Slowly drifts back and forth across screen
  - Bounces gently off screen edges
  - Slight up/down floating motion
  - Natural balloon physics

- **Strings/Ropes:**
  - Hang down from balloon
  - Blow in wind (animated)
  - Sway with balloon movement
  - Multiple strings for detail

- **Propellers:**
  - Visible on sides of balloon
  - Continuously turning
  - Steam effects from propellers
  - Animated rotation

### Details

- **You in the Balloon:**
  - Small figure visible in balloon basket
  - Waving or looking out
  - Adds personal touch
  - Steampunk attire

- **Billboard:**
  - "Codestock" billboard visible in city
  - Steampunk design
  - Maybe animated (lights, steam)
  - Integrated into cityscape

- **Noises/Sound:**
  - Ambient city sounds
  - Mechanical sounds (gears, steam)
  - Balloon creaking/rope sounds
  - Propeller sounds
  - Background music (steampunk theme)
  - Gentle, atmospheric

## Animation Sequence

### Phase 1: Initial Appearance (0-2 seconds)
- City fades in
- Balloon enters from one side
- Title letters appear one by one or fade in together

### Phase 2: Main Animation (2-60 seconds)
- Balloon drifts back and forth
- Bounces off screen edges
- Strings blow in wind
- Propellers continuously turning
- City elements animate (vehicles, people, clouds)
- Loops continuously

### Phase 3: Interaction (Click/Key to Start)
- When presenter clicks/presses key:
  - Balloon drifts off screen
  - City fades out
  - Transition to first scene

## Technical Implementation

### Phaser Scene Structure
```javascript
class OpeningScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OpeningScene' });
  }

  preload() {
    // Load assets
    this.load.image('city-bg', 'assets/intro/city-background.jpg');
    this.load.image('city-buildings', 'assets/intro/buildings.png');
    this.load.spritesheet('vehicles', 'assets/intro/vehicles.png', {
      frameWidth: 64,
      frameHeight: 64
    });
    this.load.image('balloon', 'assets/intro/balloon.png');
    this.load.image('balloon-basket', 'assets/intro/basket.png');
    this.load.image('you-sprite', 'assets/intro/you.png');
    this.load.image('agentcore-title', 'assets/intro/title.png');
    this.load.image('strings', 'assets/intro/strings.png');
    this.load.spritesheet('propeller', 'assets/intro/propeller.png', {
      frameWidth: 32,
      frameHeight: 32
    });
    this.load.image('codestock-billboard', 'assets/intro/codestock-billboard.png');

    // Audio
    this.load.audio('intro-music', 'assets/audio/intro-theme.mp3');
    this.load.audio('city-ambient', 'assets/audio/city-ambient.mp3');
    this.load.audio('balloon-creak', 'assets/audio/balloon-creak.mp3');
    this.load.audio('propeller-sound', 'assets/audio/propeller.mp3');
  }

  create() {
    // Create parallax layers
    this.createParallaxLayers();

    // Create city elements
    this.createCityElements();

    // Create balloon
    this.createBalloon();

    // Create title
    this.createTitle();

    // Create details
    this.createDetails();

    // Setup animations
    this.setupAnimations();

    // Setup audio
    this.setupAudio();

    // Setup controls
    this.setupControls();
  }

  createParallaxLayers() {
    // Background (slowest)
    this.bgLayer = this.add.image(400, 300, 'city-bg');

    // Midground (medium)
    this.midLayer = this.add.image(400, 300, 'city-buildings');

    // Foreground (fastest)
    // Vehicles, people, etc.
  }

  createCityElements() {
    // Vehicles
    this.vehicles = this.add.group();
    // Add vehicles that move across screen

    // People
    this.people = this.add.group();
    // Add small animated people

    // Clouds
    this.clouds = this.add.group();
    // Add drifting clouds

    // Robots
    this.robots = this.add.group();
    // Add automatons
  }

  createBalloon() {
    // Balloon sprite
    this.balloon = this.add.image(400, 200, 'balloon');
    this.balloon.setScale(0.8);

    // Basket
    this.basket = this.add.image(400, 350, 'balloon-basket');
    this.basket.setScale(0.8);

    // You in basket
    this.you = this.add.image(400, 350, 'you-sprite');
    this.you.setScale(0.3);

    // Strings
    this.strings = this.add.image(400, 300, 'strings');

    // Propellers
    this.propellerLeft = this.add.sprite(300, 250, 'propeller');
    this.propellerRight = this.add.sprite(500, 250, 'propeller');
  }

  createTitle() {
    // AgentCore title (puffy letters)
    this.title = this.add.image(400, 220, 'agentcore-title');
    this.title.setScale(1.2);
  }

  createDetails() {
    // Codestock billboard
    this.billboard = this.add.image(600, 400, 'codestock-billboard');
    this.billboard.setScale(0.6);
  }

  setupAnimations() {
    // Balloon movement (back and forth, bouncing)
    this.tweens.add({
      targets: this.balloon,
      x: { from: 200, to: 600 },
      duration: 8000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
      onUpdate: () => {
        // Bounce off edges
        if (this.balloon.x <= 200 || this.balloon.x >= 600) {
          // Slight bounce effect
        }
      }
    });

    // Balloon floating (up/down)
    this.tweens.add({
      targets: this.balloon,
      y: { from: 180, to: 220 },
      duration: 3000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    });

    // Strings blowing in wind
    this.tweens.add({
      targets: this.strings,
      rotation: { from: -0.1, to: 0.1 },
      duration: 2000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    });

    // Propellers rotating
    this.anims.create({
      key: 'propeller-rotate',
      frames: this.anims.generateFrameNumbers('propeller', {
        start: 0,
        end: 7
      }),
      frameRate: 30,
      repeat: -1
    });
    this.propellerLeft.play('propeller-rotate');
    this.propellerRight.play('propeller-rotate');

    // Title letters bounce with balloon
    this.balloon.on('update', () => {
      this.title.x = this.balloon.x;
      this.title.y = this.balloon.y - 20;
      // Slight bounce effect
    });

    // City elements animation
    this.animateCityElements();
  }

  animateCityElements() {
    // Vehicles moving
    this.vehicles.children.entries.forEach(vehicle => {
      this.tweens.add({
        targets: vehicle,
        x: { from: -100, to: 900 },
        duration: Phaser.Math.Between(5000, 10000),
        repeat: -1
      });
    });

    // Clouds drifting
    this.clouds.children.entries.forEach(cloud => {
      this.tweens.add({
        targets: cloud,
        x: { from: -200, to: 1000 },
        duration: Phaser.Math.Between(15000, 25000),
        repeat: -1
      });
    });
  }

  setupAudio() {
    // Background music
    this.music = this.sound.add('intro-music', {
      volume: 0.7,
      loop: true
    });
    this.music.play();

    // Ambient city sounds
    this.cityAmbient = this.sound.add('city-ambient', {
      volume: 0.3,
      loop: true
    });
    this.cityAmbient.play();

    // Balloon creaking (occasional)
    this.time.addEvent({
      delay: 5000,
      callback: () => {
        this.sound.play('balloon-creak', { volume: 0.2 });
      },
      loop: true
    });

    // Propeller sound
    this.propellerSound = this.sound.add('propeller-sound', {
      volume: 0.1,
      loop: true
    });
    this.propellerSound.play();
  }

  setupControls() {
    // Click anywhere to start
    this.input.on('pointerdown', () => {
      this.transitionToStart();
    });

    // Keyboard shortcut
    this.input.keyboard.on('keydown-SPACE', () => {
      this.transitionToStart();
    });

    // Clicker support (presentation remote)
    this.input.keyboard.on('keydown-ENTER', () => {
      this.transitionToStart();
    });
  }

  transitionToStart() {
    // Fade out music
    this.tweens.add({
      targets: this.music,
      volume: 0,
      duration: 1000,
      onComplete: () => {
        this.music.stop();
      }
    });

    // Balloon drifts off screen
    this.tweens.add({
      targets: this.balloon,
      x: 1000,
      y: -100,
      rotation: 0.3,
      duration: 2000,
      ease: 'Power2'
    });

    // Fade out city
    this.cameras.main.fadeOut(2000, 0, 0, 0);

    // Transition to first scene
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('AboutScene');
    });
  }
}
```

## Scene Configuration (JSON)

```json
{
  "sceneId": "intro",
  "sceneType": "intro",
  "duration": 60,
  "autoAdvance": false,
  "background": {
    "image": "assets/intro/city-background.jpg",
    "music": "assets/audio/intro-theme.mp3",
    "volume": 0.7,
    "ambient": "assets/audio/city-ambient.mp3",
    "ambientVolume": 0.3
  },
  "parallaxLayers": [
    {
      "id": "background",
      "image": "assets/intro/city-bg.jpg",
      "speed": 0.2,
      "depth": 0
    },
    {
      "id": "midground",
      "image": "assets/intro/buildings.png",
      "speed": 0.5,
      "depth": 1
    },
    {
      "id": "foreground",
      "elements": ["vehicles", "people", "clouds", "robots"],
      "speed": 1.0,
      "depth": 2
    }
  ],
  "balloon": {
    "image": "assets/intro/balloon.png",
    "x": 400,
    "y": 200,
    "scale": 0.8,
    "movement": {
      "type": "drift",
      "xRange": [200, 600],
      "yRange": [180, 220],
      "xDuration": 8000,
      "yDuration": 3000,
      "bounce": true,
      "bounceIntensity": 0.1
    },
    "basket": {
      "image": "assets/intro/basket.png",
      "offsetY": 150
    },
    "you": {
      "image": "assets/intro/you.png",
      "offsetY": 150,
      "scale": 0.3,
      "animation": "wave"
    },
    "strings": {
      "image": "assets/intro/strings.png",
      "windEffect": true,
      "windIntensity": 0.1,
      "windSpeed": 2000
    },
    "propellers": [
      {
        "id": "left",
        "image": "assets/intro/propeller.png",
        "x": -100,
        "y": 50,
        "rotationSpeed": 30,
        "sound": "assets/audio/propeller.mp3",
        "volume": 0.1
      },
      {
        "id": "right",
        "image": "assets/intro/propeller.png",
        "x": 100,
        "y": 50,
        "rotationSpeed": 30,
        "sound": "assets/audio/propeller.mp3",
        "volume": 0.1
      }
    ]
  },
  "title": {
    "text": "AgentCore",
    "style": {
      "fontFamily": "Steampunk",
      "fontSize": 72,
      "color": "#FFD700",
      "stroke": "#8B4513",
      "strokeThickness": 4
    },
    "type": "puffy",
    "attachedTo": "balloon",
    "offsetY": -20,
    "bounceWithBalloon": true,
    "bounceIntensity": 0.05
  },
  "cityElements": {
    "vehicles": {
      "spritesheet": "assets/intro/vehicles.png",
      "count": 5,
      "speed": [5000, 10000],
      "yPositions": [400, 450, 500]
    },
    "people": {
      "spritesheet": "assets/intro/people.png",
      "count": 8,
      "speed": [3000, 6000],
      "yPositions": [480, 500, 520]
    },
    "clouds": {
      "spritesheet": "assets/intro/clouds.png",
      "count": 4,
      "speed": [15000, 25000],
      "yPositions": [50, 100, 150]
    },
    "robots": {
      "spritesheet": "assets/intro/robots.png",
      "count": 3,
      "speed": [4000, 8000],
      "yPositions": [450, 470, 490]
    }
  },
  "details": {
    "codestockBillboard": {
      "image": "assets/intro/codestock-billboard.png",
      "x": 600,
      "y": 400,
      "scale": 0.6,
      "animation": "glow",
      "glowSpeed": 2000
    }
  },
  "sounds": {
    "balloonCreak": {
      "file": "assets/audio/balloon-creak.mp3",
      "volume": 0.2,
      "interval": 5000,
      "random": true
    }
  },
  "controls": {
    "clickToAdvance": true,
    "keyboardShortcuts": ["SPACE", "ENTER"],
    "autoAdvance": false,
    "showHint": true,
    "hintText": "Click or press SPACE to begin",
    "hintDelay": 5000
  },
  "transition": {
    "type": "fade",
    "duration": 2000,
    "balloonExit": {
      "x": 1000,
      "y": -100,
      "rotation": 0.3,
      "duration": 2000
    }
  }
}
```

## Mockup Image Prompts

### City Background
```
"Steampunk cityscape, Victorian-era buildings with brass and copper details, gears and pipes visible, steam coming from chimneys, warm golden hour lighting, highly detailed, 2D game art style, wide panoramic view, depth and atmosphere"
```

### Air Balloon/Blimp
```
"Steampunk air balloon blimp, large brass and copper framework, steam-powered design, visible propellers on sides, ropes and strings hanging down, Victorian era design, detailed, 2D game art style, friendly and approachable"
```

### AgentCore Title (Puffy Letters)
```
"AgentCore text made of puffy 3D-style letters, steampunk font, warm gold and brass colors, attached to air balloon, letters have depth and dimension, Victorian era style, detailed, 2D game art style"
```

### You in Balloon
```
"Small friendly figure in steampunk air balloon basket, waving, looking out, steampunk attire, Victorian era clothing, detailed, 2D game sprite, approachable and welcoming"
```

### Codestock Billboard
```
"Codestock billboard sign, steampunk design, brass frame, Victorian era style, integrated into cityscape, maybe with lights or steam effects, detailed, 2D game art style"
```

### City Vehicles
```
"Steampunk vehicles, mechanical carriages, flying machines, airships, Victorian era design, brass and copper, detailed, 2D game sprites, multiple variations"
```

### City People
```
"Small steampunk people walking, Victorian era clothing, steampunk accessories, friendly appearance, detailed, 2D game sprites, multiple variations"
```

### Robots/Automatons
```
"Friendly steampunk automatons in city, walking, working, helping, Victorian era design, brass and copper, detailed, 2D game sprites, multiple variations"
```

## Animation Notes

- **Balloon Physics:** Use Phaser's physics or custom tweening for natural movement
- **String Animation:** Use rotation tweens for wind effect
- **Parallax:** Multiple layers moving at different speeds for depth
- **Performance:** Optimize sprite counts, use object pooling for vehicles/people
- **Audio Mixing:** Balance music, ambient, and effect sounds
- **Smooth Transitions:** Use camera fade for scene transitions

## Implementation Priority

1. **Phase 1:** Basic balloon with title, simple city background
2. **Phase 2:** Add movement, strings, propellers
3. **Phase 3:** Add city elements (vehicles, people, clouds, robots)
4. **Phase 4:** Add details (you in balloon, billboard)
5. **Phase 5:** Polish (audio, effects, smooth transitions)

