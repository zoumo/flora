---
name: principle-test-behavior-not-implementation
description: Write regression tests that detect broken caller-visible behavior and tolerate internal refactoring.
disable-model-invocation: true
---

# Test Behavior, Not Implementation

1. State what a caller can observe for a given input, including errors and externally visible side effects.
2. Exercise that entry point. Control timing or failures at a dependency boundary while keeping the behavior under test on the real path.
3. Check that a broken version fails for the expected reason. Ask whether a different internal implementation with the same behavior would pass.

For a duplicate request, count effects at the receiver. Counting calls to a private helper can miss effects or fail after an equivalent refactor.
