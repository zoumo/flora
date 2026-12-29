import { expect, test } from "bun:test";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { flattenSkills, readManifest } from "./skill-manager";

const stages = ["plan-bot-work", "orchestrate-bot-work", "finish-bot-work"];
const names = ["setup-bot-home", ...stages];
const sources = resolve(import.meta.dir, "../skills/bot-home");

function sandbox(run: (root: string) => void) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "flora-bot-home-"));
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function bootstrap(script: string, root: string, ...args: string[]) {
  const result = Bun.spawnSync([process.execPath, script, "--root", root, ...args]);
  return { code: result.exitCode, output: result.stdout.toString(), error: result.stderr.toString() };
}

const script = join(sources, "setup-bot-home/bootstrap.ts");

test("Bot Home entries resolve and each copied skill has only self-contained links", () => {
  const manifest = readManifest();
  const entries = flattenSkills(manifest).filter(skill => names.includes(skill.name));
  expect(entries.map(skill => skill.name)).toEqual(names);
  expect(manifest.presets["开发工作流"]).toEqual(expect.arrayContaining(stages));
  expect(manifest.presets["开发工作流"]).not.toContain("setup-bot-home");
  for (const { name, source, deploy_to, disabled } of entries) {
    expect(disabled).not.toBe(true);
    expect(deploy_to).toContain("codex");
    sandbox(root => {
      expect(basename(source.ref)).toBe(name);
      const installed = join(root, name);
      cpSync(source.ref, installed, { recursive: true });
      expect(readdirSync(root)).toEqual([name]);
      const entry = readFileSync(join(installed, "SKILL.md"), "utf8");
      expect(entry).toContain(`name: ${name}\n`);
      expect(entry).toContain("最小输入");
      if (name === "setup-bot-home") {
        const header = entry.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
        expect(Bun.YAML.parse(header)).toMatchObject({ "disable-model-invocation": true });
        const config = readFileSync(join(installed, "agents/openai.yaml"), "utf8");
        expect(Bun.YAML.parse(config)).toMatchObject({ policy: { allow_implicit_invocation: false } });
      } else {
        expect(entry).not.toContain("setup-bot-home");
      }
      Bun.markdown.render(entry, {
        link(_label, { href }) {
          const file = resolve(installed, href.split("#", 1)[0]!);
          expect(file.startsWith(installed + "/")).toBe(true);
          expect(readFileSync(file, "utf8").length).toBeGreaterThan(0);
          return "";
        },
      });
    });
  }
});

test("a standalone setup previews, initializes a blank Home and keeps single-repo data on rerun", () => {
  sandbox(root => {
    const standalone = join(root, "setup-bot-home");
    cpSync(join(sources, "setup-bot-home"), standalone, { recursive: true });
    const installed = join(standalone, "bootstrap.ts");
    const home = join(root, "home");
    mkdirSync(home);
    const repo = { path: "$HOME/src/app", default_base: "main" };
    const args = ["--mode", "home", "--identity", "我的身份", "--preferences", "只做本地交付",
      "--repo", JSON.stringify({ key: "app", ...repo })];
    expect(bootstrap(installed, home, ...args).output).toContain("Would create");
    expect(readdirSync(home)).toEqual([]);
    expect(bootstrap(installed, home, ...args, "--apply").code).toBe(0);
    expect(readFileSync(join(home, "AGENTS.md"), "utf8")).toContain("(SOUL.md)");
    const soul = readFileSync(join(home, "SOUL.md"), "utf8");
    expect(soul).toContain("只做本地交付");
    expect(soul).toContain("我的身份");
    expect(soul).toContain("全局");
    for (const name of stages) expect(soul).toContain(name);
    expect(soul).not.toContain("setup-bot-home");
    expect(readdirSync(home).sort()).toEqual(["AGENTS.md", "MEMORY.md", "SOUL.md", "memory", "projects.yaml", "tasks"]);
    expect(bootstrap(installed, home, ...args).output).not.toContain("建议核对");
    const catalog = join(home, "projects.yaml");
    expect(Bun.YAML.parse(readFileSync(catalog, "utf8"))).toEqual({ version: 1, repos: { app: repo } });
    const custom = {
      "AGENTS.md": "自定义入口", "SOUL.md": "自定义身份", "MEMORY.md": "", "tasks/task.md": "旧工单", "memory/topic.md": "旧记忆",
    };
    for (const [file, value] of Object.entries(custom)) writeFileSync(join(home, file), value);
    const rerun = bootstrap(installed, home, "--mode", "home", "--identity", "不同身份", "--apply");
    expect(rerun.code).toBe(0);
    expect(rerun.output).not.toContain("Created");
    for (const [file, value] of Object.entries(custom)) expect(readFileSync(join(home, file), "utf8")).toBe(value);
    expect(Bun.YAML.parse(readFileSync(catalog, "utf8"))).toEqual({ version: 1, repos: { app: repo } });
  });
});

