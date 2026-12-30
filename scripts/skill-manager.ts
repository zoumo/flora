#!/usr/bin/env bun
import { existsSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";

export const manifestPath = resolve(import.meta.dir, "../skill-manager.yaml");
export type Skill = { name: string; path?: string; deploy_to?: string[]; disabled?: boolean };
export type Source = { type?: "local"; ref: string; branch?: string; skills: Skill[] };
export type Manifest = { version: number; deploy_to: string[]; presets: Record<string, string[]>; sources: Source[] };

function relativePath(value: unknown): value is string {
  return typeof value === "string" && !/[\\:\x00]/.test(value) &&
    value.split("/").every(part => part && part !== "." && part !== "..");
}

function deploymentTargets(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(agent => typeof agent === "string" && /^[a-z_]+$/.test(agent)) &&
    new Set(value).size === value.length;
}

function localSkillPath(root: string, source: Source, skill: Skill): string {
  const directory = resolve(root, source.ref, skill.path!);
  const physicalRoot = realpathSync(root);
  const physicalDirectory = realpathSync(directory);
  const physicalEntry = realpathSync(join(directory, "SKILL.md"));
  const location = relative(physicalRoot, physicalDirectory);
  if (!location || location === ".." || location.startsWith(`..${sep}`) || isAbsolute(location) ||
    dirname(physicalEntry) !== physicalDirectory) {
    throw new Error(`Local skill is outside its repository directory: ${directory}`);
  }
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(physicalEntry, "utf8"));
  const metadata = header ? Bun.YAML.parse(header[1]!) as { name?: string } | null : null;
  if (metadata?.name !== skill.name) throw new Error(`Expected SKILL.md name ${skill.name}: ${directory}`);
  return physicalDirectory;
}

export function flattenSkills(data: Manifest, root = dirname(manifestPath)) {
  return data.sources.flatMap(source => source.skills.map(skill => {
    const ref = source.type === "local" ? localSkillPath(root, source, skill) :
      source.ref.startsWith("https://")
        ? (skill.path ? `${source.ref.replace(/\.git\/?$/, "")}/tree/${source.branch}/${skill.path}` : source.ref)
        : `${source.ref}@${skill.name}`;
    return { ...skill, deploy_to: skill.deploy_to ?? data.deploy_to, source: { ref, type: source.type ?? "remote" } };
  }));
}

export function loadManifest(value: unknown): Manifest {
  const data = value as Manifest | null;
  if (data?.version !== 2 || !Array.isArray(data.sources)) {
    throw new Error("Use manifest version 2 with a sources list.");
  }
  if (!deploymentTargets(data.deploy_to)) {
    throw new Error("Invalid shared deployment targets.");
  }
  const names = new Set<string>();
  const refs = new Set<string>();
  for (const source of data.sources) {
    const sourceKey = `${source?.type ?? "remote"}:${source?.ref}`;
    if (!source || typeof source.ref !== "string" || refs.has(sourceKey) ||
      (source.type === "local" ? !relativePath(source.ref) || source.branch !== undefined :
        source.type !== undefined || !/^(?:[\w.-]+\/[\w.-]+|https:\/\/\S+)$/.test(source.ref)) ||
      !Array.isArray(source.skills) || !source.skills.length) {
      throw new Error(`Invalid or duplicate source: ${source?.ref}`);
    }
    refs.add(sourceKey);
    for (const skill of source.skills) {
      if (!skill || typeof skill.name !== "string" || !/^[\w.-]+$/.test(skill.name) || names.has(skill.name)) {
        throw new Error(`Invalid or duplicate skill name: ${skill?.name}`);
      }
      names.add(skill.name);
      if (skill.disabled !== undefined && typeof skill.disabled !== "boolean") {
        throw new Error(`Expected a boolean for disabled: ${skill.name}`);
      }
      if (source.type === "local") {
        if (!relativePath(skill.path) || (skill.deploy_to !== undefined && !deploymentTargets(skill.deploy_to))) {
          throw new Error(`Invalid local skill path or deployment targets: ${skill.name}`);
        }
      } else if (skill.deploy_to !== undefined || (skill.path !== undefined &&
        (!relativePath(skill.path) || !source.ref.startsWith("https://") || !source.branch))) {
        throw new Error(`Invalid Git skill path or missing branch: ${skill.name}`);
      }
    }
  }
  if (!data.presets || typeof data.presets !== "object" || Array.isArray(data.presets)) {
    throw new Error("presets must map preset names to skill lists.");
  }
  for (const [preset, members] of Object.entries(data.presets)) {
    if (!preset.trim() || !Array.isArray(members) || new Set(members).size !== members.length ||
      members.some(name => typeof name !== "string" || !names.has(name))) {
      throw new Error(`Invalid preset or unknown skill: ${preset}`);
    }
  }
  return data;
}

