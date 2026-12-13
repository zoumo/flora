---
name: principle-make-operations-idempotent
description: Design retryable commands, lifecycle steps and recovery loops that converge after interruption.
disable-model-invocation: true
---

# Make Operations Idempotent

1. Define what counts as the same operation, its scope and how long duplicates can arrive. Distinguish a retry from new work on the same object.
2. Identify what survives a crash before and after each effect. Use an atomic record, a destination that recognizes the operation, or reconciliation against authoritative state.
3. Replay a duplicate, a lost acknowledgement and a late retry after a newer update. Check the final state and count externally visible effects.

If an effect may already have happened and there is no way to reconcile it, surface the unknown result before retrying a non-repeatable action.
