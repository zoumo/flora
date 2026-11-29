# Test levels and performance

## Completeness

### ISTQB test levels

Identify the product boundary before classifying integration tests. For each level, cite the requirement or risk that makes it applicable. Classify the evidence by the test object, objective, and basis for the expected result. Record which dependencies are real, simulated, or recorded. [ISTQB Foundation Level syllabus v4.0.1, section 2.2.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)

| Test level | What the test establishes | Example evidence |
| --- | --- | --- |
| Component testing | One component satisfies its rules in isolation. | A parser rejects an invalid amount. |
| Component integration testing | Components within the product interact as specified. | The receiver reads the amount and currency that the sender encoded. |
| System testing | The complete product meets a functional or non-functional system requirement. | Submitting a valid refund through the public interface produces the status in the system specification. |
| System integration testing | The product interacts correctly with another system or external service. | The payment provider accepts the refund request. For replay, identify the provider version and interaction the recording covers. |
| Acceptance testing | The product meets business needs or agreed conditions for deployment. | A finance operator reconciles the refund against the ledger using the agreed acceptance criteria. A manual record or automated assertion can provide evidence. |

Smoke, contract, and end-to-end describe how teams select or exercise tests. A browser test can check either a system requirement or a business acceptance criterion. Cite the criterion its assertion actually checks.

### Performance objectives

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

### Test level selection

- Select the least expensive test level that can reliably detect the fault.
- For an integration claim, identify the interface and the assertion that detects an error across it.
- For an end-to-end test, identify which part of the result depends on the complete path.
- When tests at two levels cover the same behavior, identify the distinct fault each test detects.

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
