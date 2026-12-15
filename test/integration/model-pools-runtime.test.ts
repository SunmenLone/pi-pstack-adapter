import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { makeTempDir, writePluginFixture } from "../support/fixture.ts";

const root = makeTempDir("model-pools");
const checkout = join(root, "checkout");
mkdirSync(checkout, { recursive: true });
writePluginFixture(checkout, { skills: [{ name: "arena", body: "Run candidates.\n" }] });
const agentDir = join(root, "agent");
const projectDir = join(root, "project");
mkdirSync(projectDir, { recursive: true });

const saved = { ...process.env };
after(() => {
  process.env = saved;
});
for (const key of Object.keys(process.env)) if (key.startsWith("PISTACK_")) delete process.env[key];
process.env.PI_CODING_AGENT_DIR = agentDir;
process.env.PISTACK_UPSTREAM_PATH = checkout;
process.env.PISTACK_CACHE_DIR = join(root, "cache");

type Handler = (event: unknown, ctx: unknown) => unknown;
interface Tool {
  execute(id: string, params: unknown, signal: undefined, update: undefined, ctx: unknown): Promise<{ content: { text: string }[] }>;
}

const MODELS = ["claude-opus-5-5", "gpt-6.1-sol", "kimi-k3"].map((id) => ({ provider: "cliproxyapi", id, reasoning: true }));

