# Full Presentation Script

---

# 1. Opening
> Duration: ~1 min

## intro — Visual Intro

---

# 2. About / Introduction
> Duration: 3–5 min

## part1 — Part 1: Who I Am & What We're Building

Hey everyone. Welcome to **CodeStock**. 
I'm Cody — **Chief architect of Sovra**. 

formerly I was CTO and VP of multiple startups and the federal space 

Co-founder of **KnoxDevs** 
Non-profit focused on **improving technology** in the Knoxville area

At Sovra, I'm currently working on a **small ai-native team**
Planning, design, development, testing - everything fully AI

Building tools with **agentic capabilities** fully built in

---

## part2 — Part 2: Expectations & Tonight's Goal

This is **not a slide deck**. It's not a recorded video. 

It's a live, **interactive demo** that's running on agentcore

I'll show you what it's made of - the **commands** and the **code**

Hopefully by the end, you'll have a mental model of what actually takes to put an **AI agent into the real world**.

Now, I should **set one expectation up front**. 
This is live. That means there will be **rough edges**. 
Something **might not work** the first time. 
I might have to retry a command. but  that's **kind of the point**. 
**hopefully it will mostly work** but  give it a shot if there are problems  it'll just be a  VERY **short talk**

Because we're going to talk a lot today about what happens when things go wrong, and how to design for that.

So the goal for tonight is simple: I want to **make AgentCore feel tangible**. Not theoretical. 
I **don't work for AWS** - This is **Not a marketing pitch**. 

Also, **AgentCore is massive**. I'll **try to be accurate**, but **please verify** :D

Alright — let's start with a question. **What even is an AI agent?**

---

# 3. Agent Primer
> Duration: ~5 min

## llm — LLM (Heart)

don't mean to **insult your intelligence** 
Before we dive in, let's get on the **same page** about what we mean when we say AI agent. 
Because the word agent gets **thrown around a lot**, and it can mean wildly different things depending on who you ask. 

IMO - At it's **simplest level**  an agent is really just a **few things working together**. 
Think of it like the **anatomy of this automaton**.

First, you need a heart — the LLM. 
***core intelligence***. 
It's the large language model that generates **reasoning** and decides **what to do** next. It's the thing that **makes the agent smart**. 

But **by itself**? It's just a **useless pump**.

---

## prompt — Prompt (Brain)

Next, the brain — the **Prompt**. 
This is the **blueprint**. 

**analogy is not perfect** but close enough

The prompt defines the agent's **intent**, its **constraints**, its **personality**. 
Tells the **heart what to care about**. 

In a **basic agent**, the prompt also carries **context and memory**
**everything** the agent needs to **know** is stuffed into that **prompt window**. 

It's the **foundational blueprint** of **who** this agent is and **what** it's supposed to **do**.

---

## runtime — Runtime (Skeleton)

Then there's the **skeleton** — the **Runtime** . 
The runtime is where the agent actually **lives and executes** — it's the **process**, the **infrastructure**, the **compute**. 

Typically, agents run:
- **Desktop** - E.g., **IDE**
- **Embedded** in **application backend**
- As a **sidecar** - E.g., **AgentCore**

This also includes an **orchestration layer** that **routes** signals between the heart, the brain, and the hands. 
It **coordinates everything** into a **coherent system**. 

Typically includes an **opensource framework** like:
- **Langchain** or **Langgraph**
- **CrewAI**
- **AWS STrands** - which I like and will focus on today
(**Simple** and **"Model First"** - **relying** on the **LLM reasoning** - **"just works"**)

Handles **looping logic**, **state management** and **tool execution**
Otherwise it's like building your own furniture instead of buying

---

## tools — Tools (Hands)

The hands — these are the **Tools**. 

This is how the agent **acts on the world**. 

**APIs, functions, external integrations** 

Let's the agent **do things, not just think and talk**.
**Most tools now use MCP** but they could be **framework specific libraries**.

So - You can build a **basic agent** with just these 4 components. 
Fine for a **quick demo or a prototype**. 

But the moment you want to put that agent into the **real world** — the moment **other people interact** with it, the moment it's going to touch **real data** or take **real actions** — you need a lot **more structure and safety** around it. 

And **that's the gap** we're going to fill today.

