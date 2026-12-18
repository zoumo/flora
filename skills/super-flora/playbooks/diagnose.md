# Diagnosis

1. Pin down the failing input, version, and environment.
2. State an observable prediction for each hypothesized cause. If two or more fixes share a premise and fail the same check, use `principle-attack-the-premise`. If successive fixes fail different cases that violate the same behavioral guarantee, use `principle-challenge-shared-assumptions` even when earlier cases now pass.
3. Run the smallest check that distinguishes the predictions and record the actual result.
4. Verify the cause at the first point where behavior diverges from expectations. If it is unclear whether to correct the upstream producer or handle a valid exceptional state downstream, use `principle-fix-root-causes` to check the contract on both sides.

Report the reproduction conditions, evidence for the root cause, and remaining uncertainties.
