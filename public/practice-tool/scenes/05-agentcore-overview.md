# *Wrap up*

> Duration: ~8 min

## Scene Notes

Can mix and match.  Any llm. Any framework

---

## runtime — Runtime (Body/Chassis)

### Script

This is **AgentCore**. 
It's **AWS's answer** to taking an agent from **prototype to production**?

For each of the problems we've discussed - AgentCore has a dedicated component for it. 

We start with the **runtime**
This is the **body**. The chassis. 
It's where your agent actually runs. 

AgentCore gives you a **managed runtime environment** so you don't have to think about infrastructure. 

You **write your agent**, you **deploy** it, and Runtime **handles** the execution lifecycle. 

It **orchestrates all agent operations** and manages everything under the hood.

It's **Serverless**
Can maintain **8 hour session**

**Framework Agnostic** (Strands, CrewAI, Lancgchain, etc...)

Deploy as **code zipped** or **docker container**

### Stage Directions



### Notes

- Amazon Bedrock AgentCore became generally available (GA) on October 13, 2025. 
- Initial Preview: AgentCore was first released as a public preview in July 2025.
- GA Features: The GA release on October 13, 2025, included core components such as the AgentCore Runtime (for isolated execution), AgentCore Memory, AgentCore Gateway (for MCP tool integration), and AgentCore Identity.
- Further Developments: Subsequent features, such as AgentCore Policy for security and compliance, reached GA in March 2026

### Recordings

#### 2026-04-03 15:33:29

and that's where agent core comes in  AWS is answer to how do we go from prototype to production  and really each of those problems we just talked about agent core has a dedicated component for  so let me walk through those  I start with the run time  the chassis where the agent runs agent core gives you a manage run time so you don't have to think about it infrastructure  you're at the agent deploy it  and then run time handles the execution lifestyle it orchestrates all agent operations and manages everything under the hood  this also  allows you to easily set up a development environment locally and deploy when you're ready  one thing I also want to mention is that  each of these agent core components  can be ran independently  so you don't have to it's not all or nothing you can  I think I have nine different components in each of these can be used mix and match  and you can also bring any llm you want you don't have to use a particular one  can use any LM or any agent framework  so again  in my examples we have AWS strands which you could use slang chain or any of the others

---

## memory — Memory (Hippocampus)

### Script

**Memory **— the brain's **hippocampus**. 

This is how your **agent remembers**. 
Stores **conversation history** and **retrieves relevant context. **

**Short-term** - memory for the **current session**
"What's the weather?" and follows up with "What about tomorrow?",

**Long-term** - memory that persists **across conversations**. 
**automatically extracts** and **stores key insights** 
Can include **user preference**, **important facts**, and **session summaries**

Without this, every interaction **starts from scratch**.

- **Async** - No **latency** added
- **Consolidation** step - for **dedup** + **conflict resolution**
- **Semantic Search** - searches on **relevance** not keywords 
- **Infinite memory** - everything doesn't have to be in the prompt
- **Namespaces** - isolate memories as needed
- **Flexible Strategies** - granularity, frequency, and filtering of what gets stored

Talk all on it's own

*Related*
**Context Compaction** - Siding Window, Recursive Summarization, etc...


### Stage Directions



### Notes

To list your stored memories, copy-paste this into your PowerShell (with the infra venv activated):

```powershell
python -c "import boto3,json; c=boto3.client('bedrock-agentcore',region_name='us-east-1'); r=c.list_memory_records(memoryId='MyAgentMemory-5Wk9v3HVJe',namespace='/strategies/',maxResults=50); [print(x['content']['text']) for x in r.get('memoryRecordSummaries',[])]"
```

That gives you just the fact text, one per line. If you want the full details (actor, timestamps, etc.), swap the last part:

```powershell
python -c "import boto3,json; c=boto3.client('bedrock-agentcore',region_name='us-east-1'); r=c.list_memory_records(memoryId='MyAgentMemory-5Wk9v3HVJe',namespace='/strategies/',maxResults=50); print(json.dumps(r['memoryRecordSummaries'],indent=2,default=str))"
```

### Recordings

#### 2026-04-07 00:01:12

next we have the memory the hippocampus  how your agent remembers  towards conversation history and retrieves relevant contacts so this has both short-term memory and long-term memory and provided by agent core  short-term memory is for the current session  so if you say what's the weather  and it gives you the weather and then you say what's what about tomorrow  without memory  each of those request is completely independent and you lose that context so short-term memory allows you to maintain contacts throughout your current session  but also  there is the idea of  compressing  a prompt that grows too large so what's  it starts to become inefficient or you could hit your max  size of your window so you also have to worry about things like that where you know strategies to be able to summarize contacts  then you there's also long-term memory that persists across conversations  and so  long-term memory automatically extracts and stores  insights from conversations  things like user preferences important facts session summaries  for knowledge retention across multiple sessions  without this every interaction starts from scratch and so this actually uses semantic search  to make that  very powerful

