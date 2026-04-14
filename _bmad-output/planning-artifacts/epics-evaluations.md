---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
workflowComplete: true
completedDate: '2026-03-31'
inputDocuments:
  - 'conversation: AgentCore Evals implementation plan (2026-03-31)'
  - '_bmad-output/project-context.md'
  - 'infra/evaluations/setup.ps1'
  - 'infra/observability/setup.ps1'
  - 'infra/runtime/MyAgent/src/main.py'
version: 'v3 — Evaluations Feature (April 2026 conference prep)'
priorEpics: '_bmad-output/planning-artifacts/epics-v2.md'
---

# agentcore-demo - Epic Breakdown: AgentCore Evaluations

## Overview

This document provides the epic and story breakdown for adding AgentCore Evaluations to the agentcore-demo project. The goal is to wire AgentCore Evals into the live agent path so the presenter can (a) run a pre-demo smoke test proving every tool fires correctly and (b) demonstrate the Evals feature to the conference audience.

**Timeline**: 10 days (conference deadline ~April 10, 2026)
**Scope**: Live agent path only (no mock path evals)
**Approach**: AgentCore Evals service with OpenTelemetry instrumentation, on-demand dataset evaluations

## Requirements Inventory

### Functional Requirements

- EV-FR1: Telemetry traces from the live Strands agent must flow to CloudWatch and be queryable
- EV-FR2: A curated test dataset must define expected tool selections for common user commands
- EV-FR3: A single-command eval runner must invoke the agent, collect spans, and score results
- EV-FR4: Built-in evaluators (Helpfulness, GoalSuccessRate, ToolSelectionAccuracy, Correctness, TrajectoryMatch) must be used
- EV-FR5: A custom evaluator must detect when the agent uses high-privilege tools (code_interpreter, browser) for game-action requests
- EV-FR6: A pre-demo smoke test must validate all game tools with a pass/fail gate
- EV-FR7: The online evaluation setup must include ToolSelectionAccuracy and the custom evaluator

### Non-Functional Requirements

- EV-NFR1: Smoke test must complete in under 10 minutes (telemetry ingestion is the bottleneck)
- EV-NFR2: Eval scripts must follow existing infra/ conventions (common.ps1, .state files, venv)
- EV-NFR3: No changes to the deployed agent code — evals consume traces, not modify the agent
- EV-NFR4: All eval dependencies must be installable via pip in the shared infra venv

### Additional Requirements (from existing infra)

- `infra/observability/setup.ps1` already installs ADOT and creates otel.env.ps1 — reuse this
- `infra/evaluations/setup.ps1` already creates an online evaluation — extend, don't replace
- `infra/evaluations/teardown.ps1` already handles cleanup — extend for custom evaluator
- CloudWatch Transaction Search must be enabled (prerequisite for span collection)
- `bedrock-agentcore` SDK provides `OnDemandEvaluationDatasetRunner` for dataset evals

### FR Coverage Map

| Requirement | Story |
|-------------|-------|
| EV-FR1 | v3-1.1 |
| EV-FR2 | v3-1.2 |
| EV-FR3 | v3-1.3 |
| EV-FR4 | v3-1.3 |
| EV-FR5 | v3-2.1 |
| EV-FR6 | v3-2.2 |
| EV-FR7 | v3-2.3 |

## Epic List

| Epic | Title | Scope | Effort |
|------|-------|-------|--------|
| v3 Epic 1 | Eval Foundation & Dataset Runner | Observability verification, test dataset, eval runner script | ~8 hrs |
| v3 Epic 2 | Custom Evaluator & Demo Integration | Custom evaluator, smoke test, online eval update | ~6 hrs |

---

## Epic v3-1: Eval Foundation & Dataset Runner

**Goal**: Establish the end-to-end eval pipeline — from agent invocation through telemetry collection to scored evaluation results — using built-in evaluators and a curated test dataset.

### Story v3-1.1: Observability Verification & Trace Validation

As a presenter,
I want to verify that my live agent produces queryable traces in CloudWatch,
so that the evaluations service has telemetry data to score.

**Acceptance Criteria:**

**Given** the observability setup has been run (`infra/observability/setup.ps1`)
**When** the live agent is invoked 3+ times via `/api/agentcore/command` with `AGENTCORE_MOCK=false`
**Then** traces appear in the CloudWatch GenAI Observability dashboard within 5 minutes
**And** each trace contains tool call spans with tool name, input parameters, and execution time

**Given** Transaction Search is enabled in CloudWatch
**When** querying the agent's log group with a known session ID
**Then** span logs are returned containing `scope.name` and `attributes.session.id` fields
**And** tool call spans for `gesture`, `move`, `powerup`, or `idle` are visible

**Tasks / Subtasks:**

