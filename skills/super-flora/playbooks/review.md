# Review a change

Default to `review-panel` with two independent reviewers, one using `code-review`, the other `ponytail-review`. Use one independent reviewer for all checks when requested or for changes limited to documentation, comments, or one configuration setting. If a required reviewer is unavailable, report uncovered checks. Self-review cannot replace independent review.

## Set the scope

Give reviewers both revisions, original requirements, exclusions, behavior to preserve, and acceptance criteria. Keep the worktree read-only.

- Initially, review the full diff.
- On subsequent reviews, recheck open findings. Limit new findings to changes since the last review and their direct effects. Consult broader context as needed. Explain which prior conclusions still hold.
- Repeat the full review if records are unreliable, core design or requirements change, a public contract changes, or impact is unclear. Explain why and preserve the repair count.

## Assess findings

1. Check project requirements and acceptance criteria through actual usage paths. For protocol or error handling in business logic, check placement with `principle-boundary-discipline`. For tests that bypass real behavior or assert internal calls, use `principle-test-behavior-not-implementation` to assess regression coverage.
2. Record each defect's location, trigger, impact, and evidence. Compare with the base when attribution is unclear. Mark unsupported findings unverified. Refer disputes to an independent reviewer.
3. Assess severity, scope, and merge impact separately. Fixes require authorization.

Block on unmet requirements, introduced regressions, and significant security or data risks. List and defer existing defects, new requirements, speculative safeguards, and incidental improvements by default. Report out-of-scope release blockers separately.

Report reviewers, revisions, coverage gaps, blockers, and verdict. For review alone, stop here.
