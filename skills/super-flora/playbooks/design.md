# Design

Load each named principle at its decision point. Reuse guidance already in context.

## Choose designers

- For features, default to `best-of-n`. Check shared assumptions after collecting proposals. Compare alternatives within the original budget.
- For other major decisions, default to `design-council`. Before blind review, the moderator checks shared assumptions and includes any necessary alternatives. The designer combines proposals and tests the result against the original scenario.
- Use one designer when requested. A local, reversible decision or unavailable independent participants also permit solo work. Record omitted independent comparisons.

## Compare proposals

1. Define the decision, constraints, and success criteria. If requirements change assumptions, use `principle-redesign-from-first-principles` to separate commitments from implementation limits.
2. Develop candidates. Apply the relevant checks.
   - Before changing fields, abstractions, or layers, use `principle-laziness-protocol`. For additions, show where reuse fails. For removals, check which responsibilities callers need.
   - If components interpret shared state independently, use `principle-model-the-domain` to identify the authoritative state and each transition's owner.
   - For novel interactions or architectural tradeoffs, use `principle-exhaust-the-design-space` to prototype differences within scope.
3. Compare candidates on the same real task. Verify decisive claims with evidence or experiments.
   - If all candidates rely on an untested premise, use `principle-challenge-shared-assumptions` to test an alternative without that premise before selecting a solution.
   - For user experience, use `principle-experience-first` to compare effort and recovery from failure.
4. Explain the rationale for the selected solution, its costs, and how to verify it. List untested assumptions. If the user wants the proposal first, stop here.
