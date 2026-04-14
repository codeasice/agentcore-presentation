# Code

> Duration: ~I don't know min

## Scene Notes

- [ ] Need to show my app Architecture
- [ ] And observability screen shot

---

## intro — Workshop Intro & Architecture

### Script

As, mentioned - this presentation is **built on AgentCore.**

Here is the  high level architecture

- Front end  agent chat
- Connected to a runtime agent  in agent core 
- Agent is connecting to mCP tools  exposed from an API using agent core Gateway
- Fast API  API  is connected to the front end via websocket
- Sends commands to play animations

### Stage Directions

Conveyor belt entrance plays. Architecture diagram visible. Let the visual land before speaking.

### Notes



### Recordings

#### 2026-04-08 17:58:43

so I mentioned this application is built on Aging core  and here is the high level architecture  of this  interactive presentation  so the front end  contains an agent chat  that is connected to a runtime agent  in agent core  that agent is connecting to mCP tools  that are exposed from an API using agent core Gateway  that fast API  API  is then connected back to the front end via websocket and sends commands to play animations

---

## runtime — Runtime (Body/Chassis)

### Script

Let's **run through** each of the components that I set up

Commands and code used
**In order I implemented**

**VERY SIMPLE**


I did this with **CLI** - in the real world you might want to use **terraform or cdk**
**Terraform limited** - not available for all components yet

**IAM Permissions now show**

1. **Dependencies**
2. **Create** an agent (from template)
2. **Deploy** (local or prod)
3. **Invoke**

For Runtime - I had to use WSL in windows - known bug in the agentcore command

### Stage Directions



### Notes

- [ ] ✨Background should be improved (throughput gauge, animate, left/right) 🔽

### Recordings

#### 2026-04-08 18:00:58

next  I'll run through each of the components  that I set up  and the commands  and the  code  used  note  I did this with CLI in the real world you might want to use terraform or cdk instead  no I do think for terraform some of these components are still a bit immature and may not have full support yet

#### 2026-04-07 00:07:03

Okay so  now we're going to step through the components I'm going to show you the commands and the code for each now these Snippets are actually real  actually ran the commands and the code is stored on my machine and deployed AWS sorry let's test them out with the runtime

#### 2026-04-03 15:45:05

okay now let me step through these non-components in a little more detail and talk about how  give you an example of how we're actually implementing them in this application  so for each of these you can see I kind of give an easy medium and hard and here indicate that this can be done locally as well  just a very few commands  install the libraries agent core create give it a name  once that's done  go into the directory  it has a  default prompt already built in  or scratch that no it does not  it has built-in  code for the agent  go into its directory  top agent cordov you've got it give it invoke a prompt to test deploy it  incredibly simple  for the code snippet you can see here how to invoke it  what's its deployed again  incredibly simple  there's some sample output when you run Dev  show starts running application startup complete  and example of invoking cost  so you can run it locally for zero cost  and  a few dollars a month  once deployed  really cheap  that's it

---

## observability — Observability (Diagnostic Panel)

### Script

Observability — the diagnostic panel.

**Included automatically** if you use Runtime.

**Not Runtime?**:
1. Install **dependence**
2. Add some **variables**
3. **Wrap call** to your agent

### Stage Directions



### Notes

- [ ] ✨Need a screenshot of observability 🔼

### Recordings

#### 2026-04-07 00:10:13

observability  the diagnostic panel  so if you deployed with agent core it's already enabled  automatic get full trace and Cloud watch logs  and the observability dashboard for agents running outside you can manually add the instrumentation  so we'll see a lot commands we do a deploy that's pretty much it and then I'll get these commands if you  want to do it outside of  runtime which we're not talking about today  code snippet there's really nothing there sample output it can train contains all our traces and spams and things like that so  I'll pull this up later if we have time  35 cents yeah pretty cheap depends on  your usage

#### 2026-04-07 00:08:57

