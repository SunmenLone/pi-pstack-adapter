import { samePath } from "./paths.ts";
import type { DelegationProvider } from "./types.ts";

export const T3_BRIDGE_ENV = "T3_PI_MCP_EXTENSION_PATH";

export const SUBAGENT_TOOL = "subagent";
export const SUBAGENT_LOADER = "subagents_enable";

/**
 * T3 Code's Pi bridge registers its MCP tools under this public prefix. It also registers a
 * `mcp__t3_code__` copy with hidden exposure to reserve the name, which the model cannot call.
 */
export const T3_TOOL_PREFIX = "mcp__t3-code__";
export const T3_DELEGATE_TOOL = `${T3_TOOL_PREFIX}delegate_task`;
export const T3_STATUS_TOOL = `${T3_TOOL_PREFIX}task_status`;
export const T3_CAPABILITIES_TOOL = `${T3_TOOL_PREFIX}orchestrator_capabilities`;
export const T3_THREAD_READ_TOOL = `${T3_TOOL_PREFIX}t3_thread_read`;

export const SUBAGENTURA_TOOL = "subagent_isolated";
export const SUBAGENTURA_CONTEXT_TOOL = "subagent_with_context";
export const SUBAGENTURA_INTERACTIVE_TOOL = "subagent_interactive";
export const SUBAGENTURA_WORKFLOW_TOOL = "workflow";
export const SUBAGENTURA_STATUS_TOOL = "get_subagent_status";
export const SUBAGENTURA_RESULT_TOOL = "get_subagent_result";
export const SUBAGENTURA_SPAWN_TOOLS: readonly string[] = [SUBAGENTURA_TOOL, SUBAGENTURA_CONTEXT_TOOL, SUBAGENTURA_INTERACTIVE_TOOL];

export function subagenturaCanAddress(model: string): boolean {
  const slash = model.indexOf("/");
  return slash > 0 && slash === model.lastIndexOf("/") && slash < model.length - 1;
}

export interface DelegationBackend {
  readonly id: DelegationProvider;
  readonly label: string;
  readonly tool: string;
  readonly companions: readonly string[];
  readonly requiredParameters: readonly string[];
  readonly roleArgument: string;
}

export const DELEGATION_BACKENDS: Readonly<Record<DelegationProvider, DelegationBackend>> = {
  "t3": {
    id: "t3",
    label: "T3 Code",
    tool: T3_DELEGATE_TOOL,
    companions: [T3_CAPABILITIES_TOOL, T3_STATUS_TOOL],
    requiredParameters: ["task", "target", "mode"],
    roleArgument: '`target: { providerInstanceId: "pi", model: "pstack:<role>" }`',
  },
  "pi-subagents": {
    id: "pi-subagents",
    label: "pi-subagents",
    tool: SUBAGENT_TOOL,
    companions: [],
    requiredParameters: ["agent", "task", "async", "model"],
    roleArgument: '`model: "pstack:<role>"` on the call and on each `tasks` entry, `chain` step, `parallel` entry, and `workflow: "parallel"` `args.tasks` entry, in `model` and never in `agent`',
  },
  "subagentura": {
    id: "subagentura",
    label: "pi-subagentura",
    tool: SUBAGENTURA_TOOL,
    companions: [SUBAGENTURA_STATUS_TOOL, SUBAGENTURA_RESULT_TOOL],
    requiredParameters: ["task", "model", "thinkingLevel", "async"],
    roleArgument: '`model: "pstack:<role>"`, which the adapter turns into `model` and `thinkingLevel`',
  },
};

export const DELEGATION_PROVIDERS: readonly DelegationProvider[] = ["t3", "pi-subagents", "subagentura"];
export const DEFAULT_DELEGATION: DelegationProvider = "t3";

export function isDelegationProvider(value: unknown): value is DelegationProvider {
  return typeof value === "string" && (DELEGATION_PROVIDERS as readonly string[]).includes(value);
}

export function delegationOrder(preferred: DelegationProvider): readonly DelegationBackend[] {
  return [preferred, ...DELEGATION_PROVIDERS.filter((id) => id !== preferred)].map((id) => DELEGATION_BACKENDS[id]);
}

