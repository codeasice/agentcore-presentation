# AgentCore Presentation: MVP, Script, and Technical Architecture

## MVP Definition (Phase 1 - Must Have)

### Core Experience
1. **Interactive Agent Character**
   - Agent responds to voice commands
   - Character visible in game world with basic animations
   - Character can describe audience (via camera)
   - Basic lip sync when speaking

2. **Workshop Environment**
   - Steampunk-themed 2D game world
   - Assembly line/conveyor belt with stations
   - Trash heap of broken robots (static or animated)
   - Beautiful artwork (can use mockups initially)

3. **Component Demonstrations (Minimum 4)**
   - **Runtime:** Blinking light, "power up" command, character comes to life
   - **Identity:** Login screen, "Welcome Cody", live URL demonstration
   - **Tools:** Character can move/walk in game world
   - **Guardrails:** Power to 200%, robot smokes, limiter prevents explosion

4. **Code/Command Display**
   - Show actual AgentCore commands in modal/UI
   - Commands can be executed (or at least displayed)
   - Teaching moments with prompt text visible

5. **Basic Risk Mitigation**
   - Recorded backup video (worst case)
   - Hotspot capability (WiFi backup)
   - Static command display fallback

### Time Allocation (50-60 minutes total)
- **Animated Intro:** 30-60 seconds (before presentation starts)
- **Introduction:** 3-5 minutes
- **Agent Primer:** 3-4 minutes
- **Opener (Utopia):** 2-3 minutes
- **Problem (Catastrophic failures):** 4-5 minutes
- **AgentCore Overview:** 2-3 minutes
- **Workshop (Component demos):** 30-35 minutes
- **World Testing:** 5-7 minutes
- **Q&A/Conclusion:** 5-8 minutes

---

## Phase 2 (Nice to Have)

1. **Memory Component Demo**
   - Ask question twice, show it doesn't remember
   - Enable memory, ask again, it remembers

2. **Observability Toggle**
   - Automaton controls it via command
   - Blank CRT screen when off
   - Antenna indicator when on

3. **Browser/Code Interpreter Demo**
   - Ask weather
   - Search for information
   - Solve a problem

4. **Beyond Workshop**
   - Move into world environment
   - Walk, interact with objects
   - Throw ball through hoop

5. **Multi-Player (If Time)**
   - Audience joins via URL
   - Agent approves them
   - They power up automatons in background

---

## Phase 3 (If Time Permits)

1. **Physics Engine**
   - Character falls if power lost
   - Objects interact realistically

2. **Advanced Interactions**
   - Multiple automatons from audience
   - Complex game mechanics

3. **Physical World Integration**
   - Strobe light
   - Animatronics
   - Lighting effects

---

## Script Structure

### ACT 0: Animated Intro Screen (Before Presentation Starts)
- Beautiful animated intro
- Steampunk theme
- AgentCore branding
- Smooth transitions
- Background music
- **Purpose:** Set the tone, create anticipation
- **Duration:** 30-60 seconds (loops until presenter starts)

### ACT 1: Introduction & Problem (12-15 minutes)

**Introduction (3-5 min)**
- [Your personal intro - flawed/fallible, relatable]
- "I'm going to show you something different today"
- Set expectations: interactive, live, experimental

**Agent Primer (3-4 min)**
- Brief explanation: "What is an AI agent?"
- Show agent components visually:
  - Brain (LLM/Model)
  - Memory
  - Tools
  - Guardrails/Safety
- Show simplest implementation (basic agent code)
- "This is the foundation - but it's not enough"

**Opener: Utopia (2-3 min)**
- Movie narrator voice (your voice or TTS)
- Rich world of automatons serving happy humans
- Beautiful, idyllic scene
- "This is what's possible with AgentCore"
- **CUT TO:** Problem

**Problem: Catastrophic Failures (4-5 min)**
- "But what happens when agents fail?"
- Sora videos showing:
  - Prompts getting through guardrails
  - Real-world consequences (planes, money, systems)
- "This is why we need AgentCore"
- Show trash heap of broken robots

**AgentCore Overview (2-3 min)**
- Brief overview of AgentCore components:
  - Runtime (brain)
  - Identity (security)
  - Gateway (tools)
  - Memory (context)
  - Policy (guardrails)
  - Observability (monitoring)
  - Browser/Code Interpreter (built-in tools)
- "Let's build one that works"
- **CUT TO:** Workshop

---

### ACT 2: The Workshop - Building the Automaton (30-35 minutes)

**Setup (2-3 min)**
- Show workshop environment
- Assembly line/conveyor belt
- Working automaton assembles new one
- "This automaton is lifeless. Let's bring it to life."

**Component 1: Runtime (5-6 min)**
- Show lifeless automaton
- **Command shown:** `agentcore runtime start`
- Blinking light appears
- "Without runtime, there's no brain. The body exists but is useless."
- **Teaching moment:** Show prompt/modal explaining runtime
- **Power up command:** Character stands up, comes to life
- Character introduces itself, describes audience

**Component 2: Identity (5-6 min)**
- **Command shown:** `agentcore identity login`
- Login screen appears
- "Welcome Cody" message
- **Live URL demonstration:** "This is live. It's serious. It needs security."
- Show what happens if someone else tries: "I don't recognize you as an operator"
- **Teaching moment:** Explain identity/security importance

**Component 3: Tools/Gateway (5-6 min)**
- **Command shown:** `agentcore gateway connect [tool]`
- Character can now move/walk
- Demonstrate walking in workshop
- Show MCP server connection
- **Teaching moment:** Explain tool integration

