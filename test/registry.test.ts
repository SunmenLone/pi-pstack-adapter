import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { entryFor } from "../src/registry.ts";

test("the Windows-verified formal verification workflow is adapted without unconditional prerequisites", () => {
  const entry = entryFor("create-formal-verification-skill");
  assert.equal(entry.tier, "adapted");
  assert.deepEqual(entry.capabilities, []);
  assert.deepEqual(entry.executables, []);
  assert.match(entry.note ?? "", /Manual invocation only; no delegation/);
  assert.match(entry.note ?? "", /temporarily breaks product code/);
  assert.match(entry.note ?? "", /`\.pi\/skills\/` in Pi/);
  assert.match(entry.note ?? "", /other toolchains need their own prerequisites/);
});

test("the Windows-verified formal verification maintenance workflow is dependency-gated on git", () => {
  const entry = entryFor("maintain-formal-verification-skill");
  assert.equal(entry.tier, "dependency-gated");
  assert.deepEqual(entry.capabilities, []);
  assert.deepEqual(entry.executables, ["git"]);
  assert.match(entry.note ?? "", /Verified end to end on a Windows Node finite-state fixture/);
  assert.match(entry.note ?? "", /temporarily breaks product code/);
  assert.match(entry.note ?? "", /`\.pi\/skills\/`/);
});

test("sharpen is native after its pstack 0.15.36 end-to-end run returned a rewritten prompt", () => {
  const entry = entryFor("sharpen");
  assert.equal(entry.tier, "native");
  assert.deepEqual(entry.capabilities, []);
  assert.deepEqual(entry.executables, []);
  assert.match(entry.note ?? "", /^Verified end to end in Pi on Linux at pstack 0\.15\.36: .*did not start the task\./);
  assert.doesNotMatch(entry.note ?? "", /not yet run end to end/);
  assert.match(entry.note ?? "", /hands back a rewritten prompt and does not do the task/);
  assert.equal(docsRow("sharpen"), `| \`sharpen\` | \`/skill:pistack-sharpen\` | - | - | ${entry.note} |`);
  assert.ok(docsSection("native")?.includes(docsRow("sharpen") ?? "\0"));
});

