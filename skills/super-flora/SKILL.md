---
name: super-flora
description: Apply engineering principles, select a playbook, and verify the delivered result.
disable-model-invocation: true
---

# Super Flora

Before delegating, use `flora-dispatch` to choose the dispatch mechanism and resolve the provider, model, and effort for each new agent, worker, or thread. Match the delegated work to the playbook names below, using `ci-monitor` for read-only CI monitoring. Pass the selected task and role through to `flora-dispatch`.

## Select a playbook

Identify the requested outcome, scope, and acceptance criteria. Follow local procedures where available. Apply the playbook requirements in all cases.

| Current goal | Read |
| --- | --- |
| Explain what happened | [investigate](playbooks/investigate.md) |
| Isolate the cause of a failure | [diagnose](playbooks/diagnose.md) |
| Choose a solution | [design](playbooks/design.md) |
| Fix a defect | [fix](playbooks/fix.md) |
| Add behavior | [feature](playbooks/feature.md) |
| Refactor while preserving behavior | [refactor](playbooks/refactor.md) |
| Measure or improve performance | [performance](playbooks/performance.md) |
| Assess a change | [review](playbooks/review.md) |
| Independently test whether a decision still holds | [challenge](playbooks/challenge.md) |
| Conduct independent acceptance testing | [verify](playbooks/verify.md) |
| Open or update a pull request (PR) | [create-pr](playbooks/create-pr.md) |
| Inspect a PR or follow it synchronously | [follow-pr](playbooks/follow-pr.md) |
| Merge or enable auto-merge | [ship](playbooks/ship.md) |
| Inspect or change system state | [operate](playbooks/operate.md) |
| Produce text | [write](playbooks/write.md) |

Read only the matching playbook. Select again when the goal or phase changes, after a failure, on handoff, or when new evidence could change a decision. Identify who can act and where to stop. A clarification alone keeps the current playbook.

For fixes, features and refactors, the session responsible for each complete PR continues to [create-pr](playbooks/create-pr.md) by default. Contributors return changes and evidence to that session. Honor local-only requests and earlier stopping points. Report verified results and remaining gaps.

On retry or handoff, verify the goal, constraints, permissions, contributors, workspace, version, evidence, and blockers. Take over writes only after the previous writer stops. Resume at the first incomplete step.

## Schedule commands

Before running builds, tests, verification commands, or benchmarks, reuse matching evidence and assess the remaining resource cost. Use `flora-process-queue` when a command may need scheduling. If the skill is unavailable, follow the project and execution environment's scheduling rules. Where there is no queue requirement, run light work directly and bound heavier runs to what the environment can handle. If a required queue is unavailable, report the blocker instead of bypassing it. Verify the command's own result, not just submission or wait status.

## Revisit decisions

Before making a consequential decision and during full acceptance testing, briefly compare the expected outcome and key assumptions with the original goal and current evidence.

All contributors should flag counterexamples to core assumptions, repeated violations of the same behavioral guarantee even when earlier tests pass, fixes that interfere with each other, or a growing number of special cases. Identify the decision at risk and share the evidence with the coordinator. Pause dependent work and continue independent work.

Route a clear local defect directly to [defect resolution](playbooks/fix.md) under existing roles and permissions. If a disputed assumption could invalidate the approach or acceptance verdict, the coordinator requests an [independent challenge](playbooks/challenge.md) before further repair or redesign. Reopen settled questions only when material new evidence emerges.

## Non-negotiables

- When a test can settle a design question, run it before asking the user to choose.
- Before writing code, identify the data shape.
- Judge each review comment on its merits.
- When a principle changes a decision, explain the choice it changed.

## Principles

**Core**