---

# 4. Vision (Utopia/Dystopia)
> Duration: ~5 min

## utopia-focused — Focused (Pro)

So **that's the basics.**
Next wanted to touch on what separates a **GOOD agent** from a **BAD** agent

We're aiming for, agents are **goal-oriented**. 

They pursue **clear objectives**. 
They **break complex goals into steps** and execute with purpose. 
They **don't wander**. 
They **don't hallucinate** their way through a task. 
They know what they're trying to accomplish, and they go do it.

**Benchmarks** like the **SWE-bench Pro** (The "**Software Endurance**" Test) and others can **help measure this**
gives agents **real, complex GitHub issues** from **massive repositories**
Navigate thousands of files

---

## dystopia-aimless — Aimless (Con)

Without clear goals, agents become aimless. 

They **burn tokens** and cycles **producing nothing of value**. 

They** loop**. 
They **hallucinate**. 
They **confidently generate garbage**. 

And you're **paying for every single token** of it.

---

## utopia-safe — Safe (Pro)

They're **safe**. 
More and **more Agents** are connecting to **sensitive information** 
**Guardrails and policy enforcement** keep them operating within **trusted boundaries**. 
They have **least privilege**
They can't be **tricked** into doing something **dangerous**. 
- **deleting data**
- **exposing data**
- **overwhelming systems**

They can't be **jailbroken** with a **clever prompt**. 
Safety is **baked in** to how they operate.

---

## dystopia-vulnerable — Vulnerable (Con)

Without protection, agents become vulnerable. 

They become **attack surfaces**. 
They **leak data**. 

They execute **harmful actions** because someone phrased a prompt just the right way. 

**Unprotected agents aren't just useless — they're dangerous.**

Vulnerabilities of **open claw**
**Director AI security at META** who deleted her **email inbox** using open claw

---

## utopia-dependable — Dependable (Pro)

They're **dependable**. 

They deliver **consistent results** you can actually **build workflows** around. 

Not it works "most of the time". Not it's pretty good if you phrase it right. 

Dependable. **Reliable**. **Predictable** in the ways that matter.

Like **Claude Code / Cowork** - it "**JUST WORKS**"

---

## dystopia-unreliable — Unreliable (Con)

Without consistency, they're unreliable. 

Inconsistent outputs **erode trust**. 
If you can't depend on the agent to do the same thing twice, you **can't build anything** on top of it. 
And once **trust** is gone, it's **very hard to get back**.

- **ChatGPT** sent me to a **non-existant restaurant**
- **OpenClaw** - **Inconsistencies** - **Randomly fails** - Retry and it works
- **Cursor**
	- The files doesn't exist! **Yes it does**
	- It's loading waiting **3000m**!!!

---

## utopia-adaptive — Adaptive (Pro)

They're adaptive. 
They **learn from context** and **adjust** their approach as **conditions** change. 

The real world is **messy and unpredictable**, and a good agent handles  that **gracefully** instead of breaking.

*Examples*
**Openclaw** - **figures out how to use almost any software on the fly**
Uses **browser automation** and **screen interaction**

**Adaptive agent** generates **custom Python code** to build its own **tools on the fly**
Rather than relying on a **fixed set** of **pre-defined capabilities**

---

## dystopia-rigid — Rigid (Con)

Without **adaptability**, they're **rigid**. 

The real world doesn't stay still, and rigid agents

Agents that can't adapt **break** with **unexpected conditions**

Basic support agents using **keyword search** instead of **semantic search**

---

## utopia-useful — Useful (Pro)

They're **useful**. 

Every action produces **meaningful output** that **moves work forward**. 
They don't **generate noise**. 
They don't **pad responses**. 

They do the thing that **actually helps**.

Ideally they become **SO useful** that they **feel like a co-worker** that you can **delegate** to

---

## dystopia-noise — Noise (Con)

Without **usefulness**, they **generate noise**. 

**Volume without substance**. 

They **drown signal** in **hallucination**. 
**Sometimes more is less**.

**Cursor** - **Complicated un-needed code additions**
Honestly- **Looking at this more critically**"
The existing codebase on main was **already working fine without it**.

---

## utopia-abundance — Abundance (Pro)

**Idealisticly**

Iltimately, they create **abundance**. 

