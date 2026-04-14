---
project_name: 'agentcore-demo'
user_name: 'Master Cody'
date: '2026-03-29'
sections_completed: ['technology_stack', 'language_rules', 'framework_rules', 'code_quality', 'critical_rules', 'complete']
existing_patterns_found: 12
status: 'complete'
rule_count: 55
optimized_for_llm: true
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

---

## Technology Stack & Versions

**Frontend:**
- JavaScript ES6+ (NO TypeScript - this is a JavaScript-only project)
- Phaser 3.80.1 (exact version - do not upgrade to 3.81+ or 4.x)
- Preact 10.29.0 (lightweight React alternative for DOM overlay UI)
- Vite 5.0.0 (exact version - do not upgrade to 6.x)
- Web Speech API (browser-native, no npm package)
- Native WebSocket API (browser-native, no npm package)

**Backend:**
- Python 3.11+ (FastAPI application)
- FastAPI 0.109.0 (REST + WebSocket)
- boto3 1.42+ (AWS SDK for Python)
- bedrock-agentcore 1.1.1 (AgentCore SDK)
- strands (Agent framework with @tool decorators)
- uvicorn (ASGI server)
- Docker (containerized for ECS deployment)

**Infrastructure:**
- AWS Cognito (OAuth2/PKCE, Google federation)
- AWS AgentCore Runtime (agent hosting)
- AWS AgentCore Policy (Cedar-based authorization)
- AWS AgentCore Memory (conversation persistence)
- AWS AgentCore Gateway (MCP Gateway for trigger tools)
- ECS Fargate (backend container hosting)
- GitHub Pages (frontend hosting)
- GitHub Actions (CI/CD)

**Critical Version Constraints:**
- Phaser 3.80.1 is locked - do not change version
- Vite 5.0.0 is locked - do not change version
- Browser target: Chrome (latest stable) - no cross-browser compatibility required

## Critical Implementation Rules

### Language-Specific Rules

**JavaScript ES6+ Patterns (Frontend):**
- Use ES6 modules (`import`/`export`) - NO CommonJS (`require`/`module.exports`)
- Use named exports for classes: `export class ServiceName { }`
- Use default imports for Phaser: `import Phaser from 'phaser'`
- Use async/await for all asynchronous operations (NO raw Promises)
- Use arrow functions for callbacks and event handlers
- Use const/let (NO var)

**Python Patterns (Backend):**
- Use `async def` for all FastAPI route handlers
- Use Pydantic models for request validation
- Use `contextvars` for threading user-specific data through agent tool calls
- Use boto3 (NOT AWS CLI) for `bedrock-agentcore-control` operations
- Configuration from environment variables via `.env`

**Import/Export Conventions:**
- Import Phaser first: `import Phaser from 'phaser'`
- Import scenes from `./scenes/` directory
- Import managers from `./managers/` directory
- Import services from `./services/` directory
- Import bridges from `./bridge/` directory
- Import UI components from `./ui/preact/` directory
- Use relative paths for internal imports (NO absolute paths from src/)

**Error Handling Patterns:**
- All async operations MUST have try/catch blocks
- Use `console.error()` for errors (NOT `console.log()`)
- Errors should be caught and handled gracefully (NO unhandled promise rejections)
- Use centralized error handler from `src/utils/errorHandler.js` for all errors
- Backend errors return structured JSON `{ "detail": "..." }` responses

**Code Organization:**
- One class per file (frontend)
- File name MUST match class name exactly (PascalCase)
- Use JSDoc-style comments for all classes and public methods
- Place utility functions in `src/utils/` directory

### Framework-Specific Rules

**Phaser 3.80.1 Patterns:**
- All scenes MUST extend `BaseScene` or its descendants (NOT `Phaser.Scene` directly)
- Scene lifecycle: `constructor()` → `init()` → `preload()` → `create()` → `update()`
- Use `this.scene.events.emit()` for custom events (NOT `this.events.emit()`)
- Access Phaser game instance via `this.scene.scene.get('SceneName')` or scene reference
- Use `this.time.now` for Phaser timestamps (NOT `Date.now()`)
- Phaser objects are destroyed automatically on scene shutdown - do NOT manually destroy unless needed

**Scene Inheritance Hierarchy:**
- Base classes: `BaseScene` → `ConfigurableScene`
- `WorldScene` is the main interactive scene (multi-user robots)
- `WorkshopScene` is the component demonstration scene
- New scenes MUST extend appropriate base class
- DO NOT create scenes that extend `Phaser.Scene` directly

**Preact UI Layer:**
- Components in `src/ui/preact/` using JSX
- `UIShell` is the root component, conditionally renders per-scene overlays
- `UIBridge` (`window.uiBridge`) pub/sub connects Phaser scenes to Preact components
- Styles in `src/ui/preact/styles/` (CSS files, one per context)
- Use `useState`/`useEffect` hooks (functional components only)

**Multi-User Robot Pattern:**
- `WorldScene.robots` is a `Map<userId, {sprite, baseX, baseY, tween, label, indicator}>`
- `getOrCreateRobot(userId)` dynamically creates sprites for new users
- `routeGameAction(evt)` dispatches actions to the correct robot via `evt.userId`
- Local user identified via `_resolveLocalUserId()` from AuthService
- Local user's robot gets a gold "YOU" label and glow indicator

**Manager Pattern:**
- Manager classes in `src/managers/` orchestrate scenes and services
- Managers are singletons (one instance per game)
- Managers handle cross-scene coordination
- Service classes in `src/services/` handle business logic

**Event System:**
- Use Phaser events for all inter-component communication
- Event naming: `{component}:{action}` format (e.g., `agentcore:response-received`)
- Emit events: `this.scene.events.emit('event:name', payload)`
- Listen for events: `this.events.on('event:name', handler)`
- `UIBridge` events bridge Phaser → Preact: `ui:presence-update`, `ui:command`, etc.

