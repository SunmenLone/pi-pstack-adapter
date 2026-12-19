# Compatibility

The compatibility registry in `src/registry.ts` assigns one support tier to every skill in the
certified pstack revision. Generation reads it, the wrapper frontmatter publishes it, and
`/pistack-status` reports it.

Certified revision: pstack `0.15.51` at `eae858f3b0c8f6feb1cc2b37095d13133261fc58` in
`https://github.com/cursor/plugins`.

## Platforms

| platform | status | shell the skills run in |
| --- | --- | --- |
| Linux, including Pi inside WSL | supported | Bash |
| macOS | supported | Bash |
| Windows, native | supported | Git Bash, Pi's default `bash` tool shell |
| anything else | experimental | whatever Pi resolves |

The tiers below apply on every supported platform. `/pistack-check` looks for per-skill
executables in the shell the skills run in, with Pi's `shellCommandPrefix` applied. On Windows
that matters most, because Git Bash adds `/usr/bin` and `/mingw64/bin` to the `PATH` Pi
started with. A shell that is missing, inactive, or cannot run a command blocks every workflow.

pstack `0.15.51` was certified on Linux by the unattended release check; `0.15.50` was not
certified on its own, so this covers both. Upstream added one skill, `no-prose`, and removed none;
no agent changed and no existing tier changed. `no-prose` is a manual skill that audits
agent-facing prose, turns enforceable claims into code, types, lints, or tests, and prunes what
survives with a blinded ablation that follows `poteto-mode`'s Eval playbook. It is `experimental`
because it has not run in Pi, and it lists `delegation` because that ablation needs fresh isolated
runs and a judge from another vendor. The Eval playbook now freezes the experiment before it runs,
adds a control arm and repeat trials, and grades deterministically before any judge.
`poteto-help` routes prose audits to `no-prose` and its recipes suggest `reframe`. At `0.15.50`,
only `statechart`'s `SKILL.md` and `references/render.md` changed, in wording: the body now tells
the agent to copy a Lake package into a temporary folder before a Lean run so `.lake/` stays out of
the checkout, says `--out` must be new or empty in both modes, adds an `Open goal` outcome to
`proof.mmd` boxes, and puts the SVG `<style>` block inside the root `<svg>` element. Its scripts
did not change, so it needs no new executable and stays `experimental`. Upstream's `TERMS` list and
Claude Code harness did not change, so the host mapping did not change. No `0.15.51` skill ran end
to end.

On 2026-12-04 the release check verified pstack `0.15.51` at
`eae858f3b0c8f6feb1cc2b37095d13133261fc58` on native Windows (machine label `DESKTOP-Q6BA21A`, where
`hostname` prints `iracing-ui`, from Git Bash on MINGW64) with Git for Windows 2.56.1.windows.1,
Node 22.23.2, and Pi 1.7.0, at adapter commit `7d3c8f40838aa5c24dc063a561e544ee09a32cc0`:

- The type check passes. The unit suite runs 264 tests: 260 pass, none fail, and 4 skip. The
  integration suite runs 21 tests: 19 pass, none fail, and 2 skip. All six skips are
  symbolic-link tests, which narrow on Windows because it allows symbolic links only in Developer
  Mode or for an administrator.
- The probe on an LF export of the certified commit matches Linux: 61 skills, two agents, no
  diagnostics, 59 bodies byte-identical, `setup-pstack` replaced, and none mismatched.
- The isolated install passes with the CLIProxyAPI scratch copy described below, run with
  `PISTACK_ALLOW_BOOTSTRAP` unset: 61 skills, with no `subagent` or `ask_user`. Two earlier runs
  failed when GitHub rate-limited the download with HTTP 429.
- No `executables` entry changed; `no-prose` gates on none. Git Bash finds `statechart`'s gates;
  Git for Windows bundles `sh`, `dirname`, and `sed`, and `node` is a separate install.
  `poteto-mode`'s `git` is bundled, and `gh` is a separate install.

pstack `0.15.49` was certified on Linux by the unattended release check. No skill or agent was
added or removed, and no tier changed. `statechart` gained a Lean 4 mode: the same command takes
`FILE.lean THEOREM` and draws the proof's lemma dependencies and proof tree as Mermaid, marking
unproven gaps, failing steps, native code, and custom axioms. It needs Lean `v4.34.1` from
`LEAN_SYSROOT`, PATH, or a `mise` install that has no Windows asset, and only for `.lean` inputs,
so it adds no gate. In a Lake package it runs `lake setup-file` in place, and it elaborates every
`.lean` input, standalone or packaged, with full process permissions. `statechart` stays `experimental`; neither mode has
run in Pi since the 0.15.46 fix. `poteto-help`'s `statechart` row now names Lean 4 proofs.
Upstream's `TERMS` list and Claude Code harness did not change, so the host mapping did not
change. No `0.15.49` skill ran end to end.

On 2026-11-29 the release check verified pstack `0.15.49` at
`4d5593ed7f5d978ab643800443aad3d8c131d289` on native Windows (machine label `DESKTOP-Q6BA21A`, where
`hostname` prints `iracing-ui`, from Git Bash on MINGW64) with Git for Windows 2.56.1.windows.1,
Node 22.23.2, and Pi 1.7.0, at adapter commit `a6262a05d214c89b6b3a0fcbe5e5600903ceba4c`:

- The type check passes. The unit suite runs 262 tests: 258 pass, none fail, and 4 skip. The
  integration suite runs 20 tests: 18 pass, none fail, and 2 skip. All six skips are
  symbolic-link tests, which narrow on Windows because it allows symbolic links only in Developer
  Mode or for an administrator.
- The probe on an LF export of the certified commit matches Linux: 60 skills, two agents, no
  diagnostics, 58 bodies byte-identical, `setup-pstack` replaced, and none mismatched.
- The isolated install passes with the CLIProxyAPI scratch copy described below, run with
  `PISTACK_ALLOW_BOOTSTRAP` unset: 60 skills, with no `subagent` or `ask_user`.
- No `executables` entry changed. Git Bash finds `statechart`'s gates `node`, `sh`, `dirname`,
  and `sed`; Git for Windows bundles `sh`, `dirname`, and `sed`, and `node` is a separate install.
  The Lean mode's `lean` and `lake` were not found, and Git for Windows bundles neither. Git for
  Windows 2.56.1 has no `/mingw64` directory; its bundled `curl` is in `/ucrt64/bin`.

pstack `0.15.48` was certified on Linux by the unattended release check. Upstream added one
skill, `reframe`, and removed none; no agent changed and no existing tier changed. `reframe` is a
manual, prompt-only skill that teaches the expert terms for what the user is building and
rewrites their description with them. It is `experimental` because it has not run in Pi. Its
body tells the agent to open every link it cites, and stock Pi has no web tool, so that check
needs a web extension or a command such as `curl`. `poteto-help`'s routing table gained a
`reframe` row. Upstream's `TERMS` list and Claude Code harness did not change, so the host
mapping did not change. No `0.15.48` skill ran end to end.

On 2026-11-24 the release check verified pstack `0.15.48` at
`ca782ed8b3c2c521cead8e1720d55c3a5dbf2347` on native Windows (machine label `DESKTOP-Q6BA21A`, where
`hostname` prints `iracing-ui`, from Git Bash on MINGW64) with Git for Windows 2.53.0.windows.2,
Node 22.23.2, and Pi 1.6.0, at adapter commit `629f14cc58bc85fbd4e67e03b4e5cf9b7a51ab29`:

- The type check passes. The unit suite runs 262 tests: 258 pass, none fail, and 4 skip. The
  integration suite runs 20 tests: 18 pass, none fail, and 2 skip. All six skips are
  symbolic-link tests, which narrow on Windows because it allows symbolic links only in Developer
  Mode or for an administrator.
- The probe on an LF export of the certified commit matches Linux: 60 skills, two agents, no
  diagnostics, 58 bodies byte-identical, `setup-pstack` replaced, and none mismatched.
- The isolated install passes with the CLIProxyAPI scratch copy described below, run with
  `PISTACK_ALLOW_BOOTSTRAP` unset: 60 skills, with no `subagent` or `ask_user`.
- No `executables` entry changed; `reframe` gates on none. Its note names `curl` as one way to
  check its links, and Git for Windows bundles `curl` in `/mingw64/bin`.

pstack `0.15.46` was certified on Linux by the unattended release check. No skill or agent was
added or removed, and no tier changed. Upstream moved the default Gemini panel seat from
`gemini-4-neon-high` to `gemini-4-neon-xhigh` in the `arena`, `poteto-mode`, and `setup-pstack`
defaults. `poteto-mode` no longer caps a Gemini seat at `gemini-4-neon-high`; a Gemini seat now
runs at `gemini-4-neon-xhigh` unless its line names another level. `setup-pstack` now also
rewrites a `gemini-4-neon-high` panel entry in the Cursor rule. The adapter replaces
`setup-pstack` with its own setup, whose roles hold Pi model ids, so that step does not apply. The
host mapping's model slug row now names `gemini-4-neon-xhigh`, and its level row says the level a
body sets for one family's slug does not change a configured Pi level. `statechart`'s scripts no
longer start `/bin/sh`, the cause of its native Windows crash: a Node helper force-stops TLC's
process tree, with `taskkill /t /f` on Windows, and the body gives a `node` command for native Windows. `taskkill` ships
with Windows and runs only there, so it is not gated. `statechart` stays `experimental` until a
Pi run shows the fix works. No `0.15.46` skill ran end to end.

