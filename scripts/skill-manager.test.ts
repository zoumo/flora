import { expect, test } from "bun:test";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { add, remove, loadManifest, readManifest, flattenSkills, writeManifest } from "./skill-manager";

const fixture = () => ({ version: 2, deploy_to: ["claude_code", "codex", "grok", "pi"],
  presets: { test: ["keep"] }, sources: [{ ref: "owner/repo", skills: [{ name: "keep" }] }] });

type MockSkill = { name: string; source_type: string; source_ref?: string; presets: string[]; deployed_to: string[]; update?: string };
const readState = (path: string): MockSkill[] => JSON.parse(readFileSync(path, "utf8"));
const readCalls = (path: string): string[][] => readFileSync(path, "utf8").trim().split("\n").map(line => JSON.parse(line));

function declareLocalSkill(file: string, name: string): string {
  const path = join(dirname(file), "skills", name);
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, "SKILL.md"), `---\nname: ${name}\ndescription: Local test skill.\n---\n`);
  const manifest = readManifest(file);
  manifest.sources.push({ type: "local", ref: "skills", skills: [{ name, path: name, deploy_to: ["codex"] }] });
  writeManifest(manifest, file);
  return realpathSync(path);
}

test("A missing CLI reports installation instructions without creating files", () => {
  const home = mkdtempSync(join(tmpdir(), "flora-no-cli-"));
  try {
    const result = Bun.spawnSync([process.execPath, resolve(import.meta.dir, "skill-manager.ts"), "sync"], {
      env: { ...process.env, HOME: home, PATH: home },
    });
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain("skills-manager-cli was not found");
    expect(result.stderr.toString()).toContain("https://github.com/xingkongliang/skills-manager");
    expect(existsSync(join(home, ".skills-manager"))).toBe(false);
  } finally { rmSync(home, { recursive: true, force: true }); }
});

test("Git sources and preset references remain consistent", () => {
  const data = fixture();
  add(data, "https://github.com/owner/git/tree/main/skills/example", "example", ["test"]);
  expect(flattenSkills(data)[0]!.source.ref).toBe("https://github.com/owner/git/tree/main/skills/example");
  remove(data, "example");
  expect(data).toEqual(fixture());
  expect(() => loadManifest({ ...data, presets: { test: ["missing"] } })).toThrow();
  expect(() => add(data, "owner/repo@keep")).toThrow();
});

