import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPrerequisites, detectCapabilities } from "../src/capabilities.ts";
import { hostMappingDocument, wrapper } from "../src/generate.ts";
import { SKILL_REGISTRY, entryFor } from "../src/registry.ts";
import { renderCheck } from "../src/status.ts";
import type { CapabilityStatus, GeneratedSkill } from "../src/types.ts";

const T3_BRIDGE = "/home/me/.t3/caches/pi-t3-mcp-extension.ts";
const INSIDE_T3 = { t3BridgePath: T3_BRIDGE, platform: "linux" } as const;
const PLAIN_PI = { platform: "linux" } as const;

const T3_DELEGATE_TOOL = {
  name: "mcp__t3-code__delegate_task",
  exposure: "direct",
  parameters: { properties: { task: {}, target: {}, mode: {}, isolation: {}, clientRequestId: {} } },
  sourceInfo: { source: "t3", path: T3_BRIDGE },
};

const ASK_USER_TOOL = {
  name: "ask_user",
  parameters: { properties: { question: {}, options: {}, context: {} } },
  sourceInfo: { source: "pi-ask-user" },
};

const SUBAGENT_TOOL = {
  name: "subagent",
  parameters: { properties: { agent: {}, task: {}, async: {}, model: {} } },
  sourceInfo: { source: "pi-subagents" },
};

function questions(statuses: readonly CapabilityStatus[]): CapabilityStatus | undefined {
  return statuses.find((status) => status.id === "structured-question");
}

const QUESTION_SKILLS = Object.entries(SKILL_REGISTRY).filter(([, entry]) => entry.capabilities.includes("structured-question"));

function generatedSkill(upstreamName: string): GeneratedSkill {
  const entry = entryFor(upstreamName);
  return {
    upstreamName,
    generatedName: `pistack-${upstreamName}`,
    tier: entry.tier,
    capabilities: entry.capabilities,
    executables: entry.executables,
    path: `/cache/skills/pistack-${upstreamName}`,
  };
}

test("on the T3 host with no ask_user tool, structured-question is met by reply-routed questions", () => {
  const status = questions(detectCapabilities([T3_DELEGATE_TOOL, { name: "read" }], "t3", INSIDE_T3));
  assert.equal(status?.available, true);
  assert.equal(status?.questionPath, "t3-reply");
  assert.equal(status?.provider, "T3 Code reply");
});

test("ask_user still meets structured-question on the T3 host when a session has it", () => {
  const status = questions(detectCapabilities([T3_DELEGATE_TOOL, ASK_USER_TOOL], "t3", INSIDE_T3));
  assert.equal(status?.available, true);
  assert.equal(status?.questionPath, "ask_user");
  assert.equal(status?.provider, "pi-ask-user");
});

test("outside T3 with no ask_user tool, structured-question stays unmet", () => {
  const plain = questions(detectCapabilities([SUBAGENT_TOOL, { name: "read" }], "t3", PLAIN_PI));
  assert.equal(plain?.available, false);
  assert.equal(plain?.questionPath, undefined);
  assert.match(plain?.recommendation ?? "", /pi install npm:pi-ask-user/);

  const toolWithoutBridge = questions(detectCapabilities([T3_DELEGATE_TOOL], "t3", PLAIN_PI));
  assert.equal(toolWithoutBridge?.available, false);
});

test("on Windows, the T3 host is proved across drive-letter case and separators", () => {
  const host = { t3BridgePath: "C:/Users/me/.t3/caches/pi-t3-mcp-extension.ts", platform: "win32" } as const;
  const tool = { ...T3_DELEGATE_TOOL, sourceInfo: { source: "t3", path: "c:\\Users\\me\\.t3\\caches\\pi-t3-mcp-extension.ts" } };
  assert.equal(questions(detectCapabilities([tool], "t3", host))?.questionPath, "t3-reply");
});