On 2026-11-20 the release check verified pstack `0.15.46` at
`aaeb0ea3a0584995aa8f55ce44c6c5259414b896` on native Windows (machine label `DESKTOP-Q6BA21A`, where
`hostname` prints `iracing-ui`, from Git Bash on MINGW64) with Git for Windows 2.53.0.windows.2,
Node 22.23.2, and Pi 1.5.2, at adapter commit `1dd2c8d8a9f37e210ec9c511b527c5adfdd4daad`:

- The type check passes. The unit suite runs 260 tests: 256 pass, none fail, and 4 skip. The
  integration suite runs 19 tests: 17 pass, none fail, and 2 skip. All six skips are
  symbolic-link tests, which narrow on Windows because it allows symbolic links only in Developer
  Mode or for an administrator.
- The probe on an LF export of the certified commit matches Linux: 59 skills, two agents, no
  diagnostics, 57 bodies byte-identical, `setup-pstack` replaced, and none mismatched.
- The isolated install passes with the CLIProxyAPI scratch copy described below, run with
  `PISTACK_ALLOW_BOOTSTRAP` unset: 59 skills, with no `subagent` or `ask_user`.
- No `executables` entry changed. Git Bash finds every gated executable of the changed skills.
  Git for Windows bundles `git`, `sh`, `dirname`, and `sed`; `gh` and `node` are separate installs
  there. `statechart`'s new cleanup runs `taskkill`, which ships with Windows in `system32`.
  No `statechart` run on Windows has tested the fix.

pstack `0.15.44` was certified on Linux by the unattended release check. No skill or agent was
added or removed, no tier changed, and no helper script changed. Upstream replaced the Gemini
panel seat, `gemini-4-carbon-high`, with `gemini-4-neon-high` in the `arena`, `poteto-mode`, and
`setup-pstack` defaults. `poteto-mode` now says only that a Gemini seat never runs above
`gemini-4-neon-high`, and `setup-pstack` gained a step that rewrites an older `gemini-4-*` panel
entry in the Cursor rule. The adapter replaces `setup-pstack` with its own setup, and its roles hold
Pi model ids, not Cursor slugs, so that step does not apply. The host mapping's model slug row now
names `gemini-4-neon-high`, and its level row says that Gemini cap does not lower a configured Pi
panel seat. `arena` stays `adapted` and `poteto-mode` stays `experimental`. No `0.15.44` skill
ran end to end.

On 2026-11-19 the release check verified pstack `0.15.44` at
`e58dd043600587dbaf58ba315e7f2b38373eeb43` on native Windows (machine label `DESKTOP-Q6BA21A`, where
`hostname` prints `iracing-ui`, Git Bash 5.2.37 on MINGW64_NT-10.0-26300) with Git for Windows 2.53.0.windows.2, Node 22.23.2, and Pi 1.5.2, at
adapter commit `61a658c225052592910a8cb4ccf71dfbb4696edd`:

- The type check passes. The unit suite runs 260 tests: 256 pass, none fail, and 4 skip. The
  integration suite runs 19 tests: 17 pass, none fail, and 2 skip. All six skips are
  symbolic-link tests, which narrow on Windows because it allows symbolic links only in Developer
  Mode or for an administrator.
- The probe on an LF export of the certified commit matches Linux: 59 skills, two agents, no
  diagnostics, 57 bodies byte-identical, `setup-pstack` replaced, and none mismatched. The only
  files in the export holding a CR byte are its seven images.
- The isolated install passes with the CLIProxyAPI scratch copy described below: 59 skills, with
  no `subagent` or `ask_user`. The cold run must run without bootstrap permission, and the script
  passes `PISTACK_ALLOW_BOOTSTRAP` through, so unset it or set it to `0` in the calling shell.
- No `executables` entry changed. `git` is bundled with Git for Windows; `gh`, which
  `poteto-mode` needs, is a separate GitHub CLI install there.

pstack `0.15.43` was certified on Linux by the unattended release check. No skill or agent was
added or removed, and no tier changed. Upstream shortened many skills. `reflect` now mines the
transcript itself and spawns no subagents, so it loses its `delegation` gate and stays
`experimental`. `architect` now sketches inline and runs `arena` only for a large or contested
design. It keeps its `delegation` gate until a run shows the inline path works, and its arena run
reads the `arena-runners` and `arena-cross-judge-pool` panels. The Orchestrate playbook and
`check-plan.mjs` are gone. Every poteto-mode kickoff now starts by reading `worker.md`, and the
`poteto-agent` file names a Cursor model slug in a `model:` line. The adapter registers that agent
with no model, so the slug never reaches a backend. The `hardest tasks`, `reflect tooling`,
`reflect judgment, divergent, synthesizer`, and `architect runners` role lines are gone, and the
host mapping no longer names them. The adapter keeps its `strongest-judgment` role, which the host
mapping still sends the hardest work to, and its `architect-runners` panel role, so existing
settings still load. No upstream skill reads that panel any more. The host mapping gained rows for
the `worker.md` kickoff line, the agent's `model:` line, and a Project worker. It also covers the
new default slugs, the `# defaults: 3` marker, upstream's cap at `xhigh`, and the rule that Opus
always runs its `-fast` slug. Arena's default judge pool is now one Opus and one Gemini model, and
its body no longer says to try the default pool when no configured entry qualifies. The adapter's
`judgment`, then `general` fallback still follows the earlier text. No `0.15.43` skill ran end to
end, and `0.15.43` has not been checked on native Windows.

pstack `0.15.42` was certified on Linux by the unattended release check. No skill or agent was
added or removed. Upstream changed its default models to Claude Opus 5.5, Claude Fable 5.2, and
Gemini 4 Carbon, made Fable its own family, and has arena pick its judge from another vendor,
where Fable and the other Claude models are one vendor. `how` now spawns one read-only subagent,
and `why` spawns none: it answers inline from commits and PR discussions, so it loses its
`delegation` gate and keeps `git` and `gh`. The `how explorer`, `how explainer`,
`why investigators`, and `why synthesizer` role lines are gone, and the host mapping no longer
names them. The host mapping gained the new default slugs, Fable and Gemini in the family note,
and a row saying that poteto-mode's `# defaults: 2` check does not apply to the adapter
configuration. The statechart scripts changed how they draw edges into nested states and how
they report a SANY parse failure; they need no new executable, and the `/bin/sh` launcher that
crashes on native Windows did not change. No tier changed. The release check runs no skill end
to end, because that would execute new upstream content unattended, so no `0.15.42` skill has
run in Pi, and `0.15.42` has not been checked on native Windows. The evidence below is from
`0.15.36` and earlier.

pstack `0.15.36` was certified on Linux. No skill or agent was added or removed. The skills
changed only in text, and the Orchestrate playbook's `orch` scripts were deleted; no adapter
gate named them. `0.15.36` has not been checked on native Windows. The statechart scripts did
not change, so the `0.15.34` Windows findings below still describe them.

Ten skills then ran end to end in two isolated installs built from the packed package, on
Pi 1.4.0 with the CLIProxyAPI provider extension. The parent model was Claude Opus 5.5, with the
`judgment` role on Claude and the `general` role on GPT 6.1. One install had no delegation or
question tool. The other added pi-subagents 0.83.0, and later pi-ask-user 0.17.0, as Pi
packages, so their children loaded the same provider. Each skill ran in a throwaway copy of a
small Git repository holding a token-bucket rate limiter with two marked bugs.

- Without delegation, `sharpen` handed back a rewritten prompt and did not do the task, so it
  rises to `native`. `statechart` found the uncapped refill as the shortest path to a broken
  rule. With only an older Node on PATH, its launcher named the versions it needs and exited
  127. `ketchup-video` drew five slides and rendered a subtitled 35-second mp4 with `ffmpeg`.
- With pi-subagents, `interrogate`, `arena`, and `show-me-your-work` completed every delegation
  step against a real provider, on two model families, so each rises to `adapted`.
  `interrogate`'s two adversaries proved the same two bugs in their own worktrees. `arena`'s
  judge came from the family other than the parent's. `show-me-your-work`'s reviewer read the
  parent's Pi session file.
- The transcript mapping held. `recall`, `reflect`, `automate-me`, and the `show-me-your-work`
  reviewer read this workspace's Pi session files and nothing else in the session folder.
  `recall` rises to `dependency-gated`, because the transcript was its only Cursor-specific
  step. In a fresh session it read the two earlier chats itself, so its fan-out did not run. An
  earlier fresh run looked in the default session folder, which the sandbox had moved, so the
  host mapping now says to find the folder from `$PI_SESSION_FILE` first. `reflect` copied the
  upstream skill to a Pi skill location before editing it, but its create-skill route did not run, and
  `automate-me` found nothing to draft, so both stay `experimental`.
- `poteto-mode`'s Orchestrate playbook ran a two-unit program in a linked worktree. Each unit had
  an owner on its own branch and worktree, and a verifier from another model family checked the
  owner's head before a new agent merged it. The tracker and store went in a folder it added to
  the exclude file that `git rev-parse --git-path info/exclude` names, which lives in the main
  repository's Git directory. That run led to the host mapping rule that a substitute is not a
  skip. `poteto-mode` stays `experimental`: its other playbooks and sticky mode were not rerun.
- `ketchup-video` stays `experimental`, because whether a Pi client plays its embedded video is
  still unverified.
- Upstream does not name a `/goal` command at `0.15.36`. Its `/loop` now has a host mapping row,
  and the vocabulary scan finds it.