export function readManifest(path = manifestPath): Manifest {
  return loadManifest(Bun.YAML.parse(readFileSync(path, "utf8")));
}

export function writeManifest(data: Manifest, path = manifestPath): void {
  loadManifest(data);
  const header = readFileSync(path, "utf8").split("\n").filter(line => line.startsWith("#")).join("\n");
  const temp = `${path}.${crypto.randomUUID()}.tmp`;
  try {
    const yaml = Bun.YAML.stringify(data, null, 2)
      .replace(/:\s*\n\s+(\[\]|\{\})(?=\n|$)/g, ": $1")
      .replace(/[ \t]+$/gm, "");
    writeFileSync(temp, `${header ? `${header}\n` : ""}${yaml.trimEnd()}\n`, { flag: "wx" });
    renameSync(temp, path);
  } finally {
    rmSync(temp, { force: true });
  }
}

class CommandError extends Error {
  constructor(public exitCode: number, command: string) {
    super(`Command failed: ${command}`);
  }
}

function run(command: string[], capture = false): string {
  const result = Bun.spawnSync(command, {
    stdin: "inherit", stdout: capture ? "pipe" : "inherit", stderr: "inherit",
  });
  if (result.exitCode !== 0) throw new CommandError(result.exitCode || 1, command[0]!);
  return capture ? (result.stdout?.toString() ?? "") : "";
}

function resolveCli(): string {
  const bin = join(homedir(), ".skills-manager/bin");
  const stamp = join(bin, ".version");
  const binary = join(bin, "skills-manager-cli");
  const bridge = existsSync(binary) ? binary : `${binary}.exe`;
  const stamped = existsSync(stamp) && statSync(stamp).size > 0;
  if (stamped && existsSync(bridge) && Bun.which(bridge)) return bridge;
  if (stamped || existsSync(bridge)) {
    throw new Error("Incomplete Skills Manager bridge. Open the Skills Manager app to repair it.");
  }
  const installed = Bun.which("skills-manager-cli");
  if (installed) return installed;
  throw new Error("skills-manager-cli was not found. Install Skills Manager from https://github.com/xingkongliang/skills-manager and add the CLI to PATH.");
}

type InstalledSkill = { name: string; source_type: string; source_ref?: string; presets: string[]; deployed_to: string[] };
type ResolvedSkill = ReturnType<typeof flattenSkills>[number];
type SkillsCli = (args: string[], capture?: boolean) => string;
type AgentStatus = { key: string; displayName?: string; installed: boolean; enabled: boolean };
type DeploymentPlan = {
  active: Set<string>;
  skipped: { key: string; displayName?: string; reason: string }[];
};

