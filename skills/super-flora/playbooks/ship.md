# Merge

Process pull requests (PRs) individually in dependency order. Pause each dependent PR until its prerequisites have merged. If a downstream change depends on a published upstream artifact, use `principle-sequence-verifiable-units` to confirm that the exact version consumed downstream is available and has passed verification.

## Technical Prerequisites

Record the base branch, base commit, head commit, and original acceptance criteria. The following checks may run in parallel.

- Code changes have undergone [independent review](review.md) and have no unresolved blockers.
- [Independent acceptance testing](verify.md) of the final integrated revision returned `PASS` or `PASS+NOTES`.
- All required project checks have passed and all required approvals are in place.

If the revision, requirements, or environment change, reassess the review and acceptance evidence. When commits change, compare patches using `git patch-id` and separately assess how changes to the base affect the integrated result.
Run any missing checks and repeat affected checks. Repeat all checks if the impact is unclear. When reusing evidence, record the current revision and the rationale for reuse.

Send blockers and failing scenarios back to the implementer. For a readiness assessment alone, report the result and stop.

## Execution

1. Immediately before merging or enabling auto-merge, retrieve the base branch and both commit SHAs again. If any have changed, reassess the technical prerequisites.
2. Stop unless the user has authorized the merge and all technical prerequisites are met. Otherwise, merge or enable auto-merge according to project conventions.
3. Retrieve the merge status and base branch. While the PR is queued, track revisions and check results until the merge completes or a specific blocker emerges.

Report the revisions, review verdict, acceptance verdict, and merge outcome for each PR. If blocked, list the unmet requirements.