pstack `0.15.34` was certified on Linux, then checked on native Windows 11 (build 26200) with
Git for Windows, Node 22.23.2, and mise, over SSH from Git Bash. On Windows:

- The type check passes. The unit suite runs 189 tests: 186 pass, none fail, and 3 skip. All ten
  integration tests pass with no skips. The probe on an LF export of the certified commit
  matches Linux: 59 skills, two agents, no diagnostics, 57 bodies byte-identical, `setup-pstack`
  replaced, and none mismatched.
- The isolated install passes with the CLIProxyAPI scratch copy described below: 59 skills, no
  `subagent` or `ask_user` with the provider extension loaded, and cache reuse without bootstrap
  permission. `/pistack-check pistack-statechart` clears.
- The `0.15.34` statechart scripts crash. On upstream's own `MediaPlayer` corpus model, the
  launcher exits 1 with an unhandled `spawn /bin/sh ENOENT`, before TLC runs. It writes no
  output folder and leaves an empty hidden staging folder beside it and an empty `statechart-`
  folder in the temporary folder. No worker or TLC process is left running. This reproduction
  lowers `statechart` to `experimental`.

The Windows statechart findings further below describe the `0.15.32` scripts. The other skills
that changed in `0.15.34` changed only in text. Linux evidence for the `0.15.34` statechart
scripts, gathered on Node 26.12.1, Bun, Deno 2.9.8, and mise 2026.10.17:

- `/pistack-check pistack-statechart` clears in the isolated install, and `statechart` ran there
  against a checkout fixture whose 5-second timeout shows "Try again" while the first charge is
  still in flight. From the code, it wrote a TLA+ model and a `--view` module. TLC found the rule
  "the shopper is never charged twice for one cart" broken (21 model states), and the report gave
  the five-step path. A replay test drove the real module with a fake gateway and clock and
  reproduced two charges, and the regenerate command rebuilt the same chart into a fresh folder.
  The fixture repository stayed clean.
- A cold run installed TLC 1.7.4 and Java temurin-25 with `mise`. The `TLA2TOOLS` path, with
  `JAVA` set and with `java` from PATH, gave the same report and chart. The scripts also ran
  under Bun and Deno. A rerun into a folder that is not empty exits 2 and writes nothing.
- Upstream's own suite passes on Linux with `TLA2TOOLS` set: 367 tests, none failed or skipped.
- `pele@1.9.0`, installed with `--ignore-scripts`, rendered the fixture's `chart.mmd` to SVG with
  the options that `references/render.md` gives.

Earlier Windows evidence, gathered at pstack `0.15.32` on Windows 11 Pro with Git for Windows
2.53.0, Node 22.23.2, npm 10.9.8, Pi 1.3.0, mise 2026.10.8, and ffmpeg 8.1. No JDK was on
PATH and `TLA2TOOLS` was unset, so statechart took the `mise` path:

- The type check and unit suite pass: 189 tests, 185 passed, none failed, and the four symlink
  tests skipped. All ten integration tests pass with no skips, including the Windows 8.3
  short-path case and the `plugins/cache/` host-mapping regression.
- The probe on an LF export of the certified commit reports 59 skills, two agents, no
  diagnostics, 57 bodies byte-identical, `setup-pstack` replaced, and none mismatched. That
  matches the Linux probe.
- The isolated install passes from Git Bash with the CLIProxyAPI scratch copy described below:
  59 skills, no `subagent` or `ask_user` with the provider extension loaded, and cache reuse
  without bootstrap permission. `/pistack-check` clears `pistack-statechart`, with `node` and
  `npm` on PATH, and `pistack-ketchup-video`.
- The 0.15.32 statechart scripts run on native Windows from a cold machine. `from-chart` on
  upstream's own `upload.mmd` with `--png` installed `pele` and `@resvg/resvg-js` with `npm`
  under `~/.cache/statechart/`, installed TLC 1.7.4 and Java temurin-25 with `mise`, drew the
  chart back unchanged, and rendered the PNG. The `npx` defect from `0.15.30` is gone. A rerun
  into the same `--out` folder still fails with `EPERM` and exit code 2. It leaves the old folder
  unchanged, and it names the temporary folder that holds the new files.
- `statechart` ran in the isolated install against a checkout fixture whose 5-second timeout
  shows "Try again" while the first charge is still in flight. From the code, it wrote a TLA+
  model and a mapping. TLC found the rule "The customer is charged at most once for one cart"
  broken, and also found that a declined charge leaves the screen on "Paying" (19 model states
  and 33 steps, drawn as 10 chart states and 15 arrows). The PNGs rendered through `--png` with
  no workaround, and the numbered five-step double-charge path read correctly. A replay test
  drove the real module with a fake gateway and clock and reproduced both bugs, and the
  regenerate script it wrote rebuilt every chart into a fresh folder. The fixture repository
  stayed clean. This supports `dependency-gated` for the 0.15.32 scripts.
