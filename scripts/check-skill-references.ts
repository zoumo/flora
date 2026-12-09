import { readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";

const repository = resolve(import.meta.dir, "..");
const documents = new Bun.Glob("*/**/*.md");

export function invalidSkillReferences(markdown: string, document: string, entry: string): string[] {
  const invalid = new Set<string>();

  function check(target: string) {
    const rawPath = target.split(/[?#]/, 1)[0]!.replaceAll("\\", "/");
    if (rawPath.startsWith("//") || /^(?!file:)[a-z][a-z\d+.-]+:/i.test(rawPath)) return;

    let path: string;
    try { path = decodeURIComponent(rawPath); } catch { path = rawPath; }
    if (!/(?:^|\/)SKILL\.md$/i.test(path)) return;
    if (resolve(dirname(document), path) !== entry) invalid.add(target);
  }

  function checkImports(text: string) {
    for (const match of text.matchAll(/(?:^|\s)@([^\s<>`]+[\\/]SKILL\.md)(?=$|[\s#?.,;:!?。，])/gi)) {
      check(match[1]!);
    }
  }

  Bun.markdown.render(markdown, {
    link(_label, { href }) { check(href); return ""; },
    text(content) { checkImports(content); return ""; },
    codespan(content) { checkImports(content); return ""; },
  });
  return [...invalid];
}

export function scanSkillReferences(): string[] {
  const errors: string[] = [];
  for (const root of ["skills", ".agent/skills"]) {
    const directory = resolve(repository, root);
    const files = [...documents.scanSync({ cwd: directory, absolute: true })].sort();
    const entries = new Set(files.filter(file => file.endsWith("/SKILL.md")));

    for (const file of files) {
      let folder = dirname(file);
      while (folder !== directory && !entries.has(resolve(folder, "SKILL.md"))) folder = dirname(folder);
      if (folder === directory) continue;
      for (const target of invalidSkillReferences(readFileSync(file, "utf8"), file, resolve(folder, "SKILL.md"))) {
        errors.push(`${relative(repository, file)}: use the skill name instead of ${target}`);
      }
    }
  }
  return errors;
}

if (import.meta.main) {
  const errors = scanSkillReferences();
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  }
}
