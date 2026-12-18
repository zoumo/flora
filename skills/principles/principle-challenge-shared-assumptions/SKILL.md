---
name: principle-challenge-shared-assumptions
description: Test an assumption shared by competing proposals or by successive fixes that violate the same guarantee in different ways.
disable-model-invocation: true
---

# Challenge Shared Assumptions

1. State the required behavior and the assumption shared by every proposal. For successive fixes, group counterexamples by the guarantee they violate, even if each fails a different test.
2. Trace the assumption to its source. Preserve explicit requirements. For an implementation choice, construct an alternative that removes the assumption while meeting the same constraints.
3. Predict where the alternatives would produce different observable results. Run the smallest comparison that distinguishes them. Record whether the assumption is necessary, contradicted, or still unresolved.

If every proposal adds an identifier, test whether changing the uniqueness scope of an existing identifier would suffice. A passing test for the new identifier establishes feasibility only.

If each change to notification order exposes a different stale read, identify which actor owns the state transition. Vary notification timing around that transition and compare what readers observe.
