import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { flattenSkills, readManifest } from "./skill-manager";

const skills = resolve(import.meta.dir, "../skills");
const principles = join(skills, "principles");
const entries = [...new Bun.Glob("*/SKILL.md").scanSync({ cwd: principles })]
  .map(entry => entry.split("/")[0]!).sort();

test("Super Flora routes to principle skills from playbooks only", () => {
  const directory = join(skills, "super-flora");
  const entry = readFileSync(join(directory, "SKILL.md"), "utf8");
  expect(entry).not.toMatch(/\bprinciple-[a-z0-9-]+/);
  const playbooks = new Bun.Glob("playbooks/*.md").scanSync({ cwd: directory });
  const references = [...playbooks].flatMap(path => {
    const text = readFileSync(join(directory, path), "utf8");
    return [...text.matchAll(/`(principle-[a-z0-9-]+)`/g)].map(match => match[1]!);
  });
  expect([...new Set(references)].sort()).toEqual(entries);
});

test("Design and council check shared premises before choosing a proposal", () => {
  const design = readFileSync(join(skills, "super-flora/playbooks/design.md"), "utf8");
  const council = readFileSync(join(skills, "multiagents/design-council/SKILL.md"), "utf8");
  expect(design).toMatch(/`principle-attack-the-premise`[\s\S]*Explain the rationale for the selected solution/);
  expect(council).toMatch(/`principle-attack-the-premise`[\s\S]*隐去作者和模型名/);
});

test("The manifest deploys the local principle skills", () => {
  const declared = flattenSkills(readManifest()).filter(skill => skill.name.startsWith("principle-"));
  expect(entries.length).toBeGreaterThan(0);
  expect(declared.map(skill => skill.name).sort()).toEqual(entries);
  for (const skill of declared) {
    expect(skill.source).toEqual({ type: "local", ref: join(principles, skill.name) });
    expect(skill.deploy_to).toContain("codex");
  }
});

test("Principle skills require explicit invocation", () => {
  for (const name of entries) {
    const directory = join(principles, name);
    const markdown = readFileSync(join(directory, "SKILL.md"), "utf8");
    const header = markdown.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    expect(Bun.YAML.parse(header)).toMatchObject({ name, "disable-model-invocation": true });
    const config = readFileSync(join(directory, "agents/openai.yaml"), "utf8");
    expect(Bun.YAML.parse(config)).toMatchObject({ policy: { allow_implicit_invocation: false } });
  }
});
