---
name: principle-model-the-domain
description: Replace repeated state decisions and scattered shape assumptions with a domain model.
disable-model-invocation: true
---

# Model the Domain

1. Collect the states, events and invariants implied by callers. Find branches in different files that answer the same question.
2. Give that decision one owner. Choose a representation that fits the operation, such as a transition table for legal moves, a registry for lookup or a reducer for event history.
3. Walk a normal sequence and a forbidden transition through the model. Check that every consumer gets a consistent answer.

If cancellation and cleanup can complete independently, represent both facts. A single `done` flag would lose the distinction.
