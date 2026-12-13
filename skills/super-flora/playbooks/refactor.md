# 重构

仅在用户明确要求时，使用 `best-of-n` 比较候选版本。

1. 写明要改变的结构和必须保留的行为。分阶段迁移时，调用 `principle-outcome-oriented-execution`，明确最终入口和过渡路径的退出条件。
2. 记录代表性输入、输出和副作用。
3. 调整结构，用相同输入检查最终版本。按当前改动选择适用的原则。
   - 旧路径疑似废弃时，调用 `principle-subtract-before-you-add` 核实依赖，先清理已失效的部分。
   - 替换仍在使用的内部接口时，调用 `principle-migrate-callers-then-delete-legacy-apis`，先迁移调用方再删除旧接口。
   - 调用链难以追踪时，调用 `principle-minimize-reader-load`，比较调整前后的间接层次和隐含状态。
4. 交回结构变化和行为对照结果。
