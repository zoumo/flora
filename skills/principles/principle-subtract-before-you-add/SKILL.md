---
name: principle-subtract-before-you-add
description: Remove obsolete behavior and dependencies before building on a legacy path.
disable-model-invocation: true
---

# Subtract Before You Add

1. Trace callers, configuration, persisted data and indirect registrations. Distinguish dead paths from behavior still covered by a contract.
2. Remove the dead paths and their exclusive dependencies. Preserve tests for observable guarantees that survive the deletion.
3. Run the affected checks on the smaller base. Add only what the remaining requirement needs.

If a supported reader still consumes the old format, migrate it before removing that format. An empty source search alone cannot establish that stored data has migrated.
