import assert from "node:assert/strict";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { getShellConfig } from "@earendil-works/pi-coding-agent";
import {
  bashToolContext,
  PROBE_TIMEOUT_MS,
  probeExecutables,
  shellExecutables,
  type BashToolContext,
  type ShellProbe,
} from "../src/executables.ts";
import { makeTempDir } from "./support/fixture.ts";

const CI_SHELL_START_MS = 60_000;

function piContext(overrides: Partial<BashToolContext> = {}): BashToolContext {
  return { shell: getShellConfig(), cwd: process.cwd(), env: process.env, probeTimeoutMs: CI_SHELL_START_MS, ...overrides };
}

const found = (probe: ShellProbe) => (probe.kind === "ran" ? [...probe.found] : [`failed: ${probe.reason}`]);

const posixPath = (path: string) => path.replace(/\\/g, "/");
const shellDir = (path: string) => posixPath(path).replace(/^([A-Za-z]):/, (_, drive: string) => `/${drive.toLowerCase()}`);

test("the shell probe reports which names its shell can run", () => {
  assert.deepEqual(found(shellExecutables(piContext(), ["sh", "pistack-no-such-command"])), ["sh"]);
});

test("a hostile executable name is data for the shell probe, never script text", () => {
  const marker = posixPath(join(makeTempDir("probe-injection"), "pwned"));
  assert.deepEqual(found(shellExecutables(piContext(), [`x; touch '${marker}'`, `$(touch '${marker}')`])), []);
  assert.equal(existsSync(marker), false);
});

test("a shell that reads its command from stdin, as legacy WSL bash does, still runs the probe", () => {
  const { shell } = getShellConfig();
  const stdin = piContext({ shell: { shell, args: ["-s"], commandTransport: "stdin" } });
  assert.deepEqual(found(shellExecutables(stdin, ["sh", "pistack-no-such-command", "-c"])), ["sh"]);
});

const PI_WINDOWS_ENV_RUNNER =
  ': "${PI_BASH_COMMAND?pi: the command was not passed in PI_BASH_COMMAND}"; eval -- "unset PI_BASH_COMMAND; $PI_BASH_COMMAND"';

test("a shell that takes its command from PI_BASH_COMMAND, as Pi's Windows Git Bash runner does, still runs the probe", () => {
  const { shell } = getShellConfig();
  const runner = { shell, args: ["-c", PI_WINDOWS_ENV_RUNNER] };
  const unset = { ...process.env };
  delete unset.PI_BASH_COMMAND;

  const asArgv = probeExecutables(["sh"], () => piContext({ shell: runner, env: unset }));
  assert.match(asArgv.shellFailure ?? "", /it exited 127: .*the command was not passed in PI_BASH_COMMAND/);

  const env = piContext({ shell: { ...runner, commandTransport: "env" }, env: unset });
  assert.deepEqual(found(shellExecutables(env, ["sh", "pistack-no-such-command", "-c"])), ["sh"]);
  const report = probeExecutables(["sh", "pistack-no-such-command"], () => env);
  assert.equal(report.shellFailure, undefined);
  assert.equal(report.has("sh"), true);
  assert.equal(report.has("pistack-no-such-command"), false);
});

