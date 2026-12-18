# System Operations

1. Confirm the target environment, target resource, and authorized actions.
2. Inspect the current state. If the target state has already been reached, return the evidence immediately. If the outcome of a previous operation is unknown, use `principle-make-operations-idempotent` to determine whether retrying is safe before proceeding. If multiple actors could overwrite the same resource, use `principle-separate-before-serializing-shared-state` to check whether their writes can be isolated first.
3. Perform the necessary actions and read back the result from the target system.
4. If the user requests monitoring, keep checking until the system reaches the target state or a specific blocker emerges.

Handle failures encountered during monitoring within the scope of your authorization. After recovery, resume monitoring for the original target state. If recovery is impossible, report the blocker and current state.

For a one-time status query, stop after retrieving the current state.
