---
name: flora-models
description: 查看、设置或重置 Flora 多 Agent 默认模型。已决定分派子任务时，在新建独立 thread 或子 Agent 前按任务和角色选择模型。
---

# 子任务模型

## 选择模型

1. 用户本次明确指定的模型优先。复用或恢复已有会话时沿用该会话的设置。模型偏好只用于已获授权的派发，人数和并行度由调用方决定。
2. 按子任务的交付物选任务名。使用 Super Flora 的 playbook 名称。比如定位故障用 `diagnose`，修复用 `fix`，功能开发用 `feature`，独立验收用 `verify`，只读跟踪 CI 用 `ci-monitor`。调用方给出角色时一并传入。
3. 在本 skill 目录执行 `bun resolve.ts --json <客户端> <任务> [角色]`，例如 `bun resolve.ts --json codex review review-panel.code-review`。输出 JSON，包含 `model` 和可选的推理强度 `effort`。省略 `--json` 时只输出模型名。没有 Bun 时，直接读取下方配置，按当前客户端的角色、任务、`default` 顺序取首个匹配值。整项选择，避免从其他模型继承强度。缺少文件或匹配项时用 `inherit-parent`。遇到配置错误，报告出错项并使用宿主默认值。
4. 对照当前工具支持的模型。选中 `inherit-parent` 时省略模型参数，使用宿主默认行为。若模型不可用或工具不支持指定模型，说明限制，默认配置可回退到宿主默认值。用户本次明确要求的模型无法使用时，先告知用户并确认替代选择。
5. Codex 独立 thread 传 `model`，将 `effort` 传给 `thinking`。子 Agent 将 `effort` 传给 `reasoning_effort`。未设置强度时省略该参数。先核对模型和工具支持的强度，若不支持则说明并使用模型默认强度。用 `spawn_agent` 指定模型时按工具要求设置 `fork_turns: "none"`，随任务传齐目标、约束、工作目录和验收标准。需要继承完整历史时沿用父模型。Claude Code 用 `Agent.model`。其他客户端以实际工具定义为准。

## 管理偏好

个人文件 `~/.config/flora/models.json` 按客户端分组，键使用 `codex`、`claude_code`、`grok` 或 `pi` 等客户端名。每组直接写任务名、角色名或 `default`。值可以是模型名，或包含 `model` 和 `effort` 的对象。例如

```json
{
  "codex": {
    "write": {"model": "group/super-flora", "effort": "low"},
    "feature": "group/coder",
    "ci-monitor": "group/free-worker",
    "review": "group/super-flora",
    "review-panel.ponytail-review": "inherit-parent"
  }
}
```

- 查看时说明命中的键、最终模型和推理强度。只在用户要求持久设置时写文件。
- 配置时先读取已有值，列出宿主可用模型和推理强度（Codex 用 `list_agent_models`）。无法探测时请用户提供可用名称。只写已确认的选择，保留其他键和客户端。如果文件损坏，先报告解析错误并保留原文件。
- 重置某项时删除对应键以恢复下一级默认值。要显式跳过下一级配置，写入 `inherit-parent`。保存后重新解析受影响的任务，报告结果。