async function host(registered: readonly unknown[] = []) {
  const handlers = new Map<string, Handler[]>();
  const tools = new Map<string, Tool>();
  const branch: unknown[] = [];
  const pi = {
    on: (event: string, handler: Handler) => handlers.set(event, [...(handlers.get(event) ?? []), handler]),
    registerTool: (tool: Tool & { name: string }) => tools.set(tool.name, tool),
    registerCommand: () => {},
    sendMessage: () => {},
    appendEntry: (customType: string, data: unknown) => branch.push({ type: "custom", customType, data }),
    getAllTools: () => registered,
    getActiveTools: () => [],
    setActiveTools: () => {},
    events: { emit: () => {}, on: () => {} },
  };
  const ctx = {
    cwd: projectDir,
    hasUI: false,
    ui: { notify: () => {} },
    isProjectTrusted: () => true,
    model: { provider: "cliproxyapi", id: "claude-opus-5-5" },
    modelRegistry: { getAvailable: () => MODELS },
    scopedModels: [],
    sessionManager: { getBranch: () => branch },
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
  const delegate = (toolName: string, input: unknown) => emit("tool_call", { toolName, input });
  return { branch, ctx, emit, call, delegate };
}

const T3 = "mcp__t3-code__delegate_task";
const userConfig = () => JSON.parse(readFileSync(join(agentDir, "pi-pstack-adapter.json"), "utf8"));

test("a pool and a session filter work end to end, and saved filters persist without overriding the session", async () => {
  const session = await host();
  await session.emit("session_start", { reason: "startup" });

  const pool = await session.call({
    action: "set_model",
    role: "feature",
    model: ["cliproxyapi/claude-opus-5-5", "cliproxyapi/gpt-6.1-sol:max", "cliproxyapi/kimi-k3"],
    thinking: "high",
  });
  assert.match(pool, /Role `feature` now has a pool of 3 models/);
  assert.deepEqual(userConfig().models.feature, ["cliproxyapi/claude-opus-5-5:high", "cliproxyapi/gpt-6.1-sol:max", "cliproxyapi/kimi-k3:high"]);

  const rejected = await session.call({ action: "set_model", role: "feature", model: ["cliproxyapi/kimi-k3", "missing/model"] });
  assert.match(rejected, /^Entry `missing\/model`/);
  assert.equal(userConfig().models.feature.length, 3, "a rejected pool writes nothing");
  assert.match(await session.call({ action: "set_model", role: "general", model: "cliproxyapi/kimi-k3", scope: "session" }), /Only `set_filter` takes `scope: "session"`/);
  assert.match(await session.call({ action: "set_model", role: "arena-runners", model: ["cliproxyapi/kimi-k3"] }), /takes one string of entries/);

  assert.equal(await session.delegate(T3, { task: "x" }), undefined);
  const before = await session.call({ action: "status" });
  assert.match(before, /\| model filter \| none, every model is allowed \|/);
  assert.match(before, /\| judgment \| inherit \(parent session model\) \| inherit \(parent session thinking\) \|/);
  const ranked = { task: "x", target: { model: "pstack:feature:medium" } };
  assert.equal(await session.delegate(T3, ranked), undefined);
  assert.deepEqual(ranked.target, { model: "cliproxyapi/claude-opus-5-5", providerInstanceId: "pi", options: { thinking: "medium" } }, "routing runs without a filter");

  assert.match(await session.call({ action: "set_filter", exclude: ["claude-*"] }), /This session's model filter is set/);
  const status = await session.call({ action: "status" });
  assert.match(status, /\| model filter \| include none; exclude `claude-\*` \(this session\) \|/);
  assert.match(status, /\| feature \| pool, ranked cliproxyapi\/gpt-6\.1-sol at max, then cliproxyapi\/kimi-k3 at high; excluded by the model filter: cliproxyapi\/claude-opus-5-5 at high \| per choice \|/);
  assert.match(status, /\| judgment \| BLOCKED, it inherits, and the parent session's model `cliproxyapi\/claude-opus-5-5` is excluded by the model filter\. Do not delegate this role \| - \|/);

  const routed = { task: "x", target: { providerInstanceId: "pi", model: "pstack:feature" } };
  assert.equal(await session.delegate(T3, routed), undefined);
  assert.deepEqual(routed.target, { providerInstanceId: "pi", model: "cliproxyapi/gpt-6.1-sol", options: { thinking: "max" } });
  const outside = (await session.delegate(T3, { task: "x", target: { model: "pstack:feature@cliproxyapi/claude-opus-5-5" } })) as { block?: boolean; reason?: string };
  assert.equal(outside.block, true);
  assert.match(outside.reason ?? "", /`cliproxyapi\/claude-opus-5-5` is not an entry of role `feature`'s pool that the model filter allows\. Its allowed entries are `cliproxyapi\/gpt-6\.1-sol`, `cliproxyapi\/kimi-k3`/);
  const subagent = { tasks: [{ agent: "delegate", task: "y", model: "pstack:feature@cliproxyapi/kimi-k3:low" }] };
  assert.equal(await session.delegate("subagent", subagent), undefined);
  assert.equal(subagent.tasks[0]?.model, "cliproxyapi/kimi-k3:low");
  assert.equal(((await session.delegate(T3, { task: "x", target: { model: "pstack:judgment" } })) as { block?: boolean }).block, true, "an inheriting role on an excluded parent is blocked");

  const check = await session.call({ action: "check", skill: "pistack-arena" });
  assert.match(check, /Put this line in each brief, verbatim/);
  assert.match(check, /Blocked roles: .*`judgment` \(it inherits/);
  assert.match(check, /`arena-runners` \(unset, so judgment, general\): BLOCKED, it inherits/);

  assert.deepEqual(await session.delegate(T3, { task: "x", target: { providerInstanceId: "pi", model: "cliproxyapi/gpt-6.1-sol" } }), undefined);
  const blocked = (await session.delegate(T3, { task: "x", target: { providerInstanceId: "pi", model: "cliproxyapi/claude-opus-5-5" } })) as { block?: boolean; reason?: string };
  assert.equal(blocked.block, true);
  assert.match(blocked.reason ?? "", /which the filter excludes/);
  assert.equal(((await session.delegate(T3, { task: "x" })) as { block?: boolean }).block, true, "an omitted model is the excluded parent model");
  assert.equal(((await session.delegate("subagent", { agent: "delegate", task: "x" })) as { block?: boolean }).block, true);
  assert.equal(await session.delegate("subagent", { action: "status", id: "r1" }), undefined);

  const savedReply = await session.call({ action: "set_filter", include: ["gpt-*"], scope: "user" });
  assert.match(savedReply, /This session's own filter still wins over the saved one/);
  assert.deepEqual(userConfig().modelFilter, { include: ["gpt-*"] });
  assert.deepEqual(await session.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } }), undefined, "the session filter still applies");

  const fork = await host();
  fork.branch.push(...session.branch);
  await fork.emit("session_start", { reason: "fork" });
  assert.deepEqual(await fork.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } }), undefined);

  const fresh = await host();
  await fresh.emit("session_start", { reason: "new" });
  assert.match(await fresh.call({ action: "status" }), /\| model filter \| include `gpt-\*`; exclude none \(saved in .*pi-pstack-adapter\.json\) \|/);
  assert.equal(((await fresh.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } })) as { block?: boolean }).block, true);

  fresh.branch.push({ type: "custom", customType: "pistack-model-filter", data: { filter: { include: [], exclude: [] } } });
  await fresh.emit("session_tree", {});
  assert.deepEqual(await fresh.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } }), undefined, "an empty session filter is an explicit unrestricted override");
  assert.match(await fresh.call({ action: "set_filter", clear: true }), /cleared/);
  assert.equal(((await fresh.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } })) as { block?: boolean }).block, true);

  assert.match(await fresh.call({ action: "set_filter", clear: true, scope: "user" }), /Removed the saved model filter/);
  assert.equal(userConfig().modelFilter, undefined);
  assert.equal(await fresh.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } }), undefined);
});