export interface ToolPresence {
  readonly name: string;
  readonly exposure?: string;
  readonly parameters?: unknown;
  readonly sourceInfo?: { readonly source?: string; readonly path?: string };
}

export function callableTool<T extends ToolPresence>(tools: readonly T[], name: string): T | undefined {
  return tools.find((tool) => tool.name === name && tool.exposure !== "hidden");
}

export interface DelegationHost {
  readonly t3BridgePath?: string;
  readonly platform?: NodeJS.Platform;
}

export function delegationHost(env: NodeJS.ProcessEnv = process.env): DelegationHost {
  return { t3BridgePath: env[T3_BRIDGE_ENV] || undefined, platform: process.platform };
}

export type DelegationResolution =
  | {
      readonly kind: "resolved";
      readonly backend: DelegationBackend;
      readonly tool: ToolPresence;
      readonly companions: readonly string[];
    }
  | { readonly kind: "unavailable"; readonly problems: readonly string[] };

export function resolveDelegation(
  tools: readonly ToolPresence[],
  preferred: DelegationProvider,
  host: DelegationHost,
): DelegationResolution {
  const problems: string[] = [];
  for (const backend of delegationOrder(preferred)) {
    const tool = callableTool(tools, backend.tool);
    if (!tool) continue;
    if (backend.id === "t3" && !fromT3Bridge(tool, host)) {
      problems.push(
        `The \`${backend.tool}\` tool was not registered by T3 Code's bridge, so the adapter ignores it. T3 Code sets ${T3_BRIDGE_ENV} to the bridge it launches.`,
      );
      continue;
    }
    const properties = parameterNames(tool.parameters);
    const missing = backend.requiredParameters.filter((name) => !properties.has(name));
    if (missing.length > 0) {
      problems.push(`The \`${backend.tool}\` tool is present but does not accept ${missing.join(", ")}.`);
      continue;
    }
    const companions = backend.companions.filter((name) => {
      const companion = callableTool(tools, name);
      if (companion === undefined) return false;
      if (backend.id === "t3") return fromT3Bridge(companion, host);
      if (backend.id === "subagentura") return sameExtensionFile(companion, tool, host);
      return true;
    });
    return { kind: "resolved", backend, tool, companions };
  }
  return { kind: "unavailable", problems };
}

function sameExtensionFile(tool: ToolPresence, owner: ToolPresence, host: DelegationHost): boolean {
  const path = tool.sourceInfo?.path;
  const ownerPath = owner.sourceInfo?.path;
  if (!path || !ownerPath) return false;
  return samePath(path, ownerPath, host.platform ?? process.platform);
}

export function gatesSubagenturaWorkflow(tools: readonly ToolPresence[], host: DelegationHost = {}): boolean {
  const isolated = tools.filter((tool) => tool.name === SUBAGENTURA_TOOL);
  if (isolated.length === 0) return false;
  const workflows = tools.filter((tool) => tool.name === SUBAGENTURA_WORKFLOW_TOOL);
  const provablyElsewhere = (workflow: ToolPresence) =>
    isolated.every((owner) => Boolean(workflow.sourceInfo?.path && owner.sourceInfo?.path) && !sameExtensionFile(workflow, owner, host));
  return workflows.length === 0 || !workflows.every(provablyElsewhere);
}

export function onT3Host(tools: readonly ToolPresence[], host: DelegationHost): boolean {
  return tools.some(
    (tool) => tool.name.startsWith(T3_TOOL_PREFIX) && tool.exposure !== "hidden" && fromT3Bridge(tool, host),
  );
}

function fromT3Bridge(tool: ToolPresence, host: DelegationHost): boolean {
  const owner = tool.sourceInfo?.path;
  if (!host.t3BridgePath || !owner) return false;
  const platform = host.platform ?? process.platform;
  return samePath(owner, host.t3BridgePath, platform);
}

export function parameterNames(parameters: unknown): Set<string> {
  if (typeof parameters !== "object" || parameters === null) return new Set();
  const properties = (parameters as { properties?: unknown }).properties;
  if (typeof properties !== "object" || properties === null) return new Set();
  return new Set(Object.keys(properties as Record<string, unknown>));
}
