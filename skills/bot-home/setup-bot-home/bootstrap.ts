import { lstatSync, mkdirSync, readFileSync, writeFileSync, type Stats } from "node:fs";
import { isAbsolute, join, parse, sep } from "node:path";
import { parseArgs } from "node:util";

function stat(path: string): Stats | undefined {
  try {
    return lstatSync(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

function homeRoot(requested: string): string {
  let directory = parse(requested).root;
  const segments = requested.slice(directory.length).split(sep === "\\" ? /[\\/]/ : "/");
  for (const segment of segments) {
    if (!segment || segment === ".") continue;
    directory = join(directory, segment);
    if (!stat(directory)?.isDirectory()) {
      throw new Error(`Expected a directory without symlinks at ${directory}. Use the physical Home path.`);
    }
  }
  return directory;
}

function projects(entries: string[]): string {
  const repos = new Map<string, Record<string, string>>();
  for (const entry of entries) {
    const { key, ...fields } = JSON.parse(entry) as { key: string; path: string; [field: string]: unknown };
    if (typeof key !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(key) || repos.has(key) ||
      typeof fields.path !== "string" || !(isAbsolute(fields.path) || fields.path.startsWith("$HOME/")) ||
      Object.entries(fields).some(([field, value]) =>
        !["path", "remote", "default_base", "description"].includes(field) || typeof value !== "string")) {
      throw new Error("Each --repo requires a unique key, an absolute or $HOME/ path, and optional remote, default_base and description strings.");
    }
    repos.set(key, fields as Record<string, string>);
  }
  return repos.size ? Bun.YAML.stringify({ version: 1, repos: Object.fromEntries(repos) }, null, 2) + "\n"
    : "version: 1\nrepos: {}\n";
}

function main() {
  const { values } = parseArgs({
    options: {
      root: { type: "string" },
      mode: { type: "string" },
      identity: { type: "string" },
      preferences: { type: "string" },
      repo: { type: "string", multiple: true },
      apply: { type: "boolean" },
      help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log("bun bootstrap.ts --root <absolute-existing-directory> --mode <home|orca> [--identity <text>] [--preferences <text>] [--repo <json>]... [--apply]");
    return;
  }
  if (!values.root || !isAbsolute(values.root) || !["home", "orca"].includes(values.mode ?? "")) {
    throw new Error("Specify an absolute --root and --mode home or orca.");
  }
  const root = homeRoot(values.root);
  const botFile = stat(join(root, "bot.json"));
  if (values.mode === "orca" ? !botFile?.isFile() : botFile !== undefined) {
    throw new Error("Home mode does not match the target: Orca mode requires a regular bot.json; Home mode will not touch a root with bot.json.");
  }

  const workflow = "按名称使用宿主全局技能。规划用 `plan-bot-work`，已授权实施用 `orchestrate-bot-work`，交付收尾用 `finish-bot-work`。缺项时报告技能名称，沿用原工单和授权，不自动安装或在 Bot 内部署技能。";
  const entries = [
    { path: "SOUL.md", content: [
      "# 身份与工作流",
      values.identity ?? "在此记录职责、服务对象和回复语言。",
      "## 协作偏好",
      values.preferences ?? "在此记录协作方式和交付停止点。授权来自用户，不从默认偏好推断。",
      "## 工程入口",
      "按 [项目清单](projects.yaml) 核对仓库及目标版本指令。",
      workflow,
      "工单放在 `tasks/<slug>/spec.md`。长期事实记入 [MEMORY.md](MEMORY.md)，历史记录从 [工程归档](memory/changelog.md) 检索。",
    ].join("\n\n") + "\n" },
    { path: "projects.yaml", content: projects(values.repo ?? []) },
    { path: "tasks" },
    { path: "memory" },
    { path: "memory/changelog" },
    { path: "memory/changelog.md", content: "# 工程归档\n\n按日期、项目或工单在 `memory/changelog/` 检索；以目标版本和原始证据为准。\n" },
    { path: "MEMORY.md", content: "# 工程记忆\n\n长期事实每行一条，按需将主题细节放入 `memory/<topic>.md`。进行中事项和授权查原工单。\n" },
  ];
  if (values.mode === "home") {
    entries.push({ path: "AGENTS.md", content: "# Home Repo\n\n工作流与身份见 [SOUL.md](SOUL.md)。长期记忆见 [MEMORY.md](MEMORY.md)。\n" });
  }

  const plan = entries.map(entry => {
    const target = join(root, entry.path);
    const existing = stat(target);
    if (existing && (entry.content === undefined ? !existing.isDirectory() : !existing.isFile())) {
      throw new Error(`Path is occupied by a symlink or unexpected file type: ${target}`);
    }
    return { ...entry, target, existing };
  });
  console.log(`${values.apply ? "Apply" : "Preview"} ${values.mode}: ${root}`);
  if (values.mode === "orca") console.log("Host-managed (untouched): AGENTS.md, CLAUDE.md, bot.json");
  for (const { path, content, target, existing } of plan) {
    if (existing) {
      console.log(`Keep ${target}`);
      if (path === "SOUL.md" && !readFileSync(target, "utf8").includes(workflow)) {
        console.log(`建议核对 SOUL.md，仅在缺少等效规范且获授权时合并：\n${workflow}`);
      }
      continue;
    }
    if (values.apply) {
      if (content === undefined) mkdirSync(target);
      else writeFileSync(target, content, { flag: "wx" });
    }
    console.log(`${values.apply ? "Created" : "Would create"} ${target}`);
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
