---
name: super-flora-optimization
description: 分析 Codex 本地 session JSONL 中实际执行 super-flora 的 run，按时间窗口或最新运行统计 run、ticket、阶段、effort、latency、等待和时间归因，定位用户纠正、返工和路由缺口，输出有证据的 super-flora 优化建议。用于运行复盘和 skill 改进；不执行 super-flora，不自动修改 skill，也不分析 Claude 或其他 agent 的 session。
disable-model-invocation: true
---

# super-flora 优化分析

本 skill 分析 Codex 实际执行 `super-flora` 的历史运行。
分析结果用于改进 `skills/super-flora`。
默认分析最新一个正式 run。
用户指定时间窗、run 数或 ticket 范围时，按用户范围分析。

Home Repo 可由 `AGENTS.md` 自动加载 `super-flora`。发现逻辑把读取 skill 文件的命令也当作证据。
本 skill 不执行 `super-flora`，不自动修改 skill，也不把讨论、维护和当前分析 session 算作运行。

## 适用条件

用户要求完成下列任务之一时，使用本 skill：

- 复盘最新一次或指定时间窗内的 `super-flora` run。
- 统计 run、ticket、阶段、effort、latency 和时间归因。
- 定位长尾、返工、用户纠正和 playbook 路由缺口。
- 把运行证据转成 `skills/super-flora` 的修改建议。

输入必须来自 Codex 的本地 JSONL：

- `~/.codex/sessions`
- `~/.codex/archived_sessions`

## 固定规则

1. 使用 `--as-of` 冻结 UTC 快照。分析仍在运行的 ticket 时，不冻结快照会多算 effort 和 latency。
2. 自动发现只生成候选。最终统计只读取人工核验后的 mapping 和 overrides。
3. 同一 run 的根线程和 ticket 线程分开计权。root 表示编排时间，ticket 表示实现工作。
4. 多 attempt 合并到同一 ticket。`primary` 表示代表 session，不表示丢弃其他 attempt。
5. 当前分析 session、skill 维护 session 和只讨论方法的 session 必须排除。
6. 报告公开前，检查嵌套 run、共享 worktree、跨夜 idle、remote-compact 和未正式收尾线程。
7. 原始 session 可能包含私有内容。默认只输出聚合结果和必要 session ID。
8. 只分析 `super-flora`。不把旧 `flora-flow` 或 `spec-to-ship` 运行并入当前统计。
9. 默认按 `start` 降序选择最新正式 run。最新 run 仍在执行时，标记 `partial` 和 `running`。
10. 每条优化建议必须写明证据、目标文件和验证办法。只写入有证据的建议。

时间、状态和归因的定义见
[references/method.md](references/method.md)。

## 工作流

### 1. 固定输入

默认分析最新正式 run。
先取最近 7 个本地日。
最近 7 日没有正式 run 时，把 `SINCE` 前移 30 日。

```bash
SKILL_DIR=.agent/skills/super-flora-optimization
OUT=/tmp/super-flora-optimization
mkdir -p "$OUT"

SINCE=$(date -v-7d +%F)
UNTIL=$(date +%F)
AS_OF=$(date -u +%Y-%m-%dT%H:%M:%SZ)
```

`SINCE` 和 `UNTIL` 使用索引时区的本地日期。
`AS_OF` 使用 UTC ISO 8601 时间。
`date` 命令语法与本机系统相关。使用本机可用写法生成日期。

本仓库的 shell 命令使用 `rtk` 前缀。
其他环境没有 `rtk` 时，删除该前缀。

### 2. 建立索引

```bash
rtk python3 "$SKILL_DIR/scripts/index_sessions.py" \
  --since "$SINCE" \
  --until "$UNTIL" \
  --as-of "$AS_OF" \
  --out "$OUT/index.json.gz"
```

读取命令输出。
如果 `errors` 大于 `0`，先检查 JSONL 读取错误。

索引保留 2 天回看和 1 天前瞻。
子线程跨出窗口时，用 `--lookback-days` 或 `--lookahead-days` 扩大范围。

### 3. 生成候选

```bash
rtk python3 "$SKILL_DIR/scripts/discover_runs.py" \
  --index "$OUT/index.json.gz" \
  --out-mapping "$OUT/discovered.json" \
  --out-review-json "$OUT/discovery-review.json" \
  --out-review-md "$OUT/discovery-review.md" \
  --exclude-session SESSION_ID
```

按需要重复 `--exclude-session`。
排除当前分析 session 和已确认的维护 session。

候选数通常大于最终 run 数。
候选按 `start` 降序排列。
先检查最新候选的证据、父线程和重复指纹。

