import { homedir } from "node:os";
import { join } from "node:path";

function modelMap(value: unknown, key: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Expected an object at ${key}`);
  }
  return value as Record<string, unknown>;
}

export type Selection = { provider?: string; model: string; effort?: string };

export function resolveSelection(config: unknown, client: string, task: string, role?: string): Selection {
  const clients = modelMap(config, "models.json");
  if (!Object.hasOwn(clients, client)) return { model: "inherit-parent" };
  const models = modelMap(clients[client], client);
  for (const key of [role, task, "default"]) {
    if (!key || !Object.hasOwn(models, key)) continue;
    const value = models[key];
    const entry = typeof value === "string" ? { model: value } : modelMap(value, `${client}.${key}`);
    const { provider, model, effort } = entry;
    if (provider !== undefined && (typeof provider !== "string" || !provider.trim())) {
      throw new Error(`Invalid provider at ${client}.${key}`);
    }
    if (model !== undefined && (typeof model !== "string" || !model.trim())) {
      throw new Error(`Invalid model at ${client}.${key}`);
    }
    if (model === undefined && provider === undefined) {
      throw new Error(`Invalid model at ${client}.${key}`);
    }
    const resolvedModel = model === undefined ? "inherit-parent" : model.trim();
    if (effort !== undefined && (typeof effort !== "string" || !/^(none|minimal|low|medium|high|xhigh|max|ultra|persistent)$/.test(effort))) {
      throw new Error(`Invalid effort at ${client}.${key}`);
    }
    const selection: Selection = { model: resolvedModel };
    if (provider !== undefined) selection.provider = provider.trim();
    if (effort !== undefined) selection.effort = effort;
    return selection;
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
