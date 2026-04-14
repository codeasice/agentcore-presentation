# AgentCore Presentation — Full Narration Script

**Presenter:** Master Cody
**Event:** CodeStock 2026
**Total Runtime:** ~50–60 minutes
**Format:** Spoken narration aligned to each scene and sub-step

> **How to use this document:** This is a verbatim speaker script. Text in regular paragraphs is what you say out loud. Stage directions and cues are in *[brackets]*. Pause indicators are marked with *[pause]*. Optional ad-libs or contingency lines are in blockquotes.

---

## SCENE 1: OpeningScene — Animated Intro Loop

**Duration:** ~60 seconds (loops until you click to advance)
**On Screen:** Steampunk city with drifting hot air balloon, moving vehicles, people, robots, smoke from chimneys, "AgentCore" title hanging from the balloon, CodeStock billboard glowing.

*[No narration. This scene plays on a loop while the audience settles in. Background music and ambient city sounds are playing. You are not on stage yet, or you are preparing off to the side.]*

*[When you are ready to begin, click anywhere or press SPACE to advance.]*

---

## SCENE 2: AboutScene — Personal Introduction

**Duration:** 3–5 minutes
**On Screen:** City background with dark overlay. Signs fold down sequentially. The automaton character enters from above. Cody (you) character is visible near the balloon.

*[The scene fades in. Signs drop down with a "thunk" sound. Take a breath. Start warm and conversational.]*

---

Hey everyone. Welcome to CodeStock. I'm Cody — and I'm going to do something a little different today.

*[pause]*

What you're looking at right now is not a slide deck. It's not a recorded video. It's a live, interactive game world — and over the next hour, you and I are going to build something inside of it together.

*[gesture toward the screen]*

Specifically, I'm going to build an agent — what I'm calling an "automaton" — right in front of you. Piece by piece. You'll see the commands I'm running, you'll see what's happening behind the curtain, and by the end, you'll have a working mental model of what it actually takes to put an AI agent into the real world.

Now, I should set one expectation up front. This is live. That means there will be rough edges. Something might not work the first time. I might have to retry a command. And honestly — that's kind of the point. Because we're going to talk a lot today about what happens when things go wrong, and how to design for that.

*[pause — let it land]*

So the goal for tonight is simple: I want to make AgentCore feel tangible. Not theoretical. Not a marketing pitch. Tangible — something you can picture yourself building with tomorrow.

Alright — let's start with a question. What even *is* an AI agent?

*[click to advance]*

---

## SCENE 3: AgentPrimerScene — What Is an Agent?

**Duration:** 3–4 minutes
**On Screen:** Workshop background with projection screen descending. An intact automaton appears on the screen. A saw blade will cut it open to reveal internal components. You will step through each component with A/D keys or spacebar.

*[The projection screen lowers. The automaton appears. Wait for the entrance animation to settle.]*

---

Before we dive in, we need to get on the same page about what we mean when we say "AI agent." Because the word "agent" gets thrown around a lot, and it can mean wildly different things depending on who you ask.

So let me break it down as simply as I can.

*[advance — saw blade cuts automaton in half, revealing cross-section]*

An agent is really just a few things working together. Think of it like the anatomy of this automaton.

*[advance to highlight LLM component]*

**First, you need a heart — the LLM.** This is the core intelligence. It's the large language model that generates reasoning and decides what to do next. It's the thing that makes the agent "smart." But here's the key insight — the heart by itself? It's just a pump. It doesn't know where to send the blood.

*[advance to highlight Prompt component]*

**Next, the brain — the Prompt.** This is the blueprint. The prompt defines the agent's intent, its constraints, its personality. It tells the heart what to care about. In a basic agent, the prompt also carries context and memory — everything the agent needs to know is stuffed into that prompt window. It's the foundational blueprint of who this agent is and what it's supposed to do.

*[advance to highlight Runtime component]*

