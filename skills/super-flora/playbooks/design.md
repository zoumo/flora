# Design

Load each named principle at its decision point. Reuse guidance already in context.

## Choose the design approach

If a moderator assigned you one proposal, develop it independently, return it, and stop.

Honor explicit requests for one designer or `best-of-n`. Otherwise, reuse settled decisions unless new evidence challenges them. Follow an established pattern when it fits. Run a cheap experiment if it can settle the question. If the choice is clear, skip to step 4.

For an open decision, use `best-of-n` if any of these apply:

- The choice shapes core architecture, state ownership, or public contracts.
- Reversing the choice would be costly.
- Viable approaches involve consequential tradeoffs that available evidence cannot resolve.

For other open decisions, have one designer sketch two materially different approaches. If independent designers are unavailable, use the same fallback and report the limitation.

## Compare proposals

Apply these checks during the comparison. Reuse the results from `best-of-n` when it runs.

1. Define the decision, constraints, and success criteria. If requirements change assumptions, use `principle-redesign-from-first-principles` to separate commitments from implementation limits.
2. Develop candidates. Apply the relevant checks.
   - Before changing fields, abstractions, or layers, use `principle-laziness-protocol`. For additions, show where reuse fails. For removals, check which responsibilities callers need.
   - If components interpret shared state independently, use `principle-model-the-domain` to identify the authoritative state and each transition's owner.
   - For novel interactions or architectural tradeoffs, use `principle-exhaust-the-design-space` to prototype differences within scope.
3. Compare candidates on the same real task. Verify decisive claims with evidence or experiments.
   - If all candidates rely on an untested premise, use `principle-challenge-shared-assumptions` to test an alternative without that premise before selecting a solution.
   - For user experience, use `principle-experience-first` to compare effort and recovery from failure.
4. Explain the rationale for the selected solution, its costs, and how to verify it. List untested assumptions. If the user wants the proposal first, stop here. When implementation is in scope, hand the selected design and evidence to one implementation owner.
