---
name: principle-attack-the-premise
description: Test a premise shared by competing designs or by fixes that keep missing the same behavioral guarantee.
disable-model-invocation: true
---

# Attack the Premise

1. State the assumption all proposals need. For repeated failures, include both the same failing test and new counterexamples to the same guarantee.
2. Check where the assumption came from. Preserve explicit requirements. For an implementation choice, construct an alternative without it.
3. Predict an observable difference and run the smallest check that distinguishes the alternatives. Keep the premise if the evidence requires it. Otherwise revise the design or state what remains unknown.

If every proposal adds a key, try changing the scope of an existing key. A test showing that the new key works cannot establish that it is necessary.

If changing notification order breaks each successive fix, check which actor knows the actual state. Reorder notifications around the transition and compare the effects on that actor.