- [ ] Task 1: Verify observability prerequisites (AC: 1, 2)
  - [ ] 1.1 Run `infra/observability/setup.ps1` if not already done
  - [ ] 1.2 Confirm Transaction Search is enabled in CloudWatch console
  - [ ] 1.3 Dot-source `infra/observability/otel.env.ps1` and verify env vars are set
- [ ] Task 2: Invoke live agent and validate traces (AC: 1, 2)
  - [ ] 2.1 Set `AGENTCORE_MOCK=false` in backend `.env`
  - [ ] 2.2 Send test commands: "wave", "move left", "power up"
  - [ ] 2.3 Check CloudWatch GenAI Observability dashboard for traces
  - [ ] 2.4 Query CloudWatch Logs Insights with session ID to confirm span structure
  - [ ] 2.5 Document the agent ID and log group name for use in eval scripts

**Dev Notes:**
- The agent is already deployed via `infra/runtime/setup.ps1` — this story is verification only
- Log group pattern: `/aws/bedrock-agentcore/runtimes/<agent-id>-DEFAULT`
- If traces don't appear, check that ADOT auto-instrumentation is running on the agent runtime

---

### Story v3-1.2: Evaluation Test Dataset

As a presenter,
I want a curated JSON dataset of test scenarios with expected tool selections,
so that the eval runner can systematically validate agent behavior.

**Acceptance Criteria:**

**Given** the dataset file exists at `infra/evaluations/dataset.json`
**When** the file is loaded by `FileDatasetProvider`
**Then** it parses without errors and contains at least 7 scenarios

**Given** the dataset covers all 4 game tools
**When** each tool has at least one dedicated single-turn scenario
**Then** `expected_trajectory` for each scenario lists the correct tool name
**And** `assertions` describe the expected agent behavior in natural language

**Given** the dataset includes edge cases
**When** it includes an ambiguous prompt ("say hello to everyone")
**Then** the expected trajectory maps to the most appropriate tool (`gesture`)

**Given** the dataset includes a multi-turn scenario
**When** a scenario has 3+ sequential turns
**Then** the `expected_trajectory` lists tools in expected order
**And** each turn has an `input` field with a natural-language command

**Tasks / Subtasks:**

- [ ] Task 1: Create dataset file (AC: 1, 2, 3, 4)
  - [ ] 1.1 Create `infra/evaluations/dataset.json`
  - [ ] 1.2 Add single-turn scenarios for each game tool: gesture, move (left), move (right), powerup, idle
  - [ ] 1.3 Add ambiguous prompt scenario ("say hello to everyone" → gesture)
  - [ ] 1.4 Add multi-turn sequence scenario (wave → move left → power up)
  - [ ] 1.5 Add `expected_response` hints where helpful (brief confirmations)
  - [ ] 1.6 Validate JSON syntax and schema compliance

**Dev Notes:**
- Dataset schema: `{ "scenarios": [ { "scenario_id", "turns": [{ "input", "expected_response?" }], "expected_trajectory": [], "assertions": [] } ] }`
- Tool names in `expected_trajectory` must match the Strands `@tool` function names exactly: `gesture`, `move`, `powerup`, `idle`
- Keep `expected_response` loose — the agent should "briefly confirm" per its system prompt, but exact wording varies

---

### Story v3-1.3: On-Demand Evaluation Runner Script

As a presenter,
I want a Python script that runs the test dataset against my live agent and prints scored results,
so that I can validate agent quality with one command.

**Acceptance Criteria:**

**Given** the eval runner script exists at `infra/evaluations/run_eval.py`
**When** invoked with `python run_eval.py`
**Then** it loads `dataset.json`, invokes the live agent for each scenario, waits for telemetry ingestion, and runs evaluations

**Given** the runner uses the AgentCore SDK `OnDemandEvaluationDatasetRunner`
**When** evaluations complete
**Then** results include scores from: `Builtin.Helpfulness`, `Builtin.GoalSuccessRate`, `Builtin.ToolSelectionAccuracy`, `Builtin.Correctness`, `Builtin.TrajectoryExactOrderMatch`

**Given** the runner completes successfully
**When** results are printed
**Then** a summary table shows scenario ID, evaluator name, score, and label for each result
**And** results are saved to `infra/evaluations/results.json`

**Given** the runner is invoked with `--smoke` flag
**When** running in smoke mode
**Then** only the 4 single-tool scenarios run (skip ambiguous and multi-turn)
**And** execution time is reduced proportionally

**Tasks / Subtasks:**

- [ ] Task 1: Install dependencies (AC: 1)
  - [ ] 1.1 Add `bedrock-agentcore` to infra venv: `pip install bedrock-agentcore`
  - [ ] 1.2 Verify `from bedrock_agentcore.evaluation import OnDemandEvaluationDatasetRunner` imports
