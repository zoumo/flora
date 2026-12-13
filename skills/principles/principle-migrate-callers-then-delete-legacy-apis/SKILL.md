---
name: principle-migrate-callers-then-delete-legacy-apis
description: Replace an internal API and migrate all controlled callers in one delivery.
disable-model-invocation: true
---

# Migrate Callers Then Delete Legacy APIs

1. Find direct calls, generated clients, registrations, test doubles and documentation. Check whether any consumer ships independently or relies on a compatibility guarantee.
2. Move controlled callers to the new contract and remove the old API in the same change. Keep a transition only where a named external dependency requires it.
3. Regenerate affected artifacts, search for old symbols and exercise the migrated callers. Confirm that removing the old path did not also remove coverage of an error case.

For an independently released client, identify the first version that no longer needs the old API before scheduling its removal.
