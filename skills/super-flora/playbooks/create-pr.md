# Create or update a pull request

Contributors return changes and evidence to the PR owner. For local-only work, stop before publishing.

1. Confirm the repository, base, and source branch. Apply [Ready for PR](../references/ready-for-pr.md) before choosing checks. Reuse evidence and fill gaps. If blocked, report unmet requirements and verified local results.
2. Commit related changes and tests together per repository conventions. Exclude unrelated work, including staged changes. Check the full diff against the base and confirm readiness for this revision.
3. Within host permissions, push and update the matching PR. Preserve its status unless the user requests a change. For new PRs, select **Ready for review** unless the user or repository requires a draft.
4. Document results and where pending checks will run. Verify the remote URL, base branch, both SHAs, and draft status. Report mismatches before proceeding.

Include PR details, original criteria, evidence, deferred checks, and repair history in the handoff. If the host owns follow-up or the user requested publication only, return the handoff and stop. Otherwise continue to [follow-pr](follow-pr.md), including for drafts.