function sandbox(action: (options: { run: (...args: string[]) => ReturnType<typeof Bun.spawnSync>; file: string; state: string; log: string; agents: string }) => void, refuse = false, agentsFail = false) {
  const dir = mkdtempSync(join(tmpdir(), "flora-sync-test-"));
  try {
    const file = join(dir, "manifest.yaml"), state = join(dir, "state.json"), log = join(dir, "calls.jsonl"),
      agents = join(dir, "agents.json"), cli = join(dir, "cli");
    writeFileSync(file, "# metadata\n" + Bun.YAML.stringify(fixture(), null, 2));
    writeFileSync(state, JSON.stringify([
      { name: "keep", source_type: "skillssh", presets: ["old"], deployed_to: [] },
      { name: "obsolete", source_type: "git", presets: [], deployed_to: [] },
      { name: "internal", source_type: "local", presets: ["private"], deployed_to: ["codex"] },
    ]));
    writeFileSync(agents, JSON.stringify([
      { key: "claude_code", display_name: "Claude Code", installed: true, enabled: true },
      { key: "codex", display_name: "Codex", installed: true, enabled: true },
      { key: "grok", display_name: "Grok Build CLI", installed: true, enabled: true },
      { key: "pi", display_name: "Pi", installed: true, enabled: true },
      { key: "antigravity", display_name: "Antigravity", installed: true, enabled: true },
    ]));
    writeFileSync(cli, `#!${process.execPath}
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {basename} from 'node:path';
let a=process.argv.slice(2); appendFileSync(process.env.FLORA_LOG,JSON.stringify(a)+'\\n');
if(a[0]==='--version'){console.log('test-cli');process.exit(0);}
a=a.slice(1);let rows=JSON.parse(readFileSync(process.env.FLORA_STATE,'utf8'));let out={};
if(a[0]==='agents'&&a[1]==='list'){
 if(process.env.FLORA_AGENTS_FAIL==='true'){console.error('agent status unavailable');process.exit(7);}
 out=JSON.parse(readFileSync(process.env.FLORA_AGENTS,'utf8'));
}
if(a[0]==='skills'&&a[1]==='list')out=rows;
if(a[0]==='skills'&&a[1]==='install'){
 const local=a.includes('--local');
 rows.push({name:local?basename(a[2]):a[2].split('@').pop(),source_type:local?'local':'skillssh',source_ref:a[2],presets:[],deployed_to:[]});
}
if(a[0]==='skills'&&a[1]==='check'){
 const row=rows.find(r=>r.name===a[2]);
 out=[{update_status:row.update?'update_available':'up_to_date'}];
}
if(a[0]==='skills'&&a[1]==='update'){
 const row=rows.find(r=>r.name===a[2]);
 if(row.update==='held')out=[{refreshed:false,held_back_removals:['library: old.md']}];
 else {delete row.update;out=[{refreshed:true}];}
}
if(a[0]==='skills'&&a[1]==='remove'&&!a.includes('--dry-run'))rows=rows.filter(r=>!a.slice(2).includes(r.name));
if(a[0]==='skills'&&a[1]==='undeploy'){
 if(process.env.FLORA_REFUSE==='true')process.exit(7);
 const agents=a.filter((v,i)=>a[i-1]==='--agent');
 const row=rows.find(r=>r.name===a[2]);
 if(!a.includes('--dry-run'))row.deployed_to=row.deployed_to.filter(agent=>!agents.includes(agent));
}
if(a[0]==='skills'&&a[1]==='deploy'){
 if(a.includes('--dry-run')&&process.env.FLORA_REFUSE==='true')process.exit(7);
 if(!a.includes('--dry-run')){const end=a.indexOf('--agent');const names=a.slice(2,end);const agents=a.filter((v,i)=>a[i-1]==='--agent');for(const r of rows)if(names.includes(r.name))r.deployed_to=[...new Set([...r.deployed_to,...agents])];}
}
if(a[0]==='presets'&&a[1]==='list')out=[...new Set(rows.flatMap(r=>r.presets))].map(name=>({name}));
if(a[0]==='presets'&&a[1]==='add-skill')for(const r of rows)if(a.slice(3).includes(r.name))r.presets=[...new Set([...r.presets,a[2]])];
if(a[0]==='presets'&&a[1]==='remove-skill'&&process.env.FLORA_REFUSE!=='true')for(const r of rows)if(a.slice(3).includes(r.name))r.presets=r.presets.filter(p=>p!==a[2]);
writeFileSync(process.env.FLORA_STATE,JSON.stringify(rows));console.log(JSON.stringify(out));
`);
    chmodSync(cli, 0o755);
    const run = (...args: string[]) => Bun.spawnSync([process.execPath, resolve(import.meta.dir, "skill-manager.ts"),
      ...args, "--file", file, "--cli", cli], { cwd: tmpdir(), env: { ...process.env,
        FLORA_STATE: state, FLORA_LOG: log, FLORA_REFUSE: String(refuse),
        FLORA_AGENTS: agents, FLORA_AGENTS_FAIL: String(agentsFail) } });
    action({ run, file, state, log, agents });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test("sync removes obsolete skills, preserves local imports, and verifies all targets", () => {
  sandbox(({run, state}) => {
    const result = run("sync");
    expect(result.exitCode).toBe(0);
    const rows = readState(state);
    expect(rows.find(r => r.name === "obsolete")).toBeUndefined();
    expect(rows.find(r => r.name === "internal")?.deployed_to).toEqual(["codex"]);
    expect(rows.find(r => r.name === "keep")?.deployed_to).toEqual(fixture().deploy_to);
    expect(rows.find(r => r.name === "keep")?.presets).toEqual(["test"]);
  });
});

function botHomeManifest(file: string) {
  const manifest = readManifest();
  const source = manifest.sources.find(source => source.ref === "skills/bot-home")!;
  cpSync(resolve(import.meta.dir, "..", source.ref), join(dirname(file), source.ref), { recursive: true });
  const stages = manifest.presets["开发工作流"]!.filter(name => source.skills.some(skill => skill.name === name));
  return { ...manifest, sources: [source], presets: { "开发工作流": stages } };
}

test("full sync retires only the old Bot Home setup membership and keeps custom deployments and presets", () => {
  sandbox(({ run, file, state, log }) => {
    const manifest = botHomeManifest(file);
    writeManifest({ ...manifest, presets: { "开发工作流": ["setup-bot-home", ...manifest.presets["开发工作流"]] } }, file);
    expect(run("sync").exitCode).toBe(0);
    const old = readState(state);
    const setup = old.find(row => row.name === "setup-bot-home")!;
    expect(setup.presets).toEqual(["开发工作流"]);
    setup.presets.push("personal");
    setup.deployed_to.push("custom");
    old.find(row => row.name === "internal")!.presets.push("开发工作流");
    writeFileSync(state, JSON.stringify(old));
    writeManifest(manifest, file);
    expect(run("sync", "--dry-run").exitCode).toBe(0);
    expect(readState(state)).toEqual(old);
    expect(run("sync", "--local").exitCode).toBe(0);
    expect(readState(state)).toEqual(old);
    const expected = old.map(row => row === setup ? { ...row, presets: ["personal"] } : row);
    for (let attempt = 0; attempt < 2; attempt++) {
      expect(run("sync").exitCode).toBe(0);
      expect(readState(state)).toEqual(expected);
    }
    expect(readCalls(log).filter(call => call[2] === "remove-skill")).toEqual([
      ["--json", "presets", "remove-skill", "开发工作流", "setup-bot-home"],
    ]);
  });
});

test("sync reports a Bot Home preset removal that did not take effect", () => {
  sandbox(({ run, file, state }) => {
    const manifest = botHomeManifest(file);
    writeManifest(manifest, file);
    writeFileSync(state, JSON.stringify(flattenSkills(manifest, dirname(file)).map(skill => ({
      name: skill.name, source_type: "local", source_ref: skill.source.ref,
      presets: ["开发工作流"], deployed_to: skill.deploy_to,
    }))));
    const result = run("sync");
    expect(result.exitCode).toBe(1);
    expect(result.stderr?.toString()).toContain("Readback failed: setup-bot-home");
  }, true);
});

test("sync leaves a same-named setup from another local source in the workflow", () => {
  sandbox(({ run, file, state }) => {
    const path = declareLocalSkill(file, "setup-bot-home");
    const manifest = readManifest(file);
    manifest.presets["开发工作流"] = ["keep"];
    writeManifest(manifest, file);
    const custom = {
      name: "setup-bot-home", source_type: "local", source_ref: path, presets: ["开发工作流"], deployed_to: ["codex"],
    };
    writeFileSync(state, JSON.stringify([...readState(state), custom]));
    expect(run("sync").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === custom.name)).toEqual(custom);
  });
});

test("sync skips unavailable agents and deploys after they become available", () => {
  sandbox(({ run, state, log, agents }) => {
    writeFileSync(agents, JSON.stringify([
      { key: "claude_code", display_name: "Claude Code", installed: true, enabled: true },
      { key: "codex", display_name: "Codex", installed: true, enabled: true },
      { key: "grok", display_name: "Grok Build CLI", installed: false, enabled: true },
      { key: "pi", display_name: "Pi", installed: true, enabled: false },
    ]));
    const first = run("sync");
    expect(first.exitCode).toBe(0);
    expect(first.stderr?.toString()).toContain("Skipping deployment target grok (Grok Build CLI): agent is not installed.");
    expect(first.stderr?.toString()).toContain("Skipping deployment target pi (Pi): agent is disabled.");
    expect(readState(state).find(row => row.name === "keep")).toMatchObject({
      deployed_to: ["claude_code", "codex"], presets: ["test"],
    });
    const deployCalls = readCalls(log).filter(call => call[2] === "deploy" && !call.includes("--dry-run"));
    expect(deployCalls).toEqual([[
      "--json", "skills", "deploy", "keep", "--agent", "claude_code", "--agent", "codex",
    ]]);

    writeFileSync(agents, JSON.stringify([
      { key: "claude_code", display_name: "Claude Code", installed: true, enabled: true },
      { key: "codex", display_name: "Codex", installed: true, enabled: true },
      { key: "grok", display_name: "Grok Build CLI", installed: true, enabled: true },
      { key: "pi", display_name: "Pi", installed: true, enabled: true },
    ]));
    expect(run("sync").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === "keep")?.deployed_to).toEqual([
      "claude_code", "codex", "grok", "pi",
    ]);
  });
});

