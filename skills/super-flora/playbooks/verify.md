# Verify acceptance independently

## Requester

Give an independent verifier the revision, original criteria, required user journeys, project instructions, existing evidence and assigned checks. Collect the verdict even when developer tests and CI pass. If no independent verifier is available, record `BLOCKED` and stop.

## Verifier

Keep the deliverable read-only.

1. Map each criterion to evidence. Check revisions, inputs, environment, assertions and skips. Reuse valid results, report failures and mark checks already assigned elsewhere or running as pending with their owner or job link.
2. Personally exercise the required user journeys through real entry points using the project's verification guide or skill. For PRs, compare base and candidate behavior. For UI changes, interact with the candidate preview or application. Capture observations and supporting traces.
3. Fill unassigned regression gaps with focused checks. Explain the uncovered risk before expanding coverage. Follow project and environment policies for costly runs. For repeated scenarios, use `principle-build-the-lever` to keep a reusable probe outside the deliverable.
4. Compare expected and actual results per criterion. If evidence covers only test doubles, intermediate artifacts, or other versions, use `principle-prove-it-works` on the deliverable.

## Return the verdict

Return your scoped verdict and external pending checks without waiting for CI. Record your identity, tested revisions, evidence and gaps per criterion. Include commands and output or an interaction record. Save it where the project requires and return the location.

- `PASS` means every check in your scope passed.
- `PASS+NOTES` means every check in your scope passed with nonblocking observations.
- `FAIL` means a criterion in your scope failed. Identify the scenario.
- `BLOCKED` means a required check in your scope could not be completed and no failure was observed. List missing evidence or prerequisites.
