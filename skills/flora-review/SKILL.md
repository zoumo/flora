---
name: flora-review
description: Review a PR, branch, commit, or working change against requirements and repository standards. Use ponytail-review for quality and return one evidence-based merge recommendation.
---

# Review a change

Work read-only. Perform all three checks yourself in one context. Keep the assigned scope across all checks.

## Establish the diff

Use the supplied base and target revisions. For a branch or PR, compare the target with its merge base against the requested base. Confirm both revisions resolve and inspect the commit list. For working changes, include in-scope untracked files unless the user requested staged changes only.

On follow-up, recheck open findings and limit new findings to the assigned delta and its direct effects. Consult surrounding code as needed. If the comparison is ambiguous, report what's missing. If the diff is empty, report that and stop.

## Spec

Start with the user's requirements and acceptance criteria. Check linked issues, commit references, and matching project specs. If sources conflict, flag the conflict. If no requirement is available, mark Spec unchecked and continue.

Trace each affected requirement through the actual entry point and callers. Check for missing, partial, incorrect, and unrequested behavior. Cite the requirement and the code that diverges.

## Standards

Read applicable project and directory instructions, including `CONTRIBUTING.md` and `CODING_STANDARDS.md` where present. Cite the rule and affected lines for each violation. Skip checks already enforced by tooling.

Even without written rules, check for these design problems:

- Unclear names, duplicated logic, repeated switches, and speculative abstractions.
- Feature envy, recurring groups of parameters, and primitives that obscure domain constraints.
- Changes scattered across modules or unrelated reasons to change one module.
- Long call chains, pass-through classes, and inherited behavior that subclasses reject.

Treat these as heuristics. Project rules take precedence. Report a concern only when you can show its consequence.

## Quality

Run `ponytail-review` directly in this context on the same revisions and scope. Apply its investigation and finding checks. Use the report format below for all three sections. If the skill is unavailable, mark Quality incomplete and explain why.

## Validate findings

Verify each trigger against reachable code. Compare with the base when attribution is unclear. Resolve conflicting evidence and group findings by root cause. Report each once with all sources.

Block on unmet requirements, introduced regressions, and significant security or data risks. Defer existing defects, new requirements, speculative safeguards, and incidental improvements by default. Flag any that violate a release requirement separately.

## Write the report

Open with the merge recommendation, blockers, and base → target revisions. Identify the reviewer and the paths, rules, and tests examined.

Use `## Spec · 需求`, `## Standards · 规范`, and `## Quality · 质量` in order. Separate sections with `---`. Sort each by 🔴 P1, 🟠 P2, then 🟡 P3. For a completed section with no findings, write `未发现问题` and cite the evidence. For incomplete reviews, list gaps and reasons.

State each finding's severity, scope, and reason for blocking or allowing merge. Distinguish in-scope blockers, nonblocking findings, and unrelated issues. Cite the release requirement for any out-of-scope blocker. Fixes require separate authorization.

Name the main risk in the heading. Describe the observable consequence in bold. Use one sentence per table row.

```markdown
### 🔴 P1　<触发场景与风险>

**<谁会遇到什么具体后果>**

| | |
|---|---|
| 触发条件 | <出现问题所需的最小场景> |
| 问题原因 | <哪一步做错了，为什么会导致该后果> |
| 修复建议 | <改哪里，如何避免该后果> |
| 可信度 | <验证方式和关键证据，附代码路径与行号> |
```

For `问题原因`, compare actual behavior with the cited requirement in Spec or the cited rule in Standards. In Quality, explain the cause through a reproduction or code path.

For `可信度`, distinguish reproduced, statically confirmed, and unverified findings. Preserve scope and uncertainty. Include only recorded reproduction counts. Never infer production frequency from those counts.