test("invalid role assignments do not block unrelated delegation, but a saved filter still applies", async () => {
  const { writeFileSync } = await import("node:fs");
  const path = join(agentDir, "pi-pstack-adapter.json");
  const before = readFileSync(path, "utf8");
  try {
    writeFileSync(path, JSON.stringify({ models: { feature: "not valid" } }), "utf8");
    const unrestricted = await host();
    await unrestricted.emit("session_start", { reason: "startup" });
    assert.equal(await unrestricted.delegate(T3, { task: "x" }), undefined);
    assert.match(await unrestricted.call({ action: "status" }), /did not start/);
    const saved = await unrestricted.call({ action: "set_filter", scope: "user", include: ["gpt-*"] });
    assert.match(saved, /Filter in force: include `gpt-\*`; exclude none/);
    assert.equal(((await unrestricted.delegate(T3, { task: "x" })) as { block?: boolean }).block, true);
    assert.equal(await unrestricted.delegate(T3, { task: "x", target: { model: "cliproxyapi/gpt-6.1-sol" } }), undefined);
    await unrestricted.call({ action: "set_filter", scope: "user", clear: true });
    assert.equal(await unrestricted.delegate(T3, { task: "x" }), undefined);

    writeFileSync(path, JSON.stringify({ models: { feature: "not valid" }, modelFilter: { include: ["gpt-*"] } }), "utf8");
    const restricted = await host();
    await restricted.emit("session_start", { reason: "startup" });
    assert.equal(await restricted.delegate(T3, { task: "x", target: { model: "cliproxyapi/gpt-6.1-sol" } }), undefined);
    assert.equal(((await restricted.delegate(T3, { task: "x" })) as { block?: boolean }).block, true);
  } finally {
    writeFileSync(path, before, "utf8");
  }
});

test("a config file the adapter cannot read blocks delegation until a session filter decides", async () => {
  const { writeFileSync } = await import("node:fs");
  const path = join(agentDir, "pi-pstack-adapter.json");
  const before = readFileSync(path, "utf8");
  writeFileSync(path, "{ not json", "utf8");
  try {
    const session = await host();
    await session.emit("session_start", { reason: "startup" });
    const blocked = (await session.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } })) as { block?: boolean; reason?: string };
    assert.equal(blocked.block, true);
    assert.match(blocked.reason ?? "", /config could not be read/);
    assert.equal(await session.delegate("read", { path: "x" }), undefined);
    assert.match(await session.call({ action: "set_filter", exclude: ["claude-*"] }), /session's model filter is set/);
    assert.equal(await session.delegate(T3, { task: "x", target: { model: "cliproxyapi/kimi-k3" } }), undefined);
  } finally {
    writeFileSync(path, before, "utf8");
  }
});

