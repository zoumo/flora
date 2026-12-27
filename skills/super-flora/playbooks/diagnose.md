# Diagnose a failure

1. Record the failing input, version, and environment.
2. Predict an observable result for each possible cause.
   - If two fixes share a premise and fail the same check, use `principle-attack-the-premise`.
   - If successive fixes violate the same guarantee in different cases, use `principle-challenge-shared-assumptions` even if earlier cases now pass.
3. Run the smallest check that distinguishes the predictions. Record the result.
4. Confirm the first divergence. If a downstream exception might be valid, use `principle-fix-root-causes` to check both contracts before choosing where to fix it.

Report reproduction conditions, root cause evidence, and uncertainties.