function listAgents(cli: SkillsCli): Map<string, AgentStatus> {
  let value: unknown;
  try { value = JSON.parse(cli(["agents", "list"], true)); }
  catch (error) {
    if (error instanceof SyntaxError) throw new Error("Invalid Skills Manager agents list response: expected JSON");
    throw error;
  }
  if (!Array.isArray(value)) throw new Error("Invalid Skills Manager agents list response: expected an array");
  const agents = new Map<string, AgentStatus>();
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error("Invalid Skills Manager agents list response: malformed agent entry");
    }
    const row = item as Record<string, unknown>;
    if (typeof row.key !== "string" || !row.key || typeof row.installed !== "boolean" || typeof row.enabled !== "boolean") {
      throw new Error("Invalid Skills Manager agents list response: malformed agent entry");
    }
    if (agents.has(row.key)) throw new Error(`Invalid Skills Manager agents list response: duplicate agent ${row.key}`);
    agents.set(row.key, {
      key: row.key,
      ...(typeof row.display_name === "string" ? { displayName: row.display_name } : {}),
      installed: row.installed,
      enabled: row.enabled,
    });
  }
  return agents;
}

function resolveDeploymentTargets(requested: Iterable<string>, agents: Map<string, AgentStatus>): DeploymentPlan {
  const active = new Set<string>();
  const skipped: DeploymentPlan["skipped"] = [];
  const unique = [...new Set(requested)];
  const unknown = unique.filter(key => !agents.has(key));
  if (unknown.length) throw new Error(`Unknown deployment target: ${unknown.join(", ")}`);
  for (const key of unique) {
    const agent = agents.get(key)!;
    if (!agent.installed) {
      skipped.push({ key, ...(agent.displayName ? { displayName: agent.displayName } : {}), reason: "agent is not installed" });
    } else if (!agent.enabled) {
      skipped.push({ key, ...(agent.displayName ? { displayName: agent.displayName } : {}), reason: "agent is disabled" });
    } else {
      active.add(key);
    }
  }
  return { active, skipped };
}

function reportSkippedTargets(plan: DeploymentPlan): void {
  for (const target of plan.skipped) {
    const label = target.displayName && target.displayName !== target.key
      ? `${target.key} (${target.displayName})`
      : target.key;
    console.warn(`Skipping deployment target ${label}: ${target.reason}.`);
  }
}

function matchesLocalSource(installed: InstalledSkill | undefined, skill: ResolvedSkill): boolean {
  if (installed?.source_type !== "local" || !installed.source_ref) return false;
  try { return realpathSync(installed.source_ref) === skill.source.ref; } catch { return false; }
}

function reconcileLocalSkills(skills: ResolvedSkill[], cli: SkillsCli, list: () => InstalledSkill[]): void {
  if (!skills.length) return;
  const before = new Map(list().map(row => [row.name, row]));
  const failures = new Map<string, string>();

  for (const skill of skills) {
    try {
      const installed = before.get(skill.name);
      if (!installed) {
        cli(["skills", "install", skill.source.ref, "--local"]);
      } else {
        if (!matchesLocalSource(installed, skill)) {
          throw new Error(`source conflict: ${installed.source_ref ?? installed.source_type}; expected ${skill.source.ref}`);
        }
        const [check] = JSON.parse(cli(["skills", "check", skill.name], true));
        if (check?.update_status === "update_available") {
          const [update] = JSON.parse(cli(["skills", "update", skill.name], true));
          if (!update?.refreshed) {
            const retained = update?.held_back_removals?.join(", ");
            throw new Error(retained ? `update held back: ${retained}` : (update?.error ?? "update did not refresh"));
          }
        } else if (check?.update_status !== "up_to_date") {
          throw new Error(check?.last_check_error ?? `unexpected update status: ${check?.update_status}`);
        }
      }
      const missing = skill.deploy_to.filter(agent => !installed?.deployed_to.includes(agent));
      if (missing.length) {
        const deploy = ["skills", "deploy", skill.name, ...missing.flatMap(agent => ["--agent", agent])];
        cli([...deploy, "--dry-run"]);
        cli(deploy);
      }
    } catch (error) {
      failures.set(skill.name, error instanceof Error ? error.message : String(error));
    }
  }

  const after = new Map(list().map(row => [row.name, row]));
  for (const skill of skills) {
    if (failures.has(skill.name)) continue;
    const installed = after.get(skill.name);
    if (!matchesLocalSource(installed, skill) || skill.deploy_to.some(agent => !installed?.deployed_to.includes(agent))) {
      failures.set(skill.name, "source or deployment readback failed");
    }
  }
  console.log(`Synced ${skills.length - failures.size}/${skills.length} local skills.`);
  if (failures.size) throw new Error([...failures].map(([name, failure]) => `${name}: ${failure}`).join("\n"));
}

