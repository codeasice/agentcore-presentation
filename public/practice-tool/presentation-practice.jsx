import { useState, useRef, useCallback, useEffect } from "react";

// ─── Scene Data ─────────────────────────────────────────────
const SCENES = [
  {
    id: "1-opening",
    title: "1. Opening",
    duration: "~1 min",
    steps: [
      {
        id: "intro",
        label: "Visual Intro",
        script:
          "(No spoken narration — atmospheric visual intro. Balloon, city, steampunk world. Audience sees the game world for the first time. Click or press Space to advance.)",
        notes: "Let the visuals breathe. Don't rush this. The wow factor of 'this isn't PowerPoint' does the work.",
      },
    ],
  },
  {
    id: "2-about",
    title: "2. About / Introduction",
    duration: "3–5 min",
    steps: [
      {
        id: "greeting",
        label: "Greeting & Setup",
        script:
          "Hey everyone. Welcome to CodeStock. I'm Cody — Chief architect of Sovra. Co-founder of KnoxDevs. I'm going to do something a little different today. What you're looking at right now is not a slide deck. It's not a recorded video. It's a live, interactive game world — and over the next hour, you and I are going to build something inside of it together.",
        notes: "Make eye contact. Let the 'not a slide deck' land.",
      },
      {
        id: "what-were-building",
        label: "What We're Building",
        script:
          "Specifically, I'm going to build an agent — what I'm calling an automaton — right in front of you. Piece by piece. You'll see the commands I'm running, you'll see what's happening behind the curtain, and by the end, you'll have a working mental model of what it actually takes to put an AI agent into the real world.",
        notes: "Gesture toward the screen when saying 'right in front of you'.",
      },
      {
        id: "expectations",
        label: "Setting Expectations",
        script:
          "Now, I should set one expectation up front. This is live. That means there will be rough edges. Something might not work the first time. I might have to retry a command. And honestly — that's kind of the point. Because we're going to talk a lot today about what happens when things go wrong, and how to design for that.",
        notes: "Smile here. Self-deprecating confidence.",
      },
      {
        id: "goal",
        label: "Tonight's Goal",
        script:
          "So the goal for tonight is simple: I want to make AgentCore feel tangible. Not theoretical. Not a marketing pitch. Tangible — something you can picture yourself building with tomorrow. Alright — let's start with a question. What even is an AI agent?",
        notes: "Pause after 'tangible'. Let it sink in. The question is rhetorical — don't wait for answers.",
      },
    ],
  },
  {
    id: "3-agent-primer",
    title: "3. Agent Primer",
    duration: "~5 min",
    steps: [
      {
        id: "enter",
        label: "Intro",
        script:
          "Before we dive in, we need to get on the same page about what we mean when we say AI agent. Because the word agent gets thrown around a lot, and it can mean wildly different things depending on who you ask. So let me break it down as simply as I can. An agent is really just a few things working together. Think of it like the anatomy of this automaton.",
        notes: "Saw blade animation triggers here. Let it play.",
      },
      {
        id: "llm",
        label: "LLM (Heart)",
        script:
          "First, you need a heart — the LLM. This is the core intelligence. It's the large language model that generates reasoning and decides what to do next. It's the thing that makes the agent smart. But here's the key insight — the heart by itself? It's just a pump. It doesn't know where to send the blood.",
        notes: "Click LLM component on screen.",
      },
      {
        id: "prompt",
        label: "Prompt (Brain)",
        script:
          "Next, the brain — the Prompt. This is the blueprint. The prompt defines the agent's intent, its constraints, its personality. It tells the heart what to care about. In a basic agent, the prompt also carries context and memory — everything the agent needs to know is stuffed into that prompt window. It's the foundational blueprint of who this agent is and what it's supposed to do.",
        notes: "Click Prompt component.",
      },
      {
        id: "runtime",
        label: "Runtime (Skeleton)",
        script:
          "Then there's the skeleton — the Runtime. This is where the agent actually exists and executes. It's the process, the infrastructure, the compute it runs on. Without the skeleton, the heart and brain have nowhere to live. It's the structural foundation that holds everything together.",
        notes: "Click Runtime component.",
      },
      {
        id: "tools",
        label: "Tools (Hands)",
        script:
          "The hands — these are the Tools. This is how the agent acts on the world. APIs, functions, external integrations — the hands are what let the agent do things, not just think things. Without tools, the agent is just talking to itself.",
        notes: "Click Tools component.",
      },
      {
        id: "framework",
        label: "Framework (Nervous System)",
        script:
          "And finally, the nervous system — the Framework. This is the orchestration layer. It routes signals between all the other parts. It coordinates the brain, the heart, the hands. It's what makes all these individual pieces work together as a coherent system.",
        notes: "Click Framework component.",
      },
      {
        id: "outro",
        label: "Transition to Production",
        script:
          "Now — here's the thing. You can build a basic agent with just a heart, a brain, and maybe a hand or two. And for a quick demo or a prototype, that's fine. But the moment you want to put that agent into the real world — the moment other people are going to interact with it, the moment it's going to touch real data or take real actions — you need a lot more structure and safety around it. And that's exactly the gap we're going to fill today.",
        notes: "This is the pivot. Slow down. This sets up the entire rest of the talk.",
      },
    ],
  },
  {
    id: "4-vision",
    title: "4. Vision (Utopia/Dystopia)",
    duration: "~5 min",
    steps: [
      {
        id: "enter",
        label: "Intro",
        script: "Alright, so let's start with a vision. Let's imagine the best possible version of this future.",
        notes: "Disk viewer appears. Set the tone — optimistic first.",
      },
      {
        id: "utopia-focused",
        label: "Utopia: Focused",
        script:
          "In the world we're aiming for, agents are goal-oriented. They pursue clear objectives. They break complex goals into steps and execute with purpose. They don't wander. They don't hallucinate their way through a task. They know what they're trying to accomplish, and they go do it.",
        notes: "Click first utopia disk.",
      },
      {
        id: "utopia-safe",
        label: "Utopia: Safe",
        script:
          "They're safe. Guardrails and policy enforcement keep them operating within trusted boundaries. They can't be tricked into doing something dangerous. They can't be jailbroken with a clever prompt. Safety isn't an afterthought — it's baked into how they operate.",
        notes: "",
      },
      {
        id: "utopia-dependable",
        label: "Utopia: Dependable",
        script:
          "They're dependable. They deliver consistent results you can actually build workflows around. Not it works most of the time. Not it's pretty good if you phrase it right. Dependable. Reliable. Predictable in the ways that matter.",
        notes: "",
      },
      {
        id: "utopia-adaptive",
        label: "Utopia: Adaptive",
        script:
          "They're adaptive. They learn from context and adjust their approach as conditions change. The real world is messy and unpredictable, and a good agent handles that gracefully instead of breaking.",
        notes: "",
      },
      {
        id: "utopia-useful",
        label: "Utopia: Useful",
        script:
          "They're useful. Every action produces meaningful output that moves work forward. They don't generate noise. They don't pad responses. They do the thing that actually helps.",
        notes: "",
      },
      {
        id: "utopia-abundance",
        label: "Utopia: Abundance",
        script:
          "And ultimately, they create abundance. Intelligence becomes cheap, scalable, and broadly accessible. Not locked behind expensive APIs or gated by a handful of companies. Available to everyone.",
        notes: "",
      },
      {
        id: "transition",
        label: "Transition to Dystopia",
        script: "That's the dream. That's the world we're building toward. But... What happens when we don't build that foundation?",
        notes: "Pause. Let the mood shift. The disk flips to dystopia side.",
      },
      {
        id: "dystopia-aimless",
        label: "Dystopia: Aimless",
        script:
          "Without clear goals, agents become aimless. They burn tokens and cycles producing nothing of value. They loop. They hallucinate. They confidently generate garbage. And you're paying for every single token of it.",
        notes: "",
      },
      {
        id: "dystopia-vulnerable",
        label: "Dystopia: Vulnerable",
        script:
          "Without protection, agents become vulnerable. They become attack surfaces. They leak data. They execute harmful actions because someone figured out how to phrase a prompt the right way. Unprotected agents aren't just useless — they're dangerous.",
        notes: "",
      },
      {
        id: "dystopia-unreliable",
        label: "Dystopia: Unreliable",
        script:
          "Without consistency, they're unreliable. Inconsistent outputs erode trust. If you can't depend on the agent to do the same thing twice, you can't build anything real on top of it. And once trust is gone, it's very hard to get back.",
        notes: "",
      },
      {
        id: "dystopia-rigid",
        label: "Dystopia: Rigid",
        script:
          "Without adaptability, they're rigid. Agents that can't adapt break the moment conditions deviate from expectations. The real world doesn't stay still, and rigid agents shatter at the first surprise.",
        notes: "",
      },
      {
        id: "dystopia-noise",
        label: "Dystopia: Noise",
        script:
          "Without usefulness, they generate noise. Volume without substance. They drown signal in hallucination. More output does not mean more value. Sometimes it means less.",
        notes: "",
      },
      {
        id: "dystopia-inequality",
        label: "Dystopia: Inequality",
        script:
          "And without accessibility, intelligence becomes concentrated. Gated by access, cost, or control. Instead of abundance, you get a world where only a few organizations can afford to build and deploy agents — and everyone else is left behind.",
        notes: "",
      },
      {
        id: "outro",
        label: "The Difference",
        script:
          "So — the difference between the utopia and the dystopia isn't the model. It's not the size of the LLM. It's not how much compute you throw at it. The difference is the infrastructure around the model. The identity. The permissions. The policy. The observability. The tools and the guardrails. And that's exactly what we're going to look at now.",
        notes: "Strong close. This frames AgentCore as the answer.",
      },
    ],
  },
  {
    id: "5-agentcore-overview",
    title: "5. AgentCore Overview",
    duration: "~8 min",
    steps: [
      {
        id: "enter",
        label: "Intro",
        script:
          "This is AgentCore. It's AWS's answer to the question: How do I take an agent from prototype to production? And the way it works is — every one of those problems we just talked about? AgentCore has a dedicated component for it. Let me walk you through them.",
        notes: "Projection screen descends. Automaton cross-section view.",
      },
      {
        id: "runtime",
        label: "Runtime (Body/Chassis)",
        script:
          "Runtime — this is the body. The chassis. It's where your agent actually runs. AgentCore gives you a managed runtime environment so you don't have to think about infrastructure. You write your agent, you deploy it, and Runtime handles the execution lifecycle. It orchestrates all agent operations and manages everything under the hood.",
        notes: "Click Runtime component.",
      },
      {
        id: "memory",
        label: "Memory (Hippocampus)",
        script:
          "Memory — the brain's hippocampus. This is how your agent remembers. It stores conversation history and retrieves relevant context. Short-term memory for the current session, long-term memory that persists across conversations. Without this, every interaction starts from scratch.",
        notes: "Click Memory component.",
      },
      {
        id: "gateway",
        label: "Gateway (Neural Pathways)",
        script:
          "Gateway — the neural pathways. The wiring. This routes requests and responses between all the components. It's also how you connect external tools — Gateway takes your APIs and Lambda functions and turns them into MCP-compatible tools that the agent can use natively.",
        notes: "Click Gateway component.",
      },
      {
        id: "identity",
        label: "Identity (Antenna)",
        script:
          "Identity — the antenna for authentication. This manages who is allowed to operate the agent. It integrates with your identity provider — Cognito, Okta, Microsoft Entra, Auth0 — and ensures that only authorized users can invoke the agent. Because if anyone can talk to your agent, you've got a problem.",
        notes: "Click Identity component.",
      },
      {
        id: "observability",
        label: "Observability (Diagnostic Panel)",
        script:
          "Observability — the diagnostic panel. This tracks agent performance and system health metrics. Every invocation, every tool call, every response — traced and logged. OpenTelemetry compatible. Because if you can't see what your agent is doing, you can't trust it.",
        notes: "Click Observability component.",
      },
      {
        id: "policy",
        label: "Policy (Governor)",
        script:
          "Policy — the mechanical governor. This is the control system. It enforces rules and constraints on agent behavior. You define policies in Cedar language or plain English, and Policy intercepts tool calls before they execute. It's not a suggestion — it's enforcement.",
        notes: "Click Policy component.",
      },
      {
        id: "browser",
        label: "Browser (Spyglass)",
        script:
          "Browser — think of it as a spyglass. External vision. This is a built-in tool that lets the agent browse web content and gather information. No configuration needed. The agent can see the outside world.",
        notes: "Click Browser component.",
      },
      {
        id: "code-interpreter",
        label: "Code Interpreter (Backpack)",
        script:
          "Code Interpreter — the analytical backpack. This lets the agent execute code and perform complex calculations. Python, JavaScript, TypeScript — in an isolated sandbox. When the agent needs to compute something, not just talk about it, this is how.",
        notes: "Click Code Interpreter component.",
      },
      {
        id: "evaluations",
        label: "Evaluations (Testing Device)",
        script:
          "Evaluations — the testing device. Quality assurance. This tests and validates agent responses to make sure they meet your standards. Because it seems to work isn't good enough when you're running in production.",
        notes: "Click Evaluations component.",
      },
      {
        id: "outro",
        label: "Transition to Workshop",
        script:
          "So that's the full picture. Nine components. Each one solving a specific problem. And in a minute, we're going to stop talking about them in the abstract — and start building with them. Let's head into the workshop.",
        notes: "Energy up — we're moving to the hands-on part.",
      },
    ],
  },
  {
    id: "6-workshop",
    title: "6. Workshop (Live Demo)",
    duration: "~15–20 min",
    steps: [
      {
        id: "enter",
        label: "Workshop Intro",
        script:
          "Welcome to the workshop. This is where we build. Everything you've heard about so far — the components, the architecture, the vision — now we make it real. I'm going to assemble this automaton piece by piece, and you're going to see every command, every API call, every response.",
        notes: "Conveyor belt starts. This is the live demo section — be ready to improvise.",
      },
      {
        id: "live-demo",
        label: "Live Demo (Interactive)",
        script:
          "(Live interactive section — driven by voice/text commands to the agent. Run through: Runtime setup, Identity config, Gateway/tools, Policy rules, Memory, Observability. Demonstrate each component working.)",
        notes: "This is the core of the talk. Have fallback commands ready. If something fails, narrate the failure as a feature — 'this is why we need guardrails.'",
      },
    ],
  },
  {
    id: "7-world",
    title: "7. World (Real-World Chaos)",
    duration: "~3 min",
    steps: [
      {
        id: "enter",
        label: "Into the World",
        script:
          "Everything we just built was in a controlled environment. The workshop. Now let's take our automaton out into the world. The real world is chaos. Users send garbage inputs. APIs return errors. The question isn't whether something will go wrong — it's whether your agent handles it gracefully when it does.",
        notes: "Automaton walks out of workshop onto conveyor belt into the 'world'. Let the visual transition do the heavy lifting.",
      },
    ],
  },
  {
    id: "8-conclusion",
    title: "8. Conclusion",
    duration: "~5 min",
    steps: [
      {
        id: "takeaway-1",
        label: "Takeaway 1: More Than a Model",
        script:
          "Alright. Let's bring it home. You just watched me build an AI agent from scratch — from a lifeless shell to a working automaton that can think, act, remember, and stay within boundaries. And you saw the commands. You saw the code. Nothing hidden. So here are the three things I want you to take away from tonight. One: Agents need more than a model. An LLM is necessary, but it is dramatically insufficient. You need tools. You need identity. You need policy. You need observability. The infrastructure around the model is what turns a chatbot into a reliable agent.",
        notes: "Robot army starts appearing. Slow and dramatic.",
      },
      {
        id: "takeaway-2",
        label: "Takeaway 2: Reliability > Vibes",
        script:
          "Two: Reliability is more important than vibes. I know it's tempting to chase the wow moment — the agent that writes your code or plans your vacation in one shot. But in production, consistency beats magic. Design for failure. Design for fallback. Design for the case where the model gets confused, the network drops, and the user sends something completely unexpected. If your agent handles that gracefully, then you have something real.",
        notes: "Army filling in. Let it build.",
      },
      {
        id: "takeaway-3",
        label: "Takeaway 3: Start Small",
        script:
          "Three: Start small. Don't try to build an autonomous agent that does everything on day one. Start with one safe tool. One real workflow. Tight guardrails. Prove that it works. Prove that it's safe. Then expand from there. AgentCore makes this possible because the components are modular — you can add memory later, you can add browser later, you can tighten or loosen policy as you learn.",
        notes: "",
      },
      {
        id: "closing",
        label: "Closing & Q&A",
        script:
          "This is AgentCore. It's available now. And everything I showed you today — the runtime, identity, gateway, tools, policy, memory, observability, browser, code interpreter — it's all real, it's all production-ready, and you can start building with it. I'm Cody. I'm flawed, I'm fallible, and I'm absolutely here if you want to talk about any of this afterward. Find me in the hallway. Find me at KnoxDevs. Find me online. This presentation — the game, the code, the whole thing — is going to be available online. So if you want to dig into how any of this was built, you'll be able to. Thank you for spending your evening building an automaton with me. I had a blast. Questions?",
        notes: "QR code visible on screen. Make eye contact on 'I had a blast.' Genuine.",
      },
    ],
  },
];

