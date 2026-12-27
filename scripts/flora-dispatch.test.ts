import { expect, test } from "bun:test";
import { resolveModel, resolveSelection } from "../skills/multiagents/flora-dispatch/resolve";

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

test("provider, model, and effort resolve together and trim whitespace", () => {
  const config = {
    orca: {
      feature: { provider: " codex ", model: " group/coder ", effort: "high" },
    },
  };
  expect(resolveSelection(config, "orca", "feature")).toEqual({
    provider: "codex",
    model: "group/coder",
    effort: "high",
  });
});

test("a provider-only entry inherits the parent model", () => {
  const config = { orca: { design: { provider: "claude" } } };
  expect(resolveSelection(config, "orca", "design")).toEqual({
    provider: "claude",
    model: "inherit-parent",
  });
  expect(resolveModel(config, "orca", "design")).toBe("inherit-parent");
});

test("role-level overrides do not inherit provider or effort from task or default", () => {
  const config = {
    orca: {
      default: { provider: "codex", model: "worker", effort: "medium" },
      review: { provider: "claude", model: "reviewer", effort: "high" },
      "review-panel.code-review": "inherit-parent",
      "review-panel.ponytail-review": { provider: "inherit-parent", model: "inherit-parent" },
    },
  };
  expect(resolveSelection(config, "orca", "review", "review-panel.code-review")).toEqual({
    model: "inherit-parent",
  });
  expect(resolveSelection(config, "orca", "review", "review-panel.ponytail-review")).toEqual({
    provider: "inherit-parent",
    model: "inherit-parent",
  });
});

test("invalid provider and entries missing both model and provider throw with key path", () => {
  expect(() => resolveSelection({ orca: { fix: { provider: " ", model: "coder" } } }, "orca", "fix"))
    .toThrow("Invalid provider at orca.fix");
  expect(() => resolveSelection({ orca: { fix: { provider: 123, model: "coder" } } }, "orca", "fix"))
    .toThrow("Invalid provider at orca.fix");
  expect(() => resolveSelection({ orca: { fix: {} } }, "orca", "fix"))
    .toThrow("Invalid model at orca.fix");
  expect(() => resolveSelection({ orca: { fix: { effort: "high" } } }, "orca", "fix"))
    .toThrow("Invalid model at orca.fix");
});
