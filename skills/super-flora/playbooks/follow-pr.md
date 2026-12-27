# Follow a pull request

Read the PR state, base and head SHAs, checks, approvals, and unresolved comments. For a status request, report these and stop.

## Track CI and review

Run both in parallel until each finishes or hits a specific blocker.

- Arrange an [independent review](review.md) against the original criteria. Require the full remote diff after publication, even after earlier reviews or acceptance. Reuse a matching post-publication review.
- Poll the current head for all expected CI checks. Investigate missing, skipped, or canceled checks. Mark CI inapplicable only if the project has none. Report failures promptly with the head SHA, check name, run link, and log evidence.

Track deferred checks to completion. Before acting or reporting, refresh both SHAs. If either changed, reassess CI, review coverage, and the integrated result.

## Limits on automated repairs

Group CI, review, and acceptance findings by cause. Automate only authorized fixes for confirmed, in-scope blockers. Report other findings separately.

After the initial full review, allow at most two rounds per deliverable by default. Track reviewed revisions, open findings, and rounds used across repositories, sessions, pushes, and repeat reviews.

Before adding tickets, reassess scope if total repair tickets would exceed the original ticket count. Revisit the design before adding an unplanned public abstraction, protocol, or state machine. Prefer simpler fixes within scope.

In each round, [fix](fix.md) known blockers together. Limit round two to remaining blockers and regressions from earlier fixes. Verify the fixes, [update the PR](create-pr.md) once, and follow the new head.

If scope must change or blockers remain at the limit, stop edits. Report risks, evidence, and options for simplification, redesign, or scope expansion. Keep blockers and acceptance criteria in force pending the user's decision.

## Report

Report the PR URL, revisions, CI results, review verdict, and open findings. For merge readiness, [check acceptance and approvals](ship.md). Merge only with user authorization.