Intelligence becomes **cheap**, **scalable**, and **broadly accessible**. 

**Available to everyone.**

---

## dystopia-inequality — Inequality (Con)

And without accessibility, intelligence becomes concentrated. 

Gated by access, cost, or control. 

Instead of abundance, you get a world where only a few organizations can afford to build and deploy agents — and everyone else is left behind.

Big difference between the availability isn't the model or how much compute you throw at it. 
The difference is the infrastructure around the model. 

And that's exactly what we're going to look at now.

---

## transition — Utopia to Dystopia

That's the dream. That's the world we're building toward. But... What happens when we don't build that foundation?

---

## outro — The Difference

So — the difference between the utopia and the dystopia isn't the model. It's not the size of the LLM. It's not how much compute you throw at it. The difference is the infrastructure around the model. The identity. The permissions. The policy. The observability. The tools and the guardrails. And that's exactly what we're going to look at now.

---

# 5. AgentCore Overview
> Duration: ~8 min

## runtime — Runtime (Body/Chassis)

This is **AgentCore**. 
It's **AWS's answer** to taking an agent from **prototype to production**?

For each of the problems we've discussed - AgentCore has a dedicated component for it. 

We start with the runtime
This is the body. The chassis. 
It's where your agent actually runs. 

AgentCore gives you a **managed runtime environment** so you don't have to think about infrastructure. 

You write your agent, you deploy it, and Runtime handles the execution lifecycle. 
It orchestrates all agent operations and manages everything under the hood.

---

## memory — Memory (Hippocampus)

Memory — the brain's hippocampus. 

This is how your agent remembers. 
Stores conversation history and retrieves relevant context. 

Short-term memory for the current session
"What's the weather?" and follows up with "What about tomorrow?",

Long-term memory that persists across conversations. 
automatically extracts and stores key insights from conversations across multiple sessions, including user preferences, important facts, and session summaries — for persistent knowledge retention across multiple sessions.

Without this, every interaction starts from scratch.

---

## gateway — Gateway (Neural Pathways)

Gateway — the neural pathways. 

The wiring. 

Routes requests and responses between all the components. 
Also how you connect external tools
Takes your APIs and Lambda functions and turns them into MCP-compatible tools that the agent can use natively.
Provide the OpenAPI spec or a Lambda ARN

Why not write your own?
Simplicity
Leverage their clout and security credentials. 

Also
Semantic Tool Discovery - provides a searchable catalog if 100's of tools provide tool overload vs crammed into prompt

---

## identity — Identity (Antenna)

Identity — the antenna for authentication. 

Helps in multiple wasy

1. Inbound
This manages who is allowed to operate the agent. 

It integrates with your identity provider — Cognito, Okta, Microsoft Entra, Auth0 — and ensures that only authorized users can invoke the agent. 

Because if anyone can talk to your agent, you've got a problem.

2. Outbound
Secure Token management and rotation

---

## observability — Observability (Diagnostic Panel)

Observability — the diagnostic panel. 

This tracks agent performance and system health metrics. 

Every invocation, every tool call, every response — traced and logged. 

OpenTelemetry compatible. 

If you can't see what your agent is doing, you can't trust it.

---

## policy — Policy (Governor)

Policy — the mechanical governor. 

This is the control system. 

It enforces rules and constraints on agent behavior. 

You define policies in Cedar language or plain English, and Policy intercepts tool calls before they execute. 

It's not a suggestion — it's enforcement.

---

## browser — Browser (Spyglass)

Browser — think of it as a spyglass. External vision. 

This is a built-in tool that lets the agent browse web content and gather information. 

No configuration needed. 

The agent can see the outside world.

Runs playwright in a managed container

---

## code-interpreter — Code Interpreter (Backpack)

Code Interpreter — the analytical backpack. 

This lets the agent execute code and perform complex calculations. 

Python, JavaScript, TypeScript — in an isolated sandbox.

---

## evaluations — Evaluations (Testing Device)

Evaluations — the testing device. Quality assurance. 

This tests and validates agent responses to make sure they meet your standards. 

Uses a "LLM-as-a-Judge" Mechanism
The process typically follows a flow where the instrumentation data (logs, traces, or final outputs) is fed into an independent evaluator model.

