---
name: principle-laziness-protocol
description: Compare deletion, reuse and a new abstraction when sizing a change or refactoring.
disable-model-invocation: true
---

# Laziness Protocol

1. Name the behavior that must change and the behavior callers still rely on.
2. Try removing the constraint or reusing an existing operation. Before adding a layer, show a case the simpler version cannot handle.
3. Compare the number of concepts, callers and mutable values each option leaves behind. Choose the smallest solution that passes the same checks.

Before deleting two fields that currently agree, find out whether callers use them for different purposes. Grouping messages and retrying delivery can require distinct identities.