so first we install the Bedrock agent core libraries  we then create an agent this is a template here I'm doing it on interactively  and then go in it creates a folder I create  a change directors into that folder I'll run agent cord Dev and boom we are in business  then you can invoke things like like a hello world scene here  when you're happy with it you can you run agent core deploy boom  you're done  that's as simple as it  it's as simple as it  next some code  so here we this is an example of invoking the  prompt so and then this is literally taken out of the code that's built into this demo  sample output so here this is for Deb starting  development server blah blah blah then we invoke see that cost  so you can run it locally for free  and looks like  ballpark  can run for a few dollars a month  if it's not running all the time  I'm not sure misleading

#### 2026-04-03 15:47:37

there really is no code for this again because it ties in automatically  I need to show you a screenshot of this  but essentially it shows you all the traces all the spans and everything

#### 2026-04-03 15:47:05

okay and I kind of  sore at least for the actual  commands I'm using  for this app which will see the output of shortly  but  I kind of created these in the order that I think they needed to be  so  observability  it's essentially free I think you have  have to pay for some Cloud watch logs  but this this does flow into cloudwatch  and it gives you a dashboard  if you don't have your agent running in runtime which is automatically gives you observability you can add manual instrumentation using open telemetry  so really on the CLI like there is no nothing needed for  observability  and it's pretty easy  to do for non-run time agents

---

## browser — Browser (Spyglass)

### Script

1. **Dependencies** installed
1. Create **Browser session**

1.  **Initialize** Browser Tool
1. **Assign** tool to the agent
1. **Invoke**

Browse away

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:11:49

okay next we have the browser  so this creates a cloud hosted sandbox  while agents navigate Pages take screenshots Etc actually running playwright in the background  but so let's see  install the tools  create a browser and the screen like to find some browser that you can reuse inside AWS  what code snippet more importantly here  so you give that to your agent as a tool browser tool  and  essentially invoke that agent and it will be able to with the browser very simple  cost  2 minutes

#### 2026-04-03 15:49:16

so again on the browser  to have your agent be able to  open up websites  quite easy  it doesn't install playwright  the new create a browser inside AWS  and then you  connect to your browser  inside your code  and we can test this entirely  so like a penny or two a session

---

## code-interpreter — Code Interpreter (Backpack)

### Script

1. **Dependencies** installed

1. **Initialize** the managed code interpreter
1. **Assign** the tool to the agent
1. **Invoke**

*Interpret away*

### Stage Directions



### Notes



### Recordings

#### 2026-04-03 15:50:36

similar to  browser code interpreters pretty easy that's why I added it early on just to get it out of the way because it is easy  the code  create a session  passing the Pasadena is a tool to your agent  there you go  so yeah I use this  calculation too  have a test  cost  half a center session  course that varies but fairly cheap

---

## memory — Memory (Hippocampus)

### Script

Memory — the brain's hippocampus.

**CLI**
- Create memory resource with a semantic strategy for LTM
- Set **mode** in .bedrock_agentcore.yaml (Short term + Long Term)
- Redeploy

**Code**
- **Connect LTM memory** (memory_id from create)
- **Retrieve** what we know
  - **Long Term** K top memories (**relative to prompt**)
  - **Short Term** - Last **K turns** from session
- **Invoke** w/ memory
- **Store Prompt+Response** 

**Hub BUG**
- Didn't define a **user namespace**
- Because of the order I implemented

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:13:44

I don't know how this code works so I need to look at that

#### 2026-04-07 00:13:29

very similar  I'm trans agents tools no infrastructure to manage code snippet  instantiate pass it in  music  very simple  cost  to my execution  half penny  memory

#### 2026-04-03 15:51:40

next we have memory  it says medium but I think it's actually  pretty easy  you can create the memory give it the strategy  takes a little bit of time to build  and set that in your yaml file and deploy the agent  from the code you connect to the memory  and we need to test that out

---

