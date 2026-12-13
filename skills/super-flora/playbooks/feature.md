# 功能

1. 用输入和可观察结果写出验收条件。
2. 找到用户实际使用的入口和受影响的调用者。引入新数据或共享状态时，调用 `principle-foundational-thinking`，沿一次真实输入明确数据形态、归属和生命周期。
3. 按[功能设计](design.md)选择方案。
4. 按选定方案实现目标行为，覆盖受影响的既有输入。多处重复判断同一状态时，调用 `principle-model-the-domain` 统一表达状态转换。类型允许无效组合时，调用 `principle-type-system-discipline` 收紧构造条件。
5. 从实际入口逐项验证，交回结果和缺口。
