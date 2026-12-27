---
name: best-of-n
description: Compare independent proposals for major design decisions or competing solutions to the same task. Use blind review for tradeoffs and metrics for measurable outcomes.
---

# Choose or combine proposals

As moderator, use `flora-dispatch` for all assignments. You own the final decision.

For design decisions, request proposals by default. Ask for runnable prototypes only when observing behavior or measuring results can distinguish the options. Keep each prototype focused on that question.

1. Define the deliverable, inputs, baseline, hard constraints, acceptance scenarios, and attempt budget. Agree on ranking metrics or tradeoffs up front. Flag preferences only the user can decide.
2. Send the same brief to two independent agents by default. Give each a separate output location. Request a complete, versioned solution with costs and key assumptions.
   - For designs, resolve task `design` with roles `best-of-n.candidate.a`, `best-of-n.candidate.b`, and `best-of-n.candidate.c` in order. Start the first two available, or all three if requested. Use the next available candidate within budget if a launch fails or a submission is missing or incomplete.
   - Check that the host can honor each configured provider, model, and effort before dispatch. Skip unavailable routes and report why. Never substitute a host default for a configured candidate.
   - For other work, use the matching task and role `best-of-n.candidate`.
   - If fewer than two independent agents can start or fewer than two complete submissions arrive within budget, stop with `BLOCKED`. Report the count and failures. Judges do not count.
3. Resolve differences in how agents interpret the goal. If all proposals share an untested premise, use `principle-challenge-shared-assumptions` and include an alternative without that premise within budget.
4. Run the same required checks under the same conditions for each candidate. If none qualify, list failed checks and stop. Compare qualifying candidates.
   - For design tradeoffs, remove author and model names. Give an independent judge (task `review`, role `best-of-n.judge`) only the anonymous proposals, criteria, and relevant evidence. Ask for a reasoned comparison against each original scenario.
   - For measurable outcomes, rank by the agreed metrics. Repeat noisy measurements and report ranges. Treat differences within measurement noise as ties. Pass/fail checks alone cannot rank passing candidates.
5. Choose a qualifying proposal as a starting point. Adopt compatible improvements from other proposals when they help. Evaluate any combined solution as a new version against the same criteria. Verify decisive assumptions with evidence or prototypes and retest the final solution against the original scenarios. If the criteria cannot distinguish finalists, report the tie or missing evidence.

Return the final solution, rationale, sources of adopted changes, and results by version. Flag unresolved objections, assumptions, missing submissions, or limits on independent review.