test("pi-subagentura calls are routed and gated through the real tool_call handler", async () => {
  const file = join(root, "pi-subagentura", "src", "subagent.ts");
  const session = await host([
    { name: "subagent_isolated", sourceInfo: { path: file } },
    { name: "workflow", sourceInfo: { path: file } },
  ]);
  await session.emit("session_start", { reason: "startup" });
  await session.call({ action: "set_model", role: "feature", model: ["cliproxyapi/claude-opus-5-5:high", "cliproxyapi/gpt-6.1-sol:xhigh"] });

  const routed: Record<string, unknown> = { task: "x", model: "pstack:feature:medium" };
  assert.equal(await session.delegate("subagent_isolated", routed), undefined);
  assert.deepEqual(routed, { task: "x", model: "cliproxyapi/claude-opus-5-5", thinkingLevel: "medium" });
  assert.equal(await session.delegate("workflow", { script: "x" }), undefined, "no filter, no gate");

  await session.call({ action: "set_filter", exclude: ["claude-*"] });
  const filtered: Record<string, unknown> = { task: "x", model: "pstack:feature" };
  assert.equal(await session.delegate("subagent_isolated", filtered), undefined);
  assert.deepEqual(filtered, { task: "x", model: "cliproxyapi/gpt-6.1-sol", thinkingLevel: "xhigh" });
  const omitted = (await session.delegate("subagent_with_context", { task: "x" })) as { block?: boolean; reason?: string };
  assert.equal(omitted.block, true, "an omitted model is the excluded parent model");
  assert.match(omitted.reason ?? "", /`subagent_with_context` names no model/);
  assert.equal(await session.delegate("subagent_interactive", { task: "x", model: "cliproxyapi/kimi-k3" }), undefined);
  const interactive = (await session.delegate("subagent_interactive", { task: "x" })) as { block?: boolean; reason?: string };
  assert.equal(interactive.block, true, "the pinned parent model is the excluded one");
  assert.match(interactive.reason ?? "", /asks for `cliproxyapi\/claude-opus-5-5`, which the filter excludes/);
  const workflow = (await session.delegate("workflow", { script: "x" })) as { block?: boolean; reason?: string };
  assert.equal(workflow.block, true);
  assert.match(workflow.reason ?? "", /pi-subagentura's `workflow` script picks its children's models/);
  await session.call({ action: "set_filter", clear: true });

  const elsewhere = await host([
    { name: "subagent_isolated", sourceInfo: { path: file } },
    { name: "workflow", sourceInfo: { path: join(root, "other", "index.ts") } },
  ]);
  await elsewhere.emit("session_start", { reason: "startup" });
  await elsewhere.call({ action: "set_filter", exclude: ["claude-*"] });
  assert.equal(await elsewhere.delegate("workflow", { script: "x" }), undefined, "another extension's workflow tool is not gated");
  await elsewhere.call({ action: "set_filter", clear: true });
});

test("the real tool_call handler blocks a role reference in `agent` and routes each workflow: \"parallel\" child", async () => {
  const session = await host();
  await session.emit("session_start", { reason: "startup" });
  await session.call({ action: "set_model", role: "judgment", model: "cliproxyapi/kimi-k3", thinking: "high" });

  for (const input of [{ agent: "pstack:judgment", task: "x" }, { tasks: [{ agent: "pstack:bug-fix", task: "y" }] }]) {
    const misplaced = (await session.delegate("subagent", input)) as { block?: boolean; reason?: string };
    assert.equal(misplaced.block, true);
    assert.match(misplaced.reason ?? "", /a pstack role reference, but `agent` takes an agent name.*Put the role reference in `model`, never in `agent`/);
  }

  const child = { agent: "reviewer", model: "pstack:judgment", task: "Reply with the single word OK." };
  const parallel = { workflow: "parallel", args: { tasks: [{ ...child }, { ...child }] } };
  assert.equal(await session.delegate("subagent", parallel), undefined);
  assert.deepEqual(parallel.args.tasks.map((task) => task.model), ["cliproxyapi/kimi-k3:high", "cliproxyapi/kimi-k3:high"]);
});