- [ ] Task 2: Create eval runner script (AC: 1, 2, 3)
  - [ ] 2.1 Create `infra/evaluations/run_eval.py`
  - [ ] 2.2 Implement `agent_invoker` function using boto3 `invoke_agent_runtime`
  - [ ] 2.3 Configure `CloudWatchAgentSpanCollector` with agent log group
  - [ ] 2.4 Configure `EvaluationRunConfig` with 5 built-in evaluator IDs
  - [ ] 2.5 Load dataset via `FileDatasetProvider("dataset.json")`
  - [ ] 2.6 Run `OnDemandEvaluationDatasetRunner.run()` and collect results
  - [ ] 2.7 Print summary table to stdout
  - [ ] 2.8 Save full results to `results.json`
- [ ] Task 3: Add smoke mode (AC: 4)
  - [ ] 3.1 Add `--smoke` CLI argument via argparse
  - [ ] 3.2 Filter dataset to single-tool scenarios only when `--smoke` is set
- [ ] Task 4: Configuration (AC: 1, 2)
  - [ ] 4.1 Read `AGENTCORE_AGENT_ARN` and `AWS_REGION` from environment
  - [ ] 4.2 Derive log group name from agent ARN (or read from `infra/runtime/.state`)
  - [ ] 4.3 Set `evaluation_delay_seconds=180` and `max_concurrent_scenarios=5`

**Dev Notes:**
- The `agent_invoker` callable receives `AgentInvokerInput` with `.payload` and `.session_id`, must return `AgentInvokerOutput`
- Payload format must match the agent's expected input: `{"prompt": "<command>", "user_id": "<test-user>"}`
- The 180s telemetry delay is paid once across all scenarios, not per-scenario
- Results cap at 10 per `evaluate()` call; the SDK handles batching

---

## Epic v3-2: Custom Evaluator & Demo Integration

**Goal**: Create a demo-specific custom evaluator that catches tool scope violations, wire up a one-command smoke test, and update the online evaluation configuration to include all evaluators.

### Story v3-2.1: Custom "Game Tool Scope" Evaluator

As a presenter,
I want a custom evaluator that flags when the agent uses code_interpreter or browser for game-action requests,
so that I can catch scope violations before the demo.

**Acceptance Criteria:**

**Given** a setup script exists at `infra/evaluations/create_custom_evaluator.py`
**When** invoked with `python create_custom_evaluator.py`
**Then** it creates a custom evaluator in AgentCore using boto3 `create_evaluator`
**And** the evaluator ID is saved to `infra/evaluations/.state`

**Given** the custom evaluator is created
**When** the agent calls `gesture` for "wave at the audience"
**Then** the evaluator scores 1.0 (correct: game tool for game request)

**Given** the custom evaluator is created
**When** the agent calls `code_interpreter` for "wave at the audience"
**Then** the evaluator scores 0.0 (wrong: high-privilege tool for game request)

**Given** the evaluator is integrated into the eval runner
**When** `run_eval.py` is invoked
**Then** the custom evaluator ID is included alongside built-in evaluators

**Tasks / Subtasks:**

- [ ] Task 1: Create custom evaluator setup script (AC: 1)
  - [ ] 1.1 Create `infra/evaluations/create_custom_evaluator.py`
  - [ ] 1.2 Define evaluator prompt template that distinguishes game tools (gesture, move, powerup, idle) from general tools (code_interpreter, browser)
  - [ ] 1.3 Define scoring rubric: 1.0 = only game tools for game requests, 0.5 = game tool used but also invoked general tool unnecessarily, 0.0 = no game tool called for game request
  - [ ] 1.4 Call `boto3.client('bedrock-agentcore-control').create_evaluator()` with prompt template and scoring schema
  - [ ] 1.5 Save evaluator ID to `infra/evaluations/.state`
- [ ] Task 2: Update eval runner to use custom evaluator (AC: 4)
  - [ ] 2.1 In `run_eval.py`, read custom evaluator ID from `.state` file
  - [ ] 2.2 Append custom evaluator ID to the evaluator_ids list
- [ ] Task 3: Update teardown (AC: 1)
  - [ ] 3.1 Update `infra/evaluations/teardown.ps1` to delete the custom evaluator using saved ID

**Dev Notes:**
- Custom evaluator uses LLM-as-a-Judge — the prompt template tells the judge LLM how to score
- The evaluator model can be a Bedrock model (e.g., Claude Sonnet) — it's separate from the agent being evaluated
- Evaluator ARN format: `arn:aws:bedrock-agentcore:<region>:<account>:evaluator/<evaluator-id>`

---

### Story v3-2.2: Pre-Demo Smoke Test

As a presenter,
I want a single PowerShell command that runs a quick eval and tells me pass/fail,
so that I can validate the agent works correctly 30 minutes before going on stage.

