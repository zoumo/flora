# Pull Requests (PRs)

Confirm the target repository, base branch, and revision to submit. Follow the scope of the request.

- For a status inquiry, retrieve the current revision, checks, approvals, and unresolved review comments. Report the status and stop.
- When opening or updating a PR, follow [Submission](#submission).
- If the user asks you to track a PR until it is ready to merge, also track acceptance testing and approvals against the [merge requirements](ship.md). Merge only with user authorization.

## Submission

Submit only the complete deliverable. For a subtask, return the verified changes to the coordinating session. Respect local-only requests and host permissions. If publication is blocked, report the specific blocker and the verified local state.

1. Check the diff and verification results. Group the task's changes into cohesive commits using the repository's conventions. Keep related implementation and tests together. A single commit is enough for one logical change. Leave unrelated edits and existing staged work outside the submission.
2. Check the full branch diff against the target base. Push the verified branch and update a matching open PR if one exists. Preserve its draft or ready status unless the user requests a change.
3. If there is no matching PR, open one **ready for review** by default. Create a draft when the user requests one or the repository requires it.
4. Retrieve the PR URL, base branch, base SHA, head SHA, and draft status. Verify the submitted revision and status. Continue with follow-up, including for drafts. Honor explicit instructions to skip a step or stop early.

## Follow-up

For each PR, the session that submitted it tracks CI and independent review in parallel. If one is blocked, continue the other.

- **Continuous integration (CI).** Monitor checks for the current head until all have finished. Keep polling while checks are queued or running, or while expected checks have yet to appear. Inspect failure logs and determine why any checks were canceled, skipped, or never triggered. If you confirm that the project has no CI configured, record CI as not applicable.
- **Independent review.** After the initial submission, follow the [review process](review.md) for the full diff between the remote base and head. This review is required even if the change underwent pre-submission review, individual subtasks were reviewed, or independent acceptance testing is complete. Use incremental review by default for subsequent revisions.

Before concluding, retrieve both SHAs again. If either has changed, check CI and review coverage for the current revision. Assess how base changes affect the integrated result under the [merge requirements](ship.md). A SHA change alone does not require a full review. All project checks and approvals required for the change still apply.

### Delegating CI monitoring

The submitting session may delegate read-only CI monitoring to an agent using a lower-cost model. Provide the PR URL, head SHA, and expected checks if known. If delegation is unavailable or the agent stops early, resume monitoring directly.

Have the agent report failures or blockers promptly with the head SHA, check name, run link, and relevant log evidence. Continue tracking the remaining checks and report the final results. If the head changes, notify the submitting session and track the new head separately. The submitting session remains responsible for verifying coverage, deciding on repairs, and reporting the outcome.

## Limits on Automated Repairs

1. Consolidate CI, review, and acceptance findings by root cause. Use the [review process](review.md) to determine which findings fall within the deliverable's scope and which block the merge. Schedule automated repairs only for confirmed, in-scope blockers that you are authorized to fix. List other findings separately without automatically creating repair tickets or assigning implementation work.
2. After the initial full review, allow at most two automated repair rounds per deliverable by default. In each round, [fix](fix.md) known blockers together, verify the changes, update the PR, and request another review. Limit the second round to remaining blockers and regressions introduced by the fixes. Record the rounds used, revisions reviewed, and open findings. Carry the count across repositories, thread changes, repeat pushes, and repeated full reviews.
3. Reassess scope before adding repair tickets if the cumulative number of repair tickets would exceed the original planned ticket count. Reassess the design before introducing an unplanned public abstraction, protocol, or state machine. Prefer simplifying the implementation within the original scope. Never relax acceptance criteria unilaterally.
4. If blockers remain after two rounds or the scope of delivery must change, stop automated edits and report the remaining risks and evidence. Present options for simplification, redesign, or approval of a scope expansion. Wait for the user's decision. Exhausting the repair budget never clears a blocker.

Once CI and independent review have each reached a conclusion or identified a specific blocker, report each PR's URL, revision, CI results, independent review verdict, and open findings. Opening or tracking a PR confers no merge authorization.