Pre-defined Templates
- **Goal success rate** → feels like a real KPI, ties to business value
- **Tool selection accuracy** → very "agent-y", people get curious fast
- **Harmfulness** / Refusal → if you're talking governance / guardrails
- **Stereotyping** → important, but only interesting if you're making a point about bias

------------------------------
*Wrap up*
So that's the full picture. Nine components. 

You don't need to use them all - you can pick and choose.

Each one solving a specific problem. 
Next, we're going to stop talking about them in the abstract — and start building with them. Let's head into the workshop.

---

# 6. Workshop
> Duration: ~I don't know min

## intro — Workshop Intro & Architecture

This is the workshop - 

This is where we build. You see that automaton right there? Right now, it's just metal. No brain, no identity, no tools, no safety system. Over the next thirty minutes, we're going to bring it to life — one component at a time. Everything I do, you'll see the actual command or code on screen. No black boxes. Let's start.

---

## runtime — Runtime (Body/Chassis)

So these snippets are real and I've actually ran them on my machine So now let's test them out

Sarting with Runtime

---

## observability — Observability (Diagnostic Panel)

Observability — the diagnostic panel.

---

## browser — Browser (Spyglass)

Browser — think of it as a spyglass. External vision.

---

## code-interpreter — Code Interpreter (Backpack)

Code Interpreter — the analytical backpack.

---

## memory — Memory (Hippocampus)

Memory — the brain's hippocampus.

---

## identity — Identity (Antenna)

Identity

---

## policy — Policy (Governor)

Policy — the mechanical governor.

---

## evaluations — Evaluations (Testing Device)

Evaluations — the testing device. Quality assurance

---

## gateway — Gateway (Neural Pathways)

Gateway — the neural pathways.

There it is

---

# 7. World (Real-World Chaos)
> Duration: ~3 min

## enter — Into the World

Everything we just built was in a controlled environment. The workshop. Now let's take our automaton out into the world. The real world is chaos. Users send garbage inputs. APIs return errors. The question isn't whether something will go wrong — it's whether your agent handles it gracefully when it does.

Note you can join... This could be bad

What commands to run? 
Run through each of the components

- Runtime
- Observability
- Browser - Didn't work
- Code Interpreter - 9^256 Works
- Memory
	- Short term memory yes - is that just this conversation?
	- Long term memory? Not sure
- Identity
	- Multi-user
- Policy
	- Multi-user - could we do something else?
- Evaluations
	- NO
- Gateway
	- Commands are hitting API

---

# 8. Conclusion
> Duration: ~5 min

## takeaway-1 — Takeaway: More Than a Model

Alright. Let's bring it home. You just watched me build an AI agent from scratch — from a lifeless shell to a working automaton that can think, act, remember, and stay within boundaries. And you saw the commands. You saw the code. Nothing hidden. So here are the three things I want you to take away from tonight. One: Agents need more than a model. An LLM is necessary, but it is dramatically insufficient. You need tools. You need identity. You need policy. You need observability. The infrastructure around the model is what turns a chatbot into a reliable agent.

Two: Reliability is more important than vibes. I know it's tempting to chase the wow moment — the agent that writes your code or plans your vacation in one shot. But in production, consistency beats magic. Design for failure. Design for fallback. Design for the case where the model gets confused, the network drops, and the user sends something completely unexpected. If your agent handles that gracefully, then you have something real.

Three: Start small. Don't try to build an autonomous agent that does everything on day one. Start with one safe tool. One real workflow. Tight guardrails. Prove that it works. Prove that it's safe. Then expand from there. AgentCore makes this possible because the components are modular — you can add memory later, you can add browser later, you can tighten or loosen policy as you learn.

This is AgentCore. It's available now. And everything I showed you today — the runtime, identity, gateway, tools, policy, memory, observability, browser, code interpreter — it's all real, it's all production-ready, and you can start building with it. I'm Cody. I'm flawed, I'm fallible, and I'm absolutely here if you want to talk about any of this afterward. Find me in the hallway. Find me at KnoxDevs. Find me online. This presentation — the game, the code, the whole thing — is going to be available online. So if you want to dig into how any of this was built, you'll be able to. Thank you for spending your evening building an automaton with me. I had a blast. Questions?