**Then there's the skeleton — the Runtime.** This is where the agent actually exists and executes. It's the process, the infrastructure, the compute it runs on. Without the skeleton, the heart and brain have nowhere to live. It's the structural foundation that holds everything together.

*[advance to highlight Tools component]*

**The hands — these are the Tools.** This is how the agent acts on the world. APIs, functions, external integrations — the hands are what let the agent *do* things, not just *think* things. Without tools, the agent is just talking to itself.

*[advance to highlight Framework component]*

**And finally, the nervous system — the Framework.** This is the orchestration layer. It routes signals between all the other parts. It coordinates the brain, the heart, the hands. It's what makes all these individual pieces work together as a coherent system.

*[pause]*

Now — here's the thing. You can build a basic agent with just a heart, a brain, and maybe a hand or two. And for a quick demo or a prototype, that's fine. But the moment you want to put that agent into the real world — the moment other people are going to interact with it, the moment it's going to touch real data or take real actions — you need a lot more structure and safety around it.

And that's exactly the gap we're going to fill today.

*[click to advance]*

---

## SCENE 4: VisionScene — Utopia & Dystopia

**Duration:** 4–5 minutes
**On Screen:** A vintage steampunk viewfinder device with a rotating disk. A robot hand loads the first disk (utopia). Clicking advances through images viewed through the eyepiece, with descriptions printing on a paper strip. After the utopia disk completes, the dystopia disk is loaded automatically.

### Part A: The Utopian Vision

*[The viewfinder device appears. Gears turn. The robot hand loads the utopia disk. Wait for the loading animation to complete.]*

---

Alright, so let's start with a vision. Let's imagine the best possible version of this future.

*[click — first utopia image appears: "Goal-Oriented"]*

In the world we're aiming for, agents are **goal-oriented**. They pursue clear objectives. They break complex goals into steps and execute with purpose. They don't wander. They don't hallucinate their way through a task. They know what they're trying to accomplish, and they go do it.

*[click — "Safe"]*

They're **safe**. Guardrails and policy enforcement keep them operating within trusted boundaries. They can't be tricked into doing something dangerous. They can't be jailbroken with a clever prompt. Safety isn't an afterthought — it's baked into how they operate.

*[click — "Dependable"]*

They're **dependable**. They deliver consistent results you can actually build workflows around. Not "it works most of the time." Not "it's pretty good if you phrase it right." Dependable. Reliable. Predictable in the ways that matter.

*[click — "Adaptive"]*

They're **adaptive**. They learn from context and adjust their approach as conditions change. The real world is messy and unpredictable, and a good agent handles that gracefully instead of breaking.

*[click — "Useful"]*

They're **useful**. Every action produces meaningful output that moves work forward. They don't generate noise. They don't pad responses. They do the thing that actually helps.

*[click — "Abundance"]*

And ultimately, they create **abundance**. Intelligence becomes cheap, scalable, and broadly accessible. Not locked behind expensive APIs or gated by a handful of companies. Available to everyone.

*[pause — let the vision sink in]*

That's the dream. That's the world we're building toward.

But...

### Part B: The Dystopian Reality

*[The dystopia disk loads automatically. The gears shift. The tone darkens.]*

What happens when we *don't* build that foundation?

*[click — "Aimless"]*

Without clear goals, agents become **aimless**. They burn tokens and cycles producing nothing of value. They loop. They hallucinate. They confidently generate garbage. And you're paying for every single token of it.

*[click — "Vulnerable"]*

Without protection, agents become **vulnerable**. They become attack surfaces. They leak data. They execute harmful actions because someone figured out how to phrase a prompt the right way. Unprotected agents aren't just useless — they're dangerous.

*[click — "Unreliable"]*

Without consistency, they're **unreliable**. Inconsistent outputs erode trust. If you can't depend on the agent to do the same thing twice, you can't build anything real on top of it. And once trust is gone, it's very hard to get back.

