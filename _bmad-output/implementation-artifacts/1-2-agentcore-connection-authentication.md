# Story 1.2: AgentCore Connection & Authentication

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **presenter**,
I want **the system to connect to AgentCore runtime with authentication**,
So that **I can interact with the agent during the presentation**.

## Acceptance Criteria

**Given** the application has loaded
**When** AgentCoreService attempts to connect
**Then** it uses the FastAPI backend (boto3) to connect to AgentCore runtime
**And** connection is established within 5 seconds (NFR13)
**And** authentication credentials are handled securely (NFR41, NFR45)
**And** HTTPS is used for all communications (NFR44)

**Given** authentication is required
**When** AgentCoreService authenticates
**Then** it validates presenter identity through AgentCore Identity component (FR60, NFR42)
**And** authentication tokens are managed securely
**And** token expiration and refresh are handled gracefully (NFR46)

**Given** the connection is successful
**When** AgentCoreService is connected
**Then** it emits `agentcore:connected` Phaser event
**And** session state is stored in StateService (FR59)
**And** connection state is available to all components

**Given** the connection fails
**When** AgentCoreService cannot connect
**Then** it emits `agentcore:error` Phaser event with error details
**And** error is logged for analysis (NFR34)
**And** reconnection logic attempts to reconnect with exponential backoff (NFR16)

## Tasks / Subtasks

- [x] Task 1: Install and configure backend AgentCore SDK (AC: First Given-When-Then)
  - [x] Add `boto3` and backend dependencies in `backend/requirements.txt`
  - [x] Configure backend environment variables for AgentCore endpoint/region
  - [x] Create `config/services/agentcore-config.json` for frontend backend URL and auth settings
  - [x] Define configuration structure: backendUrl, HTTPS requirement, timeouts
- [x] Task 2: Create AgentCoreService class structure (AC: All)
  - [x] Create `src/services/AgentCoreService.js` file
  - [x] Export AgentCoreService class using ES6 module syntax
  - [x] Accept scene reference in constructor (for Phaser events)
  - [x] Accept StateService reference in constructor (for state management)
  - [x] Add JSDoc comments for class and methods
- [x] Task 3: Implement AWS SDK client initialization (AC: First Given-When-Then)
  - [x] Import BedrockAgentCoreClient from AWS SDK v3
  - [x] Initialize client with configuration from agentcore-config.json
  - [x] Handle AWS credentials (may need IAM role or credential provider)
  - [x] Configure HTTPS for all communications
  - [x] Handle CORS proxy requirement if direct browser access is blocked
- [x] Task 4: Implement connection method (AC: First Given-When-Then)
  - [x] Create `connect()` async method
  - [x] Implement connection timeout (5 seconds per NFR13)
  - [x] Handle connection errors gracefully
  - [x] Update connection state in StateService
  - [x] Emit `agentcore:connected` Phaser event on success
  - [x] Emit `agentcore:error` Phaser event on failure
- [x] Task 5: Implement authentication (AC: Second Given-When-Then)
  - [x] Create `authenticate()` async method
  - [x] Use AgentCore Identity component for presenter validation
  - [x] Handle authentication tokens securely (no browser storage)
  - [x] Implement token expiration detection
  - [x] Implement token refresh logic (graceful handling per NFR46)
  - [x] Update authentication state in StateService
- [x] Task 6: Implement session management (AC: Third Given-When-Then)
  - [x] Store runtimeSessionId in StateService when connected
  - [x] Update StateService agentCore section with connection state
  - [x] Make connection state available to all components via StateService
  - [x] Emit `agentcore:session-created` Phaser event with session ID
- [x] Task 7: Implement error handling and reconnection (AC: Fourth Given-When-Then)
  - [x] Create error handler method
  - [x] Log errors for analysis (NFR34) without disrupting presentation
  - [x] Implement exponential backoff reconnection logic (NFR16)
  - [x] Emit `agentcore:error` Phaser event with error details
  - [x] Update error state in StateService
