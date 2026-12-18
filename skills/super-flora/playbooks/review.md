# Review

Use `review-panel` by default for code review. Assign two independent reviewers, one using `code-review` and the other using `ponytail-review`.

For changes confined to documentation, comments, or a single configuration setting, or when the user requests one reviewer, have one independent reviewer perform all applicable checks.
If a required reviewer is unavailable, report the outstanding review items. Self-review cannot satisfy the independent review requirement.

## Review Scope

Establish the base revision, revision under review, original requirements, non-goals, behavior to preserve, and acceptance criteria. Give all reviewers the scope for this round. Conduct the review in read-only mode.

- Cover the full diff in the initial review.
- Start each subsequent review from the last reviewed revision. Recheck every open finding and inspect the new diff and its direct effects. Consult the full context as needed, but keep the search for new issues within scope. Retain conclusions that still apply and document why they remain valid.
- Repeat the full review if reliable records of the previous review are unavailable, the core design or requirements change, a public contract changes, or the impact cannot be bounded. Explain why and carry forward the number of repair rounds used on the original task.

## Assessment and Reporting

1. Check the current review scope against the original acceptance criteria and project requirements.
2. Investigate potential issues along actual usage paths. When business logic interprets external protocols or errors directly, use `principle-boundary-discipline` to check where that responsibility belongs. When a test bypasses the actual path or asserts only internal calls, use `principle-test-behavior-not-implementation` to determine whether it can detect user-visible regressions.
3. For each defect, document its location, trigger, impact, and supporting evidence. Assess severity, scope, and merge-blocking status independently. Compare against the baseline if attribution is unclear. Mark findings as unverified when evidence is insufficient.
4. Have an independent reviewer investigate disputed findings. Record the reviewers, revisions, blockers, and gaps in coverage.

Violations of the original requirements, regressions introduced by the change, and significant security or data risks should block the merge. By default, list and defer pre-existing defects, new requirements, speculative safeguards, and incidental improvements. If an out-of-scope issue violates a release gate, report it as a blocker and handle it separately. Severity alone does not authorize a fix.

For a review-only request, stop after reporting the verdict.
