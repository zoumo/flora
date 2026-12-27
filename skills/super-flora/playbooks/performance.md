# Measure and improve performance

1. Define the metric, target, workload, resource limits, and behavior to preserve. Pin the baseline revision and environment.
2. Verify measurement scope, completed work, and correctness. Rule out tool bottlenecks. For ambiguous metrics or comparisons, use `principle-explain-the-number` to check denominators, timing boundaries, and limits.
3. Repeat baseline runs to measure variation. Isolate the bottleneck with profiles or controlled experiments. For analysis alone, report evidence and uncertainties, then stop.
4. If the bottleneck requires choosing a new architecture or core algorithm, [compare designs](design.md). Test one hypothesis per iteration. Remeasure and check behavior under identical conditions. Revert ineffective changes from that iteration.
5. Stop at the target, budget limit, or a blocker. Arrange an [independent retest](verify.md) of the final revision under the original conditions.

Report baseline, final result, variation, and target gap. Mark gains within measurement variation inconclusive.
