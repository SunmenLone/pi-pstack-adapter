import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { renameBareAgents } from "../src/agents.ts";
import { DELEGATION_PROVIDERS } from "../src/delegation.ts";
import { agentSkillLocation, delegationNote, extractUpstreamBody, hostMappingDocument, wrapper } from "../src/generate.ts";
import { namespaced } from "../src/namespace.ts";
import { SKILL_REGISTRY, entryFor, renderNote } from "../src/registry.ts";
import { renderCheck } from "../src/status.ts";
import type { CapabilityStatus, GeneratedAgent, GeneratedSkill } from "../src/types.ts";
import { UPSTREAM_AGENTS, spawnedAgents, unregisteredSpawns } from "./support/agent-names.ts";

const OLD_NO_COMMENTS_NOTE = "Step 1 must spawn the comment-sicko agent; the skill only triages its report.";
const OLD_TASK_ROW = "| `Task` tool | the delegation backend. A pstack agent such as `poteto-agent` is `pistack-poteto-agent`. |";

const registeredFor = (namespace: string) => new Set(UPSTREAM_AGENTS.map((name) => namespaced(namespace, name)));

function adapterText(namespace: string): Array<{ readonly where: string; readonly text: string }> {
  const texts: Array<{ where: string; text: string }> = [];
  for (const delegation of DELEGATION_PROVIDERS) {
    texts.push({ where: `host-mapping.md (${delegation})`, text: hostMappingDocument(namespace, delegation) });
  }
  texts.push({ where: "agent prompt notes", text: agentSkillLocation(namespace, join("/cache", "skills")) });
  for (const [upstreamName, entry] of Object.entries(SKILL_REGISTRY)) {
    const generatedName = namespaced(namespace, entry.rename ?? upstreamName);
    for (const delegation of DELEGATION_PROVIDERS) {
      const generated = wrapper({
        generatedName,
        upstreamName,
        frontmatter: { name: upstreamName, description: "d" },
        entry,
        namespace,
        adapterVersion: "0.0.0",
        delegation,
        body: "UPSTREAM BODY\n",
      });
      texts.push({ where: `${generatedName}/SKILL.md (${delegation})`, text: generated.replace(extractUpstreamBody(generated) ?? "", "") });
      texts.push({ where: `delegation note (${delegation})`, text: delegationNote(delegation, generatedName) });
      const skill: GeneratedSkill = { upstreamName, generatedName, tier: entry.tier, capabilities: entry.capabilities, executables: entry.executables, path: "/x" };
      const status: CapabilityStatus = { id: "delegation", available: true, backend: delegation, tools: ["t"], recommendation: "" };
      texts.push({ where: `check ${generatedName} (${delegation})`, text: renderCheck(skill, entry, { ok: true, lines: [] }, { delegation: status, namespace }) });
    }
  }
  return texts;
}

test("the scan catches the bare names the adapter used to print", () => {
  const registered = registeredFor("pistack");
  assert.deepEqual(spawnedAgents(OLD_NO_COMMENTS_NOTE), ["comment-sicko"]);
  assert.equal(unregisteredSpawns(OLD_NO_COMMENTS_NOTE, registered).length > 0, true);
  assert.equal(unregisteredSpawns(OLD_TASK_ROW, registered).length > 0, true);
  assert.deepEqual(spawnedAgents('Spawn `Task` with `subagent_type: "comment-sicko"`.'), ["comment-sicko"]);
});

for (const namespace of ["pistack", "acme"]) {
  test(`every agent the adapter's own text tells a model to spawn is registered, under namespace ${namespace}`, () => {
    const registered = registeredFor(namespace);
    const problems = adapterText(namespace).flatMap(({ where, text }) => unregisteredSpawns(text, registered).map((problem) => `${where}: ${problem}`));
    assert.deepEqual(problems, []);
  });
}

