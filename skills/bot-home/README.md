# Bot Home 工作流

| 技能 | 最小输入 | 交付 |
| --- | --- | --- |
| [setup-bot-home](setup-bot-home/SKILL.md) | 用户显式调用、目标目录、Home 类型、写入授权 | 身份与全局工作流规范、项目清单、任务和记忆位置 |
| [plan-bot-work](plan-bot-work/SKILL.md) | 目标、限制、目标仓库 | 方案、逐仓授权范围、切片依赖和验收计划 |
| [orchestrate-bot-work](orchestrate-bot-work/SKILL.md) | 工单或简单改动范围、仓库、实施授权和停止点 | 版本与工作区、集成、验证证据和 PR 状态 |
| [finish-bot-work](finish-bot-work/SKILL.md) | 工单或明确的交付清单、证据和停止点 | 交付核实、复盘、清理和归档 |

## 使用范围

Flora 的「开发工作流」预设包含三个 `bot-work` 技能。Bot 通过宿主全局技能清单按名称使用它们。核对实际解析路径，逐项报告缺失或被本地同名技能遮蔽的全局入口。四项技能都无需在 Bot 内复制、链接或项目部署。

`setup-bot-home` 保留独立安装源，位于该预设之外。`bun run skill sync --local` 仍按清单的全局部署目标同步四项。用户显式选择初始化技能，例如在 Codex 输入 `$setup-bot-home` 或在 Pi 输入 `/skill:setup-bot-home`，并指定 Home 路径、类型和写入范围。它只建立 Home 和工作规范。阶段技能不会调用它，缺少技能时也不会触发安装。

显式调用策略随技能目录交付。Codex 使用 `agents/openai.yaml` 中的 `policy.allow_implicit_invocation: false`，支持 `disable-model-invocation: true` 的宿主读取入口元数据。其他宿主需核实其手动调用机制，无法限制自动触发时将初始化技能留在自动发现范围外。

普通仓库可按需单独安装任一项。使用 Skills Manager 时，将单项来源导入中央库，例如 `skills-manager-cli skills install /absolute/flora/skills/bot-home/plan-bot-work --local`，再按宿主全局配置部署。保留整个技能目录内的策略和脚本。

## 工单交接

- 无 Home 的单仓：从当前 Git 根开始，选择 `.scratch/<slug>/spec.md` 或明确外部路径；后续按绝对路径和仓库位置续接。简单可逆任务可在一份方案中记录范围、工作区、检查及回滚，不强制单独拆票。
- 多仓：Home 可用 `projects.yaml` 保存仓库路径和基线；工单可用 `repos.yaml` 保存集成分支和路径，`issues/` 保存切片，`threads.md` 和 `evidence/` 保存资源和证据。在另一台机器或脱离 Home 交接时，带上仓库键到目标仓库的映射并重查路径；实际基点和证据仍以 SHA 和原始结果为准。
- 维护旧工单时不移目录、不复制第二份状态。复用原 `spec.md`、`## Delivery PRs`、`## Finish work` 及执行记录；从首个未完成步骤续接。先核实旧写入者再接手。

## 从 Maas 切换

在隔离宿主中核实三个全局工作流技能的名称和路径。在 Home 副本的 `SOUL.md` 中仅将原三段工程入口改为全局名称，保留身份、偏好、授权边界和旧任务引用。保留宿主管理的 `AGENTS.md`、`CLAUDE.md` 和 `bot.json`，以及 `projects.yaml`、原工单与证据、记忆目录和旧技能。用一份已完成记录验证只读回溯，再用一份有工作区和最新 SHA 的记录验证中断续接。最后经授权切换真实入口，等待原写入者结束再续接活动工单。回退时只恢复原入口。
