---
name: codex-sub-thread
description: 真实 Orca 会话不适用，交由宿主原生调度。在 Orca 之外，用于分派子任务、建立独立实现上下文或创建独立 Codex session/thread，支持同步等待或回调，也用于恢复、归档或迁移已有 thread。
---

# Codex Sub Thread

## 适用范围

在解析模型、查找派发工具或操作已有 thread 前，先检查当前进程的 `ORCA_AGENT_SESSION_ID` 和 `ORCA_CLI_COMMAND`。任一缺失或为空则走 Orca 外流程；提示词中的 Orca 名称或会话 ID、已安装的 `orca` CLI 都不算会话证据。

两者都有值时，用环境指定的 CLI 在当前 Orca 运行时做只读核验：

```sh
"$ORCA_CLI_COMMAND" agent show "orca_session_id:${ORCA_AGENT_SESSION_ID#orca_session_id:}" --json
```

- 仅当返回 `ok: true`，`result.orcaSessionId` 与环境中的 ID 一致（忽略前缀），且 `result.places` 有匹配会话时，确认在 Orca 内。立即退出本 skill，交还宿主原生调度；即使被显式点名，也不在本 skill 内派发或续办。
- 明确返回 `agent_unknown`，或同一 ID 查到的 `result.places` 为空，走 Orca 外流程。CLI 不可执行、运行时无法连接或响应无法判定时，报告未能核实，本轮不派发。

## Orca 外流程

无论用户点名、任务需要分派子任务，还是当前流程要求独立实现上下文，本 skill 都要求优先使用独立 thread。只要 `mcp__codex_app__create_thread` 可用，就必须调用它。只有工具未加载、调用失败或明确拒绝创建时，才回退到 `spawn_agent`。

先用 `flora-models` 按子任务和角色解析模型与推理强度，沿用上游已解析的选择。指定强度时，独立 thread 传 `thinking`，回退到 `spawn_agent` 时传 `reasoning_effort`。

1. 检查 `mcp__codex_app__create_thread` 是否可用。工具未加载时，用 `tool_search` 查找。
   如果工具可用，必须继续第 2 步。
   只有工具不可用、调用失败或明确拒绝创建时，说明原因，调用 `spawn_agent` 并结束本流程。
2. 从环境变量 `CODEX_SESSION_ID` 读取父 thread ID。
3. 选择跟踪方式。如果当前轮需要结果，使用同步等待。如果父 thread 可以先继续，使用回调。
   使用回调前，确认父 thread ID 和回调工具可用。
4. 调用 `mcp__codex_app__create_thread` 时显式传入 `title`，有指定模型时传入 `model`。回退到 `spawn_agent` 时按该工具的规则传参。首条任务消息写明目标、工作目录和完成条件。
   如果工具明确拒绝创建，按第 1 步回退。
   如果使用回调，在首条消息中加入以下指令。

   > 目标完成或需要父 thread 介入时，调用 `mcp__codex_app__send_message_to_thread`。
   > 将 `threadId` 设为 `<父 thread ID>`。说明结果或需要父 thread 处理的事项。

   使用已准备的 worktree 时，选择 `local`，并在消息中写绝对路径。
   如果只返回 `clientThreadId`，用 `list_threads` 查找实际 `threadId`。如果仍在创建，报告创建中。

5. 按选定方式跟踪。
   - 如果使用同步等待，将 `threadId` 和 `hostId` 传给 `mcp__codex_app__wait_threads`。等待 sub-thread 完成或需要介入。
   - 如果使用回调，收到消息时处理结果或介入请求。

调用参数以当前工具定义为准。恢复、归档或迁移已有 thread 时，用 `tool_search` 查找对应工具。
