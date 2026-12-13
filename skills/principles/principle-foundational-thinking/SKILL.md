---
name: principle-foundational-thinking
description: Identify core data, ownership and build order before implementing a feature.
disable-model-invocation: true
---

# Foundational Thinking

1. Walk one real input through the system. Name each value's identity, lifetime and owner.
2. Mark the values that concurrent actors can see or change. Identify when updates become visible and who can declare completion.
3. Define the smallest types and operations that carry that input through a working path. Build shared infrastructure first only where the path depends on it.

Check a second input that differs in one important way, such as a retry after the original owner exits. Revise the data shape if it cannot distinguish the two outcomes.
