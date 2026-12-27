# Codex App MCP Independent Thread Flow

When levels 1 (MASS Superagent) and 2 (Orca) do not apply, use this flow to create and track an independent Codex thread. Pass `model` and `effort` (mapped to `thinking`) resolved for client `codex` per [models](models.md); omit `thinking` when reasoning effort is unset.

1. Check whether `mcp__codex_app__create_thread` is available. Use `tool_search` if it is not yet loaded.
   If the tool is unavailable, fails, or explicitly refuses creation, explain the reason and fall back to level 4 (`spawn_agent`).
2. Read the parent thread ID from `CODEX_SESSION_ID`.
3. Choose the tracking mode: use sync wait when the current turn needs the result, or callback when the parent thread can continue. Confirm both the parent thread ID and callback tool are available before using callback mode.
4. Call `mcp__codex_app__create_thread` with an explicit `title` (following `[类别] <title>`), `model` when resolved and not `inherit-parent`, and `thinking` when reasoning effort is set. Include the goal, working directory, and completion criteria in the first message.
   - If the tool explicitly refuses creation, fall back to `spawn_agent` as in step 1.
   - When using callback mode, append this instruction to the first message (matching the target thread's language if needed):

     > When the task finishes or needs parent thread input, call `mcp__codex_app__send_message_to_thread` with `threadId` set to `<parent thread ID>`. Summarize the result or what the parent thread needs to handle.

   - For an existing prepared worktree, select `local` and include its absolute path in the message.
   - If only `clientThreadId` is returned, look up the real `threadId` with `list_threads`. If the thread is still being created, report that creation is in progress.
5. Track according to the chosen mode:
   - Sync wait: pass `threadId` and `hostId` to `mcp__codex_app__wait_threads` and wait until the sub-thread finishes or needs input.
   - Callback: handle incoming messages when the sub-thread reports back or requests input.

Follow the actual tool schemas. Use `tool_search` to locate the corresponding tools when resuming, archiving (for example `set_thread_archived`), or migrating existing threads.