#### 2026-04-03 15:34:53

so memory how your agent remembers  it stores the conversation  or trees relevant contacts  agent core memory has short-term memory for the current session and long-term memory that persists across conversations  otherwise every conversation starts from scratch  and you can do this on your own but it's kind of a pain in the butt into the same as a lot of time and effort  and it will help with things like  compacting  large conversations  summarizing  which is important  and behind the scenes it does some  rag  semantic searches  to look for the right memories store and retrieve those memories  so friends a lot of sophistication that again you can do on your own but it's really Reinventing the will so this is  saves a lot of effort and it's super easy to enable

---

## gateway — Gateway (Neural Pathways)

### Script

Gateway — the neural pathways. 

The **wiring**. 

**Routes** requests and responses **between** all the **components**. 
Also how you **connect external tools**

Turns **APIs** and **Lambda functions** and turns them into **MCP-compatible tools** that the agent can use
Just provide the **OpenAPI spec** or a **Lambda ARN**

Could you **do this yourself**?
- **Simplicity**
- Leverage AWS **clout** - let **AWS prove** it's **secure** and **compliant**

*Also*
**Semantic Tool Discovery** - provides a **searchable catalog** 
100's of tools provide **tool overload**
vs **crammed into prompt**

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:01:44

this routes requests between all the components that's how you connect to external tools  so the Gateway can take your apis and your Lambda functions and turn them into MC compatible tools that the agent can use natively and easily

#### 2026-04-03 15:35:33

and we have the Gateway so this is the wiring that routes request and responses between the components but  big thing is it allows you to connect external tools so the cool thing is you can take your existing apis Lambda functions and turn them into mCP compatible tools very easily using the Gateway

#### 2026-03-25 02:27:38

Holly nope that's them done before it's about Grace

---

## identity — Identity (Antenna)

### Script

Identity — the **antenna**

This too could be it's **own talk**

**Helps in multiple ways**

This manages **who can talk** the agent. 
**Supports** standard security protocols like **OAuth 2.0**, OpenID Connect (**OIDC**), and AWS **IAM**.
It integrates with your identity provider — Cognito, Okta, Microsoft Entra, Auth0

- What can the agent talk to?
- Securely access external tools (like Slack, GitHub, or Salesforce) and AWS services.
-
 **Managed Token Vault** stores refresh tokens to provide fresh connections per call
- **Delegated Access**: It allows an agent to act on a user's behalf with specific permission. 
- **Agent Identity Directory**: "address book" for agents. unique ARN (Amazon Resource Name) for each.

### Stage Directions



### Notes

- [x] ✨🔼 Need to add warning about resolutions ✅ 2026-04-04

### Recordings

#### 2026-04-07 00:02:33

identity  so this manages who was  allowed to operate the agent or more importantly who the agent is  it integrates with your identity can integrate with your identity provider  ensure that only authorized users can invoke the agent  it's also does additional things like allow you to integrate with third-party services  and have the keys  stored safely and regenerated  to keep them alive

#### 2026-04-03 15:36:41

identity so  really what identity does is gives the  agent and identity  think of it is like a user pull for agents so if if you're familiar with Cognito or off zero those have user pulls for humans  identity allows you to have  identities for agents  so then you can tie those agents be a policy to certain users  interactions  because if anybody can talk to your agent  you've got a problem

---

## observability — Observability (Diagnostic Panel)

### Script

Observability — the **diagnostic panel**

Allows you to see exactly **what the agent is doing**
Every:
- **invocation**
- ** tool call**
- ** response**
**Traced** and **logged**

*OpenTelemetry compatible*

Provides **Dashboard**:
- **Trace View**
- **Token Consumption**
- **Latency**
- **Failure Rates**

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:03:08

observability  system Health metrics  so  this tracks agent performance and health metrics so every invoke every tool call every response is tracing log  it's open Telemetry compatible  if you can't see it what's your agents do when you can't trust it

#### 2026-04-03 15:37:35

so observability here I'm going to diagnostic panel displayed so this is super critical attracts agent performance and health  essentially everything the agent does every invoke to call response is traced and logged  this is open Telemetry compatible  because if you don't know what your agents doing you definitely can't trust it  this comes pretty automatic with AWS  agent core

---

## policy — Policy (Governor)

### Script

Policy — the mechanical **governor.** 

It **enforces rules** and **constraints** on agent behavior. 

You define policies in **Cedar language** or **plain English**, and 
Policy **intercepts tool calls before** they execute.

### Stage Directions



