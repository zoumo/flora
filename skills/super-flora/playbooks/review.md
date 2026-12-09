# 评审

评审默认使用 `review-panel`。
评审对象是代码改动时，交给两个独立 reviewer 分别执行 `code-review` 和 `ponytail-review`。

下列情况使用单 reviewer：

- 只改文档、注释或单个配置项。
- 用户明确要求单 reviewer。

评审小组按 [review-panel](../../multiagents/review-panel/SKILL.md) 执行。
无法创建独立 reviewer 时，使用单 reviewer 流程，并说明缺少独立评审。

1. 固定对象、版本和评审标准。
2. 沿实际使用路径核查疑点。
3. 为每项缺陷写明位置、触发条件、影响和证据。
4. 交回结论及未覆盖范围。

只要求评审时，停在评审结论。
