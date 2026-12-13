---
name: principle-outcome-oriented-execution
description: Keep a staged rewrite or migration aligned with its approved final architecture.
disable-model-invocation: true
---

# Outcome-Oriented Execution

1. Describe the final user path and the old responsibilities that should disappear. Record compatibility and rollback requirements that must survive.
2. For each phase, identify its observable result and the condition for retiring any temporary bridge. Avoid extensions to a bridge that the next phase removes.
3. Check the final path from the real entry point. Look for old routes still reachable through defaults, background jobs, configuration or recovery.

If a bridge must remain for an external caller, report the dependency and the remaining migration work.
