# AgentCore Workshop — Speaking Script

---

## Opening

Welcome to the workshop. This is where we build. You see that automaton right there? Right now, it's just metal. No brain, no identity, no tools, no safety system. Over the next thirty minutes, we're going to bring it to life — one component at a time. Everything I do, you'll see the actual command or code on screen. No black boxes. Let's start.

---

## 1. Runtime

Every agent needs a place to live. Runtime is the body — the chassis. You write your agent, deploy it, and Runtime handles execution, scaling, and lifecycle. Let me show you how fast this is.

Five commands. That's it. You go from nothing to a running agent with a dev server and hot reloading. And when you deploy — roughly nine cents per vCPU-hour. A light agent running a minute a day costs about two dollars and forty-three cents a month.

Good. We have a body. But a body without identity is just... a thing anyone can poke at.

---

## 2. Identity

Identity is authentication and authorization. It integrates with Cognito, Google, Okta, Microsoft Entra — your existing identity provider. The agent knows *who* is talking to it, and it can act on their behalf.

One decorator. That's the difference between an open agent and a secure one. The `@requires_access_token` decorator handles the entire OAuth dance — federated login, token exchange, scoping. The agent can now access Google Drive *as the user*, not as itself. And Cognito's free tier covers ten thousand monthly active users.

Now our automaton has a body and knows who's talking to it. But knowing who someone is and knowing what they're *allowed to do* — those are very different things.

---

## 3. Policy

Policy is enterprise governance. It uses Cedar — a policy language from AWS — to define fine-grained authorization rules. Not suggestions. *Enforcement.*

Read that policy out loud. If the user is a manager AND the amount is under five hundred dollars, allow the refund. Otherwise? Deny. The agent doesn't get to decide — the policy decides. This is how you sleep at night when your agent handles money.

We've got a body, identity, and rules. But right now, we're flying blind. If something goes wrong, we wouldn't even know.

---

## 4. Observability

Observability is automatic tracing and monitoring. If your agent runs on Runtime, you get this for free — zero code changes. For other agents, it's a few environment variables and one command.

Every invocation. Every tool call. Every response — traced and logged. OpenTelemetry-compatible, viewable in CloudWatch. Because here's the thing: if you can't see what your agent is doing, you can't trust it. And if you can't trust it, you can't ship it.

Good. Now we can see everything. But seeing what happened and knowing whether it was *good* — that's the next step.

---

## 5. Evaluations

Evaluations is automated quality scoring. You define what "good" means, and Evaluations measures it — continuously. Helpfulness. Correctness. Goal success rate. All built-in.

Zero point eight three — Very Helpful. And it tells you *why*. This isn't a vibe check. This is a structured, repeatable quality measurement. Run it on-demand during development, or set it to continuous in production with a sampling rate. Because "it seems to work" is not a deployment strategy.

Our automaton can run, authenticate, enforce rules, trace itself, and measure quality. But it still has the memory of a goldfish. Every conversation starts from zero.

---

## 6. Memory

Memory is how your agent *remembers*. Short-term memory for the current conversation. Long-term memory that persists across sessions. And semantic search to find what's relevant.

The user said "I prefer email." The agent extracted that. Stored it. And later, when you search "How does this user prefer to be contacted?" — it comes back with a ninety-two percent relevance score. That's not keyword matching. That's semantic understanding. Your agent doesn't just hear — it *remembers*.

A brain that remembers. Beautiful. But our automaton still can't *do* anything in the outside world. It needs tools. And tools need a gateway.

---

## 7. Gateway

Gateway is how you give your agent tools. It takes your APIs, Lambda functions, and OpenAPI specs — and turns them into MCP-compatible tools the agent can discover and call natively.

I gave it a URL to an OpenAPI spec. Gateway parsed it, wrapped it, and now the agent has two new tools — getCurrentWeather and getForecast. The agent didn't need to know anything about HTTP, REST, or authentication. It just sees tools. That's the abstraction. And at half a cent per thousand invocations, the cost is essentially invisible.

Tools unlocked. But sometimes the tool you need isn't an API call — it's a web browser.

---

## 8. Browser

Browser is a cloud-hosted browser sandbox. Your agent can navigate web pages, take screenshots, extract content, interact with UIs — all running securely in AWS via Playwright. No local browser needed.

Your agent just opened a browser in the cloud, navigated to a website, took a screenshot, and extracted the content. This is Playwright running in a secure AWS sandbox — not on your machine, not on the user's machine. The agent can see the web. And you only pay for active CPU time — I/O wait is free. A ten-minute session with eighty percent wait time costs about a penny.

One more. Our automaton can think, remember, authenticate, enforce policy, use tools, and browse the web. But sometimes it needs to *compute.*

---

## 9. Code Interpreter

Code Interpreter is sandboxed code execution. Python, JavaScript, TypeScript — running in an isolated environment. When the agent needs to calculate, analyze data, or run a script, this is how.

The agent just ran numpy in a sandbox. Not on your server. Not anywhere near your production data. An isolated container that spins up, executes, and tears down. Supports file uploads up to five gigs via S3. And like Browser — you only pay for active compute. A two-minute execution costs less than half a cent.

---

## Closing

That's nine components. Nine capabilities. And our automaton — the one that started as just metal — can now run anywhere, authenticate users, enforce enterprise policy, trace every action, measure its own quality, remember across sessions, discover and use tools, browse the web, and execute code.

Everything you saw was real code. Real commands. Real output. No black boxes.

Let's take it out into the world and see what happens.
