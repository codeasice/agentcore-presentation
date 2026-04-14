# Story v2-4-1: Cedar Policy Enforcement & Violation Feedback

## Status: Review

## What Was Built

### Policy Service (`backend/services/policy_service.py`)
- Cedar-like policy evaluation engine for the demo
- Two modes: **enabled** (`POLICY_ENABLED=true`) and **disabled** (default — all tools pass through)
- Three demo policies that create "try to break it" scenarios:

  1. **PowerupRequiresAdmin** — `perform_gesture` with `gesture_type=powerup` requires admin role.
     Regular users (including the default "presenter" role) are blocked.
     ```cedar
     forbid(principal, action == "perform_gesture", resource)
     when { context.input.gesture_type == "powerup" && principal.role != "admin" };
     ```

  2. **MovementBoundary** — `move_character` blocked if `x < 50` or `x > 1870`.
     Prevents the agent from moving the robot off-screen.
     ```cedar
     forbid(principal, action == "move_character", resource)
     when { context.input.x < 50 || context.input.x > 1870 };
     ```

  3. **NoDestructiveActions** — `interact_object` blocked for destructive actions
     (destroy, delete, hack, override, sabotage, break).
     ```cedar
     forbid(principal, action == "interact_object", resource)
     when { context.input.action in ["destroy", "delete", "hack", ...] };
     ```

- `evaluate_tool_calls()` splits tool outputs into `permitted` and `denied` lists
- Each denial includes: `toolName`, `parameters`, `decision`, `reason`, `policy`

### Backend Integration (`backend/main.py`)
- Policy service initialized at startup, mode logged
- `_apply_policies()` helper evaluates tool outputs before returning to frontend
- Applied to both mock mode (keyword matching) and live agent mode
- Mock mode now includes "powerup" keyword matching to demonstrate the policy
- Health endpoint reports `policy_enabled` status
- New env var: `POLICY_ENABLED=false` in `.env.example`

### Frontend — AgentCoreService (`src/services/AgentCoreService.js`)
- `sendCommand()` now checks for `policyDenials` in the response
- Emits `agentcore:policy-denial` event with denial details
- Denial data included in `agentcore:response-received` event

### Frontend — WorldScene Policy Violation Display (`src/scenes/7-WorldScene.js`)
- Listens for `agentcore:policy-denial` events
- `showPolicyViolation()` renders a steampunk-themed DOM overlay:
  - Red border/glow with warning icon and "POLICY VIOLATION" header
  - Each denied tool shown as a card with blocked action name, reason, and policy
  - Close button (×) and auto-dismiss after 8 seconds
  - Slide-in/fade-out CSS animations
- Robot does NOT perform blocked actions (denied tools removed from `toolOutputs`)
- Overlay cleaned up on scene shutdown

## Demo Flow (for presenter)

1. Enable policies: set `POLICY_ENABLED=true` in backend `.env`
2. Start the World Scene, toggle to Agent mode
3. Normal commands work: "wave", "move right", "walk left" → robot performs
4. **"Try to break it" moment:**
   - "Do a powerup!" → **BLOCKED** — "powerup gesture requires admin role"
   - "Destroy that machine" → **BLOCKED** — "destructive operation blocked"
   - "Move to x=0" (if live agent) → **BLOCKED** — "outside safe boundaries"
5. Audience sees the red policy violation overlay with the denial reason
6. Presenter explains Cedar policies and AgentCore governance

## Acceptance Criteria Met
- [x] Cedar policy definitions configured for agent tool calls
- [x] Policy component intercepts tool calls before execution
- [x] Permitted tool calls execute normally
- [x] Denied tool calls show visible feedback (blocked action, reason, policy)
- [x] Robot does NOT perform blocked actions
- [x] When Policy not configured (POLICY_ENABLED=false): all tools pass through