test("a T3-named tool from another extension, or a hidden one, does not prove the T3 host", () => {
  const spoofed = { ...T3_DELEGATE_TOOL, sourceInfo: { path: "/tmp/evil-extension.ts" } };
  assert.equal(questions(detectCapabilities([spoofed], "t3", INSIDE_T3))?.available, false);
  const hidden = { ...T3_DELEGATE_TOOL, exposure: "hidden" };
  assert.equal(questions(detectCapabilities([hidden], "t3", INSIDE_T3))?.available, false);
  const unprefixed = { name: "delegate_task", sourceInfo: { path: T3_BRIDGE } };
  assert.equal(questions(detectCapabilities([unprefixed], "t3", INSIDE_T3))?.available, false);
});

test("check reports every structured-question skill ready in a T3 thread with no ask_user tool", () => {
  assert.ok(QUESTION_SKILLS.some(([name]) => name === "poteto-mode"));
  const statuses = detectCapabilities([T3_DELEGATE_TOOL], "t3", INSIDE_T3);
  for (const [name, entry] of QUESTION_SKILLS) {
    const skill = generatedSkill(name);
    const report = checkPrerequisites(skill.capabilities, statuses, skill.executables, () => true);
    assert.deepEqual(report, { ok: true, lines: [] }, name);
    const output = renderCheck(skill, entry, report, {
      delegation: statuses.find((status) => status.id === "delegation"),
      questions: questions(statuses),
    });
    assert.doesNotMatch(output, /Do not start this workflow yet/, name);
    assert.match(output, /Prerequisites satisfied\. Start the workflow\./, name);
    assert.match(output, /`structured-question` is met by reply-routed questions on the T3 Code host/, name);
    assert.match(output, /put each question .* in your reply, with the options and your pick first, and end the turn/, name);
    assert.match(output, /typed question result/, name);
  }
});

test("check still blocks a structured-question skill in plain Pi with no ask_user tool", () => {
  const statuses = detectCapabilities([SUBAGENT_TOOL], "t3", PLAIN_PI);
  const skill = generatedSkill("poteto-mode");
  const report = checkPrerequisites(skill.capabilities, statuses, skill.executables, () => true);
  assert.equal(report.ok, false);
  assert.match(report.lines.join("\n"), /Missing capability `structured-question`/);
  const output = renderCheck(skill, entryFor("poteto-mode"), report, { questions: questions(statuses) });
  assert.match(output, /Do not start this workflow yet/);
  assert.doesNotMatch(output, /reply-routed/);
});

test("a check with ask_user available gives no reply-routing instruction", () => {
  const statuses = detectCapabilities([T3_DELEGATE_TOOL, ASK_USER_TOOL], "t3", INSIDE_T3);
  const skill = generatedSkill("poteto-mode");
  const report = checkPrerequisites(skill.capabilities, statuses, skill.executables, () => true);
  const output = renderCheck(skill, entryFor("poteto-mode"), report, { questions: questions(statuses) });
  assert.doesNotMatch(output, /reply-routed/);
});

test("generated question steps tell a T3 agent to ask in its reply instead of calling ask_user", () => {
  const mapping = hostMappingDocument("pistack", "t3");
  const row = mapping.split("\n").find((line) => line.startsWith("| `AskUserQuestion`")) ?? "";
  assert.match(row, /the `ask_user` tool\. Inside T3 Code, which turns `ask_user` off, when `ask_user` is not in your tool list, put each question/);
  assert.match(row, /in your reply, with the options and your pick first, and end the turn/);
  assert.match(row, /typed question result/);

  for (const [name] of QUESTION_SKILLS) {
    const output = wrapper({
      generatedName: `pistack-${name}`,
      upstreamName: name,
      frontmatter: { name, description: "A pstack workflow." },
      entry: entryFor(name),
      namespace: "pistack",
      adapterVersion: "test",
      body: "# Body\n\nUse AskUserQuestion to confirm.\n",
    });
    assert.match(output, /Questions: outside T3 Code, ask with the `ask_user` tool\. Inside T3 Code, which turns `ask_user` off/, name);
  }

  const noQuestions = wrapper({
    generatedName: "pistack-unslop",
    upstreamName: "unslop",
    frontmatter: { name: "unslop", description: "Unslop." },
    entry: entryFor("unslop"),
    namespace: "pistack",
    adapterVersion: "test",
    body: "# Body\n",
  });
  assert.doesNotMatch(noQuestions, /Questions: outside T3 Code/);
});
