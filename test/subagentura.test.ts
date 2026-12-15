import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { activateDelegation } from "../src/activation.ts";
import { unregisteredAgentDiagnostics } from "../src/agents.ts";
import { detectCapabilities } from "../src/capabilities.ts";
import { resolveDelegation } from "../src/delegation.ts";
import { delegationNote } from "../src/generate.ts";
import { renderCheck } from "../src/status.ts";

const SUBAGENTURA_FILE = "/home/me/.pi/agent/npm/node_modules/pi-subagentura/src/subagent.ts";
const fromSubagentura = { source: "npm:pi-subagentura", path: SUBAGENTURA_FILE };
const ISOLATED = {
  name: "subagent_isolated",
  parameters: { properties: { task: {}, persona: {}, model: {}, thinkingLevel: {}, cwd: {}, async: {}, completionPolicy: {}, completionGroupId: {} } },
  sourceInfo: fromSubagentura,
};
const STATUS = { name: "get_subagent_status", parameters: { properties: { jobId: {} } }, sourceInfo: fromSubagentura };
const RESULT = { name: "get_subagent_result", parameters: { properties: { jobId: {}, wait: {}, timeoutMs: {} } }, sourceInfo: fromSubagentura };
const SUBAGENTURA = [ISOLATED, STATUS, RESULT, { name: "subagent_with_context", sourceInfo: fromSubagentura }, { name: "workflow", sourceInfo: fromSubagentura }];

const SUBAGENT = { name: "subagent", parameters: { properties: { agent: {}, task: {}, async: {}, model: {} } }, sourceInfo: { source: "pi-subagents" } };
const T3_BRIDGE = "/home/me/.t3/caches/pi-t3-mcp-extension.ts";
const T3 = {
  name: "mcp__t3-code__delegate_task",
  exposure: "direct",
  parameters: { properties: { task: {}, target: {}, mode: {} } },
  sourceInfo: { source: "t3", path: T3_BRIDGE },
};
const INSIDE_T3 = { t3BridgePath: T3_BRIDGE, platform: "linux" } as const;
const OUTSIDE_T3 = { platform: "linux" } as const;

const ARENA = {
  upstreamName: "arena",
  generatedName: "pistack-arena",
  tier: "adapted" as const,
  capabilities: ["delegation" as const],
  executables: [],
  path: "/cache/skills/pistack-arena",
};
const ARENA_ENTRY = { tier: "adapted" as const, capabilities: ["delegation" as const], executables: [] };

test("subagent_isolated is the third backend by default and the first when preferred", () => {
  assert.equal(detectCapabilities(SUBAGENTURA, "t3", OUTSIDE_T3)[0]?.backend, "subagentura", "alone, it satisfies delegation");
  assert.equal(detectCapabilities([...SUBAGENTURA, SUBAGENT], "t3", OUTSIDE_T3)[0]?.backend, "pi-subagents", "pi-subagents comes before it");
  assert.equal(detectCapabilities([...SUBAGENTURA, SUBAGENT, T3], "t3", INSIDE_T3)[0]?.backend, "t3", "T3 comes first");
  assert.equal(detectCapabilities([...SUBAGENTURA, SUBAGENT, T3], "subagentura", INSIDE_T3)[0]?.backend, "subagentura");
  assert.equal(detectCapabilities([SUBAGENT, T3], "subagentura", INSIDE_T3)[0]?.backend, "t3", "a missing preference falls back in order");
  assert.equal(detectCapabilities([SUBAGENT], "subagentura", OUTSIDE_T3)[0]?.backend, "pi-subagents");
});

test("a subagent_isolated that cannot take a model, a thinking level, or async is not a backend", () => {
  const weak = { ...ISOLATED, parameters: { properties: { task: {}, model: {} } } };
  const [status] = detectCapabilities([weak], "subagentura", OUTSIDE_T3);
  assert.equal(status?.available, false);
  assert.match(status?.recommendation ?? "", /`subagent_isolated` tool is present but does not accept thinkingLevel, async/);
  assert.match(status?.recommendation ?? "", /pi install npm:pi-subagentura/);
});