test("empty deployment targets still sync the library and presets without deploying", () => {
  sandbox(({ run, file, state, log }) => {
    const manifest = readManifest(file);
    manifest.deploy_to = [];
    writeManifest(manifest, file);
    writeFileSync(state, JSON.stringify([
      { name: "obsolete", source_type: "git", presets: [], deployed_to: [] },
      { name: "internal", source_type: "local", presets: ["private"], deployed_to: ["codex"] },
    ]));
    const result = run("sync");
    expect(result.exitCode).toBe(0);
    const keep = readState(state).find(row => row.name === "keep");
    expect(keep).toMatchObject({ source_type: "skillssh", deployed_to: [], presets: ["test"] });
    expect(readState(state).some(row => row.name === "obsolete")).toBe(false);
    expect(readCalls(log).some(call => call[2] === "deploy")).toBe(false);
  });
});

test("all unavailable targets are skipped without deploying to other agents", () => {
  sandbox(({ run, file, state, log, agents }) => {
    const manifest = readManifest(file);
    manifest.deploy_to = ["grok"];
    writeManifest(manifest, file);
    writeFileSync(agents, JSON.stringify([
      { key: "codex", display_name: "Codex", installed: true, enabled: true },
      { key: "antigravity", display_name: "Antigravity", installed: true, enabled: true },
      { key: "grok", display_name: "Grok Build CLI", installed: false, enabled: true },
    ]));
    const result = run("sync");
    expect(result.exitCode).toBe(0);
    expect(result.stderr?.toString()).toContain("Skipping deployment target grok (Grok Build CLI): agent is not installed.");
    expect(readState(state).find(row => row.name === "keep")).toMatchObject({ deployed_to: [], presets: ["test"] });
    expect(readCalls(log).some(call => call[2] === "deploy")).toBe(false);
  });
});

