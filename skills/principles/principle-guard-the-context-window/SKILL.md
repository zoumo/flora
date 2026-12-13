---
name: principle-guard-the-context-window
description: Preserve the evidence and decisions needed to resume long tasks while limiting repeated context.
disable-model-invocation: true
---

# Guard the Context Window

1. Filter large outputs at the source. Keep the relevant result, version and a reference or command that can recover the evidence.
2. Carry forward the current goal, constraints, decisions, open questions and next incomplete step. Distinguish a verified result from a working assumption.
3. Reuse unchanged instructions while they remain available. After compaction or handoff, recover missing context and recheck facts that may have changed.

When a report contains thousands of passing cases and one failure, retain counts, the failing case, the first relevant error and a way to rerun it.
