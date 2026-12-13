---
name: principle-fix-root-causes
description: Locate the first incorrect result and distinguish a root fix from a guard that hides a failure.
disable-model-invocation: true
---

# Fix Root Causes

1. Reproduce the original failure and identify the earliest point at which actual behavior diverges from the contract.
2. Check whether that state is valid. If so, handle it explicitly at the consumer. Otherwise fix the producer or transition that allowed it.
3. Rerun the original case and a neighboring valid case. For concurrent failures, vary the order of events around the first divergence.

If a read is allowed to lag a write, test the documented visibility signal. If immediate visibility is promised, adding a delay to the test would hide a defect.
