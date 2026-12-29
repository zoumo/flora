---
name: setup-bot-home
description: 仅限用户显式调用 setup-bot-home。建立或接管普通 Home Repo 或 Orca Bot Home，配置身份、工作规范、项目清单、任务和记忆。
disable-model-invocation: true
---

# Setup Bot Home

仅当用户点名调用 `setup-bot-home` 时执行。规划、实施、收尾、缺少 Home 或技能均不能触发初始化。

最小输入是明确的 Home 根目录、普通 Home Repo 或 Orca Bot Home 二选一，以及写入授权。输出绝对路径、入口、项目清单、任务和记忆位置，以及创建、保留和待处理的项目。范围止于建立 Home 和工作规范。

## 全局工作流

从宿主的全局技能清单按名称核对 `plan-bot-work`、`orchestrate-bot-work` 和 `finish-bot-work` 的实际来源。若有缺项、同名遮蔽或无法验证，逐项报告名称和原因，仍可建立 Home。技能安装和部署由用户另行管理。不要在 Bot 内复制、链接、安装或项目部署这四项技能，也不要自动补装全局技能。

## 确认目标和归属

1. 读取适用的仓库指令，核对根路径、Git 状态（若有）和宿主归属。普通 Home 可以是项目仓库本身，也可以是管理多个仓库的独立仓库。按授权创建缺少的普通 Home 目录。
2. Orca Bot 要由 Orca 创建或选定，回读其实际 Home 路径再写入。本技能不创建或注册 Bot，也不写入宿主托管的 `AGENTS.md`、`CLAUDE.md`、`bot.json` 或宿主配置。普通 Home 只在缺少 `AGENTS.md` 时建立入口；如已有入口或宿主另有入口，先给出建议，获准后再合并最小改动，不替换整个文件。
3. 只确认必要的身份、回复语言、协调方式或停止点。保留 `SOUL.md` 的已有定制。读取已有 `projects.yaml`：沿用 `version: 1` 和按键索引的 `repos`，每项含 `path`，可含 `remote`、`default_base`、`description`。一个仓库写一项；多仓写多项；尚未登记可用 `repos: {}`。验证仓库根和基线。只展开路径开头的字面量 `$HOME/`，不执行配置文本。不扫描主目录或读取凭据。

## 补齐缺项

预览后才写入。可用 [初始化脚本](bootstrap.ts)（Bun 1.3.14 或更新版本），或用宿主文件能力逐项检查并只创建缺项。`--root` 使用现有目录的物理绝对路径，`--mode` 为 `home` 或 `orca`。逐级检查原始路径，遇到符号链接就停止，即使下一段是 `..`。核实目标后用物理路径重试。生命周期不依赖脚本、Bun 或其他技能。

```sh
bun /path/to/setup-bot-home/bootstrap.ts --root /absolute/home --mode home \
  --identity '工程协调者' --preferences '用中文回报；只跟进到待合并' \
  --repo '{"key":"app","path":"$HOME/src/app","default_base":"main"}'
```

多仓重复传入 `--repo`。加 `--apply` 才写入；身份和清单参数仅用于新建相应文件。已有文件即使为空也不覆盖；如需改偏好、增补项目或切换既有入口，提交小差异、核实授权与并发写入者后另行合并。保留符号链接，不穿过链接初始化；若路径被占用或与宿主类型冲突，先处理冲突再重跑。

| 路径 | 缺项时创建 |
| --- | --- |
| `SOUL.md` | 身份、偏好和按名称调用全局三阶段技能的工作规范。 |
| `projects.yaml` | 已确认的单仓或多仓清单，不自动注册仓库。 |
| `tasks/` | 每项变更用 `tasks/<slug>/spec.md`，保留旧工单。 |
| `MEMORY.md`、`memory/` | 长期事实逐行记录，主题细节存 `memory/<topic>.md`。历史归档用 `memory/changelog.md` 和 `memory/changelog/`。 |

已有 `SOUL.md` 时对照脚本输出的建议检查语义。仅提出缺失的工作规范，已有等效规则则跳过。获准编辑后只合并缺失内容，保留身份、偏好、授权边界和旧工单引用。切换前确认原写入者已停，优先使用既有任务与记忆布局，保留旧技能和数据。

## 回读

核对当前入口能到达身份和工作流，清单可读，任务与记忆路径正确，宿主管理文件和已有数据未改。重跑预览无待创建项。报告未接入的入口、未确认的仓库和待授权变更；不代替用户提交、同步或发布。
