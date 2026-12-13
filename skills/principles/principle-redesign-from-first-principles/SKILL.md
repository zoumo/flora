---
name: principle-redesign-from-first-principles
description: Reconsider an existing design when a new requirement changes its original assumptions.
disable-model-invocation: true
---

# Redesign from First Principles

1. Describe the required outcomes without naming the existing components. Separate binding constraints, including compatibility promises, from historical choices.
2. Design the system as if all requirements had been known at the start. Assign each responsibility to the component that owns the necessary facts.
3. Compare that design with extending the current system on the same scenario. Account for migration, existing data and rollback before choosing how to get there.

If one layer already verifies recovery, identify a failure only a second check would catch before keeping duplicate state. A simpler target design alone does not authorize breaking compatibility.