## identity — Identity (Antenna)

### Script

**Identity**


**CLI**
1. Create **Cognito User Pool**
2. Add **Google** as **identity provider**
3. Create **app client** with **OAuth flow**

**Code**
- **Verify token** and **bind identity** to agent **calls**
- **Invoke** with identity

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:15:32

I probably should talk about other ways in which I did any is used  which I don't have code for here  but it would be to connect  to the user to third parties directly store the tokens  safely and keep them  fresh  I'm not sure what I'm doing is even I do

#### 2026-04-07 00:15:01

identity  authentication authorization for agents  integrates with cognito  so like here this is what I did I've created a Cognito IDP and Google as a  identity provider  create  Appliance

#### 2026-04-03 15:55:00

next we have identity  no this can be hard it's not necessarily hard just there's a lot of different parts that work together  so  here  in the CLI you can see I created a user pool  email user attribute so this is all kind of Cognito stuff  I also added Google is it not identifier  and then I created  app client  incognito  then inside the code  we invoke the agent with identity  so this allows  Cedar policies to evaluate rules against the  authenticated principle

---

## policy — Policy (Governor)

### Script

**Policy** — the mechanical governor.

1. **Create policy engine** (boto3 — not yet in AWS CLI)
2. **Cedar policies attached** (one statement per policy) using **helper script**

1. **policy.cedar** — Code execution restricted to the presenter
1. **Helper Script** - Attach Cedar policy to engine (boto3 — not in AWS CLI)

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:17:38

And to clarify policy versus Gateway invocations

#### 2026-04-07 00:17:29

policy mechanical governor  redefine  fine grained  authorization roles  so here  these photo three so I don't think it's in AWS CLI yet  to create a client  create policy engine  and then we attach  Cedar policies  Crystal policy  here I've got principal  when  agent core action is killed interpreter  permit when  yeah okay that I've got my hard money  so and then  here's where we create a  silly  create policy  simple

#### 2026-04-03 15:56:31

next we have policy  so first we  create a  policy engine and then we attach  Cedar policies to it  so here you can see the  policy  Cedar  which I'm not very comfortable with it

---

## evaluations — Evaluations (Testing Device)

### Script

**Evaluations** — the testing device. Quality assurance

**I didn't do this**

- Continuous, automated monitoring 

- On-demand for Automated Testing

**Built-in evaluators** use **LLM-as-a-judge** to score the interaction.
- **Helpfulness**: user's needs were met
- **GoalSuccessRate**: end-goal was achieved.

**Results** show up in the **Agentcore dashboard**
- Average Helpfulness
- Goal Success Rate
"Explanation" - why it got that specific grade.

### Stage Directions



### Notes



### Recordings

#### 2026-04-03 15:58:49

picture of valves  next we have evals this is the only one that I didn't actually implement  for this demo  but here's how you can  do this from this command line  and then you create an evaluation  and you can gauge the success of it

---

## gateway — Gateway (Neural Pathways)

### Script

Gateway — the neural pathways.

# CLI
- **Gateway Created**
- **Target added** pointing to **my API**

# Code
- **Same** with **Boto3** SDK.

There it is

### Stage Directions



### Notes



### Recordings

#### 2026-04-07 00:19:23

so here the Expose api's and slammed function   so  great I am roll  create a Gateway and Target not yet need WS  I don't like that dot dot  that gives you the Arn  past that to you  and give it a name

#### 2026-04-07 00:18:19

okay let's see create demo valves fairly simple I don't have I have not implemented these for this demo   let me go into this too much  and then Gateway

#### 2026-04-03 16:01:11

and the code you can see I'm setting up the Gateway give it to Target  and what I'm doing here is pointing it to  the API for this application that is in AWS already  let me show you a diagram of my application

#### 2026-04-03 15:59:59

lastly we have the Gateway  so here I  create a  gateway  using an agent course CLI  create Gateway give it a name
