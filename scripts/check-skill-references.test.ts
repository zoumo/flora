import { expect, test } from "bun:test";
import { invalidSkillReferences, scanSkillReferences } from "./check-skill-references";

const entry = "/repo/skills/example/SKILL.md";
const document = "/repo/skills/example/playbooks/design.md";

test("Rejects local links and imports to another skill", () => {
  const markdown = [
    "[relative](../../multiagents/design-council/SKILL.md#rules)",
    "[absolute](/Users/jim/.codex/skills/flora-dispatch/SKILL.md)",
    "[home](~/.codex/skills/flora-dispatch/SKILL.md)",
    "[Windows](C:/skills/flora-dispatch/SKILL.md)",
    "[file](file:///Users/jim/.codex/skills/flora-dispatch/SKILL.md)",
    "[reference-style][review]",
    "",
    "[review]: <../../review panel/SKILL.md>",
    "",
    "@../execution/diagnose/SKILL.md",
    "",
    "`@/Users/jim/.codex/skills/best-of-n/SKILL.md`",
  ].join("\n");
  expect(invalidSkillReferences(markdown, document, entry)).toEqual([
    "../../multiagents/design-council/SKILL.md#rules",
    "/Users/jim/.codex/skills/flora-dispatch/SKILL.md",
    "~/.codex/skills/flora-dispatch/SKILL.md",
    "C:/skills/flora-dispatch/SKILL.md",
    "file:///Users/jim/.codex/skills/flora-dispatch/SKILL.md",
    "../../review panel/SKILL.md",
    "../execution/diagnose/SKILL.md",
    "/Users/jim/.codex/skills/best-of-n/SKILL.md",
  ]);
});

test("Allows names, regular links, and file paths used as data", () => {
  const markdown = [
    "Use `design-council`.",
    "[current skill](../SKILL.md)",
    "[resource](../references/guide.md)",
    "[upstream source](https://example.com/skills/flora-dispatch/SKILL.md)",
    "Edit `skills/example/SKILL.md`.",
    "",
    "```markdown",
    "[example](../another/SKILL.md)",
    "```",
  ].join("\n");
  expect(invalidSkillReferences(markdown, document, entry)).toEqual([]);
});

test("Repository skills use names for cross-skill references", () => {
  expect(scanSkillReferences()).toEqual([]);
});
