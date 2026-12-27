# Default Subtask Provider, Model, and Reasoning Effort

## Resolution Rules

1. Explicit `provider`, model, or reasoning effort choices from the user take precedence. Keep the existing session's settings when reusing or resuming a session. Preferences apply only to authorized dispatches; the caller controls count and parallelism.
2. Choose `<task>` from the deliverable using the Super Flora playbook name (for example `diagnose`, `fix`, `feature`, or `verify`), or `ci-monitor` for read-only CI monitoring. Pass `<role>` when the caller provides one.
3. From the `flora-dispatch` skill directory, run `bun resolve.ts --json <client> <task> [role]` (for example `bun resolve.ts --json orca feature` or `bun resolve.ts --json codex review review.independent`).
   - Output JSON contains `model`, plus optional `provider` and reasoning effort `effort`. Without `--json`, only the model name is printed.
   - Without Bun, read `~/.config/flora/models.json` directly and pick the first matching key in order `[role, task, "default"]` under the target client.
   - Select the whole entry; never inherit `provider`, `model`, or `effort` across keys. A provider-only entry resolves `model` as `"inherit-parent"`.
   - If the file or matching key is absent, return `{"model":"inherit-parent"}`. On config errors, report the offending key and fall back to the host default.
4. Both `provider` and `model` accept `"inherit-parent"` (omit the corresponding parameter to keep host default behavior). Verify that the chosen model and effort are supported by the selected `provider` and tool (for Orca, run `"$ORCA_CLI_COMMAND" agent models --json`; for Codex, use `list_agent_models`). If a default is unavailable or unsupported, note the limitation and fall back to the host default. If an explicit user choice is unavailable, inform the user and confirm a replacement first.

For `best-of-n.candidate.*`, mark an unsupported configured route unavailable and let the moderator try the next candidate. This overrides the host-default fallback above. A host that cannot select the requested provider cannot run that route.

## Managing Preferences

The personal config file `~/.config/flora/models.json` is grouped by client key (`orca`, `codex`, `claude_code`, `antigravity`, `grok`, `pi`, etc.). Each group maps task names, role names, or `default` to either a model string or an object containing `provider`, `model`, and/or `effort` (at least one of `provider` or `model` is required). Example:

```json
{
  "orca": {
    "feature": {"provider": "codex", "model": "group/coder", "effort": "high"},
    "design": {"provider": "claude"},
    "review": {"provider": "inherit-parent", "model": "inherit-parent"}
  },
  "codex": {
    "write": {"model": "group/super-flora", "effort": "low"},
    "feature": "group/coder",
    "ci-monitor": "group/free-worker",
    "review": "group/super-flora",
    "review.independent": "inherit-parent"
  }
}
```

- **View**: Report the matched key and the final `provider`, `model`, and reasoning effort. Write the file only when the user asks to save a persistent setting.
- **Configure**: Read the existing file first and list available providers, models, and efforts from the host (Orca: `"$ORCA_CLI_COMMAND" agent models --json`; Codex: `list_agent_models`). If probing is unavailable, ask the user for valid names. Write only confirmed choices and preserve unrelated keys and clients. If the file is corrupted, report the parse error and leave the original file intact.
- **Reset**: Delete the key to restore the next fallback level. To explicitly skip lower-level defaults, write `"inherit-parent"` or `{"provider": "inherit-parent", "model": "inherit-parent"}`. Re-resolve affected tasks after saving and report the result.
