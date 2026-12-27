# Ready for Merge

Read the repository's merge requirements in its agent instructions, harness or development guide. Identify applicable checks, triggers, approvals and evidence locations. Check actual CI runs against the workflow for the final integrated revision, including skipped and filtered cases.

The submitting session must confirm:

- All required checks and approvals are satisfied. Every deferred scenario has a result.
- Independent review has no unresolved blockers.
- Independent acceptance covers the original criteria and returned PASS or PASS+NOTES.

Wait for matching work in progress. Reuse evidence when the revision, inputs, environment, assertions and actual outcome still cover the requirement. Honor mandatory reruns. Run uncovered checks in an appropriate environment, including locally when CI is absent. Missing required evidence blocks merge.