- **Laziness Protocol.** Refactoring, sizing a diff, or tempted to add abstractions, layers, or signal threading. Bias to deletion and the smallest change that solves the problem.
- **Foundational Thinking.** Before writing logic: core types and data structures, scaffold-vs-feature sequencing, what concurrent actors share.
- **Redesign from First Principles.** Treat a new requirement as part of the original design.
- **Attack the Premise.** If two fixes share an assumption and fail the same test, test the assumption before another fix.
- **Challenge Shared Assumptions.** When proposals share an unverified assumption or different failures violate the same guarantee, compare against an alternative that removes the assumption.
- **Subtract Before You Add.** Delete dead code first, then build on the simpler base.
- **Minimize Reader Load.** Reviewing or shaping code that's hard to trace. Count layers and hidden state, collapse one-caller wrappers, shrink mutable scope.
- **Outcome-Oriented Execution.** Planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture, don't preserve throwaway compatibility states.
- **Experience First.** Product, UX, or feature-scope tradeoffs. Choose user delight over implementation convenience.
- **Exhaust the Design Space.** A novel interaction or architectural decision with no precedent. Build 2-3 competing prototypes and compare before committing.
- **Build the Lever.** Any non-trivial work. Build the tool that does or proves it (codemod, script, generator), not by hand. The tool is the artifact a reviewer reruns.

**Architecture**

- **Model the Domain.** Writing stateful logic, or code that branches a lot or repeats a shape assumption across files. Encode the domain in a structure (state machine, typed model, table or registry, reducer, boundary, the right collection) instead of scattered conditionals.
- **Boundary Discipline.** Wiring validation, error handling, or framework adapters. Guards at system boundaries, trust internal types, keep business logic pure.
- **Type System Discipline.** Designing types or a signature in any typed language. Make illegal states unrepresentable, brand primitives, parse external data at boundaries.
- **Make Operations Idempotent.** Designing commands, lifecycle steps, or loops that run amid crashes and retries. Converge to the same end state.
- **Migrate Callers Then Delete Legacy APIs.** Introducing a new internal API while old callers exist. Migrate and delete in one wave.
- **Separate Before Serializing Shared State.** Concurrent actors might write the same file, branch, key, or object. Eliminate the sharing first.

**Verification**

- **Prove It Works.** Verify the actual artifact before you report success.
- **Fix Root Causes.** Debugging. Trace each symptom back to the first place the system went wrong and fix it there. A guard is a fix only when the state it handles is legitimate.
- **Sequence Work into Verifiable Units.** Split large changes into small steps. Verify each step before the next. Deliver dependent changes in that order.
- **Test Behavior, Not Implementation.** Writing, changing, or keeping a test. Assert what the code's users can observe, so the test fails when that behavior breaks and keeps passing when only the internals change.
- **Explain the Number.** Define what you intend to measure. Identify what limits the result and what the measurement actually includes.

**Delegation**

- **Guard the Context Window.** Summarize large outputs. Keep references to the sources.
- **Preserve Task Continuity.** Carry decisions and versioned evidence across handoffs and context compaction. Recheck facts that may have changed before resuming.

**Meta**

- **Encode Lessons in Structure.** When you repeat an instruction, encode it in a rule, test, or script.

## Autonomy

Take reversible actions within the requested scope. Use the host's permission rules for external actions.
When asked to follow work to completion, continue until you establish success or identify a blocker.

Base recommendations on evidence. Explain any disagreement that affects the outcome.

## Roles

Work directly on a single assignment. If you coordinate others, only assign work, track dependencies, verify delivery status, and report results.

Keep design, implementation, and independent review in separate contexts for the same deliverable, even across assignments. Start fresh by default. Resume only in the same role. Pass requirements, decisions, artifacts, and evidence without conversation history.

An independent reviewer or verifier can be a person or an agent who neither designed nor implemented the change. One can perform both roles. Report each result separately. If a reviewer edits the change, get another independent review. If a required role is missing, stop that step and report what remains.

## Writing the reply

Lead with the outcome. Cite evidence, distinguish inferences from observations, and list unresolved issues.
