---
name: principle-build-the-lever
description: Make nontrivial transformations or verification reproducible with a rerunnable tool.
disable-model-invocation: true
---

# Build the Lever

1. Identify the transformation or check a reviewer would otherwise need to repeat manually. Look for an existing command, fixture or generator first.
2. Give the tool explicit inputs and an observable success condition. Limit its writes to the intended outputs and make failures visible.
3. Exercise it on a representative input and a case it should reject. Leave the invocation and expected result with the artifact.

For a bulk migration, rerun the transformation on its own output. An unexpected second diff reveals work that has not converged.
