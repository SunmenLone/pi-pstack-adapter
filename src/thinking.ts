import { type AdapterConfig, type ModelSpec, THINKING_LEVELS, type ThinkingLevel, panelEntries, poolEntries, splitModelSpec } from "./config.ts";
import { MODEL_ROLES, PANEL_ROLES, isPanelRole } from "./registry.ts";

export interface ThinkingModel {
  readonly reasoning?: boolean;
  readonly thinkingLevelMap?: Readonly<Partial<Record<string, string | null>>>;
}

export function t3PiProviderThinkingOptions(model: ThinkingModel): readonly ThinkingLevel[] {
  if (model.reasoning !== true) return [];
  const map = model.thinkingLevelMap;
  return THINKING_LEVELS.filter((level) => {
    const mapped = map?.[level];
    if (mapped === null) return false;
    return level === "xhigh" || level === "max" ? mapped !== undefined : true;
  });
}

export type ThinkingLookup = (model: string) => readonly ThinkingLevel[] | undefined;

export interface ThinkingProblem {
  readonly where: string;
  readonly spec: ModelSpec & { readonly thinking: ThinkingLevel };
  readonly allowed: readonly ThinkingLevel[];
}

export function thinkingProblems(config: AdapterConfig, lookup: ThinkingLookup, panels: readonly string[] = PANEL_ROLES): ThinkingProblem[] {
  const problems: ThinkingProblem[] = [];
  const check = (where: string, spec: ModelSpec): void => {
    if (spec.thinking === undefined) return;
    const allowed = lookup(spec.model);
    if (allowed === undefined || allowed.includes(spec.thinking)) return;
    problems.push({ where, spec: { model: spec.model, thinking: spec.thinking }, allowed });
  };
  const extraRoles = Object.keys(config.models)
    .filter((role) => !MODEL_ROLES.includes(role) && !isPanelRole(role))
    .sort();
  for (const role of [...MODEL_ROLES, ...extraRoles]) {
    const value = Object.hasOwn(config.models, role) ? config.models[role] : undefined;
    if (value === undefined) continue;
    const entries = poolEntries(value);
    entries.forEach((entry, index) => check(entries.length > 1 ? `entry ${index + 1} of role \`${role}\`` : `role \`${role}\``, splitModelSpec(entry)));
  }
  for (const panel of panels) {
    const value = Object.hasOwn(config.models, panel) ? config.models[panel] : undefined;
    if (typeof value !== "string") continue;
    panelEntries(value).forEach((entry, index) => {
      if (entry.kind === "model") check(`seat ${index + 1} of panel \`${panel}\``, entry.spec);
    });
  }
  return problems;
}

export function describeThinkingProblem(problem: ThinkingProblem, namespace: string): string {
  const { where, spec, allowed } = problem;
  const accepts =
    allowed.length === 0
      ? "takes no thinking level for this model, because it does not reason"
      : `takes only ${allowed.map((level) => `\`${level}\``).join(", ")} for this model`;
  const fix = allowed.length === 0 ? "drop the level" : "pick one of those levels";
  return `${where.charAt(0).toUpperCase()}${where.slice(1)} runs \`${spec.model}\` at \`${spec.thinking}\`, but T3 Code's \`pi\` provider ${accepts}, so \`delegate_task\` rejects it. Run \`/skill:${namespace}-setup\` to ${fix}.`;
}

export function renderThinkingWarnings(problems: readonly ThinkingProblem[], namespace: string): string | undefined {
  if (problems.length === 0) return undefined;
  return problems.map((problem) => `> Warning. ${describeThinkingProblem(problem, namespace)}`).join("\n\n");
}