**Acceptance Criteria:**

**Given** the smoke test script exists at `infra/evaluations/smoke_test.ps1`
**When** invoked with `.\smoke_test.ps1`
**Then** it activates the infra venv, runs `python run_eval.py --smoke`, and parses the output

**Given** all scenario scores for ToolSelectionAccuracy are >= 0.8
**When** the smoke test completes
**Then** the script prints a GREEN "[PASS] All tools firing correctly" message

**Given** any scenario score for ToolSelectionAccuracy is < 0.8
**When** the smoke test completes
**Then** the script prints a RED "[FAIL] Tool selection issues detected" message
**And** lists the failing scenarios

**Given** the smoke test runs in smoke mode
**When** timing the full run
**Then** it completes in under 8 minutes (4 scenarios + 180s telemetry delay + eval time)

**Tasks / Subtasks:**

- [ ] Task 1: Create smoke test script (AC: 1, 2, 3, 4)
  - [ ] 1.1 Create `infra/evaluations/smoke_test.ps1`
  - [ ] 1.2 Dot-source `common.ps1`, call `Ensure-Venv`
  - [ ] 1.3 Run `python run_eval.py --smoke --output results-smoke.json`
  - [ ] 1.4 Parse `results-smoke.json` for ToolSelectionAccuracy scores
  - [ ] 1.5 Print pass/fail summary with color-coded output
  - [ ] 1.6 Exit with code 0 (pass) or 1 (fail)

**Dev Notes:**
- The `--smoke` flag in `run_eval.py` already filters to single-tool scenarios (from Story v3-1.3)
- Threshold of 0.8 is a starting point — tune based on actual score distributions
- The 180s telemetry delay is the floor; total time depends on agent response latency

---

### Story v3-2.3: Online Evaluation Enhancement

As a presenter,
I want the online evaluation configuration updated to include ToolSelectionAccuracy and my custom evaluator,
so that I can optionally monitor live audience interactions during the conference.

**Acceptance Criteria:**

**Given** `infra/evaluations/setup.ps1` is updated
**When** run after custom evaluator creation
**Then** the online evaluation includes: `Builtin.GoalSuccessRate`, `Builtin.Helpfulness`, `Builtin.ToolSelectionAccuracy`, and the custom evaluator ID

**Given** the online evaluation is active
**When** an audience member sends a command in the World scene
**Then** the interaction is sampled (100% rate) and scored by all configured evaluators

**Given** the presenter opens CloudWatch
**When** navigating to the GenAI Observability dashboard
**Then** aggregated evaluation scores are visible for the active session

**Tasks / Subtasks:**

- [ ] Task 1: Update setup script (AC: 1)
  - [ ] 1.1 Read custom evaluator ID from `infra/evaluations/.state`
  - [ ] 1.2 Add `--evaluator "Builtin.ToolSelectionAccuracy"` to the `agentcore eval online create` command
  - [ ] 1.3 Add `--evaluator "<custom-evaluator-id>"` to the command
- [ ] Task 2: Verify online evaluation (AC: 2, 3)
  - [ ] 2.1 Run updated `setup.ps1`
  - [ ] 2.2 Send a few commands and verify scores appear in CloudWatch
  - [ ] 2.3 Confirm all 4 evaluators produce results

**Dev Notes:**
- This story depends on v3-2.1 (custom evaluator must exist first)
- The existing `setup.ps1` uses the AgentCore CLI (`agentcore eval online create`) — extend the same pattern
- Sampling rate 1.0 means every interaction is evaluated; reduce to 0.5 or lower if cost is a concern

---

## Dependency Graph

```
v3-1.1 (Observability Verification)
  ↓
v3-1.2 (Test Dataset)         ← can run in parallel with v3-1.1
  ↓
v3-1.3 (Eval Runner Script)   ← depends on v3-1.1 and v3-1.2
  ↓
v3-2.1 (Custom Evaluator)     ← depends on v3-1.3 (integrates into runner)
  ↓
v3-2.2 (Smoke Test)           ← depends on v3-1.3 (wraps runner)
  ↓
v3-2.3 (Online Eval Update)   ← depends on v3-2.1 (needs custom evaluator ID)
```

## Risk Log

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Transaction Search not enabled → no spans | Medium | Blocker | Verify in v3-1.1 before writing any eval code |
| 180s telemetry delay makes iteration slow | High | Slows dev | Use `--smoke` mode with fewer scenarios during dev |
| Custom evaluator prompt needs tuning | Medium | Low quality scores | Start with simple rubric, iterate after first results |
| Agent non-determinism causes flaky eval scores | High | False failures | Use 0.8 threshold (not 1.0), run multiple times |
| AgentCore Evals SDK API changes (preview) | Low | Rework | Pin `bedrock-agentcore` version in venv |