function undeployDisabled(skills: ResolvedSkill[], cli: SkillsCli, list: () => InstalledSkill[]): void {
  if (!skills.length) return;
  const before = list();
  for (const skill of skills) {
    const row = before.find(item => item.name === skill.name);
    if (!row?.deployed_to.length) continue;
    if (skill.source.type === "local" ? !matchesLocalSource(row, skill) : row.source_type === "local") {
      throw new Error(`Source conflict: ${skill.name}`);
    }
    const args = ["skills", "undeploy", skill.name, ...row.deployed_to.flatMap(agent => ["--agent", agent])];
    cli([...args, "--dry-run"]);
    cli(args);
  }
  const after = list();
  for (const skill of skills) {
    const row = after.find(item => item.name === skill.name);
    if (row?.deployed_to.length || (!row && before.some(item => item.name === skill.name))) {
      throw new Error(`Disable readback failed: ${skill.name}`);
    }
  }
}

export function sync(data: Manifest, binary = resolveCli(), root = dirname(manifestPath), scope: "all" | "local" | "remote" = "all", only?: string): void {
  const cli = (args: string[], capture = false) => run([binary, "--json", ...args], capture);
  const list = (): InstalledSkill[] => JSON.parse(cli(["skills", "list"], true));
  run([binary, "--version"]);
  const agents = listAgents(cli);
  const configuredTargets = data.sources.flatMap(source =>
    source.skills.flatMap(skill => skill.deploy_to ?? data.deploy_to));
  resolveDeploymentTargets(configuredTargets, agents);
  const selected = data.sources.filter(source => scope === "all" || (source.type ?? "remote") === scope);
  const sources = only ? selected.map(source => ({
    ...source, skills: source.skills.filter(skill => skill.name === only),
  })) : selected;
  const selectedSkills = flattenSkills({ ...data, sources }, root);
  undeployDisabled(selectedSkills.filter(skill => skill.disabled), cli, list);
  const declared = selectedSkills.filter(skill => !skill.disabled);
  const plan = resolveDeploymentTargets(declared.flatMap(skill => skill.deploy_to), agents);
  reportSkippedTargets(plan);
  const deployable = declared.map(skill => ({
    ...skill,
    deploy_to: skill.deploy_to.filter(agent => plan.active.has(agent)),
  }));
  reconcileLocalSkills(deployable.filter(skill => skill.source.type === "local"), cli, list);
  const skills = deployable.filter(skill => skill.source.type === "remote");
  if (scope === "local" || (only && !skills.length)) return;
  const wanted = new Set(data.sources.flatMap(source => source.skills.map(skill => skill.name)));
  const remoteNames = new Set(skills.map(skill => skill.name));
  const before = list();
  const existing = new Set(before.map(skill => skill.name));
  // Local and internal imports have their own lifecycle.
  const obsolete = only ? [] : before.filter(skill => !wanted.has(skill.name) && skill.source_type !== "local").map(skill => skill.name);
  for (const skill of skills) {
    if (!existing.has(skill.name)) cli(["skills", "install", skill.source.ref]);
  }
  const deployTargets = data.deploy_to.filter(agent => plan.active.has(agent));
  const deploy = ["skills", "deploy", ...skills.map(skill => skill.name),
    ...deployTargets.flatMap(agent => ["--agent", agent])];
  if (skills.length && deployTargets.length) cli([...deploy, "--dry-run"]);
  if (obsolete.length) {
    cli(["skills", "remove", ...obsolete, "--dry-run"]);
    cli(["skills", "remove", ...obsolete, "--yes"]);
  }
  const current = list();
  const presets: { name: string }[] = JSON.parse(cli(["presets", "list"], true));
  const presetNames = new Set(presets.map(preset => preset.name));
  for (const [name, members] of Object.entries(data.presets)) {
    const desired = members.filter(member => declared.some(skill => skill.name === member));
    if (!desired.length && (only || members.length)) continue;
    if (!presetNames.has(name)) cli(["presets", "create", name]);
    const missing = desired.filter(member => !current.find(skill => skill.name === member)?.presets.includes(name));
    if (missing.length) cli(["presets", "add-skill", name, ...missing]);
  }
  for (const name of presetNames) {
    const extra = current.filter(skill => remoteNames.has(skill.name) && skill.presets.includes(name) &&
      !data.presets[name]?.includes(skill.name)).map(skill => skill.name);
    if (extra.length) cli(["presets", "remove-skill", name, ...extra]);
  }
  const workflow = "开发工作流";
  const setup = deployable.find(skill => skill.name === "setup-bot-home" && skill.source.type === "local" &&
    skill.source.ref === join(realpathSync(root), "skills/bot-home", skill.name) &&
    data.presets[workflow]?.includes(skill.name) === false);
  if (setup) {
    const installed = current.find(row => row.name === setup.name);
    if (installed?.presets.includes(workflow) && matchesLocalSource(installed, setup)) {
      cli(["presets", "remove-skill", workflow, setup.name]);
    }
  }
  if (skills.length && deployTargets.length) cli(deploy);
  const after = list();
  if (setup) {
    const actual = after.find(row => row.name === setup.name);
    if (!actual || !matchesLocalSource(actual, setup) || actual.presets.includes(workflow) ||
      setup.deploy_to.some(agent => !actual.deployed_to.includes(agent))) {
      throw new Error(`Readback failed: ${setup.name}`);
    }
  }
  for (const skill of skills) {
    const actual = after.find(row => row.name === skill.name);
    const expectedPresets = Object.entries(data.presets).filter(([, members]) => members.includes(skill.name)).map(([name]) => name).sort();
    if (!actual || deployTargets.some(agent => !actual.deployed_to.includes(agent)) ||
      JSON.stringify([...actual.presets].sort()) !== JSON.stringify(expectedPresets)) {
      throw new Error(`Readback failed: ${skill.name}`);
    }
  }
  if (after.some(skill => obsolete.includes(skill.name))) throw new Error("Removed skills remain in the library.");
  console.log(`Synced ${skills.length} skills. Removed ${obsolete.length}. Preserved ${after.filter(skill => !wanted.has(skill.name)).length} local imports.`);
}