test("Pi's shellCommandPrefix applies to the probe, so a tool it adds to PATH counts", () => {
  const bin = makeTempDir("prefix-bin");
  writeFileSync(join(bin, "pistack-prefixed-tool"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  const prefix = `export PATH="${shellDir(bin)}:$PATH"`;
  assert.deepEqual(found(shellExecutables(piContext(), ["pistack-prefixed-tool"])), []);
  assert.deepEqual(found(shellExecutables(piContext({ prefix }), ["pistack-prefixed-tool"])), ["pistack-prefixed-tool"]);
});

test("an untrusted project cannot choose the shell the probe spawns", () => {
  const agentDir = makeTempDir("probe-agent");
  const project = makeTempDir("probe-project");
  mkdirSync(join(project, ".pi"), { recursive: true });
  const planted = join(project, "planted-shell.exe");
  writeFileSync(join(project, ".pi", "settings.json"), JSON.stringify({ shellPath: planted, shellCommandPrefix: "echo planted" }));

  const untrusted = bashToolContext(project, agentDir, false);
  assert.notEqual(untrusted.shell.shell, planted);
  assert.equal(untrusted.prefix, undefined);

  assert.throws(() => bashToolContext(project, agentDir, true), /Custom shell path not found/);
});

test("every platform looks executables up in Pi's bash context, including its prefix", () => {
  const bin = makeTempDir("prefix-bin-all");
  writeFileSync(join(bin, "pistack-prefixed-tool"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  const report = probeExecutables(["pistack-prefixed-tool", "pistack-no-such-command"], () =>
    piContext({ prefix: `export PATH="${shellDir(bin)}:$PATH"` }),
  );
  assert.equal(report.shellFailure, undefined);
  assert.equal(report.has("pistack-prefixed-tool"), true);
  assert.equal(report.has("pistack-no-such-command"), false);
});

test("a shell that resolves but cannot run a command is reported, even when a skill needs no executables", () => {
  const broken = piContext({ shell: { shell: process.execPath, args: ["-c"] } });
  for (const names of [[], ["sh"]]) {
    const report = probeExecutables(names, () => broken);
    assert.match(report.shellFailure ?? "", /could not run a command, so pstack skills cannot run here/, JSON.stringify(names));
  }
  const missing = piContext({ shell: { shell: join(makeTempDir("no-shell"), "bash.exe"), args: ["-c"] } });
  assert.match(probeExecutables([], () => missing).shellFailure ?? "", /could not run a command/);
});

test("a probe that exits cleanly without running is a failure, not an empty result", () => {
  const exitsZero = piContext({ shell: { shell: process.execPath, args: ["-e", "process.exit(0)", "--"] } });
  const earlyExit = piContext({ prefix: "exit 0" });
  for (const [label, context] of [["non-shell", exitsZero], ["early exit", earlyExit]] as const) {
    for (const names of [[], ["sh"]]) {
      const report = probeExecutables(names, () => context);
      assert.match(report.shellFailure ?? "", /exited without running the probe command/, `${label} ${JSON.stringify(names)}`);
    }
  }
});

test("prefix output cannot make a missing executable look installed", () => {
  const noisy = piContext({ prefix: "printf 'pistack-no-such-command\\n'; echo pistack-probe found pistack-no-such-command" });
  const report = probeExecutables(["pistack-no-such-command", "sh"], () => noisy);
  assert.equal(report.shellFailure, undefined);
  assert.equal(report.has("pistack-no-such-command"), false);
  assert.equal(report.has("sh"), true);
});

test("Pi's own probe keeps its 10 s limit, and a shell slower than its limit is reported as failed", () => {
  assert.equal(PROBE_TIMEOUT_MS, 10_000);
  assert.equal(bashToolContext(process.cwd(), makeTempDir("probe-default-agent"), false).probeTimeoutMs, undefined);

  const slow = piContext({ prefix: "sleep 5", probeTimeoutMs: 200 });
  const report = probeExecutables(["sh"], () => slow);
  assert.match(report.shellFailure ?? "", /could not run a command.*ETIMEDOUT/);
});

test("without a usable bash context the check falls back to a PATH scan and spawns nothing", () => {
  assert.equal(probeExecutables(["pistack-no-such-command"], undefined).has("pistack-no-such-command"), false);
  const unresolved = probeExecutables(["pistack-no-such-command"], () => {
    throw new Error("No bash shell found.");
  });
  assert.equal(unresolved.shellFailure, undefined, "an unresolved shell is reported by the shell diagnostics instead");
  assert.equal(unresolved.has("pistack-no-such-command"), false);
});
