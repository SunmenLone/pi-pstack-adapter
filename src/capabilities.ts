import {
  DEFAULT_DELEGATION,
  type DelegationHost,
  callableTool,
  delegationHost,
  parameterNames,
  resolveDelegation,
} from "./delegation.ts";
import type { CapabilityId, CapabilityStatus, DelegationProvider } from "./types.ts";

export interface ToolDescriptor {
  readonly name: string;
  readonly exposure?: string;
  readonly parameters?: unknown;
  readonly sourceInfo?: { readonly source?: string; readonly path?: string };
}

interface ToolCandidate {
  readonly toolName: string;
  readonly requiredParameters: readonly string[];
}

interface CapabilityProbe {
  readonly id: CapabilityId;
  readonly candidates: readonly ToolCandidate[];
  readonly recommendation: string;
}

const DELEGATION_RECOMMENDATION =
  "Run Pi inside T3 Code, whose `delegate_task` tool starts child agents, or install a delegation provider with background agents and model selection, for example `pi install npm:pi-subagents` or `pi install npm:pi-subagentura`.";

const PROBES: readonly CapabilityProbe[] = [
  {
    id: "structured-question",
    candidates: [
      { toolName: "ask_user", requiredParameters: ["question", "options"] },
      { toolName: "ask_user_question", requiredParameters: ["questions"] },
    ],
    recommendation:
      "Install a structured question provider, for example `pi install npm:pi-ask-user` or `pi install npm:@juicesharp/rpiv-ask-user-question`.",
  },
];

export function detectCapabilities(
  tools: readonly ToolDescriptor[],
  preferred: DelegationProvider = DEFAULT_DELEGATION,
  host: DelegationHost = delegationHost(),
): CapabilityStatus[] {
  return [detectDelegation(tools, preferred, host), ...PROBES.map((probe) => detectTool(tools, probe))];
}

function detectDelegation(
  tools: readonly ToolDescriptor[],
  preferred: DelegationProvider,
  host: DelegationHost,
): CapabilityStatus {
  const resolution = resolveDelegation(tools, preferred, host);
  if (resolution.kind === "unavailable") {
    return { id: "delegation", available: false, recommendation: [...resolution.problems, DELEGATION_RECOMMENDATION].join(" ") };
  }
  return {
    id: "delegation",
    available: true,
    provider: resolution.backend.id === "t3" ? resolution.backend.label : resolution.tool.sourceInfo?.source ?? resolution.backend.label,
    backend: resolution.backend.id,
    tools: [resolution.backend.tool, ...resolution.companions],
    recommendation: DELEGATION_RECOMMENDATION,
  };
}

function detectTool(tools: readonly ToolDescriptor[], probe: CapabilityProbe): CapabilityStatus {
  const problems: string[] = [];
  let provider: string | undefined;
  for (const candidate of probe.candidates) {
    const tool = callableTool(tools, candidate.toolName);
    if (!tool) continue;
    const properties = parameterNames(tool.parameters);
    const missing = candidate.requiredParameters.filter((name) => !properties.has(name));
    if (missing.length === 0) {
      return { id: probe.id, available: true, provider: tool.sourceInfo?.source, recommendation: probe.recommendation };
    }
    provider ??= tool.sourceInfo?.source;
    problems.push(`The \`${candidate.toolName}\` tool is present but does not accept ${missing.join(", ")}.`);
  }
  return { id: probe.id, available: false, provider, recommendation: [...problems, probe.recommendation].join(" ") };
}

export interface PrerequisiteReport {
  readonly ok: boolean;
  readonly lines: readonly string[];
}

export function checkPrerequisites(
  required: readonly CapabilityId[],
  statuses: readonly CapabilityStatus[],
  executables: readonly string[],
  hasExecutable: (name: string) => boolean,
  blockers: readonly string[] = [],
): PrerequisiteReport {
  const lines: string[] = [...blockers];
  for (const id of required) {
    const status = statuses.find((candidate) => candidate.id === id);
    if (!status || !status.available) {
      lines.push(`Missing capability \`${id}\`. ${status?.recommendation ?? ""}`.trim());
    }
  }
  for (const executable of executables) {
    if (!hasExecutable(executable)) {
      lines.push(`Missing executable \`${executable}\` on PATH. Install it before starting this workflow.`);
    }
  }
  return { ok: lines.length === 0, lines };
}
