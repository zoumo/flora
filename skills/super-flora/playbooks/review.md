# Review a change

Use one independent reviewer by default. If already assigned as reviewer, perform the review directly. Otherwise, use `flora-dispatch` with task `review` and role `review.independent`. If unavailable, report the gap and stop.

## Set the scope

Pin the base and target commits. Provide a read-only checkout at the target. For uncommitted changes, commit the requested snapshot in a temporary repository. Preserve the user's workspace.

Pass the repository path, revisions, original requirements, exclusions, behavior to preserve, and acceptance criteria.

- Initially, review the full diff.
- For follow-ups, send the last reviewed revision and open findings. Recheck those findings and review the new diff and its direct effects. Explain which previous conclusions still hold.
- Repeat the full review if records are unreliable, core design or requirements change, a public contract changes, or impact is unclear. Explain why and preserve the repair count.

## Run the review

Have the reviewer run `flora-review` for Spec, Standards, and Quality in one context.

- If business logic handles protocols or errors directly, check placement with `principle-boundary-discipline`.
- If tests bypass real behavior, assess coverage with `principle-test-behavior-not-implementation`.

Request another independent reviewer only for disputed findings or on explicit request. Return the consolidated verdict and coverage gaps. For review alone, stop here.
