# Independent Acceptance Testing

## Requester

1. Identify the exact revision under test and the original acceptance criteria.
2. Give the independent verifier the revision, acceptance criteria, and available verification instructions.
3. Collect the acceptance record. If no independent verifier is available, record `BLOCKED` and end acceptance testing.

## Verifier

Treat the artifact under test as read-only. Independent acceptance testing is required even when the implementer has tested the change and continuous integration (CI) results are available.

1. Follow project instructions to select the entry point, environment, and commands. If instructions are unavailable, derive the checks from actual usage. When repeated verification requires recreating the same scenario, use `principle-build-the-lever` to keep a reusable probe outside the artifact under test.
2. Run the acceptance scenarios through the actual entry point. For a pull request (PR), compare the base revision with the revision under test.
3. Compare expected and actual results for each criterion. If existing evidence covers only test doubles, intermediate artifacts, or other versions, use `principle-prove-it-works` to verify the actual deliverable. Identify any remaining gaps in coverage.
4. Return the acceptance record. If the project specifies a storage location, save the record there and include its location.

Include the verifier's identity, revision under test, and overall verdict in the acceptance record. Record the result and evidence location for each acceptance criterion. Include the base revision when comparing two revisions. Provide reproducible commands and their output or a record of interactions through the actual entry point.

- `PASS` — All acceptance criteria are met.
- `PASS+NOTES` — All acceptance criteria are met, with observations that do not affect acceptance.
- `FAIL` — At least one acceptance criterion is unmet. Record the failing scenario.
- `BLOCKED` — No failure was observed, but required inputs, an environment, or evidence are missing. Record the unverified items.
