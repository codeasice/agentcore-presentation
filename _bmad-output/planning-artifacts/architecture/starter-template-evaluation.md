# Starter Template Evaluation

### Primary Technology Domain

**Web Application (Brownfield Extension)** - Extending existing Phaser 3.80.1 + Vite 5.0.0 + JavaScript ES6+ codebase

### Starter Options Considered

**Evaluation Result:** No starter template needed - this is a brownfield project extending an existing, working codebase.

**Existing System:**
- Phaser 3.80.1 game engine already configured
- Vite 5.0.0 build tool already set up
- Scene-based architecture with manager pattern established
- 14 scenes already implemented
- Configuration-driven design pattern in place

### Selected Approach: Extend Existing Codebase

**Rationale for Selection:**

1. **Existing Foundation**: The Phaser 3.80.1 + Vite 5.0.0 foundation is already established and working
2. **Architecture Pattern**: Scene-based architecture with manager pattern is in place and proven
3. **Integration Strategy**: New components will integrate with existing patterns (following SceneManager/ConfigManager model)
4. **No Restructuring Needed**: The existing codebase structure is appropriate for the new features
5. **Timeline Efficiency**: Extending existing code is faster than rebuilding with a starter template

**New Components to Add:**

The following new components will be added following existing architectural patterns:

1. **AgentCore Integration Layer** - New manager/service class following ConfigManager pattern
2. **Real-Time Communication Layer** - Service class for WebSocket/SSE communication
3. **Voice I/O Service** - Service class for Web Speech API integration
4. **Overlay UI System** - New UI manager for DOM overlay on Phaser canvas
5. **Risk Mitigation System** - Service layer for pre-computation and fallbacks
6. **Game Control Bridge** - Bridge service connecting AgentCore commands to Phaser actions

**Libraries/Frameworks to Evaluate for New Components:**

**Real-Time Communication:**
- Native WebSocket API (browser-native, no dependencies)
- Socket.io client (if server-side Socket.io is used)
- Server-Sent Events (SSE) for one-way server-to-client updates

**Voice I/O:**
- Web Speech API (browser-native SpeechRecognition and SpeechSynthesis)
- No external libraries needed for MVP
- Fallback: Typed command input (mandatory)

**Overlay UI:**
- Vanilla JavaScript DOM manipulation (lightweight, no dependencies)
- Consider lightweight UI library if complex modals needed (e.g., Micromodal)

**AgentCore Integration:**
- AWS SDK for JavaScript v3 (browser-compatible)
- boto3 equivalent for browser environment
- BedrockAgentCoreApp framework (if available for browser)

**Architectural Decisions Provided by Existing Codebase:**

**Language & Runtime:**
- JavaScript ES6+ (no TypeScript migration needed)
- Browser runtime (Chrome-focused)
- ES6 modules for code organization

**Build Tooling:**
- Vite 5.0.0 (already configured)
- Hot module replacement enabled
- Production build optimization configured

**Code Organization:**
- Scene-based architecture pattern
- Manager pattern for orchestration
- Configuration-driven design
- Inheritance hierarchy (BaseScene → OpeningScene → ConfigurableScene)

**Development Experience:**
- Vite dev server on port 3000
- Hot reloading enabled
- Source maps for debugging
- Asset management via Vite

**Note:** New components will follow existing patterns:
- Manager classes in `src/managers/`
- Service classes in `src/services/` (new directory)
- Scene extensions in `src/scenes/`
- Configuration files in `config/` (extend existing structure)