test("unknown deployment targets fail before changing state", () => {
  sandbox(({ run, file, state }) => {
    const manifest = readManifest(file);
    manifest.deploy_to.push("unknown_agent");
    writeManifest(manifest, file);
    const before = readFileSync(state, "utf8");
    const result = run("sync");
    expect(result.exitCode).toBe(1);
    expect(result.stderr?.toString()).toContain("Unknown deployment target: unknown_agent");
    expect(readFileSync(state, "utf8")).toBe(before);
  });
});

test("an agent status query failure aborts sync with its exit code", () => {
  sandbox(({ run, state }) => {
    const before = readFileSync(state, "utf8");
    const result = run("sync");
    expect(result.exitCode).toBe(7);
    expect(result.stderr?.toString()).toContain("agent status unavailable");
    expect(readFileSync(state, "utf8")).toBe(before);
  }, false, true);
});

test("a malformed agent status response fails before changing state", () => {
  sandbox(({ run, state, agents }) => {
    writeFileSync(agents, "{}");
    const before = readFileSync(state, "utf8");
    const result = run("sync");
    expect(result.exitCode).toBe(1);
    expect(result.stderr?.toString()).toContain("Invalid Skills Manager agents list response");
    expect(readFileSync(state, "utf8")).toBe(before);
  });
});

