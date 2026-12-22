# Feature Implementation

1. Derive the goal, non-goals, and existing behavior to preserve from the user's request and any existing plan. Express acceptance criteria in terms of inputs and observable outcomes.
2. Identify the entry points users actually use and the affected callers. When introducing new data or shared state, use `principle-foundational-thinking` to trace a real input and establish the data's structure, ownership, and lifecycle.
3. Select a solution using the [feature design process](design.md). Establish the scope and acceptance criteria before implementation. At each handoff, use `principle-preserve-task-continuity` to pass both along with the design rationale and supporting evidence. Record new requirements separately and change scope only after the user confirms.
4. Implement the target behavior according to the selected design, covering affected existing inputs. If several code paths evaluate the same state, use `principle-model-the-domain` to define state transitions consistently. If the types permit invalid combinations, use `principle-type-system-discipline` to constrain how values can be constructed.
5. Verify each criterion through the actual entry points. Report the results and any gaps in coverage.
6. Once the feature passes verification, [submit the PR](pr.md#submission).