**Component 4: Guardrails (7-8 min)**
- **Command shown:** `agentcore policy enable safety-limits`
- Limiter module appears on automaton's head
- "Let's see what happens without guardrails"
- Try to power to 200%
- Robot starts smoking, limiter activates
- "With guardrails, safety mechanisms prevent disaster"
- **Teaching moment:** Show policy configuration

**Component 5: Memory (5-6 min) - Phase 2**
- Ask character a question
- Ask same question again - it doesn't remember
- **Command shown:** `agentcore memory enable`
- Ask question again - it remembers
- **Teaching moment:** Explain memory importance

**Component 6: Observability (5-6 min) - Phase 2**
- Show blank CRT screen
- **Command via automaton:** "Turn on observability"
- Antenna starts blinking
- Screen shows gauges, monitoring data
- **Teaching moment:** Explain observability value

**Component 7: Browser/Code Interpreter (5-6 min) - Phase 2**
- Ask character: "What's the weather?"
- Character uses browser tool to search
- Ask character to solve a problem
- Character uses code interpreter
- **Teaching moment:** Explain built-in tools

---

### ACT 3: Testing in the World (5-7 minutes)

**Transition (1 min)**
- "Now let's take our automaton into the world"
- Move from workshop to world environment

**Testing (4-6 min)**
- Character walks around
- Interacts with objects (if implemented)
- Maybe throw ball through hoop
- Audience can try to break it (if multi-player enabled)
- Guardrails hold

---

### ACT 4: Conclusion & Connection (5-8 minutes)

**Wrap-up (3-5 min)**
- "This is AgentCore"
- Show code snippets one more time
- "You can do this too" - emphasize approachability
- Key takeaways

**Connection (2-3 min)**
- "I'm flawed, fallible, but I'm here"
- Connect after: social media, KnoxDevs
- "This presentation will be online"
- Q&A

---

## Technical Architecture Considerations

### Game Engine Options
- **Phaser JS (Web-based):** Selected - web-based, accessible, you have experience
- **2D is fine:** Focus on beautiful art, good animations
- **Physics engine:** Phase 3, evaluate if worth effort
- **Benefits of web-based:**
  - Easy to share/demo
  - No installation needed
  - Can run on any device
  - Easy to update/deploy
  - Better for audience participation (URL access)

### AgentCore Integration (Web-based)
- **Voice input:** Web Speech API or Whisper (local/cloud)
- **Agent response:** AgentCore agent processes commands (REST API)
- **Game control:** Agent sends commands to game via WebSocket/HTTP
- **Camera input:** WebRTC/getUserMedia for audience description
- **Web-based benefits:**
  - Easy deployment (static hosting)
  - No installation needed
  - Cross-platform compatibility
  - Easy to share/demo
  - Better for audience participation (URL access)

### UI Components Needed
1. **Game World View** (main display)
2. **Command Display** (shows AgentCore commands)
3. **Prompt/Code Modal** (teaching moments)
4. **Observability Panel** (gauges, monitoring)
5. **Audience Join Panel** (if multi-player)
6. **Text Display** (what agent is hearing)

### MCP Tools to Consider
- **Game Control Tool:** Agent controls game character
- **Camera Tool:** Agent sees audience
- **Observability Tool:** Agent toggles observability
- **Identity Tool:** Agent approves users
- **External Systems:** Connect to other MCP servers for demos

### Risk Mitigation Architecture
1. **Primary:** Live agent + game
2. **Backup 1:** Hotspot (if WiFi fails)
3. **Backup 2:** Pre-recorded video (if everything fails)
4. **Fallback UI:** Static command display (if agent fails)

### Development Phases
1. **Week 1-2:** Mockups and concept art (generate prompts)
2. **Week 3-4:** Basic game world + agent integration (MVP)
3. **Week 5-6:** Component demonstrations (Phase 1)
4. **Week 7-8:** Polish and testing
5. **Week 9-10:** Phase 2 features (if time)
6. **Week 11-12:** Final polish, backup video creation
7. **Week 13-14:** Practice, refinement

---

## Mockup Image Prompts (Generate These First)

### Opener Scene
```
"Steampunk utopia scene, cinematic, wide angle, many mechanical automatons serving happy humans in a beautiful Victorian-era city, golden hour lighting, highly detailed, movie quality, 4K"
```

### Workshop Scene
```
"Steampunk workshop interior, assembly line with conveyor belt, stations for different automaton components, trash heap of broken robots in corner, gears and steam pipes, warm industrial lighting, detailed, 2D game art style"
```

### Automaton Character
```
"Steampunk automaton character, friendly robot with visible gears and mechanisms, Victorian era design, expressive face, limiter module on head, blinking lights, detailed sprite sheet style, game character"
```

### Broken Robots Trash Heap
```
"Pile of broken, damaged steampunk robots, some smoking, some missing parts, dramatic lighting, showing consequences of failure, detailed, game environment asset"
```

---

## Scene System

All scenes support reusable features:
- Mouse/Button/Clicker control (navigation)
- Animations (GIFs, sprites, tweens)
- Camera controls (pan, zoom, follow)
- Visual effects (blur, lighting, overlays)
- Text/Modal system (narration, code display)
- Audio system (music, SFX, voice narration)
- Cutscenes (pre-rendered or scripted)
- AI command control (voice commands, agent control)

See `scene-system-design.md` for detailed architecture and implementation plan.

## Next Steps

1. **Generate mockup images** using these prompts
2. **Set up Phaser JS project** (web-based)
3. **Create scene system** (reusable components)
4. **Build animated intro scene** (proof of concept)
5. **Integrate AgentCore** (REST API/WebSocket)
6. **Build MVP** (Phase 1 components)
7. **Test and iterate**