export function add(data: Manifest, ref: string, name?: string, presets: string[] = []): void {
  const marketplace = /^([\w.-]+\/[\w.-]+)@([\w.-]+)$/.exec(ref);
  let skill: Skill;
  let sourceRef: string;
  let branch: string | undefined;
  if (marketplace) {
    if (name && name !== marketplace[2]) throw new Error("Marketplace names must match the install ref.");
    skill = { name: marketplace[2]! };
    sourceRef = marketplace[1]!;
  } else {
    if (!ref.startsWith("https://") || !name) throw new Error("Use owner/repo@skill, or an HTTPS Git URL with --name NAME.");
    const url = new URL(ref);
    const [root, tree] = url.pathname.split("/tree/");
    url.pathname = root!.replace(/\.git\/?$/, "").replace(/\/$/, "");
    url.search = "";
    url.hash = "";
    sourceRef = url.href;
    skill = { name };
    if (tree) {
      const [revision, ...parts] = tree.split("/");
      branch = revision;
      if (!parts.length) throw new Error("Use a repository URL or a URL with a skill subdirectory.");
      skill.path = parts.join("/");
    }
  }
  let source = data.sources.find(source => source.type !== "local" && source.ref === sourceRef);
  if (!source) {
    source = { ref: sourceRef, ...(branch ? { branch } : {}), skills: [] };
    data.sources.push(source);
  }
  if (branch && source.branch && branch !== source.branch) throw new Error(`Source uses branch ${source.branch}: ${sourceRef}`);
  if (branch) source.branch = branch;
  source.skills.push(skill);
  source.skills.sort((a, b) => a.name.localeCompare(b.name, "en"));
  data.sources.sort((a, b) => a.ref.localeCompare(b.ref, "en"));
  for (const preset of presets) {
    const members = data.presets[preset] ||= [];
    if (!members.includes(skill.name)) members.push(skill.name);
    members.sort();
  }
  loadManifest(data);
}