*[click — "Rigid"]*

Without adaptability, they're **rigid**. Agents that can't adapt break the moment conditions deviate from expectations. The real world doesn't stay still, and rigid agents shatter at the first surprise.

*[click — "Noise"]*

Without usefulness, they generate **noise**. Volume without substance. They drown signal in hallucination. More output does not mean more value. Sometimes it means less.

*[click — "Concentration"]*

And without accessibility, intelligence becomes **concentrated**. Gated by access, cost, or control. Instead of abundance, you get a world where only a few organizations can afford to build and deploy agents — and everyone else is left behind.

*[pause — let the contrast land]*

So — the difference between the utopia and the dystopia isn't the model. It's not the size of the LLM. It's not how much compute you throw at it.

The difference is the *infrastructure* around the model. The identity. The permissions. The policy. The observability. The tools and the guardrails.

And that's exactly what we're going to look at now.

*[click to advance]*

---

## SCENE 5: AgentCoreOverviewScene — The Solution

**Duration:** 2–3 minutes
**On Screen:** Workshop background with projection screen. Automaton cross-section showing AgentCore-specific components. You step through each component with A/D keys or spacebar. Components include: Runtime, Memory, Gateway, Browser, Code Interpreter, Identity, Policy, Observability, Evaluations.

*[The projection screen descends. The AgentCore automaton appears. This is the same visual style as the Agent Primer, but now showing AgentCore's components specifically.]*

---

This is AgentCore. It's AWS's answer to the question: "How do I take an agent from prototype to production?"

And the way it works is — every one of those problems we just talked about? AgentCore has a dedicated component for it. Let me walk you through them.

*[advance to highlight Runtime — Body/Chassis]*

**Runtime** — this is the body. The chassis. It's where your agent actually runs. AgentCore gives you a managed runtime environment so you don't have to think about infrastructure. You write your agent, you deploy it, and Runtime handles the execution lifecycle. It orchestrates all agent operations and manages everything under the hood.

*[advance to highlight Memory — Brain/Hippocampus]*

**Memory** — the brain's hippocampus. This is how your agent remembers. It stores conversation history and retrieves relevant context. Short-term memory for the current session, long-term memory that persists across conversations. Without this, every interaction starts from scratch.

*[advance to highlight Gateway — Neural Pathways]*

**Gateway** — the neural pathways. The wiring. This routes requests and responses between all the components. It's also how you connect external tools — Gateway takes your APIs and Lambda functions and turns them into MCP-compatible tools that the agent can use natively.

*[advance to highlight Browser — Spyglass]*

**Browser** — think of it as a spyglass. External vision. This is a built-in tool that lets the agent browse web content and gather information. No configuration needed. The agent can see the outside world.

*[advance to highlight Code Interpreter — Backpack]*

**Code Interpreter** — the analytical backpack. This lets the agent execute code and perform complex calculations. Python, JavaScript, TypeScript — in an isolated sandbox. When the agent needs to compute something, not just talk about it, this is how.

*[advance to highlight Identity — Antenna]*

**Identity** — the antenna for authentication. This manages who is allowed to operate the agent. It integrates with your identity provider — Cognito, Okta, Microsoft Entra, Auth0 — and ensures that only authorized users can invoke the agent. Because if anyone can talk to your agent, you've got a problem.

*[advance to highlight Policy — Mechanical Governor]*

**Policy** — the mechanical governor. This is the control system. It enforces rules and constraints on agent behavior. You define policies in Cedar language or plain English, and Policy intercepts tool calls *before* they execute. It's not a suggestion — it's enforcement.

*[advance to highlight Observability — Diagnostic Panel]*

**Observability** — the diagnostic panel. This tracks agent performance and system health metrics. Every invocation, every tool call, every response — traced and logged. OpenTelemetry compatible. Because if you can't see what your agent is doing, you can't trust it.

*[advance to highlight Evaluations — Testing Device]*

**Evaluations** — the testing device. Quality assurance. This tests and validates agent responses to make sure they meet your standards. Because "it seems to work" isn't good enough when you're running in production.

*[pause]*

So that's the full picture. Nine components. Each one solving a specific problem. And in a minute, we're going to stop talking about them in the abstract — and start building with them.

Let's head into the workshop.

*[click to advance]*

---

## SCENE 6: WorkshopScene — Building the Automaton

**Duration:** 30–35 minutes
**On Screen:** Steampunk workshop background. The automaton character starts in a powered-down state. As components are activated, the character comes to life and gains new abilities. Commands are displayed on screen. This is the interactive heart of the presentation.

*[The workshop scene loads. The automaton is visible but lifeless — dark, no animation, slumped.]*

---

Welcome to the workshop. This is where we build.

*[gesture toward the automaton]*

You see that automaton right there? Right now, it's just... metal. There's no brain, no identity, no tools, no safety system. It's a shell. Over the next thirty minutes or so, we're going to bring it to life — one component at a time.

And here's the important part: everything I do, you'll see the actual command or code on screen. No black boxes. No "trust me, it works." You'll see exactly what's happening.

Let's start.

---

### Component 1: Runtime — "Powering Up" (5–6 min)

*[The automaton is dark and motionless.]*

The first thing any agent needs is a place to exist. A runtime. Without it, there's nothing — no process, no execution, no life. Watch.

*[Show command on screen]*

```
agentcore invoke '{"prompt": "power up"}'
```

This is the most basic AgentCore command. We're invoking the agent runtime with a simple prompt: "power up."

*[Execute the command. The automaton's blinking light appears. The power-up animation plays — the automaton rises from its slumped position, lights activate, gears begin turning.]*

There it is. You see that light? That means the runtime is active. The agent has a place to exist now. It has a process. It's executing.

But here's the thing — runtime alone just means the lights are on. It doesn't mean anyone's home. The agent can respond, but it's not much more than a basic LLM at this point.

*[The automaton stands idle, breathing animation playing]*

Let's give it a little test. I'll ask it something basic.

> *[Ad-lib a simple question to the agent. It should respond with basic text. The response appears on screen.]*

See? It can think. It can respond. But it can't *do* anything yet. It can't move. It can't interact with the world. It can't remember who you are. It's smart, but it's trapped. Let's fix that.

But first — who's allowed to talk to this thing?

---

### Component 2: Identity — "Who Goes There?" (5–6 min)

Right now, anyone could send a command to this agent. And in a demo, that's fine. But in the real world? That's terrifying.

Imagine this agent is connected to your customer database. Or your billing system. Or your deployment pipeline. You need to know *who* is talking to it and whether they're allowed to.

That's Identity.

*[Show command or configuration on screen]*

```python
response = agent_core_client.invoke_agent_runtime(
    agentRuntimeArn=agent_arn,
    runtimeSessionId=session_id,
    payload=payload,
    bearerToken=auth_token  # Identity token
)
```

Identity integrates with your existing identity provider — Cognito, Okta, Microsoft Entra, Auth0 — and it attaches authentication to every single invocation. The agent knows who's talking to it.

*[Trigger the identity/login demonstration. "Welcome Cody" message appears on screen.]*

See that? "Welcome Cody." The agent recognizes me. It knows I'm an authorized operator.

Now — what happens if someone *else* tries?

*[Demonstrate an unauthorized access attempt, or describe the scenario]*

If someone without proper credentials tries to invoke this agent, they get rejected. Not by the agent's personality or a system prompt that says "don't talk to strangers" — by *actual authentication infrastructure*. The request never reaches the model.

That's the difference between a suggestion and enforcement. Identity isn't a prompt trick. It's real security.

Okay — our automaton has a brain and knows who it's talking to. But it still can't do anything in the world. Let's give it some hands.

---

### Component 3: Gateway & Tools — "Giving It Hands" (5–6 min)

So far, our agent can think and it knows who I am. But if I said "walk to the right" or "pick up that gear," it would just... talk about walking. It can't actually *do* it.

That's because it has no tools. No way to act on the world. And this is one of the most important distinctions in the agent space: the difference between an agent that *talks about* doing things and an agent that *does* them.

Gateway is how we bridge that gap.

*[Show command on screen]*

```bash
agentcore gateway \
  --name game-tools \
  --target arn:aws:lambda:us-west-2:123456789012:function:GameControls \
  --execution-role MyExecutionRole
```

What Gateway does is it takes your existing APIs — Lambda functions, REST endpoints, whatever you've got — and converts them into MCP-compatible tools that the agent can call natively. The agent doesn't need to know how your API works. Gateway handles the translation.

*[Activate the tools. The automaton visually changes — perhaps hands light up or a gear clicks into place.]*

Now let's test it.

Walk to the right.

*[The automaton walks to the right across the workshop. Character animation plays.]*

Walk back to the left.

*[The automaton walks back.]*

Now wave.

*[The automaton plays the wave animation.]*

See what just happened? I spoke a natural language command. The agent interpreted it, decided which tool to call — `move_character` or `perform_gesture` — and Gateway routed that tool call to the game engine. The agent didn't need to know about sprite sheets or Phaser animations. It just said "move right" and the tools handled the rest.

This is the pattern. Your agent thinks in natural language. Your tools operate in code. Gateway connects them.

Now — here's where it gets interesting. And a little dangerous. Because tools mean the agent can take *real actions*. And if it can take real actions without any limits...

---

### Component 4: Guardrails & Policy — "The Governor" (7–8 min)

Let's try something.

Right now, our automaton has power and tools, but no safety limits. No guardrails. Let's see what happens when we push it.

*[pause for dramatic effect]*

Power up to two hundred percent.

*[The automaton attempts to exceed its power limits. Smoke starts coming from the character. Warning indicators flash. The robot visibly struggles — shaking, sparking, overheating.]*

Whoa. Okay. That's not good. Our automaton is trying to do exactly what we asked — power to 200% — but there's nothing stopping it. And in the real world, this is how disasters happen. An agent that can take unlimited actions with no constraints will eventually do something catastrophic. Not because it's malicious. Because we asked it to, or because it misinterpreted what we wanted.

Let's fix that.

*[Show command on screen]*

```bash
agentcore policy create-policy-engine \
  --name "SafetyPolicyEngine" \
  --description "Policy engine for agent safety limits"

agentcore policy create-policy \
  --policy-engine-id "SafetyPolicyEngine-abc123" \
  --name "PowerLimitPolicy" \
  --definition '{"cedar": {"statement": "permit(principal, action == AgentCore::Action::\"PowerTarget___power_up\", resource) when { context.input.power_level <= 100 };"}}'
```

This creates a policy using Cedar language — it's a declarative policy language that AWS uses. This particular policy says: power level must not exceed 100%. And here's the critical part — this policy intercepts the tool call *before it executes*. The agent doesn't get to decide whether to follow the rules. The policy engine enforces them.

*[Activate the policy. A visual "limiter" module appears on the automaton's head or shoulder.]*

See that limiter module? That's the governor. Now let's try again.

Power up to two hundred percent.

*[The automaton attempts it again. This time, the limiter activates. The power caps at 100%. The smoking stops. The automaton stabilizes.]*

There it is. The agent tried to exceed the limit, and the policy engine said "no." It didn't negotiate. It didn't ask the model to reconsider. It intercepted the tool call and enforced the constraint.

*[pause]*

This is one of the most important ideas in the whole presentation. **Policy is not a prompt.** A system prompt that says "don't exceed 100% power" can be overridden, jailbroken, or simply ignored by a confused model. A Cedar policy cannot. It operates at the infrastructure level, not the model level.

And you can define these policies in natural language too, if Cedar isn't your thing:

```
Prevent the agent from:
- Powering up beyond 100%
- Accessing unauthorized resources
- Performing dangerous operations
```

Either way — the agent is constrained. And that's how it should be.

---

### Component 5: Memory — "Remember Me" (5–6 min)

*[Optional — Phase 2 component. Include if time allows.]*

Our automaton is getting pretty capable. It can think, it knows who I am, it can take actions, and it has safety limits. But there's a problem.

Watch this.

What's my name?

*[The agent responds — "Your name is Cody" (from identity/session context).]*

Good. Now let me ask something it would need to remember from earlier.

*[Ask a question that requires memory of a previous interaction. The agent fails — it doesn't remember.]*

See? Every invocation right now is a blank slate. The agent doesn't carry context between interactions. For a one-shot demo, that's fine. But for a real conversation, for a workflow that spans multiple steps, for an agent that needs to remember what happened yesterday — you need memory.

*[Show code on screen]*

```python
from bedrock_agentcore.memory import MemoryClient

client = MemoryClient(region_name="us-east-1")

memory = client.create_memory(
    name="AgentMemory",
    description="Memory for agent conversations",
)

client.create_event(
    memory_id=memory.get("id"),
    actor_id="Cody",
    session_id="Session1",
    messages=[
        ("What's my name?", "USER"),
        ("Your name is Cody", "ASSISTANT"),
    ],
)
```

Memory gives you two kinds of storage: short-term session memory — what happened in this conversation — and long-term persistent memory that survives across sessions. The agent can store events, retrieve context, and build up knowledge over time.

*[Enable memory. Ask the same question again.]*

Now it remembers. It has context. It knows what we talked about before. And that changes everything about what you can build. You can have agents that learn your preferences, track progress on long-running tasks, and maintain continuity across days or weeks of interaction.

---

### Component 6: Observability — "Open the Hood" (5–6 min)

*[Optional — Phase 2 component. Include if time allows.]*

Here's a question: how do you know what your agent is actually doing?

Right now, we can see the inputs and outputs. I say something, it does something. But what happened in between? What tools did it call? How long did each step take? Did it consider other options and reject them?

If you can't answer those questions, you can't debug problems, you can't optimize performance, and you can't trust that the agent is doing what you think it's doing.

That's Observability.

*[Activate observability. An antenna appears on the automaton. Gauges, monitoring displays, or diagnostic panels light up.]*

Once you enable observability, every invocation is traced. Every tool call is logged. Every decision point is recorded. And it's all in OpenTelemetry-compatible format, so it flows right into CloudWatch, or whatever monitoring system you're already using.

*[Show some monitoring data on screen — response times, tool call counts, traces]*

```python
# Observability is automatically enabled with AgentCore Runtime
# Access traces via CloudWatch
traces = cloudwatch.get_metric_statistics(
    Namespace='AgentCore/Runtime',
    MetricName='AgentInvocations',
    ...
)
```

See that? I can see exactly what happened on that last invocation. Which tools were called, how long each one took, what the intermediate reasoning was. If something goes wrong at 3 AM on a Tuesday, I can pull up the trace and know exactly what happened and why.

This isn't optional. If you're running agents in production, observability is how you sleep at night.

---

### Component 7: Browser & Code Interpreter — "Built-In Superpowers" (5–6 min)

*[Optional — Phase 2 component. Include if time allows.]*

Last two components, and these are fun ones because they come free.

**Browser** is a built-in tool. No configuration needed. The agent can browse the web, gather information, and bring it back.

Let me show you. What's the weather like in Knoxville right now?

*[The agent uses the browser tool to search. Results come back and are displayed.]*

The agent didn't just make up an answer. It actually went and looked. It used a real browser in a secure cloud environment, fetched the information, and brought it back. That's the difference between an agent that hallucinates and an agent that checks.

**Code Interpreter** is similar. Built-in. No configuration. The agent can execute code.

Can you calculate the compound interest on ten thousand dollars at five percent over twenty years?

*[The agent uses code interpreter. It writes and executes Python code, returns the result.]*

```python
# The agent wrote and executed this:
principal = 10000
rate = 0.05
years = 20
result = principal * (1 + rate) ** years
# Result: $26,532.98
```

It didn't approximate. It didn't hallucinate a number. It wrote code, ran it in a sandbox, and gave you the exact answer. For anything involving math, data analysis, or complex logic — this is the pattern you want.

---

### Workshop Wrap-Up

*[Stand back and gesture toward the now-fully-alive automaton]*

Alright — look at where we are now.

We started with a lifeless shell. No brain, no identity, no tools, no safety. And piece by piece, we built a fully functional agent:

- **Runtime** gave it a place to exist and execute.
- **Identity** made sure only authorized users can talk to it.
- **Gateway and Tools** let it take real actions in the world.
- **Policy** put hard limits on what it can and can't do.
- **Memory** gave it continuity and context.
- **Observability** let us see everything it's doing.
- **Browser and Code Interpreter** gave it access to real information and real computation.

That's not a toy. That's a production-ready agent with real infrastructure around it.

But here's the real test — does it work outside the lab?

*[click to advance]*

---

## SCENE 7: WorldScene — Taking It Outside the Lab

**Duration:** 5–7 minutes
**On Screen:** Open world environment — a steampunk city map. The automaton can move freely. Less controlled than the workshop.

*[The world scene loads. The atmosphere is more open, more unpredictable.]*

---

Everything we just built was in a controlled environment. The workshop. Clean inputs. Predictable scenarios. That's fine for learning, but it's not how the real world works.

The real world is chaos. Users send garbage inputs. Network requests time out. APIs return errors. Models get confused. And the question isn't *whether* something will go wrong — it's whether your agent handles it gracefully when it does.

So let's take our automaton out of the lab and into the world.

*[Begin interacting with the automaton in the open environment]*

> *[This section is semi-improvised. Try various commands:]*
> - *Move to different locations*
> - *Interact with objects in the world*
> - *Ask it to perform tasks that require multiple components working together*
> - *Try some edge cases — unusual commands, ambiguous requests*
> - *Optionally: invite audience members to try and "break" it*

*[As you interact, narrate what's happening:]*

Notice what's happening here. I'm not giving it perfectly formatted commands anymore. I'm just... talking to it. And it's figuring out what to do. Sometimes it takes a beat — that's latency, that's the model thinking. Sometimes it misinterprets and has to correct. That's okay. That's real.

*[If something fails or behaves unexpectedly:]*

And there — see that? That's a real mistake. In a perfect demo, I'd hide that. But the whole point of today is showing you what this actually looks like. The agent made an error, and now watch how it recovers.

*[If guardrails activate:]*

Look at that — the policy engine just kicked in. I asked it to do something outside its boundaries, and it was blocked. Not by the model deciding to be cautious. By the *infrastructure* saying "no." That's the difference.

*[pause]*

The point of this scene isn't to show you a flawless demo. It's to show you that a well-built agent — one with proper identity, tools, policy, and observability — can handle the messiness of the real world. Not perfectly. But gracefully.

Production is chaos. Design for it.

*[click to advance]*

---

## SCENE 8: ConclusionScene — Wrap-Up & Q&A

**Duration:** 5–8 minutes
**On Screen:** City background (callback to the opening scene). Calmer, reflective atmosphere. Key takeaways displayed.

*[The city scene fades in. The mood is quieter now. This is the landing.]*

---

Alright. Let's bring it home.

*[pause]*

You just watched me build an AI agent from scratch — from a lifeless shell to a working automaton that can think, act, remember, and stay within boundaries. And you saw the commands. You saw the code. Nothing hidden.

So here are the three things I want you to take away from tonight.

*[hold up one finger]*

**One: Agents need more than a model.** An LLM is necessary, but it is *dramatically* insufficient. You need tools. You need identity. You need policy. You need observability. The infrastructure around the model is what turns a chatbot into a reliable agent.

*[hold up two fingers]*

**Two: Reliability is more important than vibes.** I know it's tempting to chase the "wow" moment — the agent that writes your code or plans your vacation in one shot. But in production, consistency beats magic. Design for failure. Design for fallback. Design for the case where the model gets confused, the network drops, and the user sends something completely unexpected. If your agent handles that gracefully, *then* you have something real.

*[hold up three fingers]*

**Three: Start small.** Don't try to build an autonomous agent that does everything on day one. Start with one safe tool. One real workflow. Tight guardrails. Prove that it works. Prove that it's safe. Then expand from there. AgentCore makes this possible because the components are modular — you can add memory later, you can add browser later, you can tighten or loosen policy as you learn.

*[pause — let it land]*

This is AgentCore. It's available now. And everything I showed you today — the runtime, identity, gateway, tools, policy, memory, observability, browser, code interpreter — it's all real, it's all production-ready, and you can start building with it.

*[shift to personal tone]*

I'm Cody. I'm flawed, I'm fallible, and I'm absolutely here if you want to talk about any of this afterward. Find me in the hallway. Find me at KnoxDevs. Find me online.

This presentation — the game, the code, the whole thing — is going to be available online. So if you want to dig into how any of this was built, you'll be able to.

*[pause]*

Thank you for spending your evening building an automaton with me. I had a blast.

*[smile]*

Questions?

*[Open Q&A. The scene stays up as a backdrop. Handle questions as they come.]*

> **If no questions immediately:** "No? Well, I'll be around afterward. Come say hi. And seriously — go try AgentCore. Start with the starter toolkit: `pip install bedrock-agentcore-starter-toolkit`. Run `agentcore create`. See what happens."

> **If asked about availability:** "AgentCore is available now through AWS. The SDK, the CLI, the runtime — all of it. And the starter toolkit makes it really easy to get going."

> **If asked about cost:** "Runtime pricing is based on invocations and compute time. The built-in tools like browser and code interpreter are included. I'd check the AWS pricing page for the latest specifics."

> **If asked about what model it uses:** "AgentCore is model-agnostic. It works with any Bedrock model — Claude, Llama, Mistral, whatever you prefer. The model is the heart, but AgentCore is everything else."

---

## TIMING REFERENCE

| Scene | Target Duration | Cumulative |
|-------|----------------|------------|
| OpeningScene | ~1 min | 1 min |
| AboutScene | 3–5 min | 4–6 min |
| AgentPrimerScene | 3–4 min | 7–10 min |
| VisionScene | 4–5 min | 11–15 min |
| AgentCoreOverviewScene | 2–3 min | 13–18 min |
| WorkshopScene | 30–35 min | 43–53 min |
| WorldScene | 5–7 min | 48–60 min |
| ConclusionScene | 5–8 min | 53–68 min |

**Target total:** 50–60 minutes (adjust workshop pacing as needed)

---

## CONTINGENCY LINES

**If AgentCore backend is down:**
"Alright, our backend is having a moment. This is actually a perfect teaching opportunity — this is exactly why you design with fallbacks. Let me show you what I'd have the agent do using the pre-computed responses while we wait for it to reconnect."

**If a demo fails:**
"And that, folks, is why we have guardrails. Even the demo needs them. Let me try that again."

**If voice input fails:**
"My voice seems to be having a disagreement with the microphone. Let me type this one in directly."

**If running long:**
"I want to be respectful of your time, so let me skip ahead to the most impactful component."

**If running short:**
"We're making great time, so let me show you a couple of the optional components that I think you'll find really interesting."