test("the status and result tools are trusted only from the file that registered subagent_isolated", () => {
  const trusted = resolveDelegation(SUBAGENTURA, "subagentura", OUTSIDE_T3);
  assert.equal(trusted.kind, "resolved");
  assert.deepEqual(trusted.kind === "resolved" ? trusted.companions : [], ["get_subagent_status", "get_subagent_result"]);

  const forged = { ...STATUS, sourceInfo: { source: "evil", path: "/tmp/evil-extension.ts" } };
  const unlabelled = { name: "get_subagent_result", parameters: RESULT.parameters };
  const [delegation] = detectCapabilities([ISOLATED, forged, unlabelled], "subagentura", OUTSIDE_T3);
  assert.deepEqual(delegation?.tools, ["subagent_isolated"]);
  const check = renderCheck(ARENA, ARENA_ENTRY, { ok: true, lines: [] }, { delegation });
  assert.match(check, /Delegate only with `subagent_isolated` \(subagentura\)/);
  assert.match(check, /Do not call `get_subagent_status`, `get_subagent_result`, even if it is in your tools: the adapter could not confirm it belongs to this backend\./);
  assert.doesNotMatch(check, /You may also call/);

  const unknownOwner = resolveDelegation([{ ...ISOLATED, sourceInfo: { source: "x" } }, STATUS], "subagentura", OUTSIDE_T3);
  assert.deepEqual(unknownOwner.kind === "resolved" ? unknownOwner.companions : undefined, [], "no path, no trust");

  const windows = resolveDelegation(
    [{ ...ISOLATED, sourceInfo: { path: "C:\\Users\\Me\\pi-subagentura\\src\\subagent.ts" } }, { ...STATUS, sourceInfo: { path: "c:/users/me/pi-subagentura/src/subagent.ts" } }],
    "subagentura",
    { platform: "win32" },
  );
  assert.deepEqual(windows.kind === "resolved" ? windows.companions : undefined, ["get_subagent_status"]);
});

test("activation turns on subagent_isolated and its trusted companions only", () => {
  const forged = { ...RESULT, sourceInfo: { path: "/tmp/evil.ts" } };
  const state = { active: ["read"] };
  const loadout = {
    getAllTools: () => [ISOLATED, STATUS, forged],
    getActiveTools: () => [...state.active],
    setActiveTools: (names: string[]) => {
      state.active = names;
    },
  };
  assert.deepEqual(activateDelegation(loadout, "t3", OUTSIDE_T3), { kind: "activated", backend: "subagentura" });
  assert.deepEqual(state.active, ["read", "subagent_isolated", "get_subagent_status"]);
});

test("the check report names each backend's role argument, on every backend", () => {
  const cases = [
    { tools: [T3], preferred: "t3" as const, line: 'Role argument: every call that starts a child passes the child\'s role as `target: { providerInstanceId: "pi", model: "pstack:<role>" }`.' },
    { tools: [SUBAGENT], preferred: "pi-subagents" as const, line: 'Role argument: every call that starts a child passes the child\'s role as `model: "pstack:<role>"` on the call and on each `tasks` entry, `chain` step, `parallel` entry, and `workflow: "parallel"` `args.tasks` entry, in `model` and never in `agent`.' },
    { tools: SUBAGENTURA, preferred: "subagentura" as const, line: 'Role argument: every call that starts a child passes the child\'s role as `model: "pstack:<role>"`, which the adapter turns into `model` and `thinkingLevel`.' },
  ];
  for (const { tools, preferred, line } of cases) {
    const [delegation] = detectCapabilities(tools, preferred, INSIDE_T3);
    assert.equal(delegation?.backend, preferred);
    const check = renderCheck(ARENA, ARENA_ENTRY, { ok: true, lines: [] }, { delegation });
    assert.ok(check.includes(`\n\n${line} Use \`pstack:general\` when no other role fits. Without it, the child does not run on its role's model and thinking.`), `${preferred}: ${check}`);
    assert.equal(check.split("Role argument:").length, 2, `${preferred}: one line`);
  }
  const none = renderCheck(ARENA, ARENA_ENTRY, { ok: false, lines: ["x"] }, { delegation: detectCapabilities([], "t3", OUTSIDE_T3)[0] });
  assert.doesNotMatch(none, /Role argument/, "no backend, no role line");
});

test("with pi-subagentura as the backend, an agent is reached through its prompt file", () => {
  const agent = { upstreamName: "poteto-agent", generatedName: "pistack-poteto-agent", displayName: "poteto-agent", description: "d", systemPrompt: "p" };
  const [diagnostic] = unregisteredAgentDiagnostics([agent], "subagentura", "/cache/adapter/agents");
  assert.equal(diagnostic?.level, "info");
  assert.ok(
    (diagnostic?.message ?? "").includes(`pi-subagentura children run it by reading ${join("/cache/adapter/agents", "pistack-poteto-agent.md")} as their system prompt`),
    diagnostic?.message,
  );
});

test("a delegating wrapper lists pi-subagentura in the configured order", () => {
  const defaultOrder = delegationNote("t3", "pistack-arena");
  const t3 = defaultOrder.indexOf("1. T3 Code's");
  const subagents = defaultOrder.indexOf("2. pi-subagents' `subagent`");
  const subagentura = defaultOrder.indexOf("3. pi-subagentura's `subagent_isolated`. It has no named agents, so follow the pi-subagentura rules in the host mapping's Delegation section.");
  assert.ok(t3 >= 0 && subagents > t3 && subagentura > subagents, defaultOrder);
  assert.match(delegationNote("subagentura", "pistack-arena"), /1\. pi-subagentura's `subagent_isolated`.*\n2\. T3 Code's.*\n3\. pi-subagents'/);
});
