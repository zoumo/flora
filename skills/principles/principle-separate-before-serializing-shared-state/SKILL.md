---
name: principle-separate-before-serializing-shared-state
description: Isolate concurrent writers before introducing locks, queues or shared transactions.
disable-model-invocation: true
---

# Separate Before Serializing Shared State

1. Name the writers, the exact resource they can overwrite and the invariant that must hold across writes.
2. Give independent work its own key, directory, branch or owner. Combine results at a defined publication point.
3. Serialize only the remaining shared decision. Force two writers to overlap and verify that neither loses updates or consumes the other's partial output.

Separate build directories prevent intermediate collisions. Publishing both builds to the same destination still requires an explicit choice of which version wins.
