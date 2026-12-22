# Refactoring

Use `best-of-n` to compare candidate implementations only when the user explicitly requests it.

1. Specify the structural change and the behavior to preserve. For a phased migration, use `principle-outcome-oriented-execution` to identify the final entry point and the criteria for retiring transitional paths.
2. Record representative inputs, outputs, and side effects.
3. Refactor the implementation and check the final revision using the same inputs. Apply the principles relevant to the change.
   - If a legacy path appears obsolete, use `principle-subtract-before-you-add` to verify dependencies and remove obsolete parts first.
   - When replacing an internal API that still has callers, use `principle-migrate-callers-then-delete-legacy-apis` to migrate callers before removing the old API.
   - If the call chain is difficult to trace, use `principle-minimize-reader-load` to compare levels of indirection and implicit state before and after the change.
4. Report the structural changes and the results of the behavioral comparison.
5. Once the comparison confirms the required behavior, [submit the PR](pr.md#submission).