test("add and remove synchronize the manifest and the actual library", () => {
  sandbox(({run, file, state}) => {
    expect(run("add", "owner/repo@added", "--preset", "test").exitCode).toBe(0);
    expect(readManifest(file).presets.test).toContain("added");
    expect(readState(state).find(r=>r.name==='added')?.deployed_to).toEqual(fixture().deploy_to);
    expect(readFileSync(file,"utf8")).toContain("sources:\n  - ref: owner/repo\n");
    expect(run("remove", "added").exitCode).toBe(0);
    expect(flattenSkills(readManifest(file)).map(s=>s.name)).toEqual(["keep"]);
    expect(readState(state).some(r=>r.name==='added')).toBe(false);
    const text=readFileSync(file,"utf8");
    expect(run("remove","missing").exitCode).toBe(1);
    expect(readFileSync(file,"utf8")).toBe(text);
  });
});

test("disable preserves the library and presets across sync, enable restores deployments", () => {
  sandbox(({ run, file, state }) => {
    expect(run("enable", "keep").exitCode).toBe(0);
    const before = readState(state);
    expect(before.some(row => row.name === "obsolete")).toBe(true);
    expect(run("disable", "keep", "--dry-run").exitCode).toBe(0);
    expect(readState(state)).toEqual(before);
    expect(run("disable", "keep").exitCode).toBe(0);
    expect(readState(state)).toEqual(before.map(row => row.name === "keep" ? { ...row, deployed_to: [] } : row));
    expect(run("sync", "--dry-run").stdout?.toString()).toContain("keep: disabled");
    expect(run("sync").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === "keep")).toMatchObject({ deployed_to: [], presets: ["test"] });
    expect(run("enable", "keep").exitCode).toBe(0);
    expect(readManifest(file)).toEqual(fixture());
    expect(readState(state).find(row => row.name === "keep")?.deployed_to).toEqual(fixture().deploy_to);
  });
});

test("disabled local skills stay absent until enabled and respect their target override", () => {
  sandbox(({ run, file, state }) => {
    declareLocalSkill(file, "personal");
    expect(run("disable", "personal").exitCode).toBe(0);
    expect(run("sync", "--local").exitCode).toBe(0);
    expect(readState(state).some(row => row.name === "personal")).toBe(false);
    expect(run("enable", "personal").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === "personal")?.deployed_to).toEqual(["codex"]);
    expect(run("disable", "personal").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === "personal")?.deployed_to).toEqual([]);
  });
});

test("failed disable preserves the manifest and deployments", () => {
  sandbox(({ run, file, state }) => {
    const rows = readState(state);
    rows[0]!.deployed_to = ["codex"];
    writeFileSync(state, JSON.stringify(rows));
    expect(run("disable", "keep").exitCode).toBe(7);
    expect(readManifest(file)).toEqual(fixture());
    expect(readState(state)).toEqual(rows);
  }, true);
});

test("a conflict prevents deletion and manifest writes", () => {
  sandbox(({run,file,state}) => {
    const before=readFileSync(file,"utf8");
    expect(run("sync").exitCode).toBe(7);
    expect(readState(state).some(r=>r.name==='obsolete')).toBe(true);
    expect(readFileSync(file,"utf8")).toBe(before);
  }, true);
});

test("preview requires no CLI and changes no files", () => {
  sandbox(({run,file,state}) => {
    const before=readFileSync(state,"utf8"),text=readFileSync(file,"utf8");
    expect(run("add","owner/repo@preview","--dry-run").exitCode).toBe(0);
    expect(readFileSync(state,"utf8")).toBe(before);
    expect(readFileSync(file,"utf8")).toBe(text);
  });
});

