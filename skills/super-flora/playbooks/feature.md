# Implement a feature

1. Define scope, exclusions, and behavior to preserve from the request and plan. Specify inputs and observable acceptance criteria. Record new requirements separately. Get user approval for scope changes.
2. Identify user entry points and affected callers. For new data or shared state, use `principle-foundational-thinking` to trace a real input, its structure, owner, and lifetime.
3. [Choose a design](design.md) if behavior or structure is still open. At handoff, use `principle-preserve-task-continuity` to pass on scope, criteria, rationale, and evidence.
4. Implement the design for new and existing inputs. If several paths interpret the same state, use `principle-model-the-domain` to align transitions. If types allow invalid combinations, use `principle-type-system-discipline` to constrain construction.
5. Exercise the real entry point and test affected callers. For each criterion, record evidence or a pending check and its environment.
6. [Submit the PR](create-pr.md) with the results.