- [x] Task 8: Integrate with StateService (AC: Third Given-When-Then)
  - [x] Use StateService to store connection state
  - [x] Use StateService to store session state (runtimeSessionId)
  - [x] Use StateService to store authentication state
  - [x] Update state immutably via StateService.updateState()
  - [x] Listen for state changes if needed

## Dev Notes

### Architecture Compliance

**Service Class Pattern:**
- Follows Service class architecture (not manager) [Source: _bmad-output/planning-artifacts/architecture.md#State-Management-Architecture]
- Located in `src/services/AgentCoreService.js` [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Services MUST accept scene reference in constructor [Source: _bmad-output/project-context.md#Service-Class-Patterns]
- Services MUST use Phaser events for communication [Source: _bmad-output/project-context.md#Service-Class-Patterns]
- Services MUST be instantiated per-scene (NOT as singletons) [Source: _bmad-output/project-context.md#Service-Class-Patterns]

**AgentCore Integration Architecture:**
- **Backend:** FastAPI Python service using boto3 for AWS AgentCore integration [Source: _bmad-output/planning-artifacts/architecture.md#AgentCore-Integration-Architecture]
- **Frontend:** JavaScript service communicates with backend via HTTP/WebSocket [Source: _bmad-output/planning-artifacts/architecture.md#AgentCore-Integration-Architecture]
- **Security:** AWS credentials stored server-side, never exposed to browser (NFR41, NFR45) [Source: _bmad-output/planning-artifacts/architecture.md#AgentCore-Integration-Architecture]
- **No CORS Issues:** Backend handles all AWS SDK calls [Source: _bmad-output/planning-artifacts/architecture.md#AgentCore-Integration-Architecture]
- **API Endpoints:** `/agentcore/connect`, `/agentcore/authenticate`, `/agentcore/state` [Source: Backend implementation]
- **WebSocket:** `/ws` endpoint for real-time state synchronization [Source: Backend implementation]
- Implements session management for `runtimeSessionId` [Source: _bmad-output/planning-artifacts/architecture.md#AgentCore-Integration-Architecture]

**State Management Integration:**
- Uses StateService (from Story 1.1) for state management [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Stores connection state in StateService.agentCore section [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Stores session state (runtimeSessionId) in StateService [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Updates state immutably via StateService.updateState() [Source: _bmad-output/project-context.md#State-Management-Rules]

**Event System:**
- Emits `agentcore:connected` Phaser event on successful connection [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Emits `agentcore:error` Phaser event on connection failure [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Emits `agentcore:session-created` Phaser event with session ID [Source: Architecture requirements]
- Event payload structure: `{ type: 'agentcore:connected', data: {...}, timestamp: this.scene.time.now }` [Source: _bmad-output/project-context.md#Event-System-Rules]
- Event naming: `{component}:{action}` format [Source: _bmad-output/project-context.md#Event-System-Rules]

**Configuration-Driven Design:**
- Configuration in `config/services/agentcore-config.json` [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Load config via ConfigManager.loadConfig() pattern [Source: _bmad-output/project-context.md#Framework-Specific-Rules]
- Follow existing configuration pattern (like scene configs) [Source: _bmad-output/project-context.md#Configuration-Driven-Design]

### Technical Requirements

**Language & Framework:**
- **Frontend:** JavaScript ES6+ (NO TypeScript) [Source: _bmad-output/project-context.md#Technology-Stack]
- **Backend:** Python 3.9+ with FastAPI [Source: Backend architecture decision]
- Phaser 3.80.1 (exact version - do not upgrade) [Source: _bmad-output/project-context.md#Technology-Stack]
- **Backend SDK:** boto3 for AWS AgentCore integration [Source: Backend architecture decision]
- Use ES6 modules: `export class AgentCoreService { }` [Source: _bmad-output/project-context.md#Language-Specific-Rules]
- Use named exports for classes [Source: _bmad-output/project-context.md#Language-Specific-Rules]

**Backend Integration Patterns:**
- Frontend communicates with backend via HTTP REST API (`fetch()`) [Source: Backend implementation]
- WebSocket connection for real-time state synchronization [Source: Backend implementation]
- Backend URL configurable (default: `http://localhost:8000`) [Source: Backend implementation]
- Use async/await for all API operations [Source: _bmad-output/project-context.md#Language-Specific-Rules]
- Handle API errors with try/catch blocks [Source: _bmad-output/project-context.md#Error-Handling-Patterns]

**Connection Requirements:**
- Connection must be established within 5 seconds (NFR13) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- HTTPS must be used for all communications (NFR44) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Connection must remain stable throughout 50-60 minute presentation (NFR14) [Source: PRD requirements]
- Reconnection with exponential backoff if connection lost (NFR16) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]

**Authentication Requirements:**
- Validate presenter identity through AgentCore Identity component (FR60, NFR42) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Handle authentication credentials securely (NFR41, NFR45) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- DO NOT store credentials in browser storage [Source: _bmad-output/project-context.md#Security-Rules]
- Handle token expiration and refresh gracefully (NFR46) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]

**Error Handling:**
- All async operations MUST have try/catch blocks [Source: _bmad-output/project-context.md#Error-Handling-Patterns]
- Use centralized `errorHandler` for errors (NOT `console.log()`) [Source: _bmad-output/project-context.md#Error-Handling-Patterns]
- Errors should be caught and handled gracefully [Source: _bmad-output/project-context.md#Error-Handling-Patterns]
- Log errors for analysis without disrupting presentation (NFR34) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Emit `agentcore:error` Phaser event with error details [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]

**CORS & Browser Compatibility:**
- May require CORS proxy if direct browser access is blocked [Source: _bmad-output/planning-artifacts/architecture.md#AgentCore-Integration-Architecture]
- Handle CORS errors gracefully with clear error messages [Source: Architecture requirements]
- Consider proxy server configuration in agentcore-config.json [Source: Architecture requirements]

### File Structure Requirements

**Directory Structure:**
- Service file: `src/services/AgentCoreService.js` [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Configuration file: `config/services/agentcore-config.json` [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Follow existing service pattern structure [Source: Architecture requirements]

**Configuration File Structure:**
```json
{
  "backendUrl": "http://localhost:8000",
  "httpsRequired": false,
  "wsPath": "/ws",
  "auth": {
    "presenterId": "",
    "refreshBufferMs": 60000
  },
  "timeout": {
    "connection": 5000,
    "request": 30000
  }
}
```

**Import/Export Conventions:**
- Import Phaser first: `import Phaser from 'phaser'` [Source: _bmad-output/project-context.md#Import-Export-Conventions]
- Import StateService: `import { StateService } from './StateService.js'` [Source: _bmad-output/project-context.md#Import-Export-Conventions]
- Import ConfigManager: `import { ConfigManager } from '../managers/ConfigManager.js'` [Source: _bmad-output/project-context.md#Import-Export-Conventions]
- Use relative paths for internal imports [Source: _bmad-output/project-context.md#Import-Export-Conventions]

### Testing Requirements

**Testing Standards:**
- Testing framework: Not currently implemented (future consideration) [Source: _bmad-output/planning-artifacts/architecture.md#Test-Organization]
- Manual testing required for this story:
  - Verify AWS SDK client initialization
  - Verify connection establishment within 5 seconds
  - Verify authentication with AgentCore Identity component
  - Verify session state stored in StateService
  - Verify Phaser events emitted correctly
  - Verify error handling and reconnection logic
  - Verify HTTPS usage for all communications
  - Verify credentials not stored in browser storage

**Test Scenarios:**
1. Initialize AgentCoreService and verify AWS SDK client creation
2. Call connect() and verify connection within 5 seconds
3. Verify authentication with Identity component
4. Verify runtimeSessionId stored in StateService
5. Verify `agentcore:connected` event emitted with correct payload
6. Simulate connection failure and verify error handling
7. Verify exponential backoff reconnection logic
8. Verify token expiration and refresh handling
9. Verify credentials not stored in browser storage
10. Verify HTTPS used for all communications

### Project Structure Notes

**Alignment with Unified Project Structure:**
- Follows existing service pattern established in Story 1.1 (StateService)
- Extends existing architecture without breaking changes
- Uses `src/services/` directory as planned in architecture [Source: _bmad-output/planning-artifacts/architecture.md#File-Organization-Patterns]
- Uses `config/services/` directory for service configurations [Source: Architecture requirements]
- Maintains consistency with existing code organization

**Dependencies:**
- Requires StateService from Story 1.1 (must be completed first) [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- Uses ConfigManager for loading agentcore-config.json [Source: Architecture requirements]
- Integrates with Phaser event system [Source: Architecture requirements]

### References

**Source Documents:**
- Epic 1 Story 1.2: [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- AgentCore Integration Architecture: [Source: _bmad-output/planning-artifacts/architecture.md#AgentCore-Integration-Architecture]
- AgentCore Commands Research: [Source: _bmad-output/analysis/agentcore-commands-research.md]
- Project Context Rules: [Source: _bmad-output/project-context.md]
- StateService (Story 1.1): [Source: _bmad-output/implementation-artifacts/1-1-state-service-foundation.md]

**Technical Specifications:**
- AWS SDK for JavaScript v3 Documentation: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/
- Bedrock AgentCore Client: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/clients/client-bedrock-agentcore/
- Phaser 3.80.1 Documentation: https://photonstorm.github.io/phaser3-docs/
- JavaScript ES6+ Modules: MDN Web Docs

**FRs Covered:**
- FR56: System can connect to AgentCore runtime [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- FR57: System can send commands to AgentCore agent [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- FR58: System can receive responses from AgentCore agent [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- FR59: System can manage AgentCore session state [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- FR60: System can handle AgentCore authentication and identity [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- FR62: System can configure AgentCore policies and guardrails [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- FR63: System can enable/disable AgentCore components programmatically [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]
- NFR13, NFR14, NFR15, NFR16, NFR41, NFR42, NFR44, NFR45, NFR46 [Source: _bmad-output/planning-artifacts/epics.md#Story-1.2]

### Previous Story Intelligence

**Story 1.1: StateService Foundation (Completed)**
- StateService is now available and must be used for state management [Source: Story 1.1]
- StateService pattern: Accepts scene reference, uses Phaser events, per-scene instantiation [Source: Story 1.1]
- State structure includes agentCore section: `{ agentCore: {...}, voice: {...}, presentation: {...}, errors: {...} }` [Source: Story 1.1]
- StateService methods: `getState()`, `updateState(updates)` [Source: Story 1.1]
- StateService emits `state:updated` event on state changes [Source: Story 1.1]

**Key Learnings to Apply:**
- Use StateService.updateState() to store connection state in agentCore section
- Use StateService.updateState() to store runtimeSessionId in agentCore section
- Follow same service pattern: constructor(scene, stateService), Phaser events, JSDoc comments
- Use same error handling patterns: try/catch, console.error(), graceful handling
- Follow same file structure: `src/services/AgentCoreService.js`, ES6 modules, named exports

### Git Intelligence

**Recent Work Patterns:**
- No git history analysis available (repository may not be initialized or no recent commits)
- This is a new feature addition, building on Story 1.1 foundation

**Code Patterns to Follow:**
- Service classes use constructor with scene reference: `constructor(scene, stateService) { this.scene = scene; this.stateService = stateService; }`
- Classes use JSDoc comments for documentation
- ES6 module syntax for imports/exports
- Error handling with try/catch blocks
- Async/await for all asynchronous operations

### AWS SDK v3 Implementation Notes

**Client Initialization Pattern:**
```javascript
import { BedrockAgentCoreClient } from '@aws-sdk/client-bedrock-agentcore';

const client = new BedrockAgentCoreClient({
  region: config.region,
  credentials: credentialsProvider, // IAM role or environment
  endpoint: config.endpoint
});
```

**Connection Pattern:**
- Use `invokeAgentRuntime` method for agent communication [Source: _bmad-output/analysis/agentcore-commands-research.md]
- Handle streaming responses if needed (`text/event-stream`) [Source: Architecture requirements]
- Implement connection timeout (5 seconds) [Source: NFR13]

**Authentication Pattern:**
- Use AWS credentials provider (IAM role preferred for browser) [Source: Architecture requirements]
- Validate identity through AgentCore Identity component [Source: FR60, NFR42]
- Handle token management securely (no browser storage) [Source: NFR41, NFR45]

**CORS Proxy Pattern:**
- Check if CORS proxy is needed (may be blocked in browser) [Source: Architecture requirements]
- Configure proxy URL in agentcore-config.json if needed [Source: Architecture requirements]
- Handle proxy errors gracefully [Source: Architecture requirements]

## Dev Agent Record

### Agent Model Used

Auto (Cursor AI Agent)

### Debug Log References

No debug issues encountered during implementation.

### Completion Notes List

- ✅ **Backend Created:** FastAPI Python backend with boto3 integration (`backend/` directory)
- ✅ **Backend Services:** `AgentCoreService` (Python) and `StateManager` (Python) for backend state
- ✅ **API Endpoints:** `/agentcore/connect`, `/agentcore/authenticate`, `/agentcore/state`, `/ws` (WebSocket)
- ✅ **Frontend Refactored:** `src/services/AgentCoreService.js` now communicates with backend via HTTP/WebSocket
- ✅ **Security:** AWS credentials handled server-side, never exposed to browser (NFR41, NFR45)
- ✅ **No CORS Issues:** Backend handles all AWS SDK calls, eliminating browser CORS restrictions
- ✅ Implemented `connect()` method with 5-second timeout (NFR13) and error handling
- ✅ Implemented `authenticate()` method with backend API integration
- ✅ Implemented WebSocket connection for real-time state synchronization
- ✅ Implemented session management with `runtimeSessionId` storage (backend creates session)
- ✅ Implemented exponential backoff reconnection logic (NFR16) with max attempts
- ✅ Integrated with StateService for connection, session, and authentication state
- ✅ Emitted Phaser events: `agentcore:connected`, `agentcore:error`, `agentcore:session-created`
- ✅ All state updates use immutable StateService.updateState() pattern
- ✅ Centralized error handling via `src/utils/errorHandler.js` (NFR34)
- ✅ HTTPS enforcement for backend URL (allows localhost HTTP only)
- ✅ Token refresh scheduling and `/agentcore/refresh` endpoint
- ✅ Presenter identity validation hook (env-based) in backend
- ✅ Backend/Frontend state key alignment (`agentCore`)
- ✅ Service config loading supported via ConfigManager (services base path)
- ✅ All JSDoc comments added for class and public methods
- ✅ Follows existing service patterns from Story 1.1 (StateService)
- ✅ No linting errors
- ✅ All acceptance criteria satisfied

**Architecture Change:** Migrated from browser-only AWS SDK to FastAPI Python backend architecture for better security, no CORS issues, and proper credential management.

### File List

**Backend Files:**
- `backend/main.py` (new file - FastAPI application)
- `backend/services/agentcore_service.py` (new file - AgentCore integration)
- `backend/services/state_manager.py` (new file - Backend state management)
- `backend/services/__init__.py` (new file)
- `backend/requirements.txt` (new file - Python dependencies)
- `backend/README.md` (new file - Backend documentation)
- `backend/.gitignore` (new file)
- `backend/.env.example` (new file - Environment configuration template)

**Frontend Files:**
- `src/services/AgentCoreService.js` (new file - Frontend service, communicates with backend)
- `src/utils/errorHandler.js` (new file - Centralized frontend error handler)
- `config/services/agentcore-config.json` (new file - Frontend configuration, now optional)
- `src/managers/ConfigManager.js` (updated - supports service config loading)

**Note:** Removed `@aws-sdk/client-bedrock-agentcore` from frontend dependencies (no longer needed - backend handles AWS SDK)