test("the no-comments note and its check output name the registered comment-sicko agent", () => {
  const entry = entryFor("no-comments");
  assert.equal(renderNote(entry.note ?? "", "pistack"), "Step 1 must spawn the `pistack-comment-sicko` agent; the skill only triages its report.");
  assert.equal(renderNote(entry.note ?? "", "acme"), "Step 1 must spawn the `acme-comment-sicko` agent; the skill only triages its report.");
  const skill: GeneratedSkill = { upstreamName: "no-comments", generatedName: "acme-no-comments", tier: entry.tier, capabilities: entry.capabilities, executables: entry.executables, path: "/x" };
  const check = renderCheck(skill, entry, { ok: true, lines: [] }, { namespace: "acme" });
  assert.match(check, /Step 1 must spawn the `acme-comment-sicko` agent/);
  assert.doesNotMatch(check, /\{agent:/);
});

const agent = (upstreamName: string, namespace = "pistack"): GeneratedAgent => ({
  upstreamName,
  generatedName: namespaced(namespace, upstreamName),
  displayName: upstreamName,
  description: "d",
  systemPrompt: "p",
});
const REGISTERED = UPSTREAM_AGENTS.map((name) => agent(name));

for (const name of UPSTREAM_AGENTS) {
  test(`a subagent call naming bare \`${name}\` is rewritten to the registered \`pistack-${name}\` wherever it names an agent`, () => {
    const input = {
      agent: name,
      task: "x",
      tasks: [{ agent: name, task: "a" }, { agent: "delegate", task: "b" }],
      chain: [{ agent: name, task: "c" }, { parallel: [{ agent: name, task: "d" }, { agent: `pistack-${name}`, task: "e" }] }],
    };
    const renames = renameBareAgents(input, REGISTERED);
    assert.deepEqual(input, {
      agent: `pistack-${name}`,
      task: "x",
      tasks: [{ agent: `pistack-${name}`, task: "a" }, { agent: "delegate", task: "b" }],
      chain: [{ agent: `pistack-${name}`, task: "c" }, { parallel: [{ agent: `pistack-${name}`, task: "d" }, { agent: `pistack-${name}`, task: "e" }] }],
    });
    assert.deepEqual(renames.map((rename) => rename.where), [
      "`subagent` `agent`",
      "`subagent` tasks[0].agent",
      "`subagent` chain[0].agent",
      "`subagent` chain[1].parallel[0].agent",
    ]);
    assert.deepEqual(new Set(renames.map((rename) => `${rename.from}->${rename.to}`)), new Set([`${name}->pistack-${name}`]));
  });
}

test("a workflow: \"parallel\" child naming a bare agent is renamed too", () => {
  const input = { workflow: "parallel", args: { tasks: [{ agent: "poteto-agent", task: "a" }, { agent: "reviewer", task: "b" }] } };
  const renames = renameBareAgents(input, REGISTERED);
  assert.deepEqual(input.args.tasks.map((task) => task.agent), ["pistack-poteto-agent", "reviewer"]);
  assert.deepEqual(renames.map((rename) => rename.where), ["`subagent` workflow `parallel` args.tasks[0].agent"]);
});

test("a bare name is left alone when that agent is not registered, and other inputs pass unchanged", () => {
  const unregistered = { agent: "comment-sicko", task: "x" };
  assert.deepEqual(renameBareAgents(unregistered, [agent("poteto-agent")]), []);
  assert.equal(unregistered.agent, "comment-sicko");
  const custom = { agent: "comment-sicko" };
  renameBareAgents(custom, [agent("comment-sicko", "acme")]);
  assert.equal(custom.agent, "acme-comment-sicko");
  for (const input of [undefined, null, "comment-sicko", ["comment-sicko"], { agent: 3 }, { action: "list" }, { agent: "Comment-Sicko" }]) {
    const before = JSON.stringify(input);
    assert.deepEqual(renameBareAgents(input, REGISTERED), []);
    assert.equal(JSON.stringify(input), before);
  }
});
