# codex-app-threads

本机 stdio MCP，直接使用已有的 Codex `app-server`。每次工具调用都连接 `$CODEX_HOME/app-server-control/app-server-control.sock` 上的 WebSocket `/rpc`。`CODEX_HOME` 默认是 `~/.codex`。服务不会启动另一个 Codex，也不需要桌面端的 App Tools 管道。

## 接入

在 Flora 的 `tools/codex-app-threads` 目录使用 Node 24 或更新版本运行 `npm ci --ignore-scripts`。本机的 `~/.oxmgr/codex-app-threads` 是指向该目录的符号链接。`~/.oxmgr/services/codex-app-server.toml` 通过 `-c` 注册 `mcp_servers.codex_app`，同时禁用原生 `codex-app-tools` 插件。服务自报名称为 `codex-app-threads`，工具名以 `mcp__codex_app__` 开头。

`~/.oxmgr/start-daemon` 在登录时启动服务并设置 `CODEX_APP_SERVER_WS_URL`。桌面端和本工具均通过 Unix socket 上的 WebSocket 访问 `/rpc`。重启期间 socket 可能短暂消失，桌面端会退避重试。可用 `oxmgr status codex-app-server` 和 `~/.bun/bin/codex app-server daemon version` 分别检查进程和服务响应。

daemon 启用 MCP 2026 年 7 月 28 日版协议。服务通过 SDK v2 的 `serveStdio` 同时支持新版发现和旧版 `initialize` 握手。独立的 `codex_apps` 连接器不由此工具提供。

daemon 使用 `/opt/homebrew/bin/node "$HOME/.oxmgr/codex-app-threads/server.mjs" --write` 开放全部 11 个工具，去掉 `--write` 仅开放前四个只读工具。写操作可能消耗模型额度、执行命令和修改文件。仅在可信客户端中启用，沿用宿主的工具审批。多个会话共享服务器时，不要把调用者的线程 ID 固定到进程环境变量。

## 与桌面端的对应关系

依据本机 ChatGPT Desktop `26.1209.41427` 的工具定义和 Codex CLI `0.177.4` 的 JSON-RPC schema 整理。原生工具可见性受平台、客户端和功能开关影响。这里只覆盖本机 Codex 项目和会话，`hostId` 只接受 `local`，`source` 只接受 `codex`。部分 RPC 依赖实验接口。

| 同名工具 | 对应 RPC | 支持范围 |
| --- | --- | --- |
| `list_projects` | `project/list` | 返回本机 `projectId` 和 `rootPaths` |
| `list_threads` | `thread/list` | `recent`、`history`、`limit`、`cursor`、`archived`。`projectId` 在这里用于本机 Codex 项目。无侧边栏分区或偏好 |
| `read_thread` | `thread/read`、`thread/turns/list`、`thread/items/list` | `includeTurns`、`turnLimit`、`cursor`、`itemLimit`、`itemCursor`、`includeOutputs`、`maxOutputCharsPerItem`。默认最近一轮的最后 32 项。文本有长度限制，工具输出默认关闭 |
| `wait_threads` | 轮询 `thread/read` | `targets` 最多 8 个，任一目标结束或等待输入就返回。`timeoutMs` 默认 10 秒，上限 120 秒。`afterCursor` 使用本工具返回的状态快照标识，不兼容桌面事件游标 |
| `create_thread` | `project/read`、`thread/start`、`turn/start`、`thread/name/set` | `prompt` 和 `target` 必填。支持 `title`、`model`、`thinking`、`speed`。使用项目首个根目录 |
| `send_message_to_thread` | `thread/resume`、`turn/start` | `threadId`、`prompt`，可选 `hostId`、`model`、`thinking`。由 app-server 在提交时决定空闲时开启新一轮，运行时向当前轮追加输入。若当前轮不支持追加，返回服务端错误 |
| `fork_thread` | `thread/fork` | 仅 `environment.type = "same-directory"`，不自动发消息 |
| `set_thread_title` | `thread/name/set` | `title` |
| `set_thread_archived` | `thread/archive`、`thread/unarchive` | `archived`，拒绝归档活跃会话 |
| `set_thread_read_state` | `thread/readState/update` | `threadId`、`read`，使用读取时的版本号，冲突不重试 |
| `set_thread_speed` | `thread/settings/update` | `threadId`、`speed`。`standard` 清除会话覆盖值，`fast` 和 `ultrafast` 由服务端判断可用性 |

`fork_thread`、`set_thread_title`、`set_thread_archived` 可从单次 MCP 请求的 `_meta` 获取调用线程 ID。没有元数据时请显式提供 `threadId`。输出保留常用标识和状态字段，未逐字段复刻桌面返回值。

## 调用示例

先调用 `list_projects({})`，把返回的本地项目 ID 用于 `create_thread`。

```json
{
  "title": "[验证] 测试结果",
  "prompt": "阅读项目中的测试报告，列出失败用例。不要修改文件。",
  "target": {
    "type": "project",
    "projectId": "<projectId>",
    "environment": { "type": "local" }
  },
  "thinking": "medium"
}
```

`create_thread` 返回 `threadId` 和 `turnId` 表示已提交。调用 `wait_threads` 后，用 `read_thread` 检查对应轮次的状态和结果。`idle` 或 `notLoaded` 不能证明任务成功。写请求超时后请先核对状态，避免重发。

```json
{"targets":[{"threadId":"<threadId>","hostId":"local"}],"timeoutMs":30000}
```

```json
{"threadId":"<threadId>","turnLimit":1,"itemLimit":32,"includeOutputs":false}
```

```json
{"threadId":"<threadId>","prompt":"只解释第一个失败用例。"}
```

## 桌面端还有哪些能力

原生工具还包括交接与删除会话、置顶和侧边栏管理、创建项目、选择主机、关联工作树和 PR、管理自动化、读取终端以及操作面板。这个原型没有实现这些功能，也不创建 `worktree` 或 `projectless` 任务。不能靠替换工具命名空间获得原生 UI 行为。需要交互审批的任务请在有审批能力的客户端中处理。本工具不会代批。

## 验证

在本目录运行 `CODEX_BIN="$HOME/.bun/bin/codex" npm test`。测试通过标准 MCP 客户端启动原型，使用临时 HOME、本机 `app-server` 和回环地址上的模拟模型。覆盖默认只读、无效参数、两个连续轮次、会话元数据、分叉、归档和恢复。没有验证真实模型计费、桌面侧边栏即时刷新或工作树初始化。
