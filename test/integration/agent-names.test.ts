import assert from "node:assert/strict";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { after, test } from "node:test";
import { RUNTIME_AGENT_REGISTER_EVENT } from "../../src/agents.ts";
import { DELEGATION_PROVIDERS } from "../../src/delegation.ts";
import { extractUpstreamBody, generate } from "../../src/generate.ts";
import { SKILL_REGISTRY } from "../../src/registry.ts";
import { UPSTREAM_AGENTS, unregisteredSpawns } from "../support/agent-names.ts";
import { makeTempDir, writePluginFixture } from "../support/fixture.ts";

const COMMIT = "0".repeat(40);
const SKILLS = Object.keys(SKILL_REGISTRY).map((name) => ({
  name,
  body: name === "no-comments" ? '\n1. Spawn `Task` with `subagent_type: "comment-sicko"`.\n' : `\n# ${name}\n`,
}));
const AGENTS = [
  { name: "comment-sicko", body: "\nThat list is my only leash.\n" },
  { name: "poteto-agent", body: '\nSpawn `subagent_type: "poteto-agent"` for each unit.\n' },
];

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : entry.name.endsWith(".md") ? [path] : [];
  });
}

function adapterOwned(text: string): string {
  const body = extractUpstreamBody(text);
  return body === undefined ? text : text.replace(body, "");
}

for (const delegation of DELEGATION_PROVIDERS) {
  for (const namespace of ["pistack", "acme"]) {
    test(`generated skills and agent prompts name only registered agents (${delegation}, namespace ${namespace})`, () => {
      const root = makeTempDir("agent-names");
      const pluginDir = writePluginFixture(root, { skills: SKILLS, agents: AGENTS });
      const result = generate({
        source: { selection: { kind: "git", repo: "https://example.test/plugins", ref: COMMIT }, trust: "tested", commit: COMMIT, checkoutDir: root, pluginDir },
        namespace,
        cacheRoot: join(root, "cache"),
        adapterVersion: "0.0.0",
        delegation,
        force: true,
      });
      const registered = new Set(result.agents.map((agent) => agent.generatedName));
      assert.deepEqual([...registered].sort(), UPSTREAM_AGENTS.map((name) => `${namespace}-${name}`).sort());

      const files = filesUnder(result.outDir);
      assert.ok(files.some((file) => file.endsWith(join(`${namespace}-no-comments`, "SKILL.md"))));
      assert.ok(files.some((file) => file.endsWith("host-mapping.md")));
      const problems = files.flatMap((file) =>
        unregisteredSpawns(adapterOwned(readFileSync(file, "utf8")), registered).map((problem) => `${relative(result.outDir, file)}: ${problem}`),
      );
      assert.deepEqual(problems, []);

      const noComments = readFileSync(join(result.skillsDir, `${namespace}-no-comments`, "SKILL.md"), "utf8");
      assert.match(noComments, new RegExp(`Step 1 must spawn the \`${namespace}-comment-sicko\` agent`));
      assert.match(extractUpstreamBody(noComments) ?? "", /subagent_type: "comment-sicko"/, "the upstream body stays byte for byte");
    });
  }
}

const root = makeTempDir("agent-names-runtime");
const checkout = join(root, "checkout");
mkdirSync(checkout, { recursive: true });
writePluginFixture(checkout, { skills: SKILLS, agents: AGENTS });
const projectDir = join(root, "project");
mkdirSync(projectDir, { recursive: true });
const saved = { ...process.env };
after(() => {
  process.env = saved;
});
for (const key of Object.keys(process.env)) if (key.startsWith("PISTACK_")) delete process.env[key];
process.env.PI_CODING_AGENT_DIR = join(root, "agent");
process.env.PISTACK_UPSTREAM_PATH = checkout;
process.env.PISTACK_CACHE_DIR = join(root, "cache");

type Handler = (event: unknown, ctx: unknown) => unknown;
interface Tool {
  execute(id: string, params: unknown, signal: undefined, update: undefined, ctx: unknown): Promise<{ content: { text: string }[] }>;
}

async function host() {
  const handlers = new Map<string, Handler[]>();
  const tools = new Map<string, Tool>();
  const registeredNames: string[] = [];
  const pi = {
    on: (event: string, handler: Handler) => handlers.set(event, [...(handlers.get(event) ?? []), handler]),
    registerTool: (tool: Tool & { name: string }) => tools.set(tool.name, tool),
    registerCommand: () => {},
    sendMessage: () => {},
    appendEntry: () => {},
    getAllTools: () => [{ name: "subagent" }],
    getActiveTools: () => [],
    setActiveTools: () => {},
    events: {
      emit: (event: string, payload: { name: string; result?: unknown }) => {
        if (event !== RUNTIME_AGENT_REGISTER_EVENT) return;
        registeredNames.push(payload.name);
        payload.result = { ok: true, registration: { dispose: () => {} } };
      },
      on: () => {},
    },
  };
  const ctx = {
    cwd: projectDir,
    hasUI: false,
    ui: { notify: () => {} },
    isProjectTrusted: () => true,
    model: { provider: "cliproxyapi", id: "gpt-6.1-sol" },
    modelRegistry: { getAvailable: () => [{ provider: "cliproxyapi", id: "gpt-6.1-sol", reasoning: true }] },
    scopedModels: [],
    sessionManager: { getBranch: () => [] },
  };
  const { default: extension } = await import("../../index.ts");
  extension(pi as never);
  const emit = async (event: string, payload: unknown = {}) => {
    let result: unknown;
    for (const handler of handlers.get(event) ?? []) result = (await handler(payload, ctx)) ?? result;
    return result;
  };
  const call = async (params: Record<string, unknown>) =>
    (await (tools.get("pstack_adapter") as Tool).execute("id", params, undefined, undefined, ctx)).content[0]?.text ?? "";
  return { emit, call, registeredNames };
}

test("check output for every skill names only registered agents, and a bare agent name in a subagent call is rewritten", async () => {
  const session = await host();
  await session.emit("session_start", { reason: "startup" });
  assert.deepEqual(session.registeredNames.sort(), ["pistack-comment-sicko", "pistack-poteto-agent"]);
  const registered = new Set(session.registeredNames);

  for (const name of Object.keys(SKILL_REGISTRY)) {
    const generatedName = `pistack-${SKILL_REGISTRY[name]?.rename ?? name}`;
    const output = await session.call({ action: "check", skill: generatedName });
    assert.match(output, new RegExp(`\`/skill:${generatedName}\``), output);
    assert.deepEqual(unregisteredSpawns(output, registered), [], `check ${generatedName}`);
  }
  assert.match(await session.call({ action: "check", skill: "pistack-no-comments" }), /Step 1 must spawn the `pistack-comment-sicko` agent/);

  for (const name of UPSTREAM_AGENTS) {
    const input = { agent: name, task: "review", tasks: [{ agent: name, task: "x" }] };
    assert.equal(await session.emit("tool_call", { toolName: "subagent", input }), undefined);
    assert.deepEqual(input, { agent: `pistack-${name}`, task: "review", tasks: [{ agent: `pistack-${name}`, task: "x" }] });
  }
  const other = { agent: "delegate", task: "x" };
  assert.equal(await session.emit("tool_call", { toolName: "subagent", input: other }), undefined);
  assert.equal(other.agent, "delegate");
  const t3 = { task: "x" };
  await session.emit("tool_call", { toolName: "mcp__t3-code__delegate_task", input: t3 });
  assert.deepEqual(t3, { task: "x" });
});
