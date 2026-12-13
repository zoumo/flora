---
name: principle-boundary-discipline
description: Place validation, protocol translation and error handling at the boundaries that own them.
disable-model-invocation: true
---

# Boundary Discipline

1. Trace where external data enters, where its meaning becomes known and where effects leave the system.
2. Validate and translate at that boundary. Give internal logic values it can trust. Keep protocol details and framework exceptions in the adapter.
3. Check one malformed input, one valid input and one ambiguous failure. Preserve uncertainty when the boundary cannot determine the outcome.

An adapter that knows whether a request was sent can expose that evidence. A downstream caller should not have to infer it from a provider's error text.
