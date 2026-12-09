# super-flora 优化建议写法

本文件把运行证据转成 `super-flora` 的修改建议。
先完成 mapping、指标计算和人工核验，再写建议。

## 目标文件

按问题落点选择目标：

| 问题 | 目标 |
| --- | --- |
| 入口、playbook 选择、停止点 | `skills/super-flora/SKILL.md` |
| 某类任务的处理步骤 | `skills/super-flora/playbooks/<name>.md` |
| 根因诊断顺序 | `skills/super-flora/execution/super-flora-diagnose/SKILL.md` |
| 隐式调用策略 | `skills/super-flora/agents/openai.yaml` |
| 回复格式和证据要求 | `skills/super-flora/SKILL.md` 的 `Writing the reply` |

不要为了改一个词创建新 playbook。
优先修改已有步骤。

## 证据门槛

至少满足一项：

- 同一问题出现在至少 2 个正式 run。
- 1 个高置信纠正，且能复现用户输入。
- 1 个未收尾 run，且有明确的流程缺口。

只有候选文本信号时，先回读上下文。
不要把正常的新需求、范围变化或单次口误写成通用规则。

## 建议格式

每条建议写五项：

1. 现象。写出当前行为。
2. 证据。写 run、ticket、session ID 和数值。
3. 目标。写具体文件和章节。
4. 改动。写准备增加、删除或改写的句子。
5. 验证。写复现任务和判断标准。

示例：

```text
现象：调查类问题直接回答，没有先确认问题所指的系统层。
证据：run `12/07 ...` 有 2 次用户追问，1 次确认纠正；该 run 未读取 investigate playbook。
目标：skills/super-flora/playbooks/investigate.md 第 1 步。
改动：在提问前增加“写明问题所指的系统、对象和层级”。
验证：重跑同一问题，首次回答必须区分原生 session 标题和 Superagent 页面。
```

## 改动原则

- 先检查现有规则是否已经覆盖该行为。
- 已覆盖但未执行时，先调整规则位置或增加检查点，不要重复写同一条。
- 优先改 playbook 的具体步骤，少改 `SKILL.md` 的通用原则。
- 一次只改一个可验证的行为。
- 保留现有停止点和验证要求。
- 不把单个项目的业务术语写进通用 skill。

## 验证办法

优先使用原 session 的用户输入重跑。
比较下列指标：

- 用户后续介入次数。
- 用户纠正候选数。
- ticket effort 和 latency。
- 未收尾 ticket 数。
- playbook 读取次数。

指标没有改善时，撤回改动或重新定位原因。
