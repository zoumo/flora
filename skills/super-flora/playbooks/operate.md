# Operate a system

1. Confirm the environment, resource, and permitted actions. Read the current state. For a status query or an already satisfied request, report evidence and stop.
2. If a prior outcome is unknown, check retry safety with `principle-make-operations-idempotent`. If writes could collide, use `principle-separate-before-serializing-shared-state` to isolate them where possible.
3. Apply the change and read back the target state.
4. When asked to monitor, continue until the target holds. Recover within your authority and resume monitoring. If blocked, report the cause and current state.
