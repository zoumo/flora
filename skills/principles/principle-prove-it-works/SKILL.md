---
name: principle-prove-it-works
description: Verify a claim against the exact artifact and entry point users receive.
disable-model-invocation: true
---

# Prove It Works

1. Pair each claim with an observable outcome, artifact version and environment. Check the input or entry point the user will actually use.
2. Run the check and inspect its output. Confirm that the intended cases ran, the result came from that version and the check could detect the failure.
3. Report the evidence and anything skipped or simulated. Recheck affected claims after a change and distinguish self-tests from independent acceptance.

A successful configuration parse proves that the format is accepted. Claim a working connection only after observing a connection through that configuration.
