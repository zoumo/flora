# Test levels and performance

## Completeness

Assess the five test levels below. Classify each test by its objective, the object it exercises, and the result it checks. Record which dependencies are real, simulated, or recorded. Smoke, contract, and end-to-end tests can serve different levels. [ISTQB Foundation Level syllabus v4.0.1, section 2.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

| Test level | Evidence to inspect |
| --- | --- |
| Component testing | An isolated component handles a boundary value or preserves a rule during a state change. |
| Component integration testing | Components within one system exchange data. The assertion detects a wrong mapping or a failed transaction across their interface. |
| System testing | The complete product performs a task through a public interface. The test checks the result against the system specification. |
| System integration testing | The product exchanges data with another system or service. Identify the protocol, versions, and outcome. For replay, state which interaction the recording covers. |
| Acceptance testing | A manual record or an automated test demonstrates that the product meets a business need or an operational acceptance criterion. |

Include two more entries in the completeness table. Performance tests can run at any test level. Stress testing is a form of performance testing. Record expected-load performance and stress separately because they answer different questions. [ISTQB Performance Testing syllabus v1.0, section 1.2](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB-CT-PT_Syllabus_v1.0_2018.pdf)

| Test objective | Evidence to inspect |
| --- | --- |
| Performance at expected load | Record the workload, data size, and environment. Compare measured latency, throughput, or resource use with a budget or an allowed change from a baseline. |
| Stress testing | Identify the load at or beyond the design limit, or the resource the test restricts. Check for the expected behavior under stress. Inspect data integrity and recovery after the restriction ends. |

One test can support several entries when it provides distinct evidence for each. Cite the assertion or observation for each entry. Production metrics can establish a baseline. A benchmark script establishes a procedure. A result requires measurements under the stated conditions.

## Capability quality

Score the five criteria below. Use the two workload objectives when assessing coverage, test level, and assertions.

### Essential coverage

- Identify necessary tests from public promises, business rules, data integrity requirements, and failures with costly consequences.
- Trace each critical behavior to a test that would detect its loss. Include failure and recovery paths where the product promises them.
- Use test counts and coverage percentages to guide inspection. A score must cite specific behaviors protected or exposed.

### Layer fit

- Prefer the least expensive layer that can reliably detect the fault.
- Test local decisions in isolation. Exercise real component boundaries when wiring, serialization, or transactions determine the result.
- Use E2E tests for outcomes that depend on the complete product path. State which external dependencies the test actually uses.
- Keep overlapping tests when each layer detects a distinct fault. Identify what the broader test adds before calling coverage redundant.

### Assertion quality

- Assert the outcome the caller relies on, including persistent side effects when they are part of the contract.
- Identify an incorrect result that the assertion would catch. For example, a duplicate-charge test must detect a second debit even if both requests return success.
- Prefer observable results over incidental call order. Assert interactions when the interaction itself is a requirement.

### Feedback efficiency

- Prefer a focused local command for a small change and broader checks for changes to shared contracts.
- Trace CI triggers and filters to the tests they select. A narrow filter must still include affected consumers.
- Use existing timings to assess feedback cost. A fast full suite can be a reasonable default. Identify the wait a contributor incurs before judging the strategy.

### Isolation and reliability

- Tests should run independently with controlled inputs and explicit ownership of mutable state.
- Prefer readiness signals over fixed delays. Check that failure and cancellation paths release files, processes, and ports.
- Distinguish a possible source of instability from a recorded intermittent failure. Cite the shared resource or timing dependency for a risk, and prior runs for an observed failure.
