# Defect Resolution

1. Record the expected and actual outcomes in the original scenario.
2. If the root cause is unclear, [diagnose the failure](diagnose.md) before proceeding.
3. Prefer removing redundant logic or reusing an existing mechanism. If a fix requires repeated special cases, first check whether a design change could eliminate the entire class of defects. Obtain user confirmation before narrowing any behavioral guarantee.
4. Make the smallest authorized change that eliminates the root cause and add a regression check. If the same class of error requires repeated reminders, use `principle-encode-lessons-in-structure` to add a check at the earliest point where the error is detectable.
5. Rerun the original scenario, then verify the behavior that must be preserved.
6. For a verified standalone fix, [submit the PR](pr.md#submission). During PR follow-up, return the verified fix to the current repair round for a single combined update.

Provide before-and-after evidence from the same scenario. If reproduction is blocked, identify the missing inputs. If two attempts to fix the same root cause fail, stop applying patches and [revisit the design](design.md) to test the original assumptions. PR fixes are also subject to the [PR follow-up limits](pr.md).