test("statechart stays experimental at pstack 0.15.51, whose scripts start no /bin/sh, and names its gates, TLC sources, and ungated Lean mode", () => {
  const entry = entryFor("statechart");
  assert.equal(entry.tier, "experimental");
  assert.deepEqual(entry.capabilities, []);
  assert.deepEqual(entry.executables, ["node", "sh", "dirname", "sed"]);
  assert.match(entry.note ?? "", /^Lowered from dependency-gated at pstack 0\.15\.34, because its new scripts crashed on native Windows/);
  assert.match(entry.note ?? "", /`spawn \/bin\/sh ENOENT`/);
  assert.match(entry.note ?? "", /Since pstack 0\.15\.46 the scripts start no `\/bin\/sh`\. A Node helper force-stops TLC's process tree, with `taskkill \/t \/f` on Windows.*process-group `SIGKILL` elsewhere, then recursively deletes both staging folders, never the output folder\./);
  assert.match(entry.note ?? "", /`node --disable-warning=ExperimentalWarning <skill dir>\/scripts\/statechart\.ts` on native Windows/);
  assert.match(entry.note ?? "", /That fix has not run in Pi on any platform, so the tier stays experimental\./);
  assert.match(entry.note ?? "", /Verified end to end on a Linux checkout fixture at pstack 0\.15\.34, and again at pstack 0\.15\.36/);
  assert.match(entry.note ?? "", /The launcher does: with only an older Node on PATH, it names the versions it needs and exits 127\./);
  assert.doesNotMatch(entry.note ?? "", /no Pi run has exercised/);
  assert.match(entry.note ?? "", /Node 22\.18 to 22\.x or Node 23\.6 or later, then Bun 1\.1\.5 or later, then Deno 2\.0 or later/);
  assert.match(entry.note ?? "", /`TLA2TOOLS`/);
  assert.match(entry.note ?? "", /TLC 1\.7\.4 and Java temurin-25 from `mise`/);
  assert.match(entry.note ?? "", /`pele@1\.9\.0` with `npm`/);
  assert.match(entry.note ?? "", /new or empty `--out` folder/);
  assert.doesNotMatch(entry.note ?? "", /\.map\.mjs|resvg|mermaid-cli/);
  assert.match(entry.note ?? "", /`--view` module as JavaScript with full process permissions/);
  assert.match(entry.note ?? "", /scratch folder outside the repository/);
  assert.doesNotMatch(entry.note ?? "", /expected to fail/);
  assert.match(entry.note ?? "", /`--ignore-scripts`/);
  assert.match(entry.note ?? "", /does not skip the `mise` lookup or install of Java/);
  assert.match(entry.note ?? "", /Since pstack 0\.15\.49 the same command also takes `FILE\.lean THEOREM/);
  assert.match(entry.note ?? "", /`LEAN_SYSROOT`, then `lean` and `lake` on PATH, then a checksum-pinned `mise` `http:lean` install, which needs the network and has no Windows asset\./);
  assert.match(entry.note ?? "", /Lean is needed only for `\.lean` inputs, so it is not gated\./);
  assert.match(entry.note ?? "", /`lake setup-file` in place/);
  assert.match(entry.note ?? "", /up to four files: `lemmas\.mmd`, `report\.md`, `facts\.json`, and `proof\.mmd` when the theorem has tactic steps/);
  assert.match(entry.note ?? "", /It elaborates every `\.lean` input, a standalone file or a package's code, with full process permissions/);
  assert.match(entry.note ?? "", /Since pstack 0\.15\.50 the body tells the agent to copy a Lake package into a temporary folder before a run/);
  assert.match(entry.note ?? "", /The scripts did not change at 0\.15\.50 or 0\.15\.51\./);
  assert.match(entry.note ?? "", /The Lean path has not run in Pi on any platform\./);
  assert.ok(!entry.executables.includes("lean") && !entry.executables.includes("lake"));
  const docs = readFileSync(join(import.meta.dirname, "..", "docs", "compatibility.md"), "utf8");
  const row = docs.split("\n").find((line) => line.startsWith("| `statechart` |"));
  assert.equal(row, `| \`statechart\` | \`/skill:pistack-statechart\` | - | \`node\`, \`sh\`, \`dirname\`, \`sed\` | ${entry.note} |`);
  const tables = docs.split(/^### /m);
  assert.ok(tables.find((section) => section.startsWith("experimental"))?.includes(row ?? ""));
});

test("ketchup-video, new in pstack 0.15.32, stays experimental with no gates", () => {
  const entry = entryFor("ketchup-video");
  assert.equal(entry.tier, "experimental");
  assert.deepEqual(entry.capabilities, []);
  assert.deepEqual(entry.executables, []);
  assert.match(entry.note ?? "", /One end-to-end Pi run on native Windows/);
  assert.match(entry.note ?? "", /names no renderer/);
  assert.match(entry.note ?? "", /whether a Pi client plays it inline is unverified/);
  assert.match(entry.note ?? "", /before pstack 0\.15\.36 added subtitles\. Verified end to end in Pi on Linux at pstack 0\.15\.36: .*each subtitle burned into a strip below its slide/);
  assert.doesNotMatch(entry.note ?? "", /The subtitled video has not run in Pi/);
  assert.match(entry.note ?? "", /burns a one-line subtitle into each slide's frames/);
  assert.doesNotMatch(entry.note ?? "", /silent/);
  const docs = readFileSync(join(import.meta.dirname, "..", "docs", "compatibility.md"), "utf8");
  const row = docs.split("\n").find((line) => line.startsWith("| `ketchup-video` |"));
  assert.equal(row, `| \`ketchup-video\` | \`/skill:pistack-ketchup-video\` | - | - | ${entry.note} |`);
  const tables = docs.split(/^### /m);
  assert.ok(tables.find((section) => section.startsWith("experimental"))?.includes(row ?? ""));
});

test("reframe, new in pstack 0.15.48, stays experimental with no gates and names its unrun link check", () => {
  const entry = entryFor("reframe");
  assert.equal(entry.tier, "experimental");
  assert.deepEqual(entry.capabilities, []);
  assert.deepEqual(entry.executables, []);
  assert.match(entry.note ?? "", /^New in pstack 0\.15\.48\. Manual invocation only/);
  assert.match(entry.note ?? "", /It does not do the task\./);
  assert.match(entry.note ?? "", /Stock Pi has no web tool/);
  assert.match(entry.note ?? "", /It has not run in Pi\.$/);
  assert.equal(docsRow("reframe"), `| \`reframe\` | \`/skill:pistack-reframe\` | - | - | ${entry.note} |`);
  assert.ok(docsSection("experimental")?.includes(docsRow("reframe") ?? "\0"));
  assert.match(entryFor("poteto-help").note ?? "", /Since pstack 0\.15\.48 its routing table also sends .* to reframe, which is experimental\./);
  assert.equal(docsRow("poteto-help"), `| \`poteto-help\` | \`/skill:pistack-poteto-help\` | - | - | ${entryFor("poteto-help").note} |`);
});

test("no-prose, new in pstack 0.15.51, stays experimental, lists delegation for its ablation, and gates no executable", () => {
  const entry = entryFor("no-prose");
  assert.equal(entry.tier, "experimental");
  assert.deepEqual(entry.capabilities, ["delegation"]);
  assert.deepEqual(entry.executables, []);
  assert.match(entry.note ?? "", /^New in pstack 0\.15\.51\. Manual invocation only/);
  assert.match(entry.note ?? "", /host mapping points at Pi's instruction files and skill locations/);
  assert.match(entry.note ?? "", /run it on a branch you will review/);
  assert.match(entry.note ?? "", /follows poteto-mode's Eval playbook/);
  assert.match(entry.note ?? "", /That step needs subagents and `git`\. Steps 1 and 2 need neither, so `git` is not gated\./);
  assert.match(entry.note ?? "", /It has not run in Pi\.$/);
  assert.equal(docsRow("no-prose"), `| \`no-prose\` | \`/skill:pistack-no-prose\` | \`delegation\` | - | ${entry.note} |`);
  assert.ok(docsSection("experimental")?.includes(docsRow("no-prose") ?? "\0"));
  assert.match(entryFor("poteto-help").note ?? "", /Since pstack 0\.15\.51 it also sends a user who wants to audit and prune agent-facing prose to no-prose, which is experimental/);
  assert.equal(docsRow("poteto-help"), `| \`poteto-help\` | \`/skill:pistack-poteto-help\` | - | - | ${entryFor("poteto-help").note} |`);
  assert.match(entryFor("poteto-mode").note ?? "", /Since pstack 0\.15\.51 its Eval playbook freezes the variants.*That playbook has not run in Pi\.$/);
  assert.equal(docsRow("poteto-mode"), `| \`poteto-mode\` | \`/skill:pistack-poteto-mode\` | \`delegation\`, \`structured-question\` | \`git\`, \`gh\` | ${entryFor("poteto-mode").note} |`);
});

function docsRow(name: string): string | undefined {
  const docs = readFileSync(join(import.meta.dirname, "..", "docs", "compatibility.md"), "utf8");
  return docs.split("\n").find((line) => line.startsWith(`| \`${name}\` |`));
}

function docsSection(tier: string): string | undefined {
  const docs = readFileSync(join(import.meta.dirname, "..", "docs", "compatibility.md"), "utf8");
  return docs.split(/^### /m).find((section) => section.startsWith(`${tier} (`));
}

test("arena is adapted after a pstack 0.15.36 run with a cross-family judge, and states the judge rule in adapter roles", () => {
  const entry = entryFor("arena");
  assert.equal(entry.tier, "adapted");
  assert.match(entry.note ?? "", /Verified end to end in Pi on Linux at pstack 0\.15\.36 with pi-subagents: .*a judge from the family other than the parent's/);
  assert.ok(docsSection("adapted")?.includes(docsRow("arena") ?? "\0"));
  assert.deepEqual(entry.capabilities, ["delegation"]);
  assert.deepEqual(entry.executables, ["git"]);
  assert.match(entry.note ?? "", /judge must come from a model family other than the parent's/);
  assert.match(entry.note ?? "", /`judgment` and `general` roles/);
  assert.match(entry.note ?? "", /cross-judge pool to the `arena-cross-judge-pool` panel role, which uses `judgment`, then `general` while unset/);
  assert.match(entry.note ?? "", /When no entry qualifies, arena tries `judgment`, then `general`, and only when neither is from another vendor does it skip the judge/);
  assert.match(entry.note ?? "", /When the parent does not know its model, arena tries the pool in order anyway and says the vendor check did not run\./);
  assert.match(entry.note ?? "", /since pstack 0\.15\.42 from another vendor, where Fable and the other Claude models are one vendor/);
  assert.match(entry.note ?? "", /since pstack 0\.15\.43 its default judge pool is one Opus and one Gemini model/);
  assert.match(entry.note ?? "", /the body no longer says to try its default pool when no configured entry qualifies/);
  assert.match(entry.note ?? "", /Since pstack 0\.15\.44 its default Gemini seat in both lists is `gemini-4-neon-high` instead of `gemini-4-carbon-high`, and since pstack 0\.15\.46 it is `gemini-4-neon-xhigh`\. In Pi the seats come from the configured panels, so neither slug change alters Pi behavior\./);
  assert.match(entry.note ?? "", /Neither the pstack 0\.15\.42 vendor rule nor the pstack 0\.15\.43, 0\.15\.44, and 0\.15\.46 text has run in Pi\./);
  assert.equal(docsRow("arena"), `| \`arena\` | \`/skill:pistack-arena\` | \`delegation\` | \`git\` | ${entry.note} |`);
});

test("interrogate is adapted after a pstack 0.15.36 run whose adversaries proved findings on two model families", () => {
  const entry = entryFor("interrogate");
  assert.equal(entry.tier, "adapted");
  assert.match(entry.note ?? "", /Verified end to end in Pi on Linux at pstack 0\.15\.36 with pi-subagents: two adversaries .* from two model families, each in its own worktree/);
  assert.ok(docsSection("adapted")?.includes(docsRow("interrogate") ?? "\0"));
  assert.deepEqual(entry.capabilities, ["delegation"]);
  assert.deepEqual(entry.executables, ["git"]);
  assert.match(entry.note ?? "", /`interrogate reviewers` line/);
  assert.match(entry.note ?? "", /keeps only findings whose command it reruns and sees fail/);
  assert.match(entry.note ?? "", /applies no fixes/);
  assert.match(entry.note ?? "", /A worktree is not a sandbox, so read each repro before it reruns/);
  assert.equal(docsRow("interrogate"), `| \`interrogate\` | \`/skill:pistack-interrogate\` | \`delegation\` | \`git\` | ${entry.note} |`);
});

test("poteto-mode stays experimental, names the worker kickoff, and says Orchestrate is gone since pstack 0.15.43", () => {
  const entry = entryFor("poteto-mode");
  assert.equal(entry.tier, "experimental");
  assert.deepEqual(entry.capabilities, ["delegation", "structured-question"]);
  assert.deepEqual(entry.executables, ["git", "gh"]);
  assert.match(entry.note ?? "", /Since pstack 0\.15\.43 the Orchestrate playbook and the multi-phase plan's `check-plan\.mjs` script are gone\./);
  assert.match(entry.note ?? "", /`Read <path>\/worker\.md before anything else\.`.*puts Pi policy, the host's safety rules, the user's instructions, and the brief above `worker\.md`/);
  assert.match(entry.note ?? "", /Project tracker and Project store, and forking a worker with its built state, have no Pi equivalent/);
  assert.match(entry.note ?? "", /the since-deleted Orchestrate playbook ran a two-unit program in a linked worktree.*no pstack 0\.15\.43 playbook has run in Pi\./);
  assert.match(entry.note ?? "", /`# defaults: 3` since pstack 0\.15\.43/);
  assert.match(entry.note ?? "", /Since pstack 0\.15\.46 its default panel's Gemini seat is `gemini-4-neon-xhigh`, and a Gemini seat runs at that slug unless its line names another level\. That replaces the pstack 0\.15\.44 cap at `gemini-4-neon-high`\..*that level does not change a configured Pi seat.*That text has not run in Pi\./);
  assert.equal(docsRow("poteto-mode"), `| \`poteto-mode\` | \`/skill:pistack-poteto-mode\` | \`delegation\`, \`structured-question\` | \`git\`, \`gh\` | ${entry.note} |`);
});

test("architect keeps its delegation gate at pstack 0.15.43, and its arena run reads arena's panels", async () => {
  const { SKILL_PANELS } = await import("../src/registry.ts");
  const entry = entryFor("architect");
  assert.equal(entry.tier, "dependency-gated");
  assert.deepEqual(entry.capabilities, ["delegation"]);
  assert.match(entry.note ?? "", /runs the arena skill only for a large or contested design\. Check arena's prerequisites too\./);
  assert.match(entry.note ?? "", /Neither path has run in Pi\./);
  assert.deepEqual(SKILL_PANELS.architect, ["arena-runners", "arena-cross-judge-pool"]);
  assert.equal(docsRow("architect"), `| \`architect\` | \`/skill:pistack-architect\` | \`delegation\` | - | ${entry.note} |`);
});

test("show-me-your-work is adapted after a pstack 0.15.36 run whose cross-family reviewer read the Pi session file", () => {
  const entry = entryFor("show-me-your-work");
  assert.equal(entry.tier, "adapted");
  assert.deepEqual(entry.capabilities, ["delegation"]);
  assert.match(entry.note ?? "", /its reviewer on another model family read the parent's Pi session file/);
  assert.doesNotMatch(entry.note ?? "", /has not run end to end/);
  assert.equal(docsRow("show-me-your-work"), `| \`show-me-your-work\` | \`/skill:pistack-show-me-your-work\` | \`delegation\` | - | ${entry.note} |`);
  assert.ok(docsSection("adapted")?.includes(docsRow("show-me-your-work") ?? "\0"));
});

test("recall is dependency-gated after a pstack 0.15.36 run read Pi session files, and names the fan-out that did not run", () => {
  const entry = entryFor("recall");
  assert.equal(entry.tier, "dependency-gated");
  assert.deepEqual(entry.capabilities, ["delegation"]);
  assert.match(entry.note ?? "", /in a fresh session it found the two earlier chats in the folder that holds `\$PI_SESSION_FILE`, read their user messages/);
  assert.match(entry.note ?? "", /it did not fan out to subagents, and that step has not run in Pi\./);
  assert.ok(docsSection("dependency-gated")?.includes(docsRow("recall") ?? "\0"));
});

test("reflect loses its delegation gate at pstack 0.15.43 and stays experimental, and automate-me's create-skill step has not run in Pi", () => {
  const reflect = entryFor("reflect");
  assert.equal(reflect.tier, "experimental");
  assert.deepEqual(reflect.capabilities, []);
  assert.match(reflect.note ?? "", /Since pstack 0\.15\.43 it spawns no subagents\./);
  assert.match(reflect.note ?? "", /Its create-skill routing is gone\./);
  assert.match(reflect.note ?? "", /copied the upstream skill from the plugin directory to a Pi skill location under a new name and edited only the copy/);
  assert.match(reflect.note ?? "", /The inline path has not run in Pi\./);
  const automate = entryFor("automate-me");
  assert.equal(automate.tier, "experimental");
  assert.match(automate.note ?? "", /it read only this workspace's sessions/);
  assert.match(automate.note ?? "", /create-skill skill it drafts with has no Pi equivalent, and that step has not run in Pi/);
  assert.equal(docsRow("reflect"), `| \`reflect\` | \`/skill:pistack-reflect\` | - | - | ${reflect.note} |`);
  for (const name of ["reflect", "automate-me"]) {
    assert.equal(docsRow(name)?.endsWith(` | ${entryFor(name).note} |`), true, name);
    assert.ok(docsSection("experimental")?.includes(docsRow(name) ?? "\0"), name);
  }
});

test("why loses its delegation gate at pstack 0.15.42, while how and teach keep theirs", () => {
  const why = entryFor("why");
  assert.equal(why.tier, "dependency-gated");
  assert.deepEqual(why.capabilities, []);
  assert.deepEqual(why.executables, ["git", "gh"]);
  assert.match(why.note ?? "", /Since pstack 0\.15\.42 it spawns no subagents\..*The inline path has not run in Pi\./);
  const how = entryFor("how");
  assert.deepEqual(how.capabilities, ["delegation"]);
  assert.match(how.note ?? "", /one read-only subagent/);
  const teach = entryFor("teach");
  assert.deepEqual(teach.capabilities, ["delegation"]);
  assert.match(teach.note ?? "", /Check why's prerequisites too\./);
  assert.equal(docsRow("why"), `| \`why\` | \`/skill:pistack-why\` | - | \`git\`, \`gh\` | ${why.note} |`);
  for (const name of ["why", "teach"]) assert.ok(docsSection("dependency-gated")?.includes(docsRow(name) ?? "\0"), name);
});

test("how is adapted after its child ran end to end through T3 Code's delegate_task on a role reference", () => {
  const how = entryFor("how");
  assert.equal(how.tier, "adapted");
  assert.deepEqual(how.capabilities, ["delegation"]);
  assert.match(how.note ?? "", /Verified end to end in a T3 Code thread on Linux at pstack 0\.15\.51 with adapter 0\.14\.2, through `delegate_task`/);
  assert.match(how.note ?? "", /`pstack:general`/);
  assert.match(how.note ?? "", /`git status` afterward showed the shared checkout unchanged/);
  assert.match(how.note ?? "", /The pi-subagents path has not run\./);
  assert.doesNotMatch(how.note ?? "", /That path has not run in Pi/);
  assert.ok(docsSection("adapted")?.includes(docsRow("how") ?? "\0"));
});

test("the T3 Code runs of interrogate and swarm are recorded without raising swarm", () => {
  const interrogate = entryFor("interrogate");
  assert.equal(interrogate.tier, "adapted");
  assert.match(interrogate.note ?? "", /In a T3 Code thread on Linux at pstack 0\.15\.51 with adapter 0\.14\.2, three adversaries/);
  assert.match(interrogate.note ?? "", /saved the uncommitted scope as a patch/);
  const swarm = entryFor("swarm");
  assert.equal(swarm.tier, "experimental");
  assert.match(swarm.note ?? "", /In a T3 Code thread on Linux at pstack 0\.15\.51 with adapter 0\.14\.2, two local read-only workers/);
  assert.match(swarm.note ?? "", /so the tier stays experimental\./);
  for (const [name, tier] of [["interrogate", "adapted"], ["swarm", "experimental"]] as const) {
    assert.equal(docsRow(name)?.endsWith(` | ${entryFor(name).note} |`), true, name);
    assert.ok(docsSection(tier)?.includes(docsRow(name) ?? "\0"), name);
  }
});

test("every tier heading in the docs counts the registry's skills in that tier", async () => {
  const { SKILL_REGISTRY } = await import("../src/registry.ts");
  const docs = readFileSync(join(import.meta.dirname, "..", "docs", "compatibility.md"), "utf8");
  for (const tier of ["native", "adapted", "dependency-gated", "experimental", "unsupported"]) {
    const count = Object.values(SKILL_REGISTRY).filter((entry) => entry.tier === tier).length;
    assert.match(docs, new RegExp(`^### ${tier} \\(${count}\\)$`, "m"), tier);
  }
});
