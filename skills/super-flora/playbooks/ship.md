# Merge a pull request

Process PRs individually after their dependencies merge. For published dependencies, use `principle-sequence-verifiable-units` to confirm the exact version consumed is available and verified.

## Ready for Merge

1. Record the base branch, both SHAs, and original criteria. Check [Ready for Merge](../references/ready-for-merge.md). Arrange missing [reviews](review.md), [acceptance tests](verify.md), and project checks in parallel where possible.
2. If revisions, requirements, or environments change, reassess review and acceptance. For changed commits, compare patches with `git patch-id`. Assess base changes separately against the integrated result.
3. Record the current revision and reasons for reusing evidence. Follow pending work and assign uncovered requirements. Explain any need for broader checks. Return blockers and failing scenarios to the implementer.

For readiness alone, report the verdict and stop.

## Merge with user authorization

1. Immediately before merging or enabling auto-merge, refresh the base branch and both SHAs. Reassess any change. Proceed only with user authorization and all prerequisites met.
2. Merge or enable auto-merge per project conventions. Read back the status and base branch. While queued, track revisions and checks until merged or blocked.
3. Report each PR's revisions, review and acceptance verdicts, merge outcome, and unmet requirements.
