---
name: principle-explain-the-number
description: Define measurement boundaries and identify what limits the interpretation of a reported number.
disable-model-invocation: true
---

# Explain the Number

1. Define the quantity, units, population, time window and denominator. Specify the start and end events and what the measurement excludes.
2. Check the workload, environment and limiting resource. Separate setup, queueing, retries and background work when they change the interpretation.
3. Report sample size and variation alongside the result. Compare like workloads and qualify conclusions the data cannot establish.

Summing the durations of parallel jobs measures accumulated work. For elapsed time, use the start and end of the run. For time with any job active, take the union of intervals.
