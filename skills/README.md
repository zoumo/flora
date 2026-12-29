# 个人 Skills

本目录只存放个人编写、供外部使用的 skill。
每个 skill 使用独立目录。多 Agent 协作 skill 放在 `skills/multiagents/<name>/`。
目录名使用小写字母和连字符。
辅助脚本、模板和资源放在同一目录。

`SKILL.md` 说明用途、触发条件和操作步骤。
共享准则可引用 `principle/` 中的文档。
skill 之间按名称引用。普通文档和资源仍使用文档链接。

`bun run lint` 检查 skill 文档中的本地链接和路径导入。
引用其他 `SKILL.md` 时，相对路径和绝对路径都会触发错误。

## 项目验证

Super Flora 定义 [Ready for PR](super-flora/references/ready-for-pr.md) 和 [Ready for Merge](super-flora/references/ready-for-merge.md)。项目在现有 `AGENTS.md`、Harness 或开发指南中说明各阶段的必查项、触发条件、执行命令、CI 覆盖范围和证据位置。可用这两个门禁名称作为章节标题。

独立验收者验证真实用户路径，补齐无人负责的覆盖缺口，交回结论和待完成项后即可退出。PR 负责人跟进到所有必验项通过。项目说明测试成本，执行环境决定如何调度和隔离。

需要为项目创建或维护真实应用的操作与验收指引时，使用「开发工作流」预设从 Cursor PStack 直接安装的 `create-verification-skill` 和 `maintain-verification-skill`。

## 自有 Skill

- [flora-dispatch](multiagents/flora-dispatch/SKILL.md)：按固定优先级选择子任务派发机制（MASS Superagent `create_ticket` → Orca worker → Codex App MCP `create_thread` → 宿主原生 subagent），并管理每个客户端的默认 provider、模型和推理强度。可直接说「把 Codex 的 CI 监控改用 group/free-worker」或「查看评审用的模型」。个人配置保存在 `~/.config/flora/models.json`。
- [flora-process-queue](flora-process-queue/SKILL.md)：按构建、测试、验证和基准的实际资源成本选择直跑或排队，并核对任务退出结果。
- [super-flora](super-flora/SKILL.md)：独立任务入口，内置 playbook、诊断和独立验证。[代码评审](super-flora/playbooks/review.md) 默认交给一位独立评审者。
- [flora-review](flora-review/SKILL.md) 检查需求和仓库规范，在同一上下文调用 `ponytail-review` 检查质量，汇总为一份报告。
- [independent-challenge](independent-challenge/SKILL.md)：从原始目标和证据独立检验关键假设，判断现有决策是否仍然成立。
- 「原则」预设包含 23 个 [Cursor pstack 原则](https://github.com/cursor/plugins/tree/main/pstack/skills)和 2 个 [Flora 本地原则](principles/)。设计方案共享未经证实的前提时，调用 `principle-challenge-shared-assumptions`。任务交接或上下文压缩后恢复工作时，调用 `principle-preserve-task-continuity`。
- [best-of-n](multiagents/best-of-n/SKILL.md)：独立提出方案，通过盲评或指标比较，择优或融合后验证。
- [deepmodule-design](deepmodule-design/SKILL.md)：设计语言无关的深模块，用 TypeSpec 定义接口和数据结构。
- [harness-agent](harness-agent/SKILL.md)：初始化 harness、合并根入口，并配置后续 Agent 的文档与写入规则。
- [Bot Home 工作流](bot-home/README.md) 通过全局技能完成规划、实施协调与收尾。仅在用户显式调用 `setup-bot-home` 时建立 Home 和工作规范。单仓任务可直接使用各阶段技能。
- [repo-harness-review](repo-harness-review/SKILL.md)：从 6 个维度评估仓库的 harness，给出证据和一项最小改进。
- [less-is-more](less-is-more/SKILL.md)：简化代码、接口和架构，减少不必要的概念与机制。

仓库内部使用的 skill 存放在 `.agent/skills/`。

## 维护 Principle Skill

本地原则在 `skills/principles/<name>/` 维护正文和调用策略，上游原则直接引用 `cursor/plugins` 的 `pstack/skills/<name>`。在 `skill-manager.yaml` 的对应来源和「原则」预设中登记名称。在相关 Playbook 的具体步骤写明调用条件和要解决的问题，入口只保留通用原则。用 `bun run skill sync --dry-run` 核对完整安装计划。

与 Super Flora 一样，每个本地原则在 `SKILL.md` 声明 `disable-model-invocation: true`，并在 `agents/openai.yaml` 设置 `policy.allow_implicit_invocation: false`。支持相应配置的宿主默认关闭自动触发。上游原则沿用来源仓库的调用策略。
