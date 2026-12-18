# Investigation

1. Frame the issue as a question that evidence can answer.
2. Verify the facts against primary records or the actual call path. For long conversations or large logs, use `principle-guard-the-context-window` to limit context usage. When handing off an investigation or resuming after context compaction, use `principle-preserve-task-continuity` to recover the evidence behind each conclusion and recheck facts that may have changed.
3. If several causes could explain the observations, use the [diagnostic process](diagnose.md) to distinguish them.
4. Report the conclusion, supporting evidence, and any causes that still require confirmation.
