# Ready for PR

Read the repository's pre-submission rules in its agent instructions, harness or development guide. Identify required checks, triggers, commands and evidence locations. Where guidance is missing, derive focused checks from the changed behavior and its callers.

Reuse results that cover the revision, inputs, environment and assertions. Inspect actual cases and skips. Track matching work already assigned or running. Only required pre-submission results must be in before publication.

Choose the smallest check that resolves each gap. Before expanding coverage, identify the remaining risk, check planned CI coverage and follow repository and environment policies for the expected cost. Honor mandatory reruns.

Before opening or updating a PR, use the implementer's evidence to confirm:

1. The scoped change and applicable regression tests are complete. Required pre-submission checks and focused checks for affected paths passed.
2. The changed behavior was exercised through its real entry point. Defer a core scenario only when it requires a PR-only environment and the project permits deferral. Record the expected outcome and where it will run.
3. Record the revision and evidence. For each deferred check, name its owner or CI job, expected result and evidence location. Resolve submission blockers before publishing.
