# Verify acceptance independently

## Requester

Give an independent verifier the exact revision, original criteria, project instructions, evidence, and deferred scenarios. Collect the verdict even when developer tests and CI pass. If no independent verifier is available, record `BLOCKED` and stop.

## Verifier

Keep the deliverable read-only.

1. Choose the environment, commands, and entry point from the project's verification guide or skill. Otherwise follow actual usage. For repeated scenarios, use `principle-build-the-lever` to keep a reusable probe outside the deliverable.
2. Personally exercise each acceptance scenario through the real entry point. For PRs, compare the base and proposed revisions. For UI changes, interact with a matching preview or application. Start one if needed. Use screenshots and traces as supporting evidence.
3. For broader regression checks, wait for matching runs or reuse results. Check the revision, inputs, environment, assertions, outcomes, and skipped or filtered cases. Run missing, affected, and mandatory checks. If impact is unclear, run the full relevant suite.
4. Compare expected and actual results per criterion. If evidence covers only test doubles, intermediate artifacts, or other versions, use `principle-prove-it-works` on the deliverable.

## Return the verdict

Record your identity, tested revisions, coverage gaps, and each criterion's result and evidence location. Include commands and output or an interaction record. If the project specifies where to save the record, save it there and return the location.

- `PASS` means all criteria passed.
- `PASS+NOTES` means all criteria passed with nonblocking observations.
- `FAIL` means a criterion failed. Identify the scenario.
- `BLOCKED` means no observed failure, but missing inputs, environment, or evidence prevent a verdict. List unverified items.