**WebSocket Communication:**
- Backend broadcasts all game actions to all connected clients
- Each action includes `userId` for per-robot routing
- Presence tracking via `identify` message on connect
- Frontend processes `game:action` and `presence:update` message types

**Configuration-Driven Design:**
- Scene behavior defined in JSON files in `config/scenes/`
- Service behavior defined in JSON files in `config/services/`
- Load configs via `ConfigManager.loadConfig(key)`
- DO NOT hardcode scene behavior - use configuration files

**Vite Build Tool:**
- Development server runs on port 3000
- Assets in `public/` are served directly and copied to `dist/`
- Use `import.meta.env` for environment variables (VITE_ prefix required)
- Build output goes to `dist/` directory
- Source maps enabled in production build

### Code Quality & Style Rules

**Naming Conventions:**
- Classes: PascalCase (`AgentCoreService`, `VoiceIOService`)
- Files: Match class name exactly (`AgentCoreService.js`)
- Methods: camelCase (`connectToAgentCore()`, `handleResponse()`)
- Variables: camelCase (`connectionState`, `sessionId`)
- Constants: UPPER_SNAKE_CASE (if needed)
- Events: kebab-case (`agentcore:response-received`)
- Config files: kebab-case (`agentcore-config.json`)
- Cedar policies: snake_case (`move_own_robot`)
- Python: snake_case for functions/variables, PascalCase for Pydantic models

**File Organization:**
- Service classes: `src/services/ServiceName.js`
- Manager classes: `src/managers/ManagerName.js`
- Scene classes: `src/scenes/SceneName.js`
- UI components: `src/ui/preact/ComponentName.jsx`
- UI styles: `src/ui/preact/styles/context.css`
- Utilities: `src/utils/utilityName.js`
- Bridge classes: `src/bridge/BridgeName.js`
- Backend services: `backend/services/service_name.py`
- Infrastructure scripts: `infra/{component}/setup.ps1`
- Cedar policies: `infra/policy/policy.cedar`

### Development Workflow Rules

**Git/Repository:**
- Branch naming: Not specified (use descriptive names)
- Commit messages: Descriptive, present tense
- DO NOT commit `dist/` directory (already in .gitignore)
- DO NOT commit `node_modules/` (already in .gitignore)
- DO NOT commit `backend/.env` (secrets)

**Development Server:**
- Frontend: `npm run dev` (port 3000)
- Backend: `uvicorn main:app --reload --port 8000` (from `backend/` with venv active)
- Hot reload enabled for both
- Backend mock mode by default (`AGENTCORE_MOCK=true`)

### Critical Don't-Miss Rules

**Anti-Patterns to Avoid:**
- DO NOT extend `Phaser.Scene` directly - always extend `BaseScene` or descendants
- DO NOT use `require()` or CommonJS - use ES6 modules only
- DO NOT mutate state directly - use immutable updates via StateService
- DO NOT hardcode scene behavior - use JSON configuration files
- DO NOT use TypeScript - this is JavaScript-only
- DO NOT upgrade Phaser or Vite versions - versions are locked
- DO NOT use AWS CLI for `bedrock-agentcore-control` - use boto3
- DO NOT put multiple Cedar statements in a single `create_policy` call
- DO NOT use hyphens in AgentCore policy/engine names
- DO NOT use `forbid` in Cedar policies (not supported by AgentCore)

**Edge Cases:**
- Handle WebSocket connection failures gracefully (reconnection with exponential backoff)
- Handle Web Speech API browser compatibility (Chrome only, check for API availability)
- Handle AgentCore timeout scenarios (activate fallback after 10s)
- Handle scene transition during async operations (prevent multiple transitions)
- Handle unknown userId in game:action events (create new robot sprite)
- Handle presence update when user disconnects mid-animation

**Security Rules:**
- DO NOT store AWS credentials in browser storage
- DO NOT commit `.env` files with credentials
- Use HTTPS for WebSocket connections in production
- Validate all user input before sending to AgentCore
- Sanitize any data displayed in overlay UI
- JWT tokens stored in sessionStorage only

**Performance Gotchas:**
- Pre-compute critical responses to meet <2s first response requirement
- Monitor Phaser FPS - optimize if drops below 30 FPS
- Use Phaser object pooling for frequently created/destroyed objects
- Load assets on-demand per scene (NOT all at once)
- Clean up event listeners on scene shutdown to prevent memory leaks
- Clean up robot Map entries on scene shutdown

**AgentCore Policy Gotchas:**
- Policy engine/policy names MUST match `^[A-Za-z][A-Za-z0-9_]*$`
- Each `create_policy` API call accepts only ONE Cedar statement
- Tool-scoped policies require `resource == AgentCore::Gateway::"<specific-ARN>"`
- The `_setup_helper.py` script handles splitting multi-statement Cedar files via `// --- name ---` delimiters
- Gateway ARN is injected from `infra/gateway/.state` into `{{GATEWAY_ARN}}` placeholders

---

## Usage Guidelines

**For AI Agents:**

- Read this file before implementing any code in this project
- Follow ALL rules exactly as documented - no exceptions
- When in doubt, prefer the more restrictive option
- Reference the architecture document (`_bmad-output/architecture.md`) for architectural decisions
- Update this file if new patterns emerge during implementation

**For Humans:**

- Keep this file lean and focused on agent needs
- Update when technology stack changes
- Review quarterly for outdated rules
- Remove rules that become obvious over time
- Add rules when new patterns are established

**File Location:** `_bmad-output/project-context.md`

**Last Updated:** 2026-03-29