// ─── Helpers ────────────────────────────────────────────────
const now = () => new Date().toLocaleString();
const runId = () => `run-${Date.now()}`;

const defaultState = () => ({
  runs: {},
  customNotes: {},
  scriptEdits: {},
});

// ─── Main App ───────────────────────────────────────────────
export default function PresentationPractice() {
  const [activeScene, setActiveScene] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [panel, setPanel] = useState("script"); // script | notes | runs | record
  const [appState, setAppState] = useState(defaultState);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [currentRunId, setCurrentRunId] = useState(null);
  const [currentRunSteps, setCurrentRunSteps] = useState({});
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef(null);
  const [expandedRun, setExpandedRun] = useState(null);
  const [showAllScenes, setShowAllScenes] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && !("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setSpeechSupported(false);
    }
  }, []);

  const scene = SCENES[activeScene];
  const step = scene.steps[activeStep];
  const stepKey = `${scene.id}/${step.id}`;

  // ── Notes ───────────────────────────────
  const getNote = (key) => appState.customNotes[key] || "";
  const setNote = (key, val) =>
    setAppState((s) => ({ ...s, customNotes: { ...s.customNotes, [key]: val } }));

  // ── Script edits ────────────────────────
  const getScript = (key, original) => appState.scriptEdits[key] ?? original;
  const setScript = (key, val) =>
    setAppState((s) => ({ ...s, scriptEdits: { ...s.scriptEdits, [key]: val } }));

  // ── Runs ────────────────────────────────
  const sceneRuns = Object.entries(appState.runs).filter(([, r]) => r.sceneId === scene.id);

  // ── Recording ───────────────────────────
  const startRecording = useCallback(() => {
    if (!speechSupported) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    let finalText = "";
    recognition.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript + " ";
        else interim += e.results[i][0].transcript;
      }
      setTranscript(finalText + interim);
    };
    recognition.onerror = () => setRecording(false);
    recognition.onend = () => { if (recording) recognition.start(); };
    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
    setTranscript("");
  }, [speechSupported, recording]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setRecording(false);
    return transcript;
  }, [transcript]);

  const startNewRun = () => {
    const id = runId();
    setCurrentRunId(id);
    setCurrentRunSteps({});
    setPanel("record");
  };

  const saveStepToRun = () => {
    const text = stopRecording();
    if (text.trim()) {
      setCurrentRunSteps((prev) => ({ ...prev, [stepKey]: { transcript: text, timestamp: now() } }));
    }
  };

  const finishRun = () => {
    if (currentRunId) {
      const stepsToSave = { ...currentRunSteps };
      if (transcript.trim()) {
        stepsToSave[stepKey] = { transcript, timestamp: now() };
      }
      setAppState((s) => ({
        ...s,
        runs: {
          ...s.runs,
          [currentRunId]: {
            sceneId: scene.id,
            sceneTitle: scene.title,
            date: now(),
            steps: stepsToSave,
          },
        },
      }));
    }
    stopRecording();
    setCurrentRunId(null);
    setCurrentRunSteps({});
    setPanel("runs");
  };

  // ── Navigation ──────────────────────────
  const goToStep = (sceneIdx, stepIdx) => {
    setActiveScene(sceneIdx);
    setActiveStep(stepIdx);
  };

  const nextStep = () => {
    if (activeStep < scene.steps.length - 1) setActiveStep(activeStep + 1);
    else if (activeScene < SCENES.length - 1) { setActiveScene(activeScene + 1); setActiveStep(0); }
  };

  const prevStep = () => {
    if (activeStep > 0) setActiveStep(activeStep - 1);
    else if (activeScene > 0) {
      const prev = SCENES[activeScene - 1];
      setActiveScene(activeScene - 1);
      setActiveStep(prev.steps.length - 1);
    }
  };

  // ── Export ──────────────────────────────
  const exportAll = () => {
    const data = JSON.stringify({ scenes: SCENES, state: appState }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `practice-export-${Date.now()}.json`;
    a.click(); URL.revokeObjectURL(url);
  };

  // ── Keyboard shortcuts ─────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") nextStep();
      if (e.key === "ArrowLeft") prevStep();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  // ── Step progress ──────────────────────
  const totalSteps = SCENES.reduce((a, s) => a + s.steps.length, 0);
  const currentGlobal = SCENES.slice(0, activeScene).reduce((a, s) => a + s.steps.length, 0) + activeStep + 1;

  // ─── Render ───────────────────────────────
  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-100">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-amber-400">AgentCore Practice Tool</h1>
          <span className="text-xs text-gray-500">{currentGlobal}/{totalSteps} steps</span>
          <div className="w-32 h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${(currentGlobal / totalSteps) * 100}%` }} />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={exportAll} className="px-3 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded border border-gray-700">
            Export JSON
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-gray-900 border-r border-gray-800 overflow-y-auto flex-shrink-0">
          <div className="p-2">
            {SCENES.map((s, si) => (
              <div key={s.id} className="mb-1">
                <button
                  onClick={() => { goToStep(si, 0); setShowAllScenes(false); }}
                  className={`w-full text-left px-3 py-2 rounded text-sm font-medium transition-colors ${
                    si === activeScene ? "bg-amber-900/40 text-amber-300" : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                  }`}
                >
                  {s.title}
                  <span className="block text-xs text-gray-600 font-normal">{s.duration} · {s.steps.length} step{s.steps.length > 1 ? "s" : ""}</span>
                </button>
                {si === activeScene && (
                  <div className="ml-3 mt-1 space-y-0.5">
                    {s.steps.map((st, sti) => (
                      <button
                        key={st.id}
                        onClick={() => setActiveStep(sti)}
                        className={`w-full text-left px-2 py-1 rounded text-xs transition-colors ${
                          sti === activeStep ? "bg-gray-800 text-amber-300" : "text-gray-500 hover:text-gray-300"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab bar */}
          <div className="flex items-center gap-1 px-4 py-2 bg-gray-900/50 border-b border-gray-800">
            {[
              { key: "script", label: "Script" },
              { key: "notes", label: "Notes" },
              { key: "runs", label: `Runs (${sceneRuns.length})` },
              { key: "record", label: recording ? "Recording..." : "Record" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setPanel(t.key)}
                className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${
                  panel === t.key
                    ? "bg-amber-900/50 text-amber-300 border border-amber-800"
                    : "text-gray-500 hover:text-gray-300 border border-transparent"
                } ${t.key === "record" && recording ? "animate-pulse text-red-400" : ""}`}
              >
                {t.label}
              </button>
            ))}
            <div className="flex-1" />
            <div className="flex gap-2 text-xs text-gray-600">
              <span>← → navigate</span>
            </div>
          </div>

          {/* Content area */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-3xl mx-auto">
              {/* Scene/step header */}
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-200">{scene.title}</h2>
                <h3 className="text-amber-400 font-medium mt-1">{step.label}</h3>
              </div>

              {/* Script panel */}
              {panel === "script" && (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs text-gray-500 uppercase tracking-wider">Recommended Script</label>
                      <button
                        onClick={() => setScript(stepKey, step.script)}
                        className="text-xs text-gray-600 hover:text-gray-400"
                      >
                        Reset to original
                      </button>
                    </div>
                    <textarea
                      value={getScript(stepKey, step.script)}
                      onChange={(e) => setScript(stepKey, e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-4 text-gray-200 leading-relaxed resize-y min-h-48 focus:outline-none focus:border-amber-800"
                      rows={8}
                    />
                  </div>
                  {step.notes && (
                    <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4">
                      <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2">Stage Directions</label>
                      <p className="text-gray-400 text-sm italic">{step.notes}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-600 mt-4">
                    <span>{getScript(stepKey, step.script).split(/\s+/).filter(Boolean).length} words</span>
                    <span>·</span>
                    <span>~{Math.ceil(getScript(stepKey, step.script).split(/\s+/).filter(Boolean).length / 150)} min at moderate pace</span>
                  </div>
                </div>
              )}

              {/* Notes panel */}
              {panel === "notes" && (
                <div className="space-y-4">
                  {step.notes && (
                    <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4">
                      <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2">Built-in Stage Directions</label>
                      <p className="text-gray-400 text-sm italic">{step.notes}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2">Your Notes for this Step</label>
                    <textarea
                      value={getNote(stepKey)}
                      onChange={(e) => setNote(stepKey, e.target.value)}
                      placeholder="Add your notes... delivery reminders, timing cues, audience interaction ideas..."
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-4 text-gray-200 leading-relaxed resize-y min-h-48 focus:outline-none focus:border-amber-800"
                      rows={6}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2">Scene-level Notes</label>
                    <textarea
                      value={getNote(scene.id)}
                      onChange={(e) => setNote(scene.id, e.target.value)}
                      placeholder="Notes that apply to this entire scene..."
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-4 text-gray-300 leading-relaxed resize-y focus:outline-none focus:border-amber-800"
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {/* Runs panel */}
              {panel === "runs" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">Practice runs for {scene.title}</p>
                    <button
                      onClick={startNewRun}
                      className="px-4 py-2 bg-amber-700 hover:bg-amber-600 rounded text-sm font-medium"
                    >
                      New Run
                    </button>
                  </div>
                  {sceneRuns.length === 0 ? (
                    <div className="text-center py-12 text-gray-600">
                      <p className="text-lg mb-2">No runs recorded yet</p>
                      <p className="text-sm">Click "New Run" or switch to the Record tab to start practicing</p>
                    </div>
                  ) : (
                    sceneRuns.map(([id, run]) => (
                      <div key={id} className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
                        <button
                          onClick={() => setExpandedRun(expandedRun === id ? null : id)}
                          className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800/50"
                        >
                          <span className="font-medium text-sm">{id}</span>
                          <span className="text-xs text-gray-500">{run.date} · {Object.keys(run.steps).length} steps</span>
                        </button>
                        {expandedRun === id && (
                          <div className="border-t border-gray-800 p-4 space-y-3">
                            {Object.entries(run.steps).map(([sk, sd]) => {
                              const parts = sk.split("/");
                              return (
                                <div key={sk} className="bg-gray-950 rounded p-3">
                                  <div className="text-xs text-amber-400 mb-1">{parts[1]} <span className="text-gray-600">({sd.timestamp})</span></div>
                                  <p className="text-sm text-gray-300 leading-relaxed">{sd.transcript}</p>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Record panel */}
              {panel === "record" && (
                <div className="space-y-4">
                  {!speechSupported ? (
                    <div className="text-center py-12 text-gray-600">
                      <p className="text-lg mb-2">Speech recognition not available</p>
                      <p className="text-sm">Use Chrome or Edge for Web Speech API support. You can still type transcripts manually below.</p>
                    </div>
                  ) : (
                    <>
                      <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4">
                        <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2">Reference Script</label>
                        <p className="text-gray-400 text-sm leading-relaxed">{getScript(stepKey, step.script)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {currentRunId ? (
                          <>
                            <span className="text-xs text-gray-500">Run: {currentRunId}</span>
                            {currentRunSteps[stepKey] && (
                              <span className="text-xs text-green-500">Step saved</span>
                            )}
                          </>
                        ) : (
                          <span className="text-xs text-gray-600">Start a new run to begin recording</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {!currentRunId && (
                          <button onClick={startNewRun} className="px-4 py-2 bg-amber-700 hover:bg-amber-600 rounded text-sm font-medium">
                            Start New Run
                          </button>
                        )}
                        {currentRunId && !recording && (
                          <button onClick={startRecording} className="px-4 py-2 bg-red-800 hover:bg-red-700 rounded text-sm font-medium flex items-center gap-2">
                            <span className="w-2 h-2 bg-red-400 rounded-full" /> Record This Step
                          </button>
                        )}
                        {recording && (
                          <button onClick={saveStepToRun} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm font-medium">
                            Stop &amp; Save Step
                          </button>
                        )}
                        {currentRunId && (
                          <button onClick={finishRun} className="px-4 py-2 bg-green-800 hover:bg-green-700 rounded text-sm font-medium">
                            Finish Run
                          </button>
                        )}
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2">
                          {recording ? "Live Transcript" : "Transcript"}
                        </label>
                        <textarea
                          value={transcript}
                          onChange={(e) => setTranscript(e.target.value)}
                          placeholder={recording ? "Speak now..." : "Or type your transcript here..."}
                          className={`w-full bg-gray-900 border rounded-lg p-4 text-gray-200 leading-relaxed resize-y min-h-48 focus:outline-none ${
                            recording ? "border-red-800 bg-red-950/20" : "border-gray-800 focus:border-amber-800"
                          }`}
                          rows={8}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom nav */}
          <div className="flex items-center justify-between px-6 py-3 bg-gray-900 border-t border-gray-800">
            <button
              onClick={prevStep}
              disabled={activeScene === 0 && activeStep === 0}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed rounded text-sm"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">{step.label}</span>
            <button
              onClick={nextStep}
              disabled={activeScene === SCENES.length - 1 && activeStep === scene.steps.length - 1}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed rounded text-sm"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}