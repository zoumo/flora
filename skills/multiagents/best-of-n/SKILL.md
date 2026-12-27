---
name: best-of-n
description: Compare independent proposals for major design decisions or competing solutions to the same task. Use blind review for tradeoffs and metrics for measurable outcomes.
---

# Choose or combine proposals

As moderator, use `flora-dispatch` for all assignments. You own the final decision.

For design decisions, request proposals by default. Ask for runnable prototypes only when observing behavior or measuring results can distinguish the options. Keep each prototype focused on that question.

1. Define the deliverable, inputs, baseline, hard constraints, acceptance scenarios, and attempt budget. Agree on ranking metrics or tradeoffs up front. Flag preferences only the user can decide.
2. Send the same brief to at least two independent agents. Use role `best-of-n.candidate` and task `design` for proposals or the matching task for other work. Give each agent a separate output location. Request a complete, versioned solution with costs and key assumptions.
3. Resolve differences in how agents interpret the goal. If all proposals share an untested premise, use `principle-challenge-shared-assumptions` and include an alternative without that premise within budget.
4. Run the same required checks under the same conditions for each candidate. If none qualify, list failed checks and stop. With only one submission, report its evaluation and stop. Compare qualifying candidates.
   - For design tradeoffs, remove author and model names. Give an independent judge (task `review`, role `best-of-n.judge`) only the anonymous proposals, criteria, and relevant evidence. Ask for a reasoned comparison against each original scenario.
   - For measurable outcomes, rank by the agreed metrics. Repeat noisy measurements and report ranges. Treat differences within measurement noise as ties. Pass/fail checks alone cannot rank passing candidates.
5. Choose a qualifying proposal as a starting point. Adopt compatible improvements from other proposals when they help. Evaluate any combined solution as a new version against the same criteria. Verify decisive assumptions with evidence or prototypes and retest the final solution against the original scenarios. If the criteria cannot distinguish finalists, report the tie or missing evidence.

Return the final solution, rationale, sources of adopted changes, and results by version. Flag unresolved objections, assumptions, missing submissions, or limits on independent review.