### Notes

- [ ] 🛠️Talk about guardrails too? How does it work?

### Recordings

#### 2026-04-07 00:03:44

Posse  this is the governor this is the control system  it enforces rules and constraints on agent Behavior  so you can find policy and AWS Cedar language or plain English and the policy intercepts tool calls before they execute  so  very clear cut enforcement  maybe I'll provide some examples someday

#### 2026-04-03 15:38:12

policy the governor I tried to make this like a little device you could stick on his neck but it didn't come out very well but anyway this is the control system it enforces rules and constraints  you can Define policies in Cedar language  or plain English and policy  intercepts tool calls before they execute  and enforce this policies

---

## browser — Browser (Spyglass)

### Script

Browser — think of it as a **spyglass**. External vision. 

This is a **built-in tool** that lets the agent **browse web** content. 

Runs **playwright** in a **managed container**

**No configuration** needed.

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:04:21

agent core also provides some additional tools for example browser  built-in tools that lets agent browse web content and gather information no configuration needed agent can see the outside world so this runs the browser inside a container inside the cloud It's actually an implementation of playwright

#### 2026-04-03 15:39:38

the browser so this is the spyglass  so this is a built-in tool  that can allow your agent to browse the web  no configuration needed makes it pretty easy again something you can do on your own but this takes care of  a lot of this no need to reinvent the wheel it uses play right in the background spins up a  dedicated environment for it  again save

---

## code-interpreter — Code Interpreter (Backpack)

### Script

**Code Interpreter** - Analytical Backpack

**Built-in tool**
lets the agent **execute code** and perform **complex calculations**. 

**Python, JavaScript, TypeScript** — in an **isolated sandbox**.

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:05:01

code interpreter another internal tool lets the agent execute code and perform to perform complex calculations Etc  so it  works with python JavaScript top script  runs it in an oscillated sandbox and so if the agent needs to give you something I'm just talk about it this is how I can do it  very easy to run  maybe tricky without this

#### 2026-04-03 15:40:27

code interpreter  so here I got this as a backpack but  this allows your agent to execute code  Java top script Etc  and to perform complex calculations does this in an isolated sandbox  so when it computes it  instead of just thinking about it this is how I can do that  I assume you could do this on your own but  this seems much safer and quicker  makes a lot of sense

---

## evaluations — Evaluations (Testing Device)

### Script

Evaluations — the testing device. 

Critical for **Quality assurance**. 

This tests and validates **agent responses** to make sure they meet your **standards**. 

Uses a "**LLM-as-a-Judge**" Mechanism

The process typically follows a flow where the **instrumentation data** (logs, traces, or final outputs) is fed into an **independent evaluator model**.

SIDENOTE: New Anthropic Model Mythos is prompt-inject eval jugdges

Several Pre-defined **Templates**
- **Goal success rate** → feels like a real KPI, ties to business value
- **Tool selection accuracy** → very “agent-y”, people get curious fast
- **Harmfulness** / Refusal → if you’re talking governance / guardrails
- **Stereotyping** → important, but only interesting if you’re making a point about bias

Run **offline** or **async**
Do **not affect** current **response**
So that's Agentcore. Nine components. 

You don't need to use them all - you can **pick and choose**.

Each one solvies **specific problem**. 
Next, we're going to look at how to **build and deploy** with these components

### Stage Directions



### Notes

- **Evals** → _after the fact_ (measure quality)
- **Guardrails** → _before / during_ (control behavior)

**More precise distinction**
- **Guardrails**
    - Run **inline with the request**
    - Can **block, modify, or redirect** output
    - Focus on **safety, policy, constraints**
    - Example: “Don’t return PII” → redact or refuse
- **Evals**
    - Run **offline or async**
    - Don’t affect the current response
    - Focus on **measuring performance**
    - Example: “Was this answer correct/helpful?”

### Recordings

#### 2026-04-07 00:06:17

and lastly evals testing quality assurance this test and validates agent responses to make sure they meet your standards  and this uses an llm as a judge mechanism  so  instrumentation data  logs traces final outputs are fed into an independent evaluator model  and it has predefined templates  so we can look at like goal success rate  cool selection accuracy  did you know was the the proper tool selected by the agent is it harmful  does it do stereotyping like is it biased you know things like that so there's all sorts of predefined templates and of course you can make your own  so that's  that's  the full picture non-components each solving a specific problem and next we're going to stop talking about them in the abstract and start building with him so let's head

#### 2026-04-03 15:41:31

to evals this is the testing device QA  this test and validates responses to make sure they meet your standards  so that's the full picture not components each solving a specific problem  and in just a second we'll stop talking and abstract and start building with them so we'll head into the workshop but again I want to say these can be mix and matched you don't have to use all of them together
