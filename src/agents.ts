import { join } from "node:path";
import { DELEGATION_BACKENDS, T3_DELEGATE_TOOL } from "./delegation.ts";
import { PARALLEL_WORKFLOW, parallelWorkflowTasks } from "./route.ts";
import type { DelegationProvider, Diagnostic, GeneratedAgent } from "./types.ts";

export const RUNTIME_AGENT_REGISTER_EVENT = "pi-subagents:runtime-agent-register:v1";

export interface RuntimeRegistration {
  dispose(): void;
}

interface RegisterRequest {
  version: 1;
  name: string;
  definition: { description: string; systemPrompt: string; tools?: readonly string[] };
  result?: { ok: true; registration: RuntimeRegistration } | { ok: false; error: Error };
}

export interface EventBus {
  emit(event: string, payload: unknown): void;
}

export interface AgentRegistrationResult {
  readonly registrations: readonly RuntimeRegistration[];
  readonly registered: readonly GeneratedAgent[];
  readonly unregistered: readonly GeneratedAgent[];
  readonly diagnostics: readonly Diagnostic[];
}

export function registerAgents(
  bus: EventBus,
  agents: readonly GeneratedAgent[],
  namespace: string,
): AgentRegistrationResult {
  const registrations: RuntimeRegistration[] = [];
  const registered: GeneratedAgent[] = [];
  const unregistered: GeneratedAgent[] = [];
  const diagnostics: Diagnostic[] = [];

  for (const agent of agents) {
    const request: RegisterRequest = {
      version: 1,
      name: agent.generatedName,
      definition: {
        description: `${agent.displayName}. ${agent.description}`,
        systemPrompt: agent.systemPrompt,
      },
    };
    bus.emit(RUNTIME_AGENT_REGISTER_EVENT, request);
    if (!request.result) {
      unregistered.push(agent);
      continue;
    }
    if (!request.result.ok) {
      diagnostics.push({
        level: "error",
        resource: `agent:${agent.upstreamName}`,
        message: `Registering \`${agent.generatedName}\` failed: ${request.result.error.message}`,
        action: `Check for an agent name collision under the \`${namespace}\` namespace.`,
      });
      continue;
    }
    registrations.push(request.result.registration);
    registered.push(agent);
  }

  return { registrations, registered, unregistered, diagnostics };
}

export const AGENT_REGISTRATION_PROVIDER = "pi-subagents";

export function registeredAgentDiagnostics(
  registered: readonly GeneratedAgent[],
  backend: DelegationProvider | undefined,
  promptsDir: string,
): Diagnostic[] {
  if (registered.length === 0) return [];
  const count = registered.length === 1 ? "1 pstack agent is registered as a named agent" : `${registered.length} pstack agents are registered as named agents`;
  const registration = `${count} with ${AGENT_REGISTRATION_PROVIDER}, the provider that owns \`${RUNTIME_AGENT_REGISTER_EVENT}\`.`;
  if (backend === undefined || backend === "pi-subagents") {
    return [{ level: "info", resource: "agents", message: registration }];
  }
  const active = DELEGATION_BACKENDS[backend];
  const example = registered[0]?.generatedName ?? "<name>";
  return [
    {
      level: "info",
      resource: "agents",
      message: `${registration} The active delegation backend, ${active.label} \`${active.tool}\`, has no named agents: its children read each agent's system prompt from ${join(promptsDir, "<name>.md")}, such as ${join(promptsDir, `${example}.md`)}.`,
    },
  ];
}

export function unregisteredAgentDiagnostics(
  unregistered: readonly GeneratedAgent[],
  backend: DelegationProvider | undefined,
  promptsDir: string,
): Diagnostic[] {
  return unregistered.map((agent) => {
    const promptPath = join(promptsDir, `${agent.generatedName}.md`);
    if (backend === "t3" || backend === "subagentura") {
      const children = backend === "t3" ? "T3 Code children" : "pi-subagentura children";
      return {
        level: "info",
        resource: `agent:${agent.upstreamName}`,
        message: `\`${agent.generatedName}\` is not a named agent here. ${children} run it by reading ${promptPath} as their system prompt.`,
      };
    }
    return {
      level: "warning",
      resource: `agent:${agent.upstreamName}`,
      message: `No installed delegation provider accepted \`${agent.generatedName}\` as a named agent, so pstack workflows cannot delegate to it through \`subagent\`.`,
      action: `Install a provider that owns ${RUNTIME_AGENT_REGISTER_EVENT}, for example \`pi install npm:pi-subagents\`, or run Pi inside T3 Code, whose \`${T3_DELEGATE_TOOL}\` loads the agent from ${promptPath}.`,
    };
  });
}

export interface AgentRename {
  readonly where: string;
  readonly from: string;
  readonly to: string;
}

/**
 * Upstream text names pstack agents bare, as in `subagent_type: "comment-sicko"`, but pi-subagents
 * knows them only by their registered, namespaced name. Rewrites each `agent` of a `subagent` call
 * that is exactly a registered agent's upstream name, in place, and returns what it renamed.
 */
export function renameBareAgents(input: unknown, registered: readonly GeneratedAgent[]): AgentRename[] {
  if (!isRecord(input) || registered.length === 0) return [];
  const byUpstream = new Map(registered.map((agent) => [agent.upstreamName, agent.generatedName]));
  const renames: AgentRename[] = [];
  const visit = (holder: unknown, where: string) => {
    if (!isRecord(holder) || typeof holder.agent !== "string") return;
    const from = holder.agent;
    const to = byUpstream.get(from);
    if (to === undefined) return;
    holder.agent = to;
    renames.push({ where, from, to });
  };
  visit(input, "`subagent` `agent`");
  if (Array.isArray(input.tasks)) input.tasks.forEach((task, index) => visit(task, `\`subagent\` tasks[${index}].agent`));
  if (Array.isArray(input.chain)) {
    input.chain.forEach((step, index) => {
      visit(step, `\`subagent\` chain[${index}].agent`);
      if (isRecord(step) && Array.isArray(step.parallel)) {
        step.parallel.forEach((task, inner) => visit(task, `\`subagent\` chain[${index}].parallel[${inner}].agent`));
      }
    });
  }
  parallelWorkflowTasks(input)?.forEach((task, index) => visit(task, `\`subagent\` workflow \`${PARALLEL_WORKFLOW}\` args.tasks[${index}].agent`));
  return renames;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
