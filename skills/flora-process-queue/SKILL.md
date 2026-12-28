---
name: flora-process-queue
description: Before running builds, tests, verification, or benchmarks, decide whether to run directly or queue by resource cost, then check the actual exit result.
---

# Process queue

## Assess cost

Read the project's cost definitions and commands first. Reuse valid evidence that covers the current revision, inputs, environment, and assertions. Honor required runs and execute commands only for remaining gaps.

Estimate cost from the scope of this run and its CPU, memory, I/O, and process concurrency. Account for cold-cache builds, fixtures, services, internal parallelism, and repetitions. Do not classify by duration or test level alone.

| Cost | Actual load | Execution |
| --- | --- | --- |
| Light | Low resource use, such as one test with warm caches or one interaction with an existing preview | Run directly |
| Medium | Noticeable but bounded resource use, such as a single-module integration test or a focused race-detector run | Use the medium queue |
| Heavy | Broad scope or high peak resource use, such as a full race-detector suite, large-scale verification, multi-process E2E, or a large build | Use the heavy queue |

If the project labels a command `Medium to Heavy`, choose the queue based on actual load. Even a focused test can be Heavy with a cold build, costly fixtures, or high concurrency.

## Choose an execution environment

- Locally, default to the native Pueue CLI if configured. Use `pueue group` to check the service and target queue. The execution host manages queue names, limits, and isolation. Do not create queues, change concurrency, or bypass the queue to start immediately.
- In CI, on a remote runner, or with another scheduler, follow the rules of the execution environment. Do not submit those commands to local Pueue.
- If no queue is available and none is required, narrow the scope or limit concurrency as the project and environment allow before running directly. If a direct run would be unsafe, report the gap. If the user or project requires a queue and the service is unavailable or the target queue is missing, report the blocker instead of running directly.

## Submit and verify

Queue only at the outermost level. Do not enqueue commands already started by a scheduler or their child processes. Keep the original project command, submit it from the target working directory (or specify it with `-w`), and check that the task has the required environment. Pass the entire command as one shell argument, preserving pipes, redirections, variable expansion, and inner quoting. Do not put credentials in the queued command.

For example, if the host's medium queue is named `medium`, set a unique `run_label` for this run:

```sh
pueue add -p -g medium -l "$run_label" -- 'original project command'
```

Record the returned task ID and label. Successful submission means only that the task was queued. Wait with `pueue wait <ID>`, then use `pueue log <ID>` to confirm the result, exit code, and whether the required checks actually ran. The task can fail even when `wait` returns 0.

Task IDs can be reused. After an interruption, uncertain submission, or failed wait, use `pueue status` to confirm ownership by label, working directory, and command before inspecting your task's state and logs. Verify that the original task is no longer waiting or running, diagnose the cause, and clean up leftovers before retrying with the original scheduling policy. To cancel, remove your queued task by its verified ID. If it is running, stop it by ID first and then verify its state. Do not act on other people's tasks or entire queues.