- Upstream's own `scripts/test/statechart.test.mjs` still does not pass on Windows. Of its 150
  tests, the first 126 ran: 99 pass, 3 skip for missing fonts, and 24 fail. The 127th, which
  kills a run during TLC, waits for TLC to write into `TMPDIR`, which Node ignores on Windows,
  and hangs. The remaining tests were not run. Ten failures are the `EPERM` rename. Six fake
  `mise` with a shell script, which Windows cannot start. Five expect the temporary folder that
  `TMPDIR` names, and three expect `/` in paths that Windows prints with `\`.
- `ketchup-video` ran in the isolated install after a session that fixed a pricing bug and
  committed the fix. It drew four slides with `ffmpeg` and the Windows Arial font, rendered a
  16-second 1280x720 mp4 outside the repository, and left the repository unchanged. The slides
  read correctly. Its reply embedded the video as an HTML `video` tag. Whether a Pi client plays
  it inline was not checked, so the skill stays `experimental`.

Earlier Windows evidence, gathered at pstack `0.15.30` on Windows 11 Pro with Git for Windows
2.53.0, Node 22.23.2, Bun 1.3.14, Pi 1.3.0, and a portable Temurin JDK 21.0.12 with the latest
`tla2tools.jar`. Its statechart findings describe the scripts that `0.15.32` replaced:

- The type check and unit suite pass: 187 tests, 183 passed, none failed, and the four symlink
  tests skipped. All nine integration tests pass with no skips, including the Windows 8.3
  short-path case and the statechart wrapper regression with its nested support files.
- The isolated install passes from Git Bash with the CLIProxyAPI scratch copy described below:
  58 skills, no `subagent` or `ask_user` with the provider extension loaded, and cache reuse
  without bootstrap permission. The installed checkout's 184 files match an LF export of the
  pinned tree byte for byte. The probe reports 58 skills, two agents, no diagnostics, 56 bodies
  byte-identical, `setup-pstack` replaced, and none mismatched. The 11 statechart support files
  sit beside the generated wrapper and match upstream.
- The installed status report shows `tested` trust at the certified commit. `/pistack-check`
  ran for all 58 skills. Each delegating skill names the missing `delegation` capability,
  `benchmark-checklist` still names `uptime`, and every other skill clears.
  `/pistack-check pistack-statechart` names `java` until a JDK is on PATH, then clears.
  Git Bash rewrites a leading `/` in a `pi -p` argument into a Windows path, so pass
  `MSYS2_ARG_CONV_EXCL='/pistack;/skill'` when scripting these commands.
- `statechart` ran in the isolated install against a checkout fixture whose 5-second timeout
  shows "Try again" while the first charge is still in flight. From the code, it wrote a TLA+
  model and a mapping, and TLC found the rule "A customer is never charged twice for one cart"
  broken (20 model states, 9 chart states). It rendered both charts to PNG, and the numbered
  five-step bug path read correctly. A replay script drove the real module with a fake gateway
  and clock and reproduced two charges. The fixture repository stayed clean. Two upstream
  defects needed workarounds. `--png` calls `spawnSync("npx")`, which cannot start `npx.cmd`
  on Windows, so the PNGs were rendered by running `npx` directly. Renaming a directory onto an
  existing one fails with `EPERM` on Windows, not `ENOTEMPTY` or `EEXIST`, so every rerun
  into an existing output folder fails and leaves it unchanged until the folder is deleted.
  This supports `dependency-gated` with those workarounds in its note.
- Upstream's own `scripts/test/statechart.test.mjs` does not pass on Windows: of 58 tests, 41
  pass, 2 skip, 12 fail, and 3 hang. The two defects above cause eight failures. Three expect
  `/` in paths that Windows prints with `\`, and one of those also sets `TMPDIR`, which Node
  ignores on Windows. One runs a fake `java` shell script, which Windows cannot start. The three
  hangs wait for TLC to write into `TMPDIR`, which Node ignores on Windows, so they never see
  it start.
- `poteto-help` routed a request to show a PM a double-charge path to
  `/skill:pistack-statechart`. It named the `pistack-` prefix and listed the missing `java` and
  `TLA2TOOLS` prerequisites.

Earlier Windows evidence, gathered at pstack `0.15.28` with the same toolchain:

- The type check and unit suite pass: 183 tests, 179 passed, none failed, and the four symlink
  tests skipped. All eight integration tests pass with no skips, including the Windows 8.3
  short-path case and both formal-verification wrapper regressions.
- The isolated install passes from Git Bash with the same CLIProxyAPI scratch copy as below: 57
  skills, no `subagent` or `ask_user` with the provider extension loaded, and cache reuse without
  bootstrap permission. The installed checkout's 172 files match an LF export of the pinned tree
  byte for byte. The probe reports 57 skills, two agents, no diagnostics, 55 bodies
  byte-identical, `setup-pstack` replaced, and none mismatched.
- The installed status report shows `tested` trust at the certified commit, and
  `/pistack-check pistack-maintain-formal-verification-skill` clears the workflow. `git` is
  its only executable, and Git for Windows bundles it.
- `maintain-formal-verification-skill` ran in the isolated install against a fixture whose
  `.pi/skills/` verify skill recorded a sync commit, followed by a rename of a covered function
  and a new batch function that wrote the guarded state without its duplicate-ID guard. It
  found the skill, ran the stale check (it crashed on the rename), read all three commits since
  the sync commit, renamed the call, extended the harness to the new function, and reported the
  bug with the commit that introduced it and a two-step counterexample. It proved the updated
  check could pass and fail by temporarily fixing and then breaking the product file, restored
  it, moved the sync commit, and committed only the verification and verify-skill changes.
  This supports `dependency-gated` on `git`.
- The changed `create-formal-verification-skill` reran in the isolated install. It generated
  `.pi/skills/verify-inventory-ledger/SKILL.md` with the coverage record and sync commit new in
  `0.15.28`, plus a dependency-free Node verifier over the real functions (28 states, 168 calls).
  The check caught six deliberate breaks, and the product file's content was unchanged after
  each restore. `adapted` still holds.

Earlier Windows evidence, gathered at pstack `0.15.26` with the same toolchain:

- The type check and unit suite pass: 173 tests passed, none failed, and four symlink tests
  skipped because Windows requires Developer Mode or administrator rights. The seven scheduled
  integration tests pass with no skips: six cache-containment cases, including a Windows 8.3
  short-path case, and a formal-verification wrapper regression.
  Run these separately with `npm run test:integration`; their CI lane is daily and manually
  dispatchable, not per PR. The existing unit-suite CI matrix still covers all three platforms.
- The isolated install passes from Git Bash: the cold run registers no skills without bootstrap
  permission, the permitted run registers all 56 skills, and a later run reuses the cache
  without bootstrap permission. The local CLIProxyAPI provider requires its extension, config,
  and model catalog in the sandbox; a scratch copy of the install script supplies them. Its
  tool probe still reports no `subagent` or `ask_user`. Sandbox credentials are removed on exit.
- The certification probe passes on an LF export of the pinned tree: 56 skills, two agents,
  no diagnostics, 54 bodies byte-identical, `setup-pstack` replaced, and none mismatched.
  All 171 files in the isolated installed cache match the LF export byte for byte.
- `create-formal-verification-skill` completed in the isolated install without `subagent` or
  `ask_user`. It generated `.pi/skills/verify-inventory-reservations/SKILL.md` and a dependency-free
  Node 22 explicit-state verifier that imports the fixture's actual reserve/release functions.
  It checked 49 reachable states and 490 transitions for stock from 0 to 3 and five request IDs, caught
  six mutant copies, then caught a removed retry guard in the actual product file. Restoring
  that file restored the passing result and its original hash. This supports `adapted`, because
  the host mapping maps the generated skill path to Pi. It does not certify TLA+, proof assistants, installation
  of other verifiers, unbounded inputs, or real database/async concurrency.
- The revised `ketchup` ran read-only in a separate fixture. It listed both supplied product
  choices (CSV versus JSON and seven versus thirty days of history), drew a Mermaid sequence
  diagram for a late-retry edge case it reproduced, and left the fixture unchanged. It did not
  contact GitHub for this fixture-only task.
- Installed status reports show native Windows plugin and generated-skill paths and `tested`
  trust at the certified commit. `/pistack-check` clears the formal-verification workflow and
  `ketchup`, but still names `uptime` as missing for `benchmark-checklist`. Delegation and
  structured questions remain unavailable in the isolated install; no delegating tier changed.
- A cache inside a Git worktree must own its worktree, Git directory, and common directory before
  bootstrap or reuse can change Git state. The Windows run found that Git, started in an
  empty nested cache, discovered the enclosing repository. That is fixed. Regression tests also
  cover incomplete metadata, a foreign Git
  file, foreign worktree/common directory settings, and short paths, while checking that the
  enclosing repository's HEAD, config, index, and tracked bytes stay unchanged.

Historical coverage below has not been rerun at `0.15.26` unless stated otherwise:

- At `0.15.23`, `in-your-own-words`, `ketchup`, and `poteto-help` ran end to end in the isolated install, with
  no `subagent` or `ask_user` tool. `ketchup` reported a commit and a pending decision with
  Mermaid diagrams and changed nothing. `poteto-help` answered with `/pistack-mode on` and read
  the guide from the `plugin directory` row, whose Windows path it resolved.
- The status report's `plugin directory` and `generated skills` rows give native Windows paths.
  `/pistack-check` clears `ketchup`, and still reports `uptime` missing for `benchmark-checklist`.
- The helpers changed in `0.15.23` ran in Git Bash. `worktree-audit.sh` handled `-b <ref>`,
  `--help`, an unknown base, and the `origin/HEAD` fallback, and classified a linked worktree.
  `check-plan.mjs` ran on Node. Upstream's helper suite passed 61 of 63 tests under Bun. The two
  failures fake the Graphite `gt` CLI with a shell script, which Bun cannot spawn on Windows.
  Both fail at `0.15.9` too, and the adapter does not gate on `gt`.
- At `0.15.25`, `orch.ts` resolves the stack frontier through `gh`, or `origin` with
  `--forge origin`, instead of `gt`. `poteto-mode` already requires `gh`. `worktree-audit.sh`
  reads PR state through `origin` when it is installed, otherwise `gh`, and reports no PR state
  when neither works. Neither helper has run on Windows at `0.15.25`. `orch.ts` was deleted at
  `0.15.36`.
- At pstack `0.15.9`, `show-me-your-work/scripts/log.sh`, `watch-pr`, and `orch.ts` also ran
  in Git Bash. None of them changed in a way that adds an executable or a path assumption.
- Git for Windows bundles `git`, `curl`, `nproc`, and the POSIX tools the skill bodies call,
  but not `uptime`, so `benchmark-checklist` reports it missing. `gh`, `tailscale`, and `sudo`
  are separate installs on Windows, as on the other platforms.
- The adapter checks out upstream with `core.autocrlf=false`. Git for Windows enables
  `autocrlf` system-wide, which would otherwise rewrite every upstream file to CRLF. A cache
  written before that setting existed is repaired on the next start, or refused with a recovery
  step when it cannot be written. `git archive` follows the same setting, so a certification
  export on Windows needs `-c core.autocrlf=false`. Without it, 155 upstream text files at
  `0.15.23` come out as CRLF and no longer match what Pi loads.

A session that replaces the `bash` tool with `powershell` cannot run the skills.
`/pistack-status` reports it, and `/pistack-check` refuses to clear any workflow.

## Tiers

| tier | meaning |
| --- | --- |
| `native` | adapter-owned content, or a body with no host-specific machinery at all |
| `adapted` | works once the reader applies the host mapping the wrapper links to |
| `dependency-gated` | needs a host capability or an executable that may be absent |
| `experimental` | depends on host behavior with no clean Pi equivalent, may partly work |
| `unsupported` | needs something Pi cannot provide, so the workflow cannot reach its purpose |

## Changing a tier

A tier is a claim about what a run verified, so raising one needs evidence from a run.

1. Run the workflow end to end in Pi against the certified revision.
2. Record what the workflow produced, not that it started. A `dependency-gated` skill rises to
   `adapted` only when its delegation or question steps completed against a real provider.
3. An `experimental` skill rises only when every Cursor-specific step has a Pi equivalent that
   a run exercised, not one the host mapping only describes.
4. An `unsupported` skill rises only when the missing host feature exists in Pi.
5. Add or update a test that fails if the claim regresses.

Lowering a tier needs one reproduction of the failure and a note saying what broke.

## Registry

### native (32)

| upstream skill | Pi skill | capabilities | executables | why |
| --- | --- | --- | --- | --- |
| `bro` | `/skill:pistack-bro` | - | - | - |
| `in-your-own-words` | `/skill:pistack-in-your-own-words` | - | - | - |
| `principle-attack-the-premise` | `/skill:pistack-principle-attack-the-premise` | - | - | - |
| `principle-boundary-discipline` | `/skill:pistack-principle-boundary-discipline` | - | - | - |
| `principle-build-the-lever` | `/skill:pistack-principle-build-the-lever` | - | - | - |
| `principle-encode-lessons-in-structure` | `/skill:pistack-principle-encode-lessons-in-structure` | - | - | - |
| `principle-exhaust-the-design-space` | `/skill:pistack-principle-exhaust-the-design-space` | - | - | - |
| `principle-experience-first` | `/skill:pistack-principle-experience-first` | - | - | - |
| `principle-explain-the-number` | `/skill:pistack-principle-explain-the-number` | - | - | For a performance number it hands off to benchmark-checklist, which needs uptime and nproc. Check that skill first. |
| `principle-fix-root-causes` | `/skill:pistack-principle-fix-root-causes` | - | - | - |
| `principle-foundational-thinking` | `/skill:pistack-principle-foundational-thinking` | - | - | - |
| `principle-guard-the-context-window` | `/skill:pistack-principle-guard-the-context-window` | - | - | - |
| `principle-laziness-protocol` | `/skill:pistack-principle-laziness-protocol` | - | - | - |
| `principle-make-operations-idempotent` | `/skill:pistack-principle-make-operations-idempotent` | - | - | - |
| `principle-migrate-callers-then-delete-legacy-apis` | `/skill:pistack-principle-migrate-callers-then-delete-legacy-apis` | - | - | - |
| `principle-minimize-reader-load` | `/skill:pistack-principle-minimize-reader-load` | - | - | - |
| `principle-model-the-domain` | `/skill:pistack-principle-model-the-domain` | - | - | - |
| `principle-never-block-on-the-human` | `/skill:pistack-principle-never-block-on-the-human` | - | - | - |
| `principle-outcome-oriented-execution` | `/skill:pistack-principle-outcome-oriented-execution` | - | - | - |
| `principle-prove-it-works` | `/skill:pistack-principle-prove-it-works` | - | - | - |
| `principle-redesign-from-first-principles` | `/skill:pistack-principle-redesign-from-first-principles` | - | - | - |
| `principle-separate-before-serializing-shared-state` | `/skill:pistack-principle-separate-before-serializing-shared-state` | - | - | - |
| `principle-sequence-verifiable-units` | `/skill:pistack-principle-sequence-verifiable-units` | - | - | - |
| `principle-subtract-before-you-add` | `/skill:pistack-principle-subtract-before-you-add` | - | - | - |
| `principle-test-behavior-not-implementation` | `/skill:pistack-principle-test-behavior-not-implementation` | - | - | - |
| `principle-type-system-discipline` | `/skill:pistack-principle-type-system-discipline` | - | - | - |
| `setup-pstack` | `/skill:pistack-setup` | - | - | The upstream body only writes a Cursor .mdc rule, so the adapter replaces it with a Pi setup workflow. |
| `sharpen` | `/skill:pistack-sharpen` | - | - | Verified end to end in Pi on Linux at pstack 0.15.36: it handed back four short sections and a rewritten prompt for a vague gateway task, left the decisions that were the user's open, and did not start the task. Since pstack 0.15.29 it hands back a rewritten prompt and does not do the task. Its body is prompt-only, with no tool, delegation, or executable, and it runs only when you type it. Since pstack 0.15.42 the rewritten prompt asks the agent to prototype any choice an experiment can settle and leaves only product or preference choices to the user. That wording has not been rerun in Pi. |
| `tdd` | `/skill:pistack-tdd` | - | - | - |
| `technical-writing` | `/skill:pistack-technical-writing` | - | - | - |
| `typescript-best-practices` | `/skill:pistack-typescript-best-practices` | - | - | - |
| `unslop` | `/skill:pistack-unslop` | - | - | - |

### adapted (7)

| upstream skill | Pi skill | capabilities | executables | why |
| --- | --- | --- | --- | --- |
| `arena` | `/skill:pistack-arena` | `delegation` | `git` | The whole skill is spawning N candidate subagents plus a judge. Since pstack 0.15.36 the judge must come from a model family other than the parent's, and since pstack 0.15.42 from another vendor, where Fable and the other Claude models are one vendor. Its default runners are one Fable, one Opus, and one Gemini model, and since pstack 0.15.43 its default judge pool is one Opus and one Gemini model. The adapter maps the cross-judge pool to the `arena-cross-judge-pool` panel role, which uses `judgment`, then `general` while unset, so when the parent knows its model, the judge comes from the first pool entry from another vendor. When no entry qualifies, arena tries `judgment`, then `general`, and only when neither is from another vendor does it skip the judge, pick the base alone, and say so. The status report and `check` warn when that pool is on one model. When the parent does not know its model, arena tries the pool in order anyway and says the vendor check did not run. Verified end to end in Pi on Linux at pstack 0.15.36 with pi-subagents: two candidates on the `judgment` and `general` roles, then a judge from the family other than the parent's, which scored them. The parent picked a base, took the fixes for two bugs from the other candidate, fixed a third that both shared, and finished with passing tests. It left the candidate worktrees for comparison. Since pstack 0.15.43 the body no longer says to try its default pool when no configured entry qualifies, so the `judgment`, then `general` fallback above follows the earlier text. Since pstack 0.15.44 its default Gemini seat in both lists is `gemini-4-neon-high` instead of `gemini-4-carbon-high`, and since pstack 0.15.46 it is `gemini-4-neon-xhigh`. In Pi the seats come from the configured panels, so neither slug change alters Pi behavior. Neither the pstack 0.15.42 vendor rule nor the pstack 0.15.43, 0.15.44, and 0.15.46 text has run in Pi. |
| `create-formal-verification-skill` | `/skill:pistack-create-formal-verification-skill` | - | - | Manual invocation only; no delegation. It installs or runs the verification tool it chooses and temporarily breaks product code to prove the check. Generated skills belong under `.pi/skills/` in Pi. Verified on a Windows Node finite-state fixture; other toolchains need their own prerequisites. Since pstack 0.15.32, a generated TLA+ check tells the next agent to read its results with statechart, which has its own prerequisites. |
| `create-verification-skill` | `/skill:pistack-create-verification-skill` | - | - | Only the generated skill's output path needs remapping to Pi's skill directory. |
| `how` | `/skill:pistack-how` | `delegation` | - | Since pstack 0.15.42 it spawns one read-only subagent that explores and explains in one pass, and nothing runs inline. Verified end to end in a T3 Code thread on Linux at pstack 0.15.51 with adapter 0.14.2, through `delegate_task`: the parent passed `pstack:general` as the child's model, the adapter ran the child on that role's first pool entry and its thinking, the child explained how the adapter routes a role reference, naming the files and functions, and `git status` afterward showed the shared checkout unchanged. It has also started its child through pi-subagentura. The pi-subagents path has not run. |
| `interrogate` | `/skill:pistack-interrogate` | `delegation` | `git` | Multi-model adversarial review is entirely one subagent per configured model. Since pstack 0.15.36 it picks adversaries the way arena picks runners, from the `interrogate reviewers` line, and gives each one its own worktree with the scope's uncommitted changes. Each adversary must prove a finding with a run, and the skill keeps only findings whose command it reruns and sees fail. It reports findings and applies no fixes, but adversaries write and run repro commands, and the skill reruns them, all with your permissions. A worktree is not a sandbox, so read each repro before it reruns, especially on code you do not trust. The rubric, the lead's judgment, and the code-quality lens are gone. Verified end to end in Pi on Linux at pstack 0.15.36 with pi-subagents: two adversaries on the `judgment` and `general` roles, from two model families, each in its own worktree, proved the same two real bugs, and the skill reran both repros before it reported them. It left the adversary worktrees in the temporary folder and named the commands that remove them. In a T3 Code thread on Linux at pstack 0.15.51 with adapter 0.14.2, three adversaries on the configured `interrogate-reviewers` seats ran as `delegate_task` children with `isolation: "worktree"`, each proved the same two planted bugs, and the parent reran both repros before it reported them. A T3 worktree child starts from the last commit, so the parent saved the uncommitted scope as a patch in a folder Git ignores and made applying it each child's first step, which the host mapping's T3 section has said since #74. T3 rejected one seat's configured thinking level for its model, so that seat ran one level lower. |
| `ketchup` | `/skill:pistack-ketchup` | - | - | Read-only. Pi has no `/visualize` skill or image generation, so its visuals are Mermaid diagrams and screenshots that already exist. It checks PR and CI state only for work the chat touched. |
| `show-me-your-work` | `/skill:pistack-show-me-your-work` | `delegation` | - | The mandatory cross-model review of the trail requires spawning a subagent on another vendor's model, which since pstack 0.15.43 replaces another model family. Verified end to end in Pi on Linux at pstack 0.15.36 with pi-subagents: it kept a decision log the repository ignores, and its reviewer on another model family read the parent's Pi session file and checked each row against it. Its own scripts ran unchanged. The vendor wording has not run in Pi. |

### dependency-gated (11)

| upstream skill | Pi skill | capabilities | executables | why |
| --- | --- | --- | --- | --- |
| `architect` | `/skill:pistack-architect` | `delegation` | - | Since pstack 0.15.43 it traces the systems a change touches, sketches two shapes, and picks one itself, and it runs the arena skill only for a large or contested design. Check arena's prerequisites too. Upstream retired the `architect runners` line, so that arena run uses the `arena-runners` and `arena-cross-judge-pool` panels. The `delegation` gate stays until a Pi run shows the inline path works without subagents. Neither path has run in Pi. |
| `benchmark-checklist` | `/skill:pistack-benchmark-checklist` | - | `uptime`, `nproc` | Its setup step checks load with `uptime` and cores with `nproc`. macOS has no `nproc` without GNU coreutils, and Git Bash on Windows has no `uptime`. |
| `blast-radius` | `/skill:pistack-blast-radius` | - | `git`, `gh` | Needs git and gh to read the diff, commits, and PR before any analysis. |
| `correct` | `/skill:pistack-correct` | - | `git` | Mines commit history, then commits fixes and edits lint, CI, and agent instruction files. Run it on a branch you will review. |
| `figure-it-out` | `/skill:pistack-figure-it-out` | `delegation` | - | Phase B fan-out and the architect/arena routing require parallel subagents. |
| `maintain-formal-verification-skill` | `/skill:pistack-maintain-formal-verification-skill` | - | `git` | Verified end to end on a Windows Node finite-state fixture at pstack 0.15.28. Manual invocation only; no delegation. It diffs the covered code with git from the verify skill's sync commit, edits only the verification and the verify skill, and temporarily breaks product code to prove an updated check can still fail. In Pi, look for the verify skill under `.pi/skills/`; the verification tool needs its own prerequisites. |
| `maintain-verification-skill` | `/skill:pistack-maintain-verification-skill` | `delegation` | - | Source wave launches one read-only subagent per feature file. |
| `no-comments` | `/skill:pistack-no-comments` | `delegation` | `git` | Step 1 must spawn the `pistack-comment-sicko` agent; the skill only triages its report. |
| `recall` | `/skill:pistack-recall` | `delegation` | `git`, `gh` | Its core corpus is Cursor's on-disk transcript JSONL. The host mapping points it at this workspace's Pi session files instead. Verified end to end in Pi on Linux at pstack 0.15.36: in a fresh session it found the two earlier chats in the folder that holds `$PI_SESSION_FILE`, read their user messages, checked their claims against git and the code, and rebuilt the threads, problems, and next move. With two chats to read, it read them itself, so it did not fan out to subagents, and that step has not run in Pi. A run before the host mapping said to start from `$PI_SESSION_FILE` looked in the default folder instead, which a custom `PI_CODING_AGENT_DIR` had moved, and found nothing. Since pstack 0.15.42 its shared-record sweep spawns one investigator per source itself instead of reusing why's investigators, and that step has not run in Pi. |
| `teach` | `/skill:pistack-teach` | `delegation` | - | It runs the how skill, which needs a subagent, and the why skill, which since pstack 0.15.42 runs inline and needs git and gh. Check why's prerequisites too. |
| `why` | `/skill:pistack-why` | - | `git`, `gh` | Since pstack 0.15.42 it spawns no subagents. It answers inline from the commits and PR discussions behind the target, and from other sources when that trail is thin, so it needs git, and gh for the PR discussions. The inline path has not run in Pi. |

### experimental (9)

| upstream skill | Pi skill | capabilities | executables | why |
| --- | --- | --- | --- | --- |
| `automate-me` | `/skill:pistack-automate-me` | `delegation`, `structured-question` | `git`, `gh` | Its mining step reads this workspace's transcripts. The host mapping points it at this workspace's Pi session files, which use a different format. Verified end to end in Pi on Linux at pstack 0.15.36: it read only this workspace's sessions, told the parent chat from its subagents' files, found no stated preference there, and changed nothing. The built-in create-skill skill it drafts with has no Pi equivalent, and that step has not run in Pi. |
| `ketchup-video` | `/skill:pistack-ketchup-video` | - | - | New in pstack 0.15.32. One end-to-end Pi run on native Windows drew its slides and rendered an mp4 with `ffmpeg` alone, before pstack 0.15.36 added subtitles. Verified end to end in Pi on Linux at pstack 0.15.36: it drew five slides as SVG, rendered a 35-second 1280x720 mp4 with `ffmpeg`, with each subtitle burned into a strip below its slide, and checked frames from the file. Manual invocation only; no delegation or structured question. It follows ketchup, read-only, but shows what happened as a short slide video with no audio, rendered outside the repository, with the waiting calls as text under it. Since pstack 0.15.36 it burns a one-line subtitle into each slide's frames, in a strip below the slide, and measures each slide's hold by matching the rendered frames to the slide. Its body names no renderer, so it needs whatever video tool the session has, such as `ffmpeg`, and Pi has no image generation. Its reply embedded the video as an HTML `video` tag with the file path, and whether a Pi client plays it inline is unverified. When the render fails, it says so in one line and gives only the calls. |
| `no-prose` | `/skill:pistack-no-prose` | `delegation` | - | New in pstack 0.15.51. Manual invocation only; no structured question. It inventories the agent-facing prose in scope, by default the whole repository: `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/**`, `.cursor/skills/**`, and architecture or spec docs, which the host mapping points at Pi's instruction files and skill locations. Following principle-encode-lessons-in-structure, it deletes claims that code or an existing check already enforces, turns enforceable claims into types, lints, or tests, checks that each new check fails on a real violation, and then deletes the prose it replaced. It edits and deletes instruction and skill files and adds checks in the working tree, so run it on a branch you will review. When prose survives, it follows poteto-mode's Eval playbook for a blinded ablation: 3 fresh isolated runs in each of three conditions on clean commits that differ only in the text under test, an audit of every run's transcript, which the host mapping points at this workspace's Pi session files, and a judge model from another vendor. That step needs subagents and `git`. Steps 1 and 2 need neither, so `git` is not gated. It has not run in Pi. |
| `poteto-help` | `/skill:pistack-poteto-help` | - | - | Its answers describe Cursor setup, the slash menu, and Custom Modes. A request for work runs poteto-mode, which is experimental. It asks a multiple-choice question only when the need is unclear. Its README and guide links resolve under the status report's plugin directory. Since pstack 0.15.48 its routing table also sends a user who needs the expert words for what they are building to reframe, which is experimental. Since pstack 0.15.51 it also sends a user who wants to audit and prune agent-facing prose to no-prose, which is experimental, and its recipes suggest reframe. |
| `poteto-mode` | `/skill:pistack-poteto-mode` | `delegation`, `structured-question` | `git`, `gh` | Sticky-mode hosting plus references to Cursor built-in and plugin skills only partially map to Pi. Since pstack 0.15.43 the Orchestrate playbook and the multi-phase plan's `check-plan.mjs` script are gone. Every kickoff now starts with `Read <path>/worker.md before anything else.`, and the host mapping tells the parent to follow that line with one that puts Pi policy, the host's safety rules, the user's instructions, and the brief above `worker.md`. Its Project tracker and Project store, and forking a worker with its built state, have no Pi equivalent; the host mapping says what to do instead. At pstack 0.15.36, in Pi on Linux with pi-subagents and a question tool, the since-deleted Orchestrate playbook ran a two-unit program in a linked worktree, with an owner per unit on its own branch and worktree, a verifier from another model family at the owner's head, and local merges. Its other playbooks and sticky mode were not rerun, and no pstack 0.15.43 playbook has run in Pi. Since pstack 0.15.42 it tells the user to rerun setup when the model rule has no current `# defaults` line, `# defaults: 3` since pstack 0.15.43. The host mapping says that check does not apply to the adapter configuration. Since pstack 0.15.46 its default panel's Gemini seat is `gemini-4-neon-xhigh`, and a Gemini seat runs at that slug unless its line names another level. That replaces the pstack 0.15.44 cap at `gemini-4-neon-high`. The host mapping says that level does not change a configured Pi seat, which runs at the thinking its panel row shows. That text has not run in Pi. Since pstack 0.15.51 its Eval playbook freezes the variants, tasks, checks, and promote threshold before any run, pairs the variant with an unmodified control on the same task and model, runs at least two trials per cell when chance could flip the verdict, grades with deterministic checks before any judge from another vendor, swaps the order across two judging passes, and confirms from the run transcripts that no control read a sibling variant. That playbook has not run in Pi. |
| `reflect` | `/skill:pistack-reflect` | - | - | Since pstack 0.15.43 it spawns no subagents. It reads the active transcript itself, which the host mapping points at the current Pi session file, and shows accepted, rejected, and backlog findings for approval before it edits a skill. Its create-skill routing is gone. Verified end to end in Pi on Linux at pstack 0.15.36 with pi-subagents, before that change: three reviewers on two model families and a synthesizer read the session file, and the run found a regression the earlier review missed. When told to apply two edits, it copied the upstream skill from the plugin directory to a Pi skill location under a new name and edited only the copy. The inline path has not run in Pi. It never opens a PR or pushes. |
| `reframe` | `/skill:pistack-reframe` | - | - | New in pstack 0.15.48. Manual invocation only; no delegation, structured question, or executable. From the user's files and description, it lists the problems an ambiguous description could name, then gives 8 to 12 ranked expert terms, each with a real project and a link, borrows terms from 2 or 3 neighboring fields, names what the user left out, and rewrites the description with the new words. It does not do the task. Its body tells the agent to open every link and cut any citation it cannot confirm, but names no tool for that. Stock Pi has no web tool, so the check needs a web extension or a command such as `curl` in `bash`, and without either every citation should be cut. It has not run in Pi. |
| `statechart` | `/skill:pistack-statechart` | - | `node`, `sh`, `dirname`, `sed` | Lowered from dependency-gated at pstack 0.15.34, because its new scripts crashed on native Windows, a certified platform. Through pstack 0.15.44 the scripts started `/bin/sh` by that path to stop TLC's process group. Node cannot start it there even when `sh` is on PATH, and with no error handler the run exited 1 with `spawn /bin/sh ENOENT`. It wrote no output and left an empty hidden staging folder beside the output folder and an empty `statechart-` folder in the temporary folder. Since pstack 0.15.46 the scripts start no `/bin/sh`. A Node helper force-stops TLC's process tree, with `taskkill /t /f` on Windows, which ships with Windows, and with a process-group `SIGKILL` elsewhere, then recursively deletes both staging folders, never the output folder. The scripts also read TLC output with Windows line ends, and the body says to run `node --disable-warning=ExperimentalWarning <skill dir>/scripts/statechart.ts` on native Windows instead of the POSIX launcher. That fix has not run in Pi on any platform, so the tier stays experimental. Until a Pi run on native Windows succeeds, prefer Linux, macOS, or WSL. `/pistack-check` clears it on Windows, because the gates are found. Verified end to end on a Linux checkout fixture at pstack 0.15.34, and again at pstack 0.15.36, where it found the uncapped refill in a token bucket as the shortest path to a broken rule. The Windows end-to-end evidence from pstack 0.15.32 and 0.15.30 describes the scripts it replaced. Manual invocation only; no delegation or structured question. `scripts/statechart` is a POSIX `sh` launcher for TypeScript scripts, and it runs `dirname` and `sed` on every start. It runs the scripts under Node 22.18 to 22.x or Node 23.6 or later, then Bun 1.1.5 or later, then Deno 2.0 or later, and exits with code 127 when none is found. The prerequisite check gates on `node` but cannot check its version. The launcher does: with only an older Node on PATH, it names the versions it needs and exits 127. The command checks a TLA+ spec with TLC and writes `report.md` and TLC output to a new or empty `--out` folder, `SPEC-chart` beside the spec by default, and refuses a folder that is not empty. It also writes `chart.mmd`, except when TLC finds more than 500 states and no rule breaks. It stages its work in a hidden folder beside the output folder and in the system temporary folder, and deletes both. TLC runs from `TLA2TOOLS`, the path to a downloaded `tla2tools.jar`, with the binary in `JAVA` or `java` from PATH. Without `TLA2TOOLS`, it uses TLC 1.7.4 and Java temurin-25 from `mise`, and installs whichever is missing with `mise`, which needs the network. `JAVA` then changes only the binary that runs TLC, and does not skip the `mise` lookup or install of Java. Either `mise` or `TLA2TOOLS` with Java works, so neither is gated, and the script names what is missing when neither is set up. It imports the `--view` module as JavaScript with full process permissions, so review an existing view before you run it. Since pstack 0.15.34 the scripts render no images and do not run `npm`. For an image, the body has the agent install `pele@1.9.0` with `npm` once, outside the repository, which needs `npm` and the network, and render SVG with it. The body does not ask for `--ignore-scripts`, so pass it, and rendering still imports Pele with full process permissions. Run it in a scratch folder outside the repository. Git for Windows bundles `sh`, `dirname`, and `sed`, but not `node`, `mise`, or Java. At pstack 0.15.42 the Mermaid backend can draw the edges into a nested state as one edge into its parent plus start edges inside it, and a SANY parse failure reruns SANY to print its errors. Those script changes add no executable, leave the `/bin/sh` launcher unchanged, and have not run in Pi. Since pstack 0.15.49 the same command also takes `FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]`. It elaborates a Lean 4 proof pinned to Lean `v4.34.1`, or a standalone `.lean` file, and writes up to four files: `lemmas.mmd`, `report.md`, `facts.json`, and `proof.mmd` when the theorem has tactic steps, by default to `<short-theorem>-proof` beside the file. It finds Lean through `LEAN_SYSROOT`, then `lean` and `lake` on PATH, then a checksum-pinned `mise` `http:lean` install, which needs the network and has no Windows asset. On native Windows it therefore needs `LEAN_SYSROOT` or Lean on PATH, and Git for Windows bundles neither `lean` nor `lake`. Lean is needed only for `.lean` inputs, so it is not gated. In a Lake package it runs `lake setup-file` in place, which writes the gitignored `.lake/` folder and can create `lake-manifest.json`, and elaborates the lakefile. Since pstack 0.15.50 the body tells the agent to copy a Lake package into a temporary folder before a run, so `.lake/` stays out of the checkout, and says `--out` must be new or empty in both modes. `proof.mmd` boxes can also show an `Open goal` outcome. The scripts did not change at 0.15.50 or 0.15.51. It elaborates every `.lean` input, a standalone file or a package's code, with full process permissions, so review a file or package you do not trust before you chart it. The Lean path has not run in Pi on any platform. |
| `swarm` | `/skill:pistack-swarm` | `delegation` | - | Cloud background workers and cloud_base_branch have no Pi mapping; only local fan-out approximates it. In a T3 Code thread on Linux at pstack 0.15.51 with adapter 0.14.2, two local read-only workers on `pstack:general` covered a two-slice partition as `delegate_task` children in `mode: "async"`, each reported `ISSUES` with the commit and method its brief named, and the parent merged them into one report. Its todolist and the respawn of a worker that misses its brief did not run, so the tier stays experimental. |

### unsupported (1)

| upstream skill | Pi skill | capabilities | executables | why |
| --- | --- | --- | --- | --- |
| `make-bot-ui` | `/skill:pistack-make-bot-ui` | - | `curl`, `tailscale`, `sudo` | Built entirely on Cursor Automations webhook routines and the secret-request card. |

## Agents

| upstream agent | Pi agent | notes |
| --- | --- | --- |
| `comment-sicko` | `pistack-comment-sicko` | Upstream names it `comment-sicko` since pstack 0.15.23, so the registered description starts with that name. Needs `git` to scope a diff. |
| `poteto-agent` | `pistack-poteto-agent` | Upstream `is_background: true` has no runtime equivalent; the caller chooses `async: true` on `subagent`, or `mode: "async"` on `delegate_task`. Upstream tells it to search `~/.cursor/plugins/` when its parent gives no path. The adapter puts the generated `pistack-poteto-mode/SKILL.md` path in every agent prompt and forbids that search, which would load content outside the certified revision. Since pstack 0.15.43 its frontmatter names the Cursor slug `claude-opus-5-5-xhigh-fast` in a `model:` line. The adapter registers the agent with only a description and a system prompt, so the slug never reaches a backend, and the caller passes `pstack:<role>`. |

pi-subagents knows each agent only by its Pi name. Upstream bodies name agents bare, as in
`subagent_type: "comment-sicko"`, so the adapter rewrites a `subagent` call whose `agent`, or the
`agent` of a `tasks`, `chain`, or `parallel` entry, is exactly the upstream name of a registered
agent to that agent's Pi name before the call runs. Registry notes and `check` output name agents
by their Pi name only.

T3 Code's `delegate_task` and pi-subagentura's `subagent_isolated` have no named agents. Generation writes each agent's prompt to
`adapter/agents/<pi-name>.md`, with skill paths relative to that file. The parent begins the
child's task by telling it to read that file as its system prompt.

Both agents also register through the `pi-subagents:runtime-agent-register:v1` contract. When no
extension handles that event, the status report says the agents did not register.

## Delegation providers

The `delegation` capability is satisfied by T3 Code's `mcp__t3-code__delegate_task`, by
`pi-subagents`' `subagent`, or by pi-subagentura's `subagent_isolated`, in the order the
`delegation` setting gives: T3, then pi-subagents, then pi-subagentura by default, and the
setting's backend first when it names one (`"t3"`, `"pi-subagents"`, or `"subagentura"`, also
through `PISTACK_DELEGATION`).
A hidden registration does not count. A T3 tool counts only when the extension at
`T3_PI_MCP_EXTENSION_PATH`, the bridge T3 Code launches, registered it, and only when it accepts
`task`, `target`, and `mode`. Status and activation share that resolution, so the report always
names the backend a workflow gets. The adapter activates only that backend. For T3 it also
activates `task_status` and `orchestrator_capabilities` when the bridge registered them.
A delegating wrapper tells the model to read the tool from `/pistack-check` and to use no other,
so a rejected tool that is still in the session is not used. The check also names the companion
tools the model may call, and forbids any companion it could not trace to T3 Code.

An agent prompt file wraps the upstream body in the same markers as a skill wrapper, with host
precedence before and after it. The closing note says that everything after the opening notes is
upstream content, even text that imitates a marker. An upstream skill or agent body that contains
marker text is reported as a warning, with its bytes unchanged. An agent whose Pi name breaks the
skill name rules is skipped with an error, before its name reaches a file name or any generated
text.

The generated instructions tell the model to name a role, not a model, by passing
`pstack:<role>` in the delegation's `model` field, never its `agent` field. Before either tool runs,
the adapter rewrites that reference to the role's model and thinking, taking the first model of a
pool that the model filter allows, and then applies the filter as for any other call. On
pi-subagents this covers each `args.tasks` child of `workflow: "parallel"` too. A `pstack:` reference
in a `subagent` child's `agent` field is blocked with a reason that names the corrected call, since
pi-subagents would otherwise fail it with "Unknown agent" and no hint. Unit and integration tests drive
this through the real `tool_call` handler. On T3, `how` and `swarm` ran end to end with
`pstack:general`, and on pi-subagentura `how` did, as the sections below say. No pool override,
panel through a role reference, or pi-subagents run has been exercised end to end.

Unit tests cover detection, activation order, and the generated instructions for both providers.
When T3 support arrived no tier changed. The first delegating runs through `delegate_task`, in
the [T3 Code](#t3-code) section, raised `how` to `adapted`.

### Questions on the T3 host

The `structured-question` capability is satisfied by an `ask_user` tool that accepts `question`
and `options`. T3 Code turns `ask_user` off and routes questions through the agent's reply, so on
the T3 host the capability also counts as met by reply-routed questions. The T3 host is proved as
for delegation: the extension at `T3_PI_MCP_EXTENSION_PATH` registered a callable
`mcp__t3-code__` tool. Outside T3, the capability still needs `ask_user`. The status report says
which path met it, and `/pistack-check` tells the model to put each question in its reply when
the reply path is in use. No tier changed, because no question step has yet run end to end
through a T3 reply.

### pi-subagentura

pi-subagentura's `subagent_isolated` counts only when it accepts `task`, `model`,
`thinkingLevel`, and `async`. It has no named agents and no per-child tool list, so, as on T3, a
child reads the agent prompt file, and a read-only rule goes in its brief. The adapter activates
`get_subagent_status` and `get_subagent_result` with it, and the check report allows them, only
when the extension file that registered `subagent_isolated` registered them too.

A `pstack:<role>` reference in `model` becomes `model` plus `thinkingLevel`, with the same pick as
on pi-subagents: a role, a pool's ranked entry or override, and an unset panel's default seats. A
`thinkingLevel` the caller passes only lowers the role's level. A role whose thinking is "backend
default" drops `thinkingLevel`, so pi-subagentura applies its own default. An inheriting role
passes the parent's model and thinking level explicitly, because pi-subagentura's own default
thinking is not the parent's. `subagent_with_context` and `subagent_interactive` take the same
rewrite. Under a model filter, those two and `subagent_isolated` are checked on their `model`, or
on the parent's when it is omitted.
`subagent_interactive` starts a separate Pi process, which would run on Pi's default model when
no `model` is given, so the adapter passes the parent's model to it, and under a filter blocks the
call when Pi does not report the parent's model. A session filter does not reach that child. pi-subagentura looks a model up
by its exact text, splits it at its first `/` only, and falls back to the parent's model when it
finds none, so under a filter the adapter blocks a model that is not an exact `provider/model` id
with one `/`, such as `provider/model:high` or a bare id, and it blocks a role whose model id has
more than one `/` on every call. `workflow` is blocked, because its script picks models the
adapter cannot see. A `workflow` tool that provably comes from another extension file than
`subagent_isolated` is left alone.

Evidence, on Linux with Pi 1.8.0, pi-subagentura 4.5.1, and pstack 0.15.51, in an isolated
config with only the CLIProxyAPI provider, pi-subagentura, and this adapter installed, and with
`PISTACK_DELEGATION=subagentura`. The parent ran on `claude-sonnet-5-5` at `medium`, with
`general=cliproxyapi/claude-haiku-5-5:low`, and ran `/skill:pistack-how` on a one-file repository.
It called the `check` action, then `subagent_isolated` with `model: "pstack:general"`. The adapter
rewrote the call to `claude-haiku-5-5` at `low`, and pi-subagentura reported that model and level
for the finished child. An earlier run, whose check report did not yet say that every call passes
the role, started the child with no `model`, so it ran on the parent's model. The check report now
names each backend's role argument on every backend for that reason. The intent also records a
similar run on the contributor's own implementation, which routed `pstack:general` to
`claude-haiku-4-5` at `low`.

Unverified on pi-subagentura: panels, group fan-out, worktree children, nested delegation, the
model filter in a live session, native Windows, and macOS. No tier changed, because only
`how`, which starts one child, has run through it.

## T3 Code

T3 Code runs Pi as one of its providers, with its own rules for the agent: `ask_user` and
`subagent` are off, so questions go in the reply; children start only through `delegate_task`,
see only their `task`, and start no agents of their own unless the task says so; a finished
child wakes the parent, and a PR or CI wait uses `watch_pull_request`, so nothing polls; a child
that needs its own checkout gets one from `isolation: "worktree"`, which starts at the parent's
last commit; and each thread runs in its own worktree that T3 owns. A deployment can add rules of
its own; the one these runs came from writes to GitHub only with `gh` and keeps scratch files
out of `/tmp`.

Evidence, from one T3 Code thread on Linux on 2026-12-18, with T3 Code
`0.1.17-nightly.20261217.6360`, Pi on `cliproxyapi/claude-opus-5-5` at `medium`, adapter
`0.14.2` (installed) at pstack `0.15.51`, and the T3 backend resolved for delegation:

- `how`: one read-only child with `target: { providerInstanceId: "pi", model: "pstack:general" }`.
  T3 reported the child on `cliproxyapi/claude-opus-5-5` at `medium`, the role's first pool
  entry, so the adapter rewrote the reference. The child answered with file and function names,
  and `git status` showed the shared checkout unchanged. `how` rises to `adapted`.
- `interrogate`: three adversaries, one per configured `interrogate-reviewers` seat, as
  worktree children. The scope was an uncommitted two-bug change. A worktree child starts from
  the last commit, so the parent saved the diff as a patch in a folder Git ignores and made
  `git apply <path>` each child's first step. All three proved both bugs, and the parent reran
  their commands and saw both fail. T3 refused the `cliproxyapi/kimi-k3` seat at `medium`
  (`Option thinking must be one of: low, high, max`), so that seat ran at `low`. `interrogate`
  stays `adapted`.
- `swarm`: two read-only workers on `pstack:general`, one per slice of an audit of the upstream
  skill text against these rules, in `mode: "async"`. Both reported `ISSUES` with the commit
  and method their briefs named, and their findings are the table below. A worker reported
  `mcp__t3-code__delegate_task` in its own tool list. `swarm` stays `experimental`.

Each skill was checked against those rules by reading its upstream body and the generated host
mapping. A skill not listed is `native` and names no tool or host behavior, so it works.
"Works" means no T3 rule blocks it, not that it ran.

| Pi skill | on T3 | evidence and caveats |
| --- | --- | --- |
| `/skill:pistack-arena` | works with caveat | Candidates are worktree children. The host mapping hands them uncommitted edits as a patch in `.work/`, and keeps candidate output in the child's worktree or `.work/`, never `/tmp`, since #74; its `/tmp` fallback goes to `.work/<slug>/` since #81. Not run on T3. |
| `/skill:pistack-architect` | works with caveat | Runs arena for a contested design; from a child, the host mapping has the parent allow `delegate_task` in its brief, since #78. Not run on T3. |
| `/skill:pistack-automate-me` | works with caveat | Its mining reads every T3 thread's sessions of the project, the main checkout's and each T3 worktree's, checking each header `cwd`, since #76. Its questions go in the reply, since #72. Not run on T3. |
| `/skill:pistack-create-verification-skill` | works with caveat | Its example puts per-run state in `/tmp`, which the host mapping moves to a folder Git ignores, `.work/<slug>/`, since #81. Not run on T3. |
| `/skill:pistack-figure-it-out` | works with caveat | Its routing to architect and arena delegates from a child, which the host mapping has the parent allow in its brief, since #78. Not run on T3. |
| `/skill:pistack-how` | works | Ran end to end, above. |
| `/skill:pistack-interrogate` | works with caveat | Ran end to end, above, with the patch handoff the host mapping now gives (#74) and one seat lowered (#75). |
| `/skill:pistack-maintain-verification-skill` | works with caveat | Its read-only children are read-only by brief only. Not run on T3. |
| `/skill:pistack-make-bot-ui` | blocked | `unsupported` on every host. |
| `/skill:pistack-no-comments` | works with caveat | Its child reads `adapter/agents/pistack-comment-sicko.md` as its system prompt. Not run on T3. |
| `/skill:pistack-no-prose` | works with caveat | Steps 1 and 2 need no host feature. Its ablation's transcript audit reads each replicate child's T3 thread with `t3_thread_read` and `view: "activity"`, since #76. Not run on T3. |
| `/skill:pistack-poteto-mode` | works with caveat | Questions go in the reply, since #72. Babysit, shipping, autonomous runs, and autopilot audits make one `watch-pr --status-only` pass and subscribe with `watch_pull_request` instead of polling, starting watchers, or probing children, since #77, owners fan out from a child, whose brief the host mapping has the parent allow `delegate_task` in, since #78, GitHub writes, PRs included, go through `gh` and the host's instruction files rather than T3's PR write tools, since #79, worktree cleanup holds back T3 thread worktrees unless their thread is archived and the user confirms the path, and reports them separately, since #80, and pause-safely's resume note and worktree-audit's `mktemp` go to a folder Git ignores, `.work/<slug>/`, since #81. Its Eval playbook's transcript audit reads each candidate child's T3 thread with `t3_thread_read`, and session pickup reads the project's T3 thread sessions, since #76. Not run on T3. |
| `/skill:pistack-recall` | works with caveat | Earlier threads' sessions are in other folders, one per T3 worktree; the host mapping allows the project's main checkout and T3 worktree folders, checking each header `cwd`, since #76. Not run on T3. |
| `/skill:pistack-reflect` | works | Reads the current session, and T3 sets `$PI_SESSION_FILE`. Not run on T3. |
| `/skill:pistack-show-me-your-work` | works with caveat | Its reviewer reads the parent's session file by the path in its brief. Not run on T3. |
| `/skill:pistack-swarm` | works with caveat | Ran end to end, above, as local workers; cloud workers have no equivalent. |
| `/skill:pistack-teach` | works with caveat | Runs how, which starts a child; from a child, the host mapping has the parent allow `delegate_task` in its brief, since #78. Not run on T3. |
| `/skill:pistack-benchmark-checklist`, `/skill:pistack-blast-radius`, `/skill:pistack-correct`, `/skill:pistack-create-formal-verification-skill`, `/skill:pistack-ketchup`, `/skill:pistack-ketchup-video`, `/skill:pistack-maintain-formal-verification-skill`, `/skill:pistack-poteto-help`, `/skill:pistack-reframe`, `/skill:pistack-statechart`, `/skill:pistack-why` | works | They use executables, `git`, and `gh` reads or writes, and no T3-specific feature. Not run on T3. |

With pi-subagents also installed, the status report says the agents are registered as named
agents with pi-subagents, and that the active backend, T3 Code `delegate_task`, has none: its
children read `adapter/agents/<name>.md` (#82).

## Skills the adapter replaces

`setup-pstack` writes a Cursor `.mdc` rule, so the adapter substitutes its own body and
publishes it as `/skill:pistack-setup`. Upstream's optional closing offers to run
`create-verification-skill` and `create-formal-verification-skill` are left out of the Pi body;
both skills stay available by name. The registry still lists the upstream skill, and the
wrapper frontmatter records `pistack-upstream-skill: setup-pstack`.

## Unknown skills

A skill present upstream but absent from the registry is generated as `experimental` and reported
in diagnostics. A skill in the registry but absent upstream is reported as removed.
