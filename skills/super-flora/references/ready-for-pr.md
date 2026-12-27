# Ready for PR

Read the repository's pre-submission rules in its agent instructions, harness or development guide. Identify required checks, triggers, commands and evidence locations. Where guidance is missing, derive focused checks from the changed behavior and its callers.

Before running a check, look for matching evidence. Wait for an active run or reuse a result if the revision, inputs, environment and assertions cover the change. Verify what actually ran, including skipped or filtered cases. Keep a link or reproducible record. Follow required reruns and repeat affected checks, expanding to the full relevant suite when impact is unclear.

Before opening or updating a PR, use the implementer's evidence to confirm:

1. The scoped change and applicable regression tests are complete. Required pre-submission checks and focused checks for affected paths passed.
2. The changed behavior was exercised through its real entry point. Defer a core scenario only when it requires a PR-only environment and the project permits deferral. Record the expected outcome and where it will run.
3. The revision, results and outstanding checks are documented, with no unresolved submission blockers. Leave broad regression suites to CI after confirming coverage in the workflow and its runs.
