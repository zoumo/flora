# Challenge a decision

1. Choose a challenger who neither designed nor implemented the change. Assign one question in a fresh context using `independent-challenge`. If unavailable, report the blocker.
2. Give the challenger the goal, constraints, permissions, version, and primary evidence. Share the proposal, tradeoffs, and repair history only after the challenger forms a judgment.
3. Record the verdict and reasons. If the decision stands, resume where work paused. Otherwise, [investigate missing evidence](investigate.md), [fix deviations](fix.md), [revisit failed assumptions](design.md), [remove special cases](refactor.md), or [repeat invalidated acceptance tests](verify.md).
4. Recheck affected results before resuming. Preserve permissions, stop conditions, repair counts, and review and acceptance requirements. Ask the user to decide changes to commitments, scope, or permissions.
