import { expect, test } from "bun:test";
import { resolveModel, resolveSelection } from "../skills/multiagents/flora-models/resolve";

test("a role can explicitly inherit even with task and client defaults", () => {
  const config = {
    codex: {
      default: "worker",
      review: "reviewer",
      "design-council.judge": "inherit-parent",
    },
  };
  expect(resolveModel(config, "codex", "review", "design-council.judge")).toBe("inherit-parent");
  expect(resolveModel(config, "codex", "review", "review-panel.code-review")).toBe("reviewer");
  expect(resolveModel(config, "codex", "feature")).toBe("worker");
  expect(resolveModel(config, "claude_code", "review")).toBe("inherit-parent");
  expect(resolveModel({ codex: {} }, "codex", "review")).toBe("inherit-parent");
});

test("an invalid selection identifies the offending key", () => {
  const config = { codex: { review: " ", default: "worker" } };
  expect(() => resolveModel(config, "codex", "review")).toThrow("codex.review");
});

test("effort follows the selected model and the original model-only API still works", () => {
  const fix = { model: "coder", effort: "high" };
  const config = { codex: { fix, candidate: "worker" } };
  expect(resolveSelection(config, "codex", "fix")).toEqual(fix);
  expect(resolveModel(config, "codex", "fix")).toBe("coder");
  expect(resolveSelection(config, "codex", "fix", "candidate")).toEqual({ model: "worker" });
  const invalid = { codex: { fix: { ...fix, effort: "typo" } } };
  expect(() => resolveSelection(invalid, "codex", "fix")).toThrow("Invalid effort at codex.fix");
});