test("Local sources resolve relative to the manifest and reject traversal", () => {
  sandbox(({ file }) => {
    const path = declareLocalSkill(file, "personal");
    const manifest = readManifest(file);
    expect(flattenSkills(manifest, dirname(file)).find(skill => skill.name === "personal")).toMatchObject({
      source: { type: "local", ref: path }, deploy_to: ["codex"],
    });
    manifest.sources.at(-1)!.skills[0]!.path = "../personal";
    expect(() => loadManifest(manifest)).toThrow("Invalid local skill path");
  });
});

test("Local sync installs from disk, respects overrides, and leaves other skills alone", () => {
  sandbox(({ run, file, state, log }) => {
    const path = declareLocalSkill(file, "personal");
    expect(run("sync", "--local", "--dry-run").stdout?.toString()).toContain(`personal: ${path} -> codex`);
    expect(existsSync(log)).toBe(false);
    expect(run("sync", "--local").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === "personal")).toMatchObject({
      source_type: "local", source_ref: path, deployed_to: ["codex"],
    });
    expect(readCalls(log)).toContainEqual(["--json", "skills", "install", path, "--local"]);
    expect(readState(state).find(row => row.name === "obsolete")).toBeDefined();
    expect(readState(state).find(row => row.name === "keep")?.presets).toEqual(["old"]);
    const previousCalls = readCalls(log).length;
    expect(run("sync", "--local").exitCode).toBe(0);
    expect(readCalls(log).slice(previousCalls).some(call => ["install", "deploy", "update"].includes(call[2] ?? ""))).toBe(false);
  });
});

test("A source conflict leaves the old install and still refreshes other local skills", () => {
  sandbox(({ run, file, state, log }) => {
    const path = declareLocalSkill(file, "personal");
    const manifest = readManifest(file);
    manifest.sources.at(-1)!.skills.push({ name: "internal", path: "internal" });
    const otherPath = join(dirname(path), "internal");
    mkdirSync(otherPath);
    writeFileSync(join(otherPath, "SKILL.md"), "---\nname: internal\n---\n");
    writeManifest(manifest, file);
    const original = readState(state);
    writeFileSync(state, JSON.stringify([...original, {
      name: "personal", source_type: "local", source_ref: path, presets: ["private"], deployed_to: ["codex"], update: "available",
    }]));
    const result = run("sync", "--local");
    expect(result.exitCode).toBe(1);
    expect(result.stderr?.toString()).toContain("internal: source conflict");
    expect(readCalls(log)).toContainEqual(["--json", "skills", "update", "personal"]);
    const after = readState(state);
    expect(after.find(row => row.name === "personal")).toMatchObject({ presets: ["private"], deployed_to: ["codex"] });
    expect(after.find(row => row.name === "internal")).toEqual(original.find(row => row.name === "internal"));
    expect(run("add", "owner/repo@added").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === "added")).toBeDefined();
    expect(run("remove", "personal").exitCode).toBe(0);
    expect(readState(state).find(row => row.name === "personal")).toBeDefined();
    expect(readManifest(file).sources.some(source => source.skills.some(skill => skill.name === "personal"))).toBe(false);
  });
});

test("A held-back refresh is reported and prevents third-party cleanup", () => {
  sandbox(({ run, file, state, log }) => {
    const path = declareLocalSkill(file, "personal");
    writeFileSync(state, JSON.stringify([...readState(state), {
      name: "personal", source_type: "local", source_ref: path, presets: [], deployed_to: ["codex"], update: "held",
    }]));
    const result = run("sync");
    expect(result.exitCode).toBe(1);
    expect(result.stderr?.toString()).toContain("personal: update held back: library: old.md");
    expect(readCalls(log).some(call => call[2] === "remove")).toBe(false);
  });
});