### 4. 人工核验并编写 mapping

从 `discovered.json` 复制候选，逐项核验：

- 删除弱提及、讨论、维护和当前分析 session。
- 确认 root session 属于正式 `super-flora` 执行。
- 默认只把最新 1 个正式 run 写入 canonical mapping。用户要求多个 run 时，按 `start` 降序取最新 N 个。
- 把 root、ticket、attempt 和状态写入 canonical mapping。
- 拆分嵌套 run。
- 合并 handoff、finish-gaps 和接管线程。
- 每个 ticket 的 `primary` 必须属于 `sessions`。

核验清单见 [references/manual-review.md](references/manual-review.md)。
字段格式见 [references/mapping-schema.md](references/mapping-schema.md)。

把通用关系写入 `mapping.json`。
在 `mapping.json` 的 `selection` 字段记录最新 run 的选择方式和排除的 session。
把本次数据特有的状态、合并、排除和 `partial` 标记写入 `overrides.json`。
不要把本窗口的异常硬编码进脚本。

### 5. 计算报告

```bash
rtk python3 "$SKILL_DIR/scripts/analyze_sessions.py" \
  --index "$OUT/index.json.gz" \
  --mapping "$OUT/mapping.json" \
  --overrides "$OUT/overrides.json" \
  --out-json "$OUT/report.json" \
  --out-md "$OUT/report.md"
```

默认活跃空档阈值为 `600` 秒。
只有用户明确更换口径时才修改 `--gap-seconds`。

### 6. 检查结果

至少检查下列项目：

- `report.json.scope.as_of` 等于冻结时间。
- `summary.runs` 和 `summary.tickets_allocated` 等于人工 mapping 结果。
- `finished + running + unclosed` 等于全部 ticket。
- `warnings` 已解释 inferred completion、running、嵌套 run、handoff 和多个 attempt。
- 最新 run 的选择依据已写入报告。
- 长尾 ticket 与原始 session 抽查结果一致。
- root wait 只来自 `wait_threads`。
- dev server 区间未进入 effort。
- 用户纠正候选已回读上下文，没有被直接当作返工。
- 每条优化建议都有数值、session ID 和 `skills/super-flora/` 内的目标文件。
- 每条优化建议都有可复现的验证办法。

使用 [references/report-template.md](references/report-template.md)
组织最终回答或 Markdown 报告。
写具体改动时读取
[references/optimization.md](references/optimization.md)。

## 输出内容

最终结果至少包含：

- 时间窗、`--as-of`、来源目录、索引统计和最新 run 选择依据。
- run、ticket、完成状态、effort、latency、root wait 和 active union。
- 逐 run 和逐 ticket 表。
- effort 分布、阶段分布、时间归因和长尾。
- 用户介入、纠正候选、多 attempt ticket 和未收尾 ticket。
- playbook 使用次数和 ticket effort 分布。
- 人工核验过的异常及其影响。
- 优化建议。每条建议写证据、目标文件、建议改动和验证办法。
- 口径边界和不能从数据确认的事实。

报告必须区分：

- 日历时间与活跃时间。
- effort 总和与去重后的 active union。
- 已确认完成与由尾段推断的完成。
- 自动候选与人工 canonical mapping。
- 用户纠正候选与已确认的返工。
- 运行观测与对 `super-flora` 的修改建议。

## 回归

本 skill 保留 2026-11 的算法回归 fixture。
该窗口来自旧 `flora-flow` 运行，只验证指标计算，不验证 `super-flora` 发现逻辑。
复现命令和预期结果见
[references/regression-2026-11/README.md](references/regression-2026-11/README.md)。

只有本机仍有对应 Codex session 时，回归才能复现。
fixture 不包含原始 JSONL。

完成真实分析后运行：

```bash
rtk python3 "$SKILL_DIR/scripts/check_regression.py" \
  --report "$OUT/report.json" \
  --expected "$SKILL_DIR/references/regression-2026-11/expected.json"
```

`check_regression.py` 只用于该固定窗口，不用于任意报告。

## 参考文档

- [references/method.md](references/method.md)：指标、区间、阶段、归因和边界。
- [references/manual-review.md](references/manual-review.md)：候选核验清单。
- [references/mapping-schema.md](references/mapping-schema.md)：mapping 和 overrides 格式。
- [references/report-template.md](references/report-template.md)：报告章节和优化建议写法。
- [references/optimization.md](references/optimization.md)：证据门槛、目标文件和改动格式。
- [references/regression-2026-11/README.md](references/regression-2026-11/README.md)：固定算法回归基线。
