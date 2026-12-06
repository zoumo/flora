---
name: review-panel
description: 用户指定 review-panel 时，并行派发两个 reviewer，分别执行 code-review 和 ponytail-review，汇总同一改动的评审结果。
disable-model-invocation: true
---

# 代码评审小组

1. 固定基线提交和待审提交。让两位 reviewer 在以待审提交为 HEAD 的只读检出中评审。若包含未提交改动，在临时仓库保存待审快照为提交，保留用户工作区。
2. 并行创建两个独立 reviewer。两人收到同一基线、待审内容、仓库位置和已知需求来源。
   - 第一位执行完整的 `code-review` skill，交回规范和需求两份结论。该 skill 自行安排内部评审。
   - 第二位执行完整的 `ponytail-review` skill，交回质量评审报告及未检查项。
3. 收回两份报告。
4. 按证据核实冲突的发现。
5. 按根因合并发现，标注来源。
6. 汇报规范、需求和质量结论，注明派发受限或缺席造成的缺口。

派发工具按宿主选择：Superagent 优先用 `create_ticket`，Claude Code 用 `Agent`，Codex 用 `spawn_agent`。两位 reviewer 只读评审。