export function remove(data: Manifest, name: string): void {
  const source = data.sources.find(source => source.skills.some(skill => skill.name === name));
  if (!source) throw new Error(`Skill not found: ${name}`);
  source.skills = source.skills.filter(skill => skill.name !== name);
  data.sources = data.sources.filter(source => source.skills.length);
  for (const preset of Object.keys(data.presets)) data.presets[preset] = data.presets[preset]!.filter(member => member !== name);
}

function main(): void {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2), strict: true, allowPositionals: true,
    options: {
      name: { type: "string" }, preset: { type: "string", multiple: true },
      file: { type: "string" }, cli: { type: "string" },
      "dry-run": { type: "boolean" }, local: { type: "boolean" }, help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log("Usage: bun scripts/skill-manager.ts sync [--local] [--dry-run]\n       bun scripts/skill-manager.ts add REF [--name NAME] [--preset PRESET]\n       bun scripts/skill-manager.ts enable|disable|remove NAME\nOptions: --file PATH --cli PATH --dry-run");
    return;
  }
  const [command, ref] = positionals;
  if (!command || !["sync", "add", "remove", "enable", "disable"].includes(command) ||
    positionals.length !== (command === "sync" ? 1 : 2)) throw new Error("Use sync, add REF, enable NAME, disable NAME or remove NAME. See --help.");
  if (command !== "add" && (values.name || values.preset)) throw new Error("--name and --preset apply to add only.");
  if (values.local && command !== "sync") throw new Error("--local applies to sync only.");
  const path = values.file || manifestPath;
  const root = dirname(resolve(path));
  const data = readManifest(path);
  if (command === "enable" || command === "disable") {
    const skill = data.sources.flatMap(source => source.skills).find(item => item.name === ref);
    if (!skill) throw new Error(`Skill not found: ${ref}`);
    if (command === "disable") skill.disabled = true;
    else delete skill.disabled;
    if (!values["dry-run"]) {
      sync(data, values.cli || resolveCli(), root, "all", skill.name);
      writeManifest(data, path);
    }
    console.log(`${command} ${skill.name}`);
    return;
  }
  const removesLocal = command === "remove" && data.sources.some(source =>
    source.type === "local" && source.skills.some(skill => skill.name === ref));
  if (command === "add") add(data, ref!, values.name, values.preset);
  if (command === "remove") remove(data, ref!);
  if (values["dry-run"]) {
    for (const source of data.sources) {
      if (source.type !== "local" && !values.local) console.log(`${source.ref}: ${source.skills.length}`);
    }
    const declared = flattenSkills(data, root).filter(skill => !values.local || skill.source.type === "local");
    for (const skill of declared) {
      if (skill.disabled) console.log(`${skill.name}: disabled (undeploy)`);
      else if (skill.source.type === "local") console.log(`${skill.name}: ${skill.source.ref} -> ${skill.deploy_to.join(", ") || "library only"}`);
    }
    console.log(`Total: ${declared.length}. Targets: ${data.deploy_to.join(", ") || "library only"}`);
    return;
  }
  if (!removesLocal) sync(data, values.cli || resolveCli(), root, command === "sync" ? (values.local ? "local" : "all") : "remote");
  if (command !== "sync") writeManifest(data, path);
}

if (import.meta.main) {
  try { main(); }
  catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = error instanceof CommandError ? error.exitCode : 1;
  }
}
