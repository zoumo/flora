---
name: principle-type-system-discipline
description: Design types and signatures that prevent invalid combinations and accidental substitution.
disable-model-invocation: true
---

# Type System Discipline

1. List valid cases and one combination that callers must never construct. Look for primitives with incompatible meanings and optional fields that depend on one another.
2. Use distinct types for confusable identifiers and variants or constructors for related fields. Parse external values before admitting them to the typed domain.
3. Show how callers handle each valid case. Check that the invalid case fails at construction or compilation and malformed input fails at the boundary.

When an operation can be confirmed, rejected or unknown, preserve all three outcomes through serialization and default values.
