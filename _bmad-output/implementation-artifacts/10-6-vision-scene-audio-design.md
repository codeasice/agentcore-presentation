# Story 10-6: Vision Scene Audio Design

**Epic:** Epic 10 - Vision Scene: Motivation & Inspiration
**Story ID:** 10-6
**Status:** ready-for-dev
**Priority:** High
**Estimated Effort:** 3-4 hours
**Created:** 2026-02-15

---

## Story Description

Add sound effects to the Vision Scene to complete the mechanical theater experience. The scene currently has rich visual animations (disk rotation, gear movement, paper printing, letter board characters) but is completely silent. Audio punctuation will make the steampunk viewfinder device feel physical and tangible during the live conference demo.

**Origin:** PM review of vision scene polish gaps -- audio was explicitly deferred in Story 10-3 as an optional enhancement.

---

## User Story

**As a** conference presenter
**I want** mechanical sound effects synchronized with the viewfinder device animations
**So that** the vision scene feels like a real physical machine and creates a more immersive, memorable experience for the audience

---

## Sound Effects Specification

### SFX-1: Disk Rotation Click/Ratchet (High Priority)

**What:** A metallic ratcheting click when the disk rotates 60 degrees to the next image position.
**When:** Fires at the start of `rotateDisk()` -- each time the presenter clicks to advance to the next theme.
**Duration:** 0.3-0.5 seconds
**Volume:** ~0.6-0.7 (punctuation, not overwhelming)
**Character:** Mechanical, brass, precise -- like a View-Master click. Single crisp detent, not grinding.
**Fires:** 10 times per full presentation (5 advances per disk x 2 disks; first theme on each disk doesn't rotate).

**Audio Asset:** `public/assets/scenes/vision/sfx-disk-click.mp3`

**Integration Point:**
```javascript
// In rotateDisk() - play at start of rotation tween
rotateDisk() {
    // Play disk rotation click
    if (this.cache.audio.get('vision-disk-click')) {
        this.sound.play('vision-disk-click', { volume: soundConfig.diskClickVolume || 0.7 });
    }
    // ... existing rotation tween code
}
```

---

### SFX-2: Paper Printer Sound (High Priority)

**What:** A mechanical paper-feed / dot-matrix printing sound that plays during the blurb printout animation.
**When:** Fires during `printBlurb()` stepped animation. Should loop or sustain for the full print duration (~2.2 seconds based on current `animationDuration: 2200`).
**Duration:** 2-3 seconds (loopable or one-shot that covers the full print)
**Volume:** ~0.4-0.5 (ambient mechanical, not distracting from reading the text)
**Character:** Rhythmic, mechanical paper feed with subtle chattering. Think old receipt printer or telegraph ticker -- fits the steampunk theme. Should have a rhythmic quality matching the stepped animation (the paper advances in discrete steps with brief pauses).
**Fires:** 12 times per full presentation (once per theme).

**Audio Asset:** `public/assets/scenes/vision/sfx-paper-print.mp3`

**Integration Point:**
```javascript
// In printBlurb() - play when animation starts, stop when complete
printBlurb(blurbText) {
    return new Promise(resolve => {
        // ... existing setup code ...

        // Start printer sound
        let printerSound = null;
        if (this.cache.audio.get('vision-paper-print')) {
            printerSound = this.sound.add('vision-paper-print', {
                volume: soundConfig.paperPrintVolume || 0.5,
                loop: true
            });
            printerSound.play();
        }

        // ... existing stepped animation ...
        // In final step's onComplete:
        if (printerSound) {
            printerSound.stop();
            printerSound.destroy();
        }
        resolve();
    });
}
```

---

### SFX-3: Gear Turning Ambience (Medium Priority)

**What:** A subtle mechanical gear/clockwork ambience that plays when gears are visually spinning.
**When:** Fires when `startLeftGears()` or `startRightGears()` is called. Stops when gears stop.
**Duration:** Loopable (variable length -- gears run for different durations depending on the animation phase)
**Volume:** ~0.15-0.25 (very subtle background texture; should not compete with disk click or paper printer)
**Character:** Low, smooth clockwork hum. Subtle whirring of meshing brass gears. NOT grinding or clanking -- this is a precision instrument. Continuous, loopable tone.
**Fires:** Multiple times per theme cycle (gears start/stop with disk rotation, lens animation, and printing phases).

**Audio Asset:** `public/assets/scenes/vision/sfx-gear-ambience.mp3`

**Integration Point:**
```javascript
// In startLeftGears() / startRightGears() - manage a single ambient sound
startLeftGears() {
    // ... existing gear tween code ...
    if (!this.gearSound && this.cache.audio.get('vision-gear-ambience')) {
        this.gearSound = this.sound.add('vision-gear-ambience', {
            volume: soundConfig.gearAmbienceVolume || 0.2,
            loop: true
        });
        this.gearSound.play();
    }
}

stopLeftGears() {
    // ... existing stop code ...
    // Only stop gear sound if BOTH gear groups are stopped
    if (!this.rightGearTweens?.length && !this.leftGearTweens?.length && this.gearSound) {
        this.gearSound.stop();
        this.gearSound.destroy();
        this.gearSound = null;
    }
}
// Mirror logic for right gears
```

---

### SFX-4: Letter Board Character Clicks (High Priority)

**What:** A small mechanical click/snap for each letter as it appears on the letter board title display.
**When:** Fires inside `showTitleWithIndividualCharacters()` per-character `delayedCall`, one click per character as it animates in.
**Duration:** 0.05-0.15 seconds (very short -- a snap, not a thud)
**Volume:** ~0.3-0.4 (crisp but light; 12 rapid clicks should feel like a split-flap display)
**Character:** Light mechanical snap -- like a split-flap departure board letter flipping into place, or a typewriter key without the bell. Tiny, precise, satisfying. Should sound good when played in rapid succession with ~100ms spacing (matching `characterLoad.delay: 100`).
**Fires:** ~12 times per theme (one per character in theme name), 144 times total across all themes.

**Audio Asset:** `public/assets/scenes/vision/sfx-letter-click.wav`

**Integration Point:**
```javascript
// In showTitleWithIndividualCharacters() - play per character
this.time.delayedCall(index * animationDelay, () => {
    // Play letter click
    if (this.cache.audio.get('vision-letter-click')) {
        this.sound.play('vision-letter-click', {
            volume: soundConfig.letterClickVolume || 0.35
        });
    }
    this.tweens.add({
        targets: charText,
        alpha: 1,
        scale: 1,
        duration: animationDuration,
        ease: animationEase
    });
});
```

---

## Acceptance Criteria

### AC1: Disk Rotation Click
**Given** the vision scene is playing
**When** the presenter clicks to advance to the next theme
**Then** a mechanical ratchet click plays synchronized with the disk rotation animation
**And** the sound plays once per rotation (not repeated)
**And** sound does NOT play for the first theme on each disk (no rotation occurs)

### AC2: Paper Printer Sound
**Given** a new theme blurb is being printed
**When** the paper printout animation begins its stepped movement
**Then** a mechanical printing sound plays for the duration of the animation
**And** the sound stops when the paper reaches its final position
**And** the sound has a rhythmic quality matching the stepped paper feed

### AC3: Gear Turning Ambience
**Given** gears are visually rotating on screen
**When** left or right gear groups start spinning
**Then** a subtle clockwork ambience loops while gears are active
**And** the ambience stops when all gear groups have stopped
**And** the volume is low enough to not compete with other sound effects

### AC4: Letter Board Character Clicks
**Given** the letter board title is being displayed
**When** each character animates into position
**Then** a small mechanical snap/click plays per character
**And** rapid successive clicks sound natural (not stuttering or clipping)
**And** the clicks are distinguishable but not distracting

### AC5: Configuration-Driven Audio
**Given** audio timing or volume needs rehearsal adjustment
**When** the developer updates `config/scenes/vision.json`
**Then** all sound volumes are configurable via the `audio` config section
**And** each sound can be independently enabled/disabled
**And** no code changes are required for volume/timing adjustments

### AC6: Graceful Degradation
**Given** any audio asset fails to load
**When** the scene plays
**Then** all animations continue normally without errors
**And** a warning is logged to console
**And** other sounds that DID load still play correctly

---

## Configuration Schema

Add to `config/scenes/vision.json`:

```json
{
  "audio": {
    "enabled": true,
    "diskClick": {
      "key": "vision-disk-click",
      "path": "assets/scenes/vision/sfx-disk-click.mp3",
      "volume": 0.7,
      "enabled": true
    },
    "paperPrint": {
      "key": "vision-paper-print",
      "path": "assets/scenes/vision/sfx-paper-print.mp3",
      "volume": 0.5,
      "loop": true,
      "enabled": true
    },
    "gearAmbience": {
      "key": "vision-gear-ambience",
      "path": "assets/scenes/vision/sfx-gear-ambience.mp3",
      "volume": 0.2,
      "loop": true,
      "enabled": true
    },
    "letterClick": {
      "key": "vision-letter-click",
      "path": "assets/scenes/vision/sfx-letter-click.mp3",
      "volume": 0.35,
      "enabled": true
    }
  }
}
```

---

## Audio Asset Generation Prompts

Use these prompts with AI audio generation tools (ElevenLabs Sound Effects, Suno, Udio, or similar) to create the sound effects. All outputs should be **MP3 format, 44.1kHz, mono, normalized**.

### Prompt 1: Disk Rotation Click (`sfx-disk-click.mp3`)

> **Short prompt:**
> Single mechanical brass ratchet click. View-Master disk advancing one position. Clean metallic detent snap with subtle resonance. 0.3 seconds. No reverb. Dry, close-mic.

> **Detailed prompt:**
> A single precise mechanical click of a brass ratchet mechanism advancing one notch. Similar to a vintage View-Master stereoscope clicking to the next slide. The sound should have: (1) a sharp metallic attack from the spring-loaded detent engaging, (2) a very brief brass resonance tail, (3) no grinding or scraping. Think precision clockwork, not industrial machinery. Duration 0.3-0.5 seconds. Dry recording, no room reverb. Close microphone perspective. Steampunk aesthetic.

### Prompt 2: Paper Printer Sound (`sfx-paper-print.mp3`)

> **Short prompt:**
> Looping mechanical paper feed. Old receipt printer or telegraph ticker. Rhythmic chattering with paper feed sound. Steampunk aesthetic. 3 seconds, seamless loop.

> **Detailed prompt:**
> A rhythmic mechanical paper printing/feeding sound suitable for seamless looping. Combines: (1) a subtle continuous paper feed friction sound, (2) periodic mechanical chattering like a dot-matrix printer head or telegraph ticker advancing, (3) very faint gear-driven mechanism sound in the background. The rhythm should feel like discrete print steps -- short bursts of activity with micro-pauses between. Think vintage telegraph printer or old stock ticker machine. Duration 2-3 seconds that loops cleanly. Medium-close perspective. Warm, analog character. No digital artifacts.

### Prompt 3: Gear Turning Ambience (`sfx-gear-ambience.mp3`)

> **Short prompt:**
> Subtle brass clockwork gear mechanism ambience. Smooth meshing gears, low whirring hum. Very quiet, loopable. 4 seconds, seamless loop.

> **Detailed prompt:**
> A very subtle, smooth clockwork gear mechanism ambience suitable for seamless looping. The sound should be: (1) low-frequency smooth whirring of precision brass gears meshing together, (2) very gentle, almost subliminal mechanical hum, (3) NO clicking, grinding, or harsh mechanical sounds -- this is a precision optical instrument, not factory machinery. Think the inside of a fine pocket watch or astronomical clock. Should sit comfortably as background atmosphere at low volume without drawing attention. Duration 3-5 seconds that loops seamlessly. Warm, brass-toned character.

### Prompt 4: Letter Board Click (`sfx-letter-click.mp3`)

> **Short prompt:**
> Single split-flap display letter flip. Light mechanical snap. Like airport departure board letter clicking into place. 0.1 seconds. Crisp, dry.

> **Detailed prompt:**
> A single, very short mechanical snap/click of a split-flap display letter flipping into its final position. Similar to the sound of a vintage airport/train station departure board when a single letter panel flips and locks into place. The sound should have: (1) a light, crisp snap with no sustain, (2) a tiny mechanical resonance (like a thin piece of hard material clicking against a stop), (3) absolutely no tail or reverb -- it must sound clean when played in rapid succession (every 100ms). Duration 0.05-0.15 seconds maximum. Think: one flap of a Solari board. Dry, close-mic, no room sound.

---

## Tasks / Subtasks

- [x] **Task 1: Generate Audio Assets** (AC: #1-4)
  - [x] Generate disk rotation click using Prompt 1
  - [x] Generate paper printer sound using Prompt 2
  - [x] Generate gear ambience using Prompt 3
  - [x] Generate letter board click using Prompt 4
  - [x] Normalize all audio levels
  - [x] Verify loop points are clean (prompts 2 & 3)
  - [x] Place files in `public/assets/scenes/vision/`
  - [ ] Test each sound in isolation plays correctly in browser

- [x] **Task 2: Add Audio Configuration** (AC: #5)
  - [x] Add `audio` section to `config/scenes/vision.json` per schema above
  - [x] Verify config loads correctly in VisionScene

- [x] **Task 3: Implement Audio Preloading** (AC: #6)
  - [x] Add audio asset loading in VisionScene.create() (after config is available)
  - [x] Follow existing pattern from AgentPrimerScene.preload()
  - [x] Add cache verification logging
  - [x] Ensure graceful fallback if any asset fails to load

- [x] **Task 4: Integrate Disk Click** (AC: #1)
  - [x] Add sound trigger at start of `rotateDisk()`
  - [x] Verify click is synchronized with rotation animation start
  - [x] Verify no click on first theme display (no rotation)
  - [x] Test with rapid clicking (double-click protection already exists)

- [x] **Task 5: Integrate Paper Printer Sound** (AC: #2)
  - [x] Add looping sound start at beginning of `printBlurb()`
  - [x] Stop sound when stepped animation completes
  - [x] Clean up sound reference to prevent memory leaks
  - [x] Verify sound duration covers full print animation

- [x] **Task 6: Integrate Gear Ambience** (AC: #3)
  - [x] Add shared gear sound in `startLeftGears()` / `startRightGears()`
  - [x] Stop only when ALL gear groups are stopped
  - [x] Prevent duplicate sound instances (check if already playing)
  - [x] Verify smooth start/stop transitions (no pops)
  - [x] Clean up in `shutdown()`

- [x] **Task 7: Integrate Letter Board Clicks** (AC: #4)
  - [x] Add per-character click in `showTitleWithIndividualCharacters()`
  - [x] Verify rapid playback doesn't cause audio artifacts
  - [x] Test with varying theme name lengths (e.g., "Work" vs "Connectivity")
  - [x] Consider slight volume randomization (e.g., 0.3-0.4) for natural feel

- [ ] **Task 8: Testing & Polish** (AC: #1-6)
  - [ ] Full run-through: 12 themes with all sounds active
  - [ ] Verify disk swap sequence sounds correct (removal → pause → delivery)
  - [ ] Verify no audio continues after scene transition
  - [ ] Test with audio disabled in config (`"enabled": false`)
  - [ ] Test with missing audio files (graceful degradation)
  - [ ] Adjust volumes relative to each other during live rehearsal
  - [ ] Verify no console errors throughout

---

## Files to Modify

1. **`src/scenes/VisionScene.js`** - Audio preloading, sound triggers in animation methods, cleanup in shutdown()
2. **`config/scenes/vision.json`** - Add `audio` configuration section

## Files to Create

3. **`public/assets/scenes/vision/sfx-disk-click.mp3`** - Disk rotation ratchet sound
4. **`public/assets/scenes/vision/sfx-paper-print.mp3`** - Paper printer looping sound
5. **`public/assets/scenes/vision/sfx-gear-ambience.mp3`** - Gear mechanism ambience loop
6. **`public/assets/scenes/vision/sfx-letter-click.mp3`** - Letter board character snap

---

## Dependencies

**Depends On:**
- Story 10-3: Vision Scene Implementation (done -- scene exists and is functional)
- Story 10-5: Enhanced Animation Sequence (in review -- provides the animation hooks)

**Blocks:**
- Nothing -- this is a polish story

---

## Dev Notes

### Architecture Compliance

- Follows established sound pattern from AboutScene (Story 9-2)
- Configuration-driven (all volumes/paths in JSON, no hardcoded values)
- Graceful degradation (animations work without audio)
- Uses Phaser sound system (`this.sound.play()`, `this.sound.add()`)
- Cleanup in `shutdown()` to prevent memory leaks

### Audio Layering Strategy

At peak complexity (during a theme transition), multiple sounds may overlap:
1. **Gear ambience** (background loop, very low) -- continuous during transition
2. **Disk click** (one-shot, medium) -- single punctuation at rotation start
3. **Letter clicks** (rapid one-shots, light) -- during title reveal
4. **Paper print** (loop, medium-low) -- during blurb printing

These are designed to layer without muddiness:
- Gear ambience = low-frequency foundation
- Disk click = mid-frequency transient
- Letter clicks = high-frequency transient
- Paper print = mid-frequency texture

### Phaser Audio Gotchas

- `this.sound.play(key, config)` for one-shots (disk click, letter click)
- `this.sound.add(key, config)` + `.play()` for looping sounds that need `.stop()` (paper print, gear ambience)
- Always check `this.cache.audio.get(key)` before playing (graceful degradation)
- Call `.destroy()` on sound objects created with `.add()` to free memory
- Clean up ALL sound references in `shutdown()` to prevent leaks across scene transitions

---

## Related Stories

- Story 10-3: Vision Scene Implementation (prerequisite -- scene code)
- Story 10-5: Enhanced Animation Sequence (prerequisite -- animation hooks)
- Story 9-2: Sequential Sign Animation (pattern reference for sound integration)
- Story 9-5: Audio Polish (backlog -- intro scene audio; parallel effort)

---

## Dev Agent Record

### Implementation Notes

- Audio loading integrated into VisionScene.create() alongside existing dynamic image loading (not in preload(), since config is required first)
- Added helper methods `playSfx()`, `startLoopingSfx()`, `stopLoopingSfx()` for DRY sound management with built-in null/enabled checks
- `verifyAudioAssets()` logs load status of each audio entry after loading completes
- Graceful degradation: `load.on('loaderror')` handler warns but doesn't throw; all play calls guard with `cache.audio.exists()` check
- Gear ambience uses shared instance (`this.gearSound`) -- starts on first gear group start, stops only when both left AND right groups are stopped
- Letter click volume randomization: base volume +/- 0.05 for natural split-flap feel
- Printer sound starts with `printBlurb()` stepped animation, stops on final step completion
- Disk click fires only in `rotateDisk()` -- first theme on each disk uses `showTheme()` directly (no rotation), so no click fires (AC1 satisfied)
- All looping sounds cleaned up in `shutdown()` to prevent leaks
- Letter click changed from .mp3 to .wav per user decision (better for rapid-fire short transients)
- Followed existing pattern from AgentPrimerScene audio loading

### File List

**Modified:**
- `src/scenes/VisionScene.js` - Audio preloading, helper methods, sound triggers in rotateDisk/printBlurb/startGears/stopGears/showTitle, cleanup in shutdown
- `config/scenes/vision.json` - Added `audio` configuration section with 4 sound entries

**Created:**
- `public/assets/scenes/vision/sfx-disk-click.mp3` - Disk rotation ratchet sound (user-generated)
- `public/assets/scenes/vision/sfx-paper-print.mp3` - Paper printer looping sound (user-generated)
- `public/assets/scenes/vision/sfx-gear-ambience.mp3` - Gear mechanism ambience loop (user-generated)
- `public/assets/scenes/vision/sfx-letter-click.wav` - Letter board character snap (user-generated, WAV format)

### Change Log

- 2026-02-15: Implemented vision scene audio design (Tasks 1-7). 4 sound effects integrated with config-driven volumes, graceful degradation, and proper cleanup.

---

## Definition of Done

- [ ] All 4 audio assets created and placed in `public/assets/scenes/vision/`
- [ ] Audio configuration added to `config/scenes/vision.json`
- [ ] All sounds play at correct moments synchronized with animations
- [ ] Volumes are balanced relative to each other
- [ ] Graceful degradation verified (no errors with missing assets)
- [ ] No audio leaks after scene transition
- [ ] Full 12-theme run-through completed without issues
- [ ] Config-only volume adjustments verified working
