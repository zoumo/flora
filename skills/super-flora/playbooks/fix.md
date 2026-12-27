# Fix a defect

1. Record expected and actual behavior. If reproduction fails, identify missing inputs. Flag PR-only scenarios for follow-up.
2. If the cause is unclear, [diagnose it](diagnose.md). Prefer deletion or reuse. Before adding repeated exceptions, check whether redesign eliminates the defect class. Get user approval to narrow guarantees.
3. Make the smallest authorized root cause fix and add a regression check. For recurring reminders, use `principle-encode-lessons-in-structure` to detect the error at the earliest opportunity.
4. Compare the same scenario before and after the fix. Test affected behavior. After two failed attempts at the same cause, stop patching and [revisit the design](design.md).
5. [Submit standalone fixes](create-pr.md). During [PR repairs](follow-pr.md#limits-on-automated-repairs), return fixes and evidence for one combined update per round.
