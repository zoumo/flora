import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { flattenSkills, readManifest } from "./skill-manager";

const skills = resolve(import.meta.dir, "../skills");
const principles = join(skills, "principles");
const entries = [...new Bun.Glob("*/SKILL.md").scanSync({ cwd: principles })]
  .map(entry => entry.split("/")[0]!).sort();

test("Super Flora references the local principle skills deployed by the manifest", () => {
  const index = readFileSync(join(skills, "super-flora/SKILL.md"), "utf8");
  const references = [...index.matchAll(/`(principle-[a-z0-9-]+)`/g)].map(match => match[1]!);
  const declared = flattenSkills(readManifest()).filter(skill => skill.name.startsWith("principle-"));
  expect(entries.length).toBeGreaterThan(0);
  expect([...new Set(references)].sort()).toEqual(entries);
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
