# Technical Research: AgentCore Presentation

## Text-to-Speech (TTS) Options

### Python Libraries
- **pyttsx3:** Offline, cross-platform, simple API
- **gTTS (Google Text-to-Speech):** Requires internet, good quality
- **ElevenLabs:** High-quality, natural voices, API-based
- **Amazon Polly:** AWS service, high quality, pay-per-use
- **Azure Cognitive Services:** Microsoft TTS, good quality

### For Real-Time Game Use
- **pyttsx3:** Best for offline, no API costs
- **ElevenLabs:** Best quality, but requires API key
- **Amazon Polly:** Good if already using AWS

## Speech-to-Text (STT) Options

### Python Libraries
- **Whisper (OpenAI):** Open-source, very accurate, can run locally
- **SpeechRecognition:** Wrapper for multiple engines (Google, Sphinx, etc.)
- **Azure Speech Services:** Microsoft, good accuracy
- **Amazon Transcribe:** AWS service, real-time transcription

### For Real-Time Voice Commands
- **Whisper:** Best for offline/local use, very accurate
- **SpeechRecognition with Google:** Good for online, free tier available
- **Azure Speech:** Good accuracy, real-time capabilities

## Lip Sync / Mouth Animation

### Techniques
- **Phoneme-to-Viseme Mapping:** Map speech sounds to mouth shapes
- **Rhubarb Lip Sync:** Open-source tool for automatic lip sync
- **Manual Animation:** Create mouth shape sprites for each viseme
- **Real-time:** Use audio analysis to drive mouth animation in real-time

### Implementation Approaches
1. **Simple:** 3-5 mouth shapes (closed, open, smile, etc.) based on audio volume/energy
2. **Medium:** Phoneme detection → viseme mapping → sprite selection
3. **Advanced:** Full phoneme analysis with smooth transitions

### Libraries/Tools
- **Rhubarb Lip Sync:** Command-line tool, generates timing data
- **pyphonemes:** Python library for phoneme extraction
- **Custom:** Audio analysis → mouth shape selection

## Physics Engines

### For PyGame
- **Pymunk:** 2D physics engine, good for PyGame integration
- **PyBox2D:** Python binding for Box2D, robust
- **Arcade Physics:** Built into Arcade game library

### For Phaser (JavaScript)
- **Arcade Physics:** Built into Phaser, simple 2D physics
- **Matter.js:** More advanced, realistic physics
- **Phaser Physics:** Native Phaser physics system

### Lightweight Options
- **Pymunk:** Best for Python/PyGame, lightweight, good documentation
- **Simple collision detection:** For MVP, might not need full physics engine

## AgentCore Commands Research

**Note:** Need to research actual AWS AgentCore SDK/CLI documentation for:
- Runtime start/stop commands
- Identity/login commands
- Gateway/tool connection commands
- Memory enable/disable
- Policy/evaluation configuration
- Observability enable/disable

**Likely Structure:**
- Python SDK with methods like `agentcore.runtime.start()`
- CLI commands like `agentcore-cli runtime start`
- Configuration files (YAML/JSON) for policies

**Action Items:**
1. Check AWS AgentCore official documentation
2. Review GitHub repositories for AgentCore
3. Look for example code/scripts
4. Identify exact command syntax

## Music/Sound

### Background Music
- **pygame.mixer:** Built into PyGame, simple playback
- **pydub:** Audio manipulation library
- **Free music sources:** Freesound.org, Incompetech, YouTube Audio Library

### Sound Effects
- **pygame.mixer:** For sound effects
- **Freesound.org:** Free sound effects
- **Generate with AI:** Use AI tools to generate custom sounds

## Recommended Tech Stack (MVP)

### Core
- **Game Engine:** PyGame (you have experience)
- **TTS:** pyttsx3 (offline, simple) or ElevenLabs (quality)
- **STT:** Whisper (accurate, can run locally)
- **Physics:** Pymunk (if needed) or simple collision detection
- **Lip Sync:** Simple approach - 3-5 mouth shapes based on audio

### Advanced (Phase 2+)
- **TTS:** ElevenLabs or Amazon Polly (better quality)
- **STT:** Real-time Whisper or Azure Speech
- **Lip Sync:** Rhubarb Lip Sync or phoneme-based system
- **Physics:** Full Pymunk integration

## Next Steps
1. Research actual AgentCore SDK/CLI commands
2. Test TTS/STT libraries with sample code
3. Prototype simple lip sync
4. Evaluate physics engine need (might not be necessary for MVP)

