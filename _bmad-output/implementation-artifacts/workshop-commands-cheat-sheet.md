# Workshop Scene Command Cheat Sheet

This cheat sheet lists the **commands that should work** in the `WorkshopScene`, grouped by “step” of the demo.

- **Input modes**: voice or typed (both should work)
- **Note**: Some Gateway/Tools activation commands are **planned** (Story 3.3 is `ready-for-dev`) even though movement/actions already work via local parsing and/or tool outputs.

---

## Step 0 — Basic interaction / sanity checks (any time)

- **Any text**: should show up in CommandDisplay/history and trigger the “processing → response” UI loop.
- **`test response`**: simulates an agent response after ~3s (validates ProcessingIndicator + response display + TTS path).
- **`show gauges`** / **`hide gauges`**: toggles status gauges visibility.

---

## Step 1 — Runtime demo (“power up the automaton”) ✅ implemented

These map to Runtime activation:

- **`power up`**
- **`runtime`**
- **`activate runtime`**

Expected results:
- Runtime gauge becomes active
- Automaton shows “powered up” visual (indicator light + animation)
- Runtime TeachingMoment appears

---

## Step 2 — Identity demo (authenticate presenter) ✅ implemented

These map to Identity authentication:

- **`authenticate`**
- **`login`**
- **`identity`**

Expected results:
- Identity gauge becomes active
- “Identity Verified / Welcome {presenterId}” overlay appears briefly
- Live identity URL panel appears briefly (e.g., `/identity/presenter/{presenterId}`)
- Identity TeachingMoment appears

---

## Step 3 — Gateway/Tools demo (tool connection) ⏳ planned (Story 3.3)

These are the **intended** Gateway/Tools activation commands:

- **`gateway`**
- **`tools`**
- **`connect tools`**
- **`gateway tools`**
- **`move forward`**

Expected results (once implemented):
- Gateway gauge becomes active
- A visible “tools connected” indicator appears
- TeachingMoment explains Gateway/Tools

---

## Step 4 — World actions (movement / gesture / idle) ✅ implemented (fallback + tools)

These should trigger character actions via local parsing and/or AgentCore tool outputs:

### Move left
- **`move left`**
- **`walk left`**
- **`go left`**

### Move right
- **`move right`**
- **`walk right`**
- **`go right`**

### Move to coordinates
- **`move to 300, 500`**
- **`go to 300 500`**

### Gesture
- **`gesture`**
- **`wave`**
- **`greet`**
- **`hello`**

### Idle / stop
- **`stop`**
- **`stand still`**
- **`idle`**
- **`wait`**

---

## Step 5 — Guardrails (teaching moment + gauge demo) ⚠️ keyword-based demo

- **`guardrails`**
- **`guard rail`**

Expected results:
- Guardrails TeachingMoment appears
- Guardrails gauge updates (demo path)

