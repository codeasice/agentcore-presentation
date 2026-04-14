# 3. Agent Primer

> Duration: ~5 min

## Scene Notes


---

## llm — LLM (Heart)

### Script

don't mean to **insult your intelligence** 

Let's get on the **same page** about what we mean when we say AI agent. 
Because the word agent gets **thrown around a lot**, and it can mean wildly different things depending on who you ask. 

IMO - At it's **simplest level**  an agent is really just a **few things working together**. 
Think of it like the **anatomy of this automaton**.

First, you need a heart — the LLM. 
***core intelligence***. 
It's the large language model that generates **reasoning** and decides **what to do** next. It's the thing that **makes the agent smart**. 

But **by itself**? It's just a **useless pump**.

### Stage Directions



### Notes



### Recordings

#### 2026-04-06 23:44:39

hello everyone my name is Cody Lambert welcome to code stock  I'm the Chief Architect of sobra  I was formerly CTO lost president of  some  within the federal space and  if you start ups  also the co-founder of Knox Deb's non-profit local  helping promote technology and the Knoxville area for East Tennessee area  it's over currently working on a small AI native Team Planning designing development everything is fully AI  and we're also building tools with  a genetic capabilities built in  a live interactive demo these aren't slides  so I've built them agent into this  automaton  so I'll show you the all the commands and the code as we go along  so my goal is to give you an idea of  tangible fill for agent core versus theoretical  but there could be some rough edges  some things might not work great  but bear with me  hopefully it will mostly work  we'll give it a shot if it doesn't work it'll be a short talk  okay but first  question  what is an agent what even is an agent  so before we Dive In  I just want to get on the same page  about an hour   so  try to make it as simple as possible  my understanding  just a few things that you need to work together  and I'm comparing this to the anatomy of automaton so first you need the heart the core intelligence the LM  generates reasoning besides what to do  thing that makes the agent smart  but by itself it's just a pump it doesn't know where to send the blood  so don't mean to insult your tent intelligence I meant to say that earlier  if you  yeah okay

---

## prompt — Prompt (Brain)

### Script

Next, the brain — the **Prompt**. 
This is the **blueprint**. 

**analogy is not perfect** but close enough

The prompt defines the agent's **intent**, its **constraints**, its **personality**. 
Tells the **heart what to care about**. 

In a **basic agent**, the prompt also carries **context and memory**
**everything** the agent needs to **know** is stuffed into that **prompt window**. 

It's the **foundational blueprint** of **who** this agent is and **what** it's supposed to **do**.

### Stage Directions



### Notes



### Recordings

#### 2026-04-06 23:45:29

tell the prop next is the brain The Prompt this is the blueprint analogy is not perfect but close enough so probably finds the agents intent  it's constrained personality tells the heart what to care about  in a basic agent  prompt carries all the context and the memory  everything needs to know is stuffed into that context  the foundational blueprint of  who the agent is and  what it's supposed to do

---

## runtime — Runtime (Skeleton)

### Script

Then there's the **skeleton** — the **Runtime** . 
The runtime is where the agent actually **lives and executes** — it's the **process**, the **infrastructure**, the **compute**. 

Typically, agents run:
- **Desktop** - E.g., **IDE**
- **Embedded** in **application backend**
- As a **sidecar** - E.g., **AgentCore**

This also includes an **orchestration layer** that **routes** signals between the heart, the brain, and the hands. 

Handles **looping logic**, **state management** and **tool execution**

Typically includes an **opensource framework** like:
- **Langchain** or **Langgraph**
- **CrewAI**
- **AWS STrands** - which I like and will focus on today
(**Simple** and **"Model First"** - **relying** on the **LLM reasoning** - **"just works"**)

Otherwise it's like building your own furniture instead of buying

### Stage Directions



### Notes



### Recordings

#### 2026-04-06 23:46:53

thanks we have the run time  this is the skeleton it's really the run time in the framework the runtime is where the agent actually lives and executes the process the infrastructure the compute  typically agents run on a desktop for example in your IDE  there they can be embedded in your applications back end directly  or as a sidecar for example with agent core  so this  this also includes an orchestration layer that routes the signals between the various parts  connecting everything and without  without this  all the other parts with no hard to live nowhere to talk to each other so but as far as that orchestration layer that framework is often used so there's like Lane chain Lane graph crew or  the one I like best and which I'll focus on today is AWS strands this handles the looping logic State Management tool execution things like that otherwise if you don't have a framework it's kind of like building your own furniture  instead of buying

#### 2026-04-03 15:20:10

then there's the skeleton the runtime the framework this is where the agent actually lives and executes the process the infrastructure of the container  this also includes an orchestration layer that routes between the heart the brain and the hands  coordinates everything into a coherent system  without the skeleton all of the parts  would have nowhere to live or talk to each other  often framework is used such as Lane chain link graph for AWS strands for child lock and will focus on today

llm needs to be called from somewhere
it needs to run somewhere

---

## tools — Tools (Hands)

### Script

The hands — these are the **Tools**. 

This is how the agent **acts on the world**. 

**APIs, functions, external integrations** 

Let's the agent **do things, not just think and talk**.
**Most tools now use MCP** but they could be **framework specific libraries**.

So - these are the **basics**

---

**More and more**, people are also starting to use **skills**
To me these are a **meta construct** - composed of other things - prompt, tools
NOTE **Strands support skills**

You can build a **basic agent** with just these 4 components. 
Fine for a **quick demo or a prototype**. 

But the moment you want to put that agent into the **real world** — the moment **other people interact** with it, the moment it's going to touch **real data** or take **real actions** — you need a lot **more structure and safety** around it. 

And **that's the gap** we're talking about today.

### Stage Directions



### Notes



### Recordings

#### 2026-04-06 23:47:49

and then lastly we have the hand so these are the tools  how the agent acts on the world api's functions external Integrations  into what let's say you didn't do things not just think things and without these tools agent is just talking  most tools now use mCP but they could be framework specific libraries as well  here's the thing you can build a basic agent with heartbrain  and  that's fine for a quick demo or prototype but once you try to put it in the world  once other people try to interact or it's going to touch real data or take real actions you need a lot more structure and safety around it  and that's what we're going to discuss today

#### 2026-04-03 15:22:19

it’s worth noting the rise of **'Skills'** as a high-level composite concept. Essentially, a Skill is a pre-packaged bundle—combining a specific prompt, a curated set of tools, and domain-specific memory—allowing an agent to perform complex roles like 'Legal Auditor' or 'DevOps Engineer' without having to rebuild the logic from scratch."
the hands so these are the tools this is how the agent acts on the world  apis functions external Integrations and what let's agent do things not just think things without tools to agent is just thinking to itself  

I think also we're starting to see a lot of skills that could  be considered similarly but I'm focusing on tools  but tools are I think pretty fundamental  now here's the thing you can build a basic ancient agent with a heart brain and or two but  and that's fine for a quick demo or prototype but what you want to get it into the real world  once people are going to interact with it  you need a lot more structure and safety around it  and that's what we'll  focus on filling in today
