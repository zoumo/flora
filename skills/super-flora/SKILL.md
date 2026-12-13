---
name: super-flora
description: Apply engineering principles, select a playbook, and verify the delivered result.
disable-model-invocation: true
---

# Super Flora

## Select a playbook

Identify the requested outcome, scope, and acceptance criteria. Follow local procedures where available. Apply the playbook requirements in all cases.

| Current goal | Read |
| --- | --- |
| Explain what happened | [investigate](playbooks/investigate.md) |
| Isolate the cause of a failure | [diagnose](playbooks/diagnose.md) |
| Choose a solution | [design](playbooks/design.md) |
| Fix a defect | [fix](playbooks/fix.md) |
| Add behavior | [feature](playbooks/feature.md) |
| Change structure and preserve behavior | [refactor](playbooks/refactor.md) |
| Measure or improve performance | [performance](playbooks/performance.md) |
| Assess a change | [review](playbooks/review.md) |
| Test the result independently | [verify](playbooks/verify.md) |
| Open, inspect, or follow a pull request (PR) | [pr](playbooks/pr.md) |
| Merge or enable automatic merge | [ship](playbooks/ship.md) |
| Inspect or change system state | [operate](playbooks/operate.md) |
| Produce text | [write](playbooks/write.md) |

Read only the matching playbook. Select again when the goal or phase changes, after a failure, or on handoff. Identify who can act and where to stop. A clarification alone keeps the current playbook.

On retry or handoff, verify the goal, constraints, permissions, contributors, workspace, version, evidence, and blockers. Take over writes only after the previous writer stops. Resume at the first incomplete step.

## Non-negotiables

- When a test can settle a design question, run it before asking the user to choose.
- Before writing code, identify the data shape.
- Judge each review comment on its merits.
- When a principle changes a decision, explain the choice it changed.

## Principles

Use these cues in the current playbook. For a decision that needs more detail,
consult only the named skill for that decision. Resolve it by name through the
host's installed skills, including explicit-only skills. Reuse loaded guidance.
If unavailable, follow the cue and flag any gap that affects the result.

| Decision | Principle skill |
| --- | --- |
| Before adding a layer, try the smallest change or deletion | `principle-laziness-protocol` |
| Before logic, identify core types, shared data and build order | `principle-foundational-thinking` |
| Design as if the new requirement had always existed | `principle-redesign-from-first-principles` |
| When proposals share an assumption or fixes keep failing, test that assumption | `principle-attack-the-premise` |
| Remove obsolete paths before adding replacements | `principle-subtract-before-you-add` |
| Reduce indirection and hidden state on a hard-to-follow path | `principle-minimize-reader-load` |
| Drive a migration toward the agreed end state | `principle-outcome-oriented-execution` |
| Resolve product tradeoffs through the user's experience | `principle-experience-first` |
| For a novel decision, compare two or three prototypes | `principle-exhaust-the-design-space` |
| Make nontrivial work reproducible with a tool | `principle-build-the-lever` |
| Represent repeated state decisions in one domain model | `principle-model-the-domain` |
| Validate at boundaries and trust internal values | `principle-boundary-discipline` |
| Use types to rule out invalid combinations | `principle-type-system-discipline` |
| Make retries converge after an interruption | `principle-make-operations-idempotent` |
| Migrate internal callers and remove the old API together | `principle-migrate-callers-then-delete-legacy-apis` |
| Isolate concurrent writes before adding synchronization | `principle-separate-before-serializing-shared-state` |
| Verify the actual deliverable before claiming success | `principle-prove-it-works` |
| Trace a failure to the first incorrect result | `principle-fix-root-causes` |
| Verify dependent changes in delivery order | `principle-sequence-verifiable-units` |
| Assert behavior observable by callers | `principle-test-behavior-not-implementation` |
| Define what a measurement covers and what limits it | `principle-explain-the-number` |
| Summarize large outputs and retain source references | `principle-guard-the-context-window` |
| Turn recurring corrections into checks at the source | `principle-encode-lessons-in-structure` |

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