test("Orca adoption adds missing data for multiple repositories without touching host files", () => {
  sandbox(home => {
    const host = { "AGENTS.md": "generated", "CLAUDE.md": "@AGENTS.md\n", "bot.json": '{"id":"fixture"}\n', "SOUL.md": "existing" };
    for (const [file, value] of Object.entries(host)) writeFileSync(join(home, file), value);
    expect(bootstrap(script, home, "--mode", "home", "--apply").code).toBe(1);
    expect(readdirSync(home).sort()).toEqual(Object.keys(host).sort());
    const repos = {
      app: { path: "/src/app", default_base: "main" },
      sdk: { path: "$HOME/src/sdk", description: "shared: SDK", remote: "git@example.com:example/sdk.git" },
    };
    const entries = Object.entries(repos).flatMap(([key, value]) => ["--repo", JSON.stringify({ key, ...value })]);
    const result = bootstrap(script, home, "--mode", "orca", "--apply", ...entries);
    expect(result.code).toBe(0);
    expect(result.output).toContain("Host-managed (untouched)");
    expect(result.output).toContain("建议核对 SOUL.md");
    for (const name of stages) expect(result.output).toContain(name);
    expect(readdirSync(home).sort()).toEqual([...Object.keys(host), "MEMORY.md", "memory", "projects.yaml", "tasks"].sort());
    const rerun = bootstrap(script, home, "--mode", "orca", "--apply");
    expect(rerun.code).toBe(0);
    expect(rerun.output).not.toContain("Created");
    for (const [file, value] of Object.entries(host)) expect(readFileSync(join(home, file), "utf8")).toBe(value);
    expect(Bun.YAML.parse(readFileSync(join(home, "projects.yaml"), "utf8"))).toEqual({ version: 1, repos });
  });
});

test("setup rejects linked ancestors before resolving parent segments or writing to either Home", () => {
  sandbox(root => {
    const inner = join(root, "outside", "inner");
    const alias = join(root, "alias");
    const direct = join(root, "home");
    const physical = join(root, "outside", "home");
    const nested = join(inner, "home");
    for (const folder of [direct, physical, nested]) mkdirSync(folder, { recursive: true });
    symlinkSync(inner, alias, "dir");

    for (const input of [alias + "/../home", alias + "/home"]) {
      const result = bootstrap(script, input, "--mode", "home", "--apply");
      expect(result.code).toBe(1);
      expect(result.error).toContain("physical");
      for (const folder of [direct, physical, nested]) expect(readdirSync(folder)).toEqual([]);
    }

    expect(bootstrap(script, physical, "--mode", "home", "--apply").code).toBe(0);
    expect(readFileSync(join(physical, "AGENTS.md"), "utf8")).toContain("SOUL.md");
    const rerun = bootstrap(script, physical + "/.", "--mode", "home", "--apply");
    expect(rerun.code).toBe(0);
    expect(rerun.output).not.toContain("Created");
    expect(readdirSync(direct)).toEqual([]);
    expect(readdirSync(nested)).toEqual([]);
  });
});

test("occupied and symlinked state paths fail before writes or traversal", () => {
  sandbox(root => {
    const home = join(root, "home");
    const external = join(root, "external");
    mkdirSync(home);
    mkdirSync(external);
    const alias = join(root, "alias");
    symlinkSync(external, alias, "dir");
    for (const path of [alias, alias + "/", alias + "/."]) {
      expect(bootstrap(script, path, "--mode", "home", "--apply").code).toBe(1);
    }
    symlinkSync(external, join(home, "memory"), "dir");
    const result = bootstrap(script, home, "--mode", "home", "--apply");
    expect(result.code).toBe(1);
    expect(result.error).toContain("symlink or unexpected file type");
    expect(readdirSync(home)).toEqual(["memory"]);
    expect(readdirSync(external)).toEqual([]);
  });
});
