import { homedir } from "node:os";
import { join } from "node:path";

function modelMap(value: unknown, key: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Expected an object at ${key}`);
  }
  return value as Record<string, unknown>;
}

type Selection = { model: string; effort?: string };

export function resolveSelection(config: unknown, client: string, task: string, role?: string): Selection {
  const clients = modelMap(config, "models.json");
  if (!Object.hasOwn(clients, client)) return { model: "inherit-parent" };
  const models = modelMap(clients[client], client);
  for (const key of [role, task, "default"]) {
    if (!key || !Object.hasOwn(models, key)) continue;
    const value = models[key];
    const entry = typeof value === "string" ? { model: value } : modelMap(value, `${client}.${key}`);
    const { model, effort } = entry;
    if (typeof model !== "string" || !model.trim()) {
      throw new Error(`Invalid model at ${client}.${key}`);
    }
    if (effort === undefined) return { model: model.trim() };
    if (typeof effort !== "string" || !/^(none|minimal|low|medium|high|xhigh|max|ultra|persistent)$/.test(effort)) {
      throw new Error(`Invalid effort at ${client}.${key}`);
    }
    return { model: model.trim(), effort };
  }
  return { model: "inherit-parent" };
}

export function resolveModel(config: unknown, client: string, task: string, role?: string): string {
  return resolveSelection(config, client, task, role).model;
}

if (import.meta.main) {
  const args = Bun.argv.slice(2);
  const asJson = args[0] === "--json";
  if (asJson) args.shift();
  const [client, task, role] = args;
  if (!client || !task) throw new Error("Usage: bun resolve.ts [--json] <client> <task> [role]");
  const file = Bun.file(join(homedir(), ".config/flora/models.json"));
  const config = await file.exists() ? await file.json() : {};
  const selection = resolveSelection(config, client, task, role);
  console.log(asJson ? JSON.stringify(selection) : selection.model);
}
