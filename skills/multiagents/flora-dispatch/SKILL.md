---
name: flora-dispatch
description: Choose the subtask dispatch mechanism in strict priority order (MASS Superagent create_ticket -> Orca worker -> Codex App MCP create_thread -> host native subagent) and manage fresh-context creation, parallel starts, waiting, and follow-ups; also view, set, or reset per-client default provider, model, and reasoning effort preferences.
---

# Subtask Dispatch and Model Preferences

## Manage Model Preferences

When the user asks to view, set, or reset default per-client `provider`, model, or reasoning effort preferences (stored in `~/.config/flora/models.json`), read [models](references/models.md) directly and do not trigger a dispatch.

## Prerequisites

- Start every new subtask with a fresh context (no history inheritance). Pass the goal, constraints, working directory and revision, write boundaries, and acceptance criteria through the handoff.
- Use a single dispatch mechanism per unit of work. Continue the original assignee for rework or incremental review in the same role. Start a fresh context for distinct roles (independent review, blind judge, independent acceptance, independent challenge).
- Before dispatching, run `bun resolve.ts --json <client> <task> [role]` from the `flora-dispatch` skill directory to resolve `provider`, `model`, and `effort`, using the Super Flora playbook name as `<task>` (`ci-monitor` for read-only CI monitoring). See [models](references/models.md) for resolution details and the manual fallback when Bun is unavailable. Explicit choices from the user take precedence. Omit parameters whose value is `inherit-parent`, and omit reasoning effort when unset.
- Use the `[类别] <title>` title format where applicable (matching the host's session/thread title rules).
- **Anti-recursion guard**: If the current session is already a dispatched executor (for example, a MASS Superagent Ticket role or an Orca worker whose prompt contains a Task/Dispatch preamble), do not start outer orchestration (no new Ticket or new Orca Run). Return requests for additional orchestration to the coordinator. Only fall back to a local read-only native subagent when a single assignment explicitly requires read-only splitting (such as `code-review`).

## Dispatch Priority (1 -> 2 -> 3 -> 4)

Evaluate in strict order `1 -> 2 -> 3 -> 4` and stop at the first matching level:

### 1. MASS Superagent (`create_ticket`)

- **Check**: The current session is bound as a MASS Superagent coordinator role and `create_ticket` is available (directly or through role tool discovery / code mode).
- **Execute**: Dispatch with `create_ticket`; handle rework, reopening, or extra context with `send_to_ticket`, `reopen_ticket`, and `supplement_ticket`. Model and `provider` are controlled by the ticket template or host unless explicitly exposed by the tool. Follow the host launch contract: end the turn and wait for system events after dispatching; do not poll, edit code on the Ticket's behalf, or perform its independent acceptance.
- **Non-coordinator roles**: If running as a MASS Superagent Ticket or Router role, reply through the host contract instead of bypassing the host to create external workers or threads.

### 2. Orca Worker (`orca orchestration worker-start`)

- **Check**: Inspect `ORCA_AGENT_SESSION_ID` and `ORCA_CLI_COMMAND` in the current process environment. If either is missing or empty, treat the session as outside Orca and proceed to level 3. Mentions of Orca in the prompt or an installed `orca` CLI are not session evidence.
- When both variables are set, run this read-only check:

  ```sh
  "$ORCA_CLI_COMMAND" agent show "orca_session_id:${ORCA_AGENT_SESSION_ID#orca_session_id:}" --json
  ```

  - Confirm Orca and use this level only when the response has `ok: true`, `result.orcaSessionId` matches the environment ID (ignoring the `orca_session_id:` prefix), and `result.places` is non-empty.
  - On explicit `agent_unknown` or an empty `result.places`, proceed to level 3.
  - If the CLI is not executable, the runtime is unreachable, or the response is indeterminate, **stop and report that Orca could not be verified**; do not fall through silently.

- **Execute**:
  - If the Orca orchestration guide is not yet in context, run `"$ORCA_CLI_COMMAND" skills get orchestration` first to load the guide matching the running Orca version.
  - Resolve `provider`, `model`, and `effort` using client `orca` (if unconfigured, optionally fall back to checking `result.places[0].agent`):
    - `provider` -> `--agent <provider>` (when unset or `inherit-parent`, reuse the current session's agent or the default agent from `orca agent installed --json`).
    - `model` -> `--model <model>` (omit when `inherit-parent`).
    - `effort` -> `--effort <effort>` (pass only together with `--model`).
    - Run `"$ORCA_CLI_COMMAND" agent models --json` when you need to verify supported models or efforts.
  - Workspace selection:
    - Single-repo independent write tasks: `--worktree new-child --name <slug>`.
    - Read-only tasks (review, design, acceptance, challenge) or caller-managed multi-repo external worktrees (such as `$HOME/.worktrees/...`): `--worktree current`, specifying target paths and write boundaries in the task spec.
  - Write multiline task specs to a file and pass `--spec-file <path>` (avoid heredocs `<<` / `<<<`). Include `--environment local` for local runs and `--task-title` for the title.
  - For multiple independent tasks (such as `review-panel`, `design-council`, `best-of-n`, or parallel slices), follow Orca's `parallel-start` pattern to launch up to 4 workers in one shell command. After checking every receipt, **end the turn immediately and wait for Orca to wake you**. Never poll `orca orchestration check` or run watch scripts.
  - For rework or incremental review in the same role, run `orca orchestration send --to dispatch:<dispatch_id> --subject '<title>' --body-file <path>` (Orca automatically reopens closed workers). Inspect status and logs with `worker-show`, `worker-read --dispatch <id> --source transcript`, `worker-list`, and `inbox --terminal run:<run_id>`.

### 3. Codex App MCP (`mcp__codex_app__create_thread`)

- **Check**: When levels 1 and 2 do not apply, check whether `mcp__codex_app__create_thread` is available (use `tool_search` if unloaded).
- **Execute**: Resolve `model` and `effort` for client `codex` (`effort` maps to `thinking`), then follow [codex-thread](references/codex-thread.md) for creation, sync wait or callback, `local` absolute paths for existing worktrees, and archiving.
- **Fallback**: If the tool is unavailable, fails, or explicitly refuses creation, explain the reason and fall back to level 4.

### 4. Host Native Subagent (Fallback)

- **Execute** when levels 1-3 do not apply or are unavailable (fresh context, no history inheritance):
  - **Claude Code** (`claude_code`): `Agent` (pass `Agent.model`).
  - **Codex** (`codex`): `spawn_agent` (set `fork_turns: "none"`, map `effort` to `reasoning_effort`).
  - **Antigravity / AGY** (`antigravity`): `invoke_subagent` (use `research` or a custom read-only subagent for read-only tasks, and `self` or `define_subagent` with `EnableWriteTools: true` for write tasks; pass `Model` only when supported by the tool enum, otherwise omit or use `inherit`; do not use `swarm` unless the user explicitly invoked `/swarm`).
  - **Other hosts** (such as Grok or Pi): use the host's native subagent tool definition.
- **Blocker reporting**: If the host has no independent-context capability, report the limitation and blocker explicitly. Never substitute self-review for independent review or acceptance testing.
