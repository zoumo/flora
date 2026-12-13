---
name: principle-sequence-verifiable-units
description: Split dependent changes into units with observable outcomes and order their verification and delivery.
disable-model-invocation: true
---

# Sequence Work into Verifiable Units

1. Draw dependencies between outcomes. Split where a consumer can check a result independently and combine edits that cannot be validated in isolation.
2. Give each unit a concrete input, expected effect and check. Verify prerequisites on the version the next unit will consume.
3. Deliver in dependency order and rerun the combined path after integration. Recheck downstream evidence if a prerequisite changes.

For a library and application released separately, verify the library version can be fetched before relying on an application build that uses it.
