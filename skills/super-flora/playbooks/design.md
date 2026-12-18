# Design

Load each principle skill by name and apply it only when the corresponding decision arises. Reuse guidance already in context.

1. Define the decision, hard constraints, and success criteria. When a new requirement changes an earlier assumption, use `principle-redesign-from-first-principles` to distinguish commitments that must be honored from limitations of the current implementation.
2. Develop candidate solutions. Choose comparisons that address the problem at hand.
   - Before adding or removing a field, abstraction, or layer, use `principle-laziness-protocol`. For an addition, identify a scenario in which reusing the existing structure would fail. For a removal, check whether callers rely on a distinct responsibility it fulfills.
   - When multiple components independently interpret the same state, use `principle-model-the-domain` to identify the source of truth and the owner of each state transition.
   - For an interaction or architectural trade-off without precedent, use `principle-exhaust-the-design-space` and compare the key differences through prototypes within the authorized scope.
3. Compare candidates using the same real-world scenario. Check any fact that could change the decision against evidence or through an experiment.
   - If all candidates depend on the same unverified premise, use `principle-attack-the-premise` before selecting a solution. Construct an alternative that removes that premise. For example, if every proposal adds an identifier, first test whether changing the scope of uniqueness of an existing identifier would meet the requirement.
   - For user experience decisions, use `principle-experience-first` to compare user effort and recovery from failure on the same task.
4. Explain the rationale for the selected solution, its costs, and how to verify it. Identify any unverified assumptions.

- For feature design, use `best-of-n` by default. Once all proposals are in, check for shared premises as described in step 3. Evaluate any necessary alternatives alongside the original proposals within the original budget before selecting a solution.
- For other major design decisions, use `design-council` by default. Before blind review, the moderator checks for shared premises and includes any necessary alternatives in the review. The designer synthesizes the proposals and tests the result against the original scenario. A single designer may handle a local, reversible decision or proceed when independent participants are unavailable. Document any independent comparisons omitted.
- If the user requests a single designer, have that designer complete steps 1 through 4 and document any independent comparisons omitted.

If the user asks to see the proposal first, present it and stop.
