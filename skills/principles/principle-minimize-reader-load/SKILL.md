---
name: principle-minimize-reader-load
description: Simplify a path whose behavior is hard to trace across layers and hidden state.
disable-model-invocation: true
---

# Minimize Reader Load

1. Trace one call from input to effect. Count the layers, mutable values and distant definitions a reader needs to explain the outcome.
2. Inline pass-through wrappers with one caller when they carry no contract. Move mutations closer to their owner and narrow their lifetime.
3. Trace the success and failure paths again. Keep an abstraction when its name and contract let a reader skip its internals.

A wrapper that owns rollback or converts an external failure into a domain result may be useful even with one caller.
