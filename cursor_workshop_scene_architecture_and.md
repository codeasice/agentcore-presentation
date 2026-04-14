# Workshop scene architecture and API commands
_Exported on 3/16/2026 at 19:58:59 EDT from Cursor (2.6.18)_

---

**User**

Don't make changes, but just help me understand.

On the workshop scene, I'm curious how far the current architecture/design is from allowing me to have an API that fires off the commands in the API?



---

**Cursor**

Let me explore the current architecture to understand the command flow end-to-end.

Now let me look at the backend to see how commands are handled there, and the WorkshopScene's command handling and action execution.

Great question. Having traced the full command pipeline, here's my assessment.

## Current Command Flow

The existing architecture has a clean, event-driven pipeline:

```
User Input (voice/typed)
  → WorkshopScene.handleCommand()
    → AgentCoreService.sendCommand()  [POST /api/agentcore/command]
      → Backend returns { response, toolOutputs }
        → AgentCoreService.processToolOutputs()  [emits agentcore:tool-output]
          → GameControlBridge.handleToolOutput()  [emits game:action-requested]
            → WorkshopScene.executeGameAction()  [moves character, etc.]
```

## What's Already There (Close to What You Need)

**1. The backend endpoint already exists.** `POST /api/agentcore/command` accepts a command string and returns `{ response, toolOutputs }`:

```110:158:backend/main.py
@app.post("/api/agentcore/command")
async def agentcore_command(payload: CommandRequest):
    # ...
    if payload.enableTools:
        if "move" in cmd_lower and "left" in cmd_lower:
            tool_outputs.append({
                "toolName": "move_character",
                "parameters": {"x": 200, "y": 500, "duration": 1000},
                "result": {"success": True, "newPosition": {"x": 200, "y": 500}}
            })
    # ...
    return {
        "response": response_text,
        "toolOutputs": tool_outputs
    }
```

**2. The frontend tool-output-to-game-action pipeline is fully wired.** `AgentCoreService.processToolOutputs()` emits the right events, `GameControlBridge` translates them, and `WorkshopScene.executeGameAction()` runs the character actions.

**3. Key services are on `window`.** Both `window.agentCoreService` and `window.gameControlBridge` are globally accessible, meaning you could already call `window.agentCoreService.sendCommand("move left", "api")` from the browser console and it would work end-to-end.

**4. A WebSocket connection exists** between frontend and backend, though it's currently passive (only handles `ping` and `get_state`).

## The Gap

The gap is **small but real** -- roughly one feature's worth of work. Here's what's missing:

### Missing Piece 1: External Command Injection Path
Right now, the only way to fire a command is from the frontend UI (voice/typed). There's no way for an *external* caller (another service, a script, Postman, etc.) to fire a command and have it reach the running Phaser game. The backend endpoint exists, but its response goes back to the HTTP caller -- it doesn't get pushed to the connected frontend.

### Missing Piece 2: WebSocket Command Pushing
The WebSocket handler on the backend only handles `ping` and `get_state`:

```314:330:backend/main.py
while True:
    data = await websocket.receive_json()
    if data.get("type") == "ping":
        await websocket.send_json({"type": "pong"})
    elif data.get("type") == "get_state":
        state = state_manager.get_state()
        await websocket.send_json({
            "type": "state_update",
            "data": state
        })
```

It would need to either: (a) accept command messages and push results back, or (b) a separate REST endpoint that processes commands and pushes results to connected WS clients.

### Missing Piece 3: Tool Outputs Over WebSocket
The frontend's `handleWebSocketMessage()` already handles `agent_response` messages for text responses, but it **doesn't process `toolOutputs`** received over WebSocket. So even if the backend pushed tool outputs, the frontend wouldn't route them to `GameControlBridge`:

```223:247:src/services/AgentCoreService.js
handleWebSocketMessage(data) {
    if (data.type === 'state_update') {
        this.stateService.updateState(data.data);
    } else if (data.type === 'connected') {
        // ...
    } else if (
        data.type === 'agent_response'
        || data.type === 'response'
        // ...
    ) {
        // Only handles response text, not toolOutputs
    }
}
```

## How Close Is It?

I'd estimate **~80-85% of the way there**. To make it work, you'd need roughly:

1. **Backend**: Add a REST endpoint (e.g., `POST /api/external/command`) that processes the command *and* pushes the result + toolOutputs to the connected WebSocket client(s). Alternatively, extend the WS handler to accept `command` messages.

2. **Frontend**: Add a `toolOutputs` handler branch in `handleWebSocketMessage()` that calls `this.processToolOutputs(data.toolOutputs)` -- maybe 5-10 lines of code.

3. **Optional (but nice)**: A command queue/sequencer if you want to fire multiple commands and wait for each to complete before the next, since game actions (like character movement) are asynchronous tweens.

The architecture was designed well for this -- the event-driven decoupling between `AgentCoreService`, `GameControlBridge`, and `WorkshopScene` means the "last mile" plumbing is the only thing needed. The game action execution layer doesn't care *where* the command originated.

