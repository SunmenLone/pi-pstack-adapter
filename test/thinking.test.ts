import assert from "node:assert/strict";
import { test } from "node:test";
import { type ConfigLayer, mergeConfig } from "../src/config.ts";
import { renderCheck, renderStatus, t3ThinkingWarnings } from "../src/status.ts";
import { type ThinkingLookup, type ThinkingModel, t3PiProviderThinkingOptions, thinkingProblems } from "../src/thinking.ts";
import type { CapabilityStatus, DelegationProvider } from "../src/types.ts";

const layer = (models: Record<string, unknown>): ConfigLayer => ({ label: "global", values: { models } as never });

const KIMI: ThinkingModel = {
  reasoning: true,
  thinkingLevelMap: { off: null, minimal: null, low: "low", medium: null, high: "high", xhigh: null, max: "max", ultra: null },
};
const OPUS: ThinkingModel = {
  reasoning: true,
  thinkingLevelMap: { off: null, minimal: null, low: "low", medium: "medium", high: "high", xhigh: "xhigh", max: "max", ultra: null },
};
const PLAIN: ThinkingModel = { reasoning: false };
const MODELS: Readonly<Record<string, ThinkingModel>> = {
  "cliproxyapi/kimi-k3": KIMI,
  "cliproxyapi/claude-opus-5-5": OPUS,
  "plain/model": PLAIN,
};
const lookup: ThinkingLookup = (id) => (Object.hasOwn(MODELS, id) ? t3PiProviderThinkingOptions(MODELS[id] as ThinkingModel) : undefined);

const delegation = (backend: DelegationProvider): CapabilityStatus => ({ id: "delegation", available: true, backend, recommendation: "" });

const config = mergeConfig([
  layer({
    judgment: "cliproxyapi/claude-opus-5-5:high",
    general: ["cliproxyapi/claude-opus-5-5:medium", "cliproxyapi/kimi-k3:medium"],
    feature: "cliproxyapi/kimi-k3",
    "bug-fix": "unknown/model:medium",
    reviewer: "plain/model:low",
    "interrogate-reviewers": "cliproxyapi/claude-opus-5-5:medium inherit cliproxyapi/kimi-k3:medium",
    "arena-runners": "cliproxyapi/kimi-k3:high cliproxyapi/claude-opus-5-5:xhigh",
  }),
]);

const statusReport = (backend: DelegationProvider | undefined) =>
  renderStatus({
    adapterVersion: "0.1.0",
    config,
    source: { selection: { kind: "local", path: "/x" }, trust: "local", checkoutDir: "/x", pluginDir: "/x" },
    upstreamVersion: "0.15.51",
    generation: { outDir: "/o", skillsDir: "/o/s", skills: [], agents: [], agentPromptsDir: "/o/a", diagnostics: [] },
    capabilities: backend ? [delegation(backend)] : [],
    platform: "supported",
    platformName: "linux",
    modeActive: false,
    cacheRoot: "/c",
    bootstrapped: false,
    thinkingLookup: lookup,
  });

test("the levels T3's pi provider offers come from the Pi model's reasoning flag and thinking level map", () => {
  assert.deepEqual(t3PiProviderThinkingOptions(KIMI), ["low", "high", "max"], "what orchestrator_capabilities listed for cliproxyapi/kimi-k3");
  assert.deepEqual(t3PiProviderThinkingOptions(OPUS), ["low", "medium", "high", "xhigh", "max"], "what it listed for cliproxyapi/claude-opus-5-5");
  assert.deepEqual(t3PiProviderThinkingOptions(PLAIN), [], "a model that does not reason has no thinking option");
  assert.deepEqual(t3PiProviderThinkingOptions({ reasoning: true }), ["off", "minimal", "low", "medium", "high"], "xhigh and max need a mapping");
});

