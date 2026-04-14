# Sign Thunk Sound Asset

## Required Asset
- **File:** `sign-thunk.mp3`
- **Location:** `public/assets/intro/`
- **Purpose:** Sound effect for sequential sign animation in IntroductionScene (Story 9-2)

## Specifications
- **Duration:** 0.5-1 second
- **Format:** MP3 (primary), OGG (fallback)
- **Type:** Wooden thunk/thud impact sound
- **Volume:** Normalized, no clipping
- **Sample Rate:** 44.1kHz recommended
- **Bit Rate:** 128kbps or higher

## Recommended Source
**Freesound.org - Wooden Thud (Mono) by Breviceps**
- URL: https://freesound.org/people/Breviceps/sounds/449955/
- License: Creative Commons 0 (CC0) - Public Domain
- Duration: 0.5 seconds
- Format: WAV (convert to MP3)
- Size: 15.7 KB

## Installation Steps

### Option 1: Download from Freesound.org
1. Visit https://freesound.org/people/Breviceps/sounds/449955/
2. Click "Download" (requires free Freesound account)
3. Convert WAV to MP3 using ffmpeg or online converter:
   ```
   ffmpeg -i 449955__breviceps__wooden-thud-mono.wav -codec:a libmp3lame -qscale:a 2 sign-thunk.mp3
   ```
4. Place `sign-thunk.mp3` in `public/assets/intro/`

### Option 2: Use Alternative Sound
- Search Freesound.org for "wooden thunk" or "wood impact"
- Ensure Creative Commons or Public Domain license
- Duration should be under 1 second
- Convert to MP3 and place in `public/assets/intro/`

### Option 3: Generate Synthetic Sound (Development Only)
For testing purposes, a simple synthesized thunk can be generated using Web Audio API:
```javascript
// Simple brown noise burst for thunk effect
// Duration: ~400ms
// Frequency: Low-pass filtered ~200Hz
```

## Fallback Behavior
The IntroductionScene gracefully handles missing sound assets:
- Animation continues without sound
- No errors logged to console (warning only)
- User experience degraded but functional

## Story Context
- **Epic:** 9 (Introduction Scene Implementation)
- **Story:** 9-2 (Sequential Sign Animation)
- **Acceptance Criteria:** AC3 (Sound Effect Punctuation)
- **Related Stories:** 9-5 will replace with professional audio
