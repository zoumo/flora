# Performance Analysis and Optimization

1. Define the metric, target value, workload, resource limits, and behavior to preserve.
2. Fix the baseline revision and environment. Verify the scope of measurement, the amount of work completed, and the correctness of the results. If the metric is ambiguous or two data sets are difficult to compare, use `principle-explain-the-number` to check the denominator, timing boundaries, and limiting factors. Rule out bottlenecks in the measurement tools themselves.
3. Repeat measurements to establish the baseline and quantify variability. Locate the bottleneck using profiling data or controlled experiments. For analysis-only requests, report the evidence and remaining uncertainties and stop.
4. Test one primary hypothesis per iteration. Remeasure performance and verify behavior under identical conditions. Keep effective changes and revert ineffective changes from the current iteration.
5. Stop iterating when you meet the target, exhaust the agreed budget, or cannot proceed. Have an independent verifier [retest the final revision](verify.md) under the original conditions.

Report the baseline, final result, variability, and gap to the target. If the observed gain falls within the range of measurement variability, report it as inconclusive.
