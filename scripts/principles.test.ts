import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { flattenSkills, readManifest } from "./skill-manager";

const skills = resolve(import.meta.dir, "../skills");
const principles = join(skills, "principles");
const localNames = [...new Bun.Glob("*/SKILL.md").scanSync({ cwd: principles })]
  .map(entry => entry.split("/")[0]!).sort();
const manifest = readManifest();
const declared = flattenSkills(manifest).filter(skill => skill.name.startsWith("principle-"));
const names = declared.map(skill => skill.name).sort();

test("Super Flora routes to principle skills from playbooks only", () => {
  const directory = join(skills, "super-flora");
  const entry = readFileSync(join(directory, "SKILL.md"), "utf8");
  expect(entry).not.toMatch(/\bprinciple-[a-z0-9-]+/);
  const playbooks = new Bun.Glob("playbooks/*.md").scanSync({ cwd: directory });
  const references = [...playbooks].flatMap(path => {
    const text = readFileSync(join(directory, path), "utf8");
    return [...text.matchAll(/`(principle-[a-z0-9-]+)`/g)].map(match => match[1]!);
  });
  expect([...new Set(references)].sort()).toEqual(names);
});

test("Design and best-of-n check shared premises before choosing a proposal", () => {
  const design = readFileSync(join(skills, "super-flora/playbooks/design.md"), "utf8");
  const bestOfN = readFileSync(join(skills, "multiagents/best-of-n/SKILL.md"), "utf8");
  expect(design).toMatch(/`principle-challenge-shared-assumptions`[\s\S]*Explain the rationale for the selected solution/);
  expect(bestOfN).toMatch(/`principle-challenge-shared-assumptions`[\s\S]*remove author and model names/);
});

test("The principle preset covers local and upstream skills", () => {
  expect(manifest.presets["原则"]?.toSorted()).toEqual(names);
  const local = declared.filter(skill => skill.source.type === "local");
  expect(local.map(skill => skill.name).sort()).toEqual(localNames);
  expect(localNames).toEqual(["principle-challenge-shared-assumptions", "principle-preserve-task-continuity"]);
  expect(declared).toHaveLength(25);
  for (const skill of declared) {
    const expected = skill.source.type === "local"
      ? join(principles, skill.name)
      : `https://github.com/cursor/plugins/tree/main/pstack/skills/${skill.name}`;
    expect(skill.source.ref).toBe(expected);
    expect(skill.deploy_to).toContain("codex");
  }
});

test("Local principle skills require explicit invocation", () => {
  for (const name of localNames) {
    const directory = join(principles, name);
    const markdown = readFileSync(join(directory, "SKILL.md"), "utf8");
    const header = markdown.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    expect(Bun.YAML.parse(header)).toMatchObject({ name, "disable-model-invocation": true });
    const config = readFileSync(join(directory, "agents/openai.yaml"), "utf8");
    expect(Bun.YAML.parse(config)).toMatchObject({ policy: { allow_implicit_invocation: false } });
  }
});
