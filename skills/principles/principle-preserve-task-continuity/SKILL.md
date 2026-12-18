---
name: principle-preserve-task-continuity
description: Preserve decisions and recover verifiable evidence when work resumes after a handoff, interruption, or context compaction.
disable-model-invocation: true
---

# Preserve Task Continuity

1. Before handing off or condensing a task, record the goal, constraints, authorization, decisions and their rationale, open questions, and first incomplete step. Distinguish verified results from working assumptions.
2. Tie each consequential result to its artifact version and a source location or command that recovers the evidence. Reuse instructions still available in context.
3. On resumption, recover missing evidence and check which facts may have changed. Revalidate affected conclusions before relying on them. Resume at the first step whose result is missing or invalid.

For a test run with thousands of passes and one failure, keep the revision, counts, failing case, first relevant error, and rerun command. If the revision changes, check whether the failure still reproduces.
