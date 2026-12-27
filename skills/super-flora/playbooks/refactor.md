# Refactor code

1. Define the structural change and behavior to preserve. For phased migrations, use `principle-outcome-oriented-execution` to specify the final entry point and when to retire temporary paths.
2. Record representative inputs, outputs, and side effects. If the target structure is open, [choose a design](design.md).
3. Refactor with the applicable checks.
   - For potentially obsolete paths, use `principle-subtract-before-you-add`. Check dependencies, then remove unused paths first.
   - When replacing an internal API, use `principle-migrate-callers-then-delete-legacy-apis` to migrate callers before removal.
   - For complex call chains, use `principle-minimize-reader-load` to compare indirection and hidden state before and after.
4. Replay the inputs on the final revision. Report the structural changes and comparison results. Once behavior matches, [submit the PR](create-pr.md).