test("every configured role entry and concrete panel seat is compared with its model's levels", () => {
  const problems = thinkingProblems(config, lookup).map((problem) => [problem.where, problem.spec.model, problem.spec.thinking, problem.allowed.join(",")]);
  assert.deepEqual(problems, [
    ["entry 2 of role `general`", "cliproxyapi/kimi-k3", "medium", "low,high,max"],
    ["role `reviewer`", "plain/model", "low", ""],
    ["seat 3 of panel `interrogate-reviewers`", "cliproxyapi/kimi-k3", "medium", "low,high,max"],
  ]);
  assert.deepEqual(
    thinkingProblems(config, lookup, ["arena-runners"]).map((problem) => problem.where),
    ["entry 2 of role `general`", "role `reviewer`"],
    "only the named panels are read",
  );
});

test("the status report on T3 warns with the role or seat and the levels its model takes", () => {
  const report = statusReport("t3");
  assert.match(
    report,
    /> Warning\. Seat 3 of panel `interrogate-reviewers` runs `cliproxyapi\/kimi-k3` at `medium`, but T3 Code's `pi` provider takes only `low`, `high`, `max` for this model, so `delegate_task` rejects it\. Run `\/skill:pistack-setup` to pick one of those levels\./,
  );
  assert.match(report, /> Warning\. Entry 2 of role `general` runs `cliproxyapi\/kimi-k3` at `medium`, but .* takes only `low`, `high`, `max` for this model/);
  assert.match(report, /> Warning\. Role `reviewer` runs `plain\/model` at `low`, but T3 Code's `pi` provider takes no thinking level for this model, because it does not reason, so `delegate_task` rejects it\. Run `\/skill:pistack-setup` to drop the level\./);
  assert.doesNotMatch(report, /`unknown\/model` at/, "a model Pi does not know has nothing to compare");
  assert.doesNotMatch(report, /`arena-runners` runs/, "a level the model takes draws no warning");
  assert.ok(report.indexOf("Seat 3 of panel") > report.indexOf("## Panel roles") && report.indexOf("Seat 3 of panel") < report.indexOf("## Support tiers"));
});

test("the status report warns about thinking levels only when T3 is the delegation backend", () => {
  for (const backend of ["pi-subagents", "subagentura", undefined] as const) {
    assert.doesNotMatch(statusReport(backend), /T3 Code's `pi` provider takes/, String(backend));
  }
  assert.equal(t3ThinkingWarnings(config, [delegation("t3")], undefined), undefined, "no lookup, no warning");
});

test("check warns a delegating workflow about its panels' seats and every role on T3", () => {
  const skill = {
    upstreamName: "interrogate",
    generatedName: "pistack-interrogate",
    tier: "adapted" as const,
    capabilities: ["delegation" as const],
    executables: [],
    path: "/cache/skills/pistack-interrogate",
  };
  const entry = { tier: "adapted" as const, capabilities: ["delegation" as const], executables: [] };
  const check = (backend: DelegationProvider, panels: readonly string[]) =>
    renderCheck(skill, entry, { ok: true, lines: [] }, { delegation: delegation(backend), thinking: t3ThinkingWarnings(config, [delegation(backend)], lookup, panels) });

  const interrogate = check("t3", ["interrogate-reviewers"]);
  assert.match(interrogate, /> Warning\. Seat 3 of panel `interrogate-reviewers` runs `cliproxyapi\/kimi-k3` at `medium`, but T3 Code's `pi` provider takes only `low`, `high`, `max`/);
  assert.match(interrogate, /> Warning\. Entry 2 of role `general` runs/);

  const arena = check("t3", ["arena-runners", "arena-cross-judge-pool"]);
  assert.doesNotMatch(arena, /interrogate-reviewers/, "another workflow's panel is not reported");
  assert.match(arena, /Role `reviewer` runs/);

  assert.doesNotMatch(check("pi-subagents", ["interrogate-reviewers"]), /T3 Code's `pi` provider takes/);
});
