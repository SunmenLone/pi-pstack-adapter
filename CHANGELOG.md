# Changelog

All notable changes to this project are documented here. release-please writes new entries from Conventional Commit PR titles.

## [0.15.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.14.3...v0.15.0) (2026-12-19)


### Features

* **host-mapping:** defer T3 GitHub PR writes to host instructions and gh ([#89](https://github.com/elderfo/pi-pstack-adapter/issues/89)) ([ba3f8bf](https://github.com/elderfo/pi-pstack-adapter/commit/ba3f8bfee76acac1ec0fc851d5abf7d5832ac1ad))
* **host-mapping:** hand uncommitted edits to T3 worktree children as a .work/ patch ([#94](https://github.com/elderfo/pi-pstack-adapter/issues/94)) ([dc0c732](https://github.com/elderfo/pi-pstack-adapter/commit/dc0c732dc9229bb294c6bca2ae8707f7dd2b6029))
* **host-mapping:** map /tmp scratch paths and mktemp to .work/ ([#87](https://github.com/elderfo/pi-pstack-adapter/issues/87)) ([b8b18be](https://github.com/elderfo/pi-pstack-adapter/commit/b8b18beea6c1763128ca913d654ce946144e0dac))
* **host-mapping:** map pr watch polling to t3 watch_pull_request ([#91](https://github.com/elderfo/pi-pstack-adapter/issues/91)) ([9a0813d](https://github.com/elderfo/pi-pstack-adapter/commit/9a0813d5f8210b1d81cb6a16d460c7e1e76fc67c))
* **host-mapping:** protect T3 thread worktrees from poteto-mode cleanup ([#88](https://github.com/elderfo/pi-pstack-adapter/issues/88)) ([0461308](https://github.com/elderfo/pi-pstack-adapter/commit/0461308327f15d9892ffc01f7cc95104ff65b5e8))
* **host-mapping:** read T3 worktree sessions and child threads in transcript skills ([#92](https://github.com/elderfo/pi-pstack-adapter/issues/92)) ([358eb2f](https://github.com/elderfo/pi-pstack-adapter/commit/358eb2ff513aab1177b155328c1289f88ed6a55a))
* **host-mapping:** tell T3 parents to allow or deny child delegation ([#90](https://github.com/elderfo/pi-pstack-adapter/issues/90)) ([36c7f25](https://github.com/elderfo/pi-pstack-adapter/commit/36c7f250d0b02e8fa7358a9440ce68f6a707abe4))
* **status:** warn about thinking levels T3's pi provider rejects ([#93](https://github.com/elderfo/pi-pstack-adapter/issues/93)) ([d313935](https://github.com/elderfo/pi-pstack-adapter/commit/d313935f88fefcda35abfbccd59ad184ddae1cdb))


### Bug Fixes

* **status:** clarify agent registration for active delegation backend ([#85](https://github.com/elderfo/pi-pstack-adapter/issues/85)) ([35d3728](https://github.com/elderfo/pi-pstack-adapter/commit/35d372807a248639962ff3a006e281c192903318))

## [0.14.3](https://github.com/elderfo/pi-pstack-adapter/compare/v0.14.2...v0.14.3) (2026-12-18)


### Bug Fixes

* **check:** satisfy structured-question with T3 Code replies ([#72](https://github.com/elderfo/pi-pstack-adapter/issues/72)) ([ec18323](https://github.com/elderfo/pi-pstack-adapter/commit/ec18323675836e597cca8287d6afadcdc8d1c43b))
* **registry:** promote how to adapted and document T3 Code compatibility ([#83](https://github.com/elderfo/pi-pstack-adapter/issues/83)) ([b8338aa](https://github.com/elderfo/pi-pstack-adapter/commit/b8338aa6273b0bac7379ffcc5d1c7ec0edb52cf5))

## [0.14.2](https://github.com/elderfo/pi-pstack-adapter/compare/v0.14.1...v0.14.2) (2026-12-15)


### Bug Fixes

* **route:** block pstack refs in agent and rewrite parallel workflow tasks ([#67](https://github.com/elderfo/pi-pstack-adapter/issues/67)) ([20ced75](https://github.com/elderfo/pi-pstack-adapter/commit/20ced750afd7006eae37a7872a4287e8cfe4d8e5))

## [0.14.1](https://github.com/elderfo/pi-pstack-adapter/compare/v0.14.0...v0.14.1) (2026-12-15)


### Bug Fixes

* **agents:** use registered Pi agent names and rewrite bare subagent calls ([#65](https://github.com/elderfo/pi-pstack-adapter/issues/65)) ([5a99276](https://github.com/elderfo/pi-pstack-adapter/commit/5a992766f26194747701b19a6f4d3d5f33dca3c0))

## [0.14.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.13.0...v0.14.0) (2026-12-13)


### Features

* **delegation:** delegate through pi-subagentura's subagent_isolated ([#58](https://github.com/elderfo/pi-pstack-adapter/issues/58)) ([33fa2ff](https://github.com/elderfo/pi-pstack-adapter/commit/33fa2ffe72185dade53be227f4a187a27ab75488))
* **pstack:** certify pstack 0.15.49 ([#54](https://github.com/elderfo/pi-pstack-adapter/issues/54)) ([48df099](https://github.com/elderfo/pi-pstack-adapter/commit/48df099ab99ae43a34dd60660e25c888aa9db03d))
* **pstack:** certify pstack 0.15.51 with no-prose ([#57](https://github.com/elderfo/pi-pstack-adapter/issues/57)) ([b2de69d](https://github.com/elderfo/pi-pstack-adapter/commit/b2de69d5a0c80e3076d9974201dad92695fc74a4))


### Bug Fixes

* **delegation:** run pi-subagents inherit panel seats at the parent's thinking level ([#60](https://github.com/elderfo/pi-pstack-adapter/issues/60)) ([4869477](https://github.com/elderfo/pi-pstack-adapter/commit/4869477b7861b3556766fbb89c17da8adbd8f7db))
* **executables:** support env transport for Pi 1.8+ Git Bash runner ([#62](https://github.com/elderfo/pi-pstack-adapter/issues/62)) ([5a6121d](https://github.com/elderfo/pi-pstack-adapter/commit/5a6121dae4763403f89b25c4e1db59e4fefac4cd))

## [0.13.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.12.0...v0.13.0) (2026-11-24)


### Features

* **pstack:** certify pstack 0.15.48 with reframe ([#52](https://github.com/elderfo/pi-pstack-adapter/issues/52)) ([74176b7](https://github.com/elderfo/pi-pstack-adapter/commit/74176b7558e48fa5eeef4934b48bfa960bc64e8a))

## [0.12.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.11.0...v0.12.0) (2026-11-21)


### Features

* **pstack:** certify pstack 0.15.43 ([#45](https://github.com/elderfo/pi-pstack-adapter/issues/45)) ([c37d68c](https://github.com/elderfo/pi-pstack-adapter/commit/c37d68cf6b73ab886178372181403c0928a30d25))
* **pstack:** certify pstack 0.15.44 ([#50](https://github.com/elderfo/pi-pstack-adapter/issues/50)) ([1a25af3](https://github.com/elderfo/pi-pstack-adapter/commit/1a25af3fb65d667cb619a781e66982ef8d478ded))
* **pstack:** certify pstack 0.15.46 ([#51](https://github.com/elderfo/pi-pstack-adapter/issues/51)) ([1619dde](https://github.com/elderfo/pi-pstack-adapter/commit/1619ddee083d7a050ade4441e4a3584c25a78c44))

## [0.11.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.10.0...v0.11.0) (2026-11-15)


### Features

* **pstack:** certify pstack 0.15.42 ([#35](https://github.com/elderfo/pi-pstack-adapter/issues/35)) ([10fd682](https://github.com/elderfo/pi-pstack-adapter/commit/10fd6827a09376d499cbc82ee3e720871ef7c74e))

## [0.10.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.9.0...v0.10.0) (2026-11-05)


### Features

* **pools:** pick a pool's model in code from pstack:&lt;role&gt; delegations ([#33](https://github.com/elderfo/pi-pstack-adapter/issues/33)) ([ac270ae](https://github.com/elderfo/pi-pstack-adapter/commit/ac270ae946ec57378427e300cd2a8c9f67c100f6))


### Bug Fixes

* **host-mapping:** distinguish host PR event subscriptions from standalone Pi ([#29](https://github.com/elderfo/pi-pstack-adapter/issues/29)) ([8dacfa3](https://github.com/elderfo/pi-pstack-adapter/commit/8dacfa3ad578134b65eb848b5221cf70064fa18a))

## [0.9.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.8.0...v0.9.0) (2026-11-05)


### Features

* add role model pools and session delegation filters ([#30](https://github.com/elderfo/pi-pstack-adapter/issues/30)) ([b2bf25a](https://github.com/elderfo/pi-pstack-adapter/commit/b2bf25a577d9ae90b548894cf7f79bb128c30902))

## [0.8.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.7.0...v0.8.0) (2026-11-01)


### Features

* **host-mapping:** scan for unmapped Cursor terms and port upstream's Claude Code harness lessons ([#27](https://github.com/elderfo/pi-pstack-adapter/issues/27)) ([5a787f0](https://github.com/elderfo/pi-pstack-adapter/commit/5a787f064b61d8cdf3dd100b10bb97c6b1435805))
* **models:** add upstream's panel roles and warn when a panel runs on one model ([#28](https://github.com/elderfo/pi-pstack-adapter/issues/28)) ([dcf1684](https://github.com/elderfo/pi-pstack-adapter/commit/dcf1684d5c48fe91f433e04da6a4ef315985bbaf))
* **pstack:** certify pstack 0.15.29 ([#21](https://github.com/elderfo/pi-pstack-adapter/issues/21)) ([5cb1ba9](https://github.com/elderfo/pi-pstack-adapter/commit/5cb1ba96e89c5926b451984ddb53d84dfc3f7ab1))
* **pstack:** certify pstack 0.15.30 with statechart ([#23](https://github.com/elderfo/pi-pstack-adapter/issues/23)) ([8fc2e93](https://github.com/elderfo/pi-pstack-adapter/commit/8fc2e9370dab422870e3661dd18f8bf4d4a400f5))
* **pstack:** certify pstack 0.15.32 with ketchup-video ([#24](https://github.com/elderfo/pi-pstack-adapter/issues/24)) ([4272d99](https://github.com/elderfo/pi-pstack-adapter/commit/4272d9998ed7c904b8c5ba57f578dbbb739f07e1))
* **pstack:** certify pstack 0.15.34, with statechart experimental after a Windows crash ([#25](https://github.com/elderfo/pi-pstack-adapter/issues/25)) ([5c569fe](https://github.com/elderfo/pi-pstack-adapter/commit/5c569fe9330a99fb4a46388e96664a2522b043b3))
* **pstack:** certify pstack 0.15.36 ([#26](https://github.com/elderfo/pi-pstack-adapter/issues/26)) ([8491d49](https://github.com/elderfo/pi-pstack-adapter/commit/8491d49e9e7f7797a3203515b6c68ea1dec7de4c))

## [0.7.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.6.0...v0.7.0) (2026-10-19)


### Features

* **pstack:** certify pstack 0.15.26 with create-formal-verification-skill ([#17](https://github.com/elderfo/pi-pstack-adapter/issues/17)) ([82367d9](https://github.com/elderfo/pi-pstack-adapter/commit/82367d93e372fc49c603f56e79469197a77814a2))
* **pstack:** certify pstack 0.15.28 with maintain-formal-verification-skill ([#20](https://github.com/elderfo/pi-pstack-adapter/issues/20)) ([0dee303](https://github.com/elderfo/pi-pstack-adapter/commit/0dee303dbd349dfd9726ff6e3c17a8d96ecf95a2))
* **roles:** add a general role and cap delegate thinking at the configured level ([#19](https://github.com/elderfo/pi-pstack-adapter/issues/19)) ([df1db04](https://github.com/elderfo/pi-pstack-adapter/commit/df1db045c49907665b7a2ef504b3ab52da287502))

## [0.6.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.5.0...v0.6.0) (2026-10-17)


### Features

* **pstack:** certify pstack 0.15.25 with sharpen ([#15](https://github.com/elderfo/pi-pstack-adapter/issues/15)) ([bb09bbb](https://github.com/elderfo/pi-pstack-adapter/commit/bb09bbb963c528666c79176072da002957a93827))

## [0.5.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.4.0...v0.5.0) (2026-10-15)


### Features

* **models:** add a per-role thinking level ([#12](https://github.com/elderfo/pi-pstack-adapter/issues/12)) ([ae99d0c](https://github.com/elderfo/pi-pstack-adapter/commit/ae99d0cb9ab6c516a6847eb47ea44a0b5ec7c141))

## [0.4.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.3.0...v0.4.0) (2026-10-14)


### Features

* **delegation:** delegate through T3 Code's delegate_task, with pi-subagents as fallback ([#11](https://github.com/elderfo/pi-pstack-adapter/issues/11)) ([4f9c8e8](https://github.com/elderfo/pi-pstack-adapter/commit/4f9c8e8bef690885c37cb0d215473db11a5e9049))
* **pstack:** certify pstack 0.15.23 with in-your-own-words, ketchup, and poteto-help ([#9](https://github.com/elderfo/pi-pstack-adapter/issues/9)) ([73bb412](https://github.com/elderfo/pi-pstack-adapter/commit/73bb4125fcd470e5f8990e1953e7de80a05a0485))

## [0.3.0](https://github.com/elderfo/pi-pstack-adapter/compare/v0.2.0...v0.3.0) (2026-10-05)


### Features

* certify native Windows support ([#5](https://github.com/elderfo/pi-pstack-adapter/issues/5)) ([0ebcd76](https://github.com/elderfo/pi-pstack-adapter/commit/0ebcd76d0c24e8918ac16bdf2bda8672fe154e30))

## [0.2.0] - 2026-10-05

### Added

- Certify pstack `0.15.9` at commit `e43c7ee26e0038c6c1fa8380dd34ce86ff94cb2a`. The adapter now registers 50 upstream skills.
- Classify the three skills new in this revision. `principle-explain-the-number` is `native`. `correct` is `dependency-gated` on `git`. `benchmark-checklist` is `dependency-gated` on `uptime` and `nproc`, because macOS has no `nproc` without GNU coreutils.
- Map the role values `auto` and `inherit-parent` in the host mapping. Both mean the subagent runs on the parent model. The mapping now names which upstream role lines correspond to adapter roles, such as `hardest tasks` to `strongest-judgment`. The model slug examples now name the current upstream defaults.

### Fixed

- Regenerate cached wrappers when the host mapping text changes. Before this fix, an edit to the mapping did not change the cache key, so a cached revision kept serving the old mapping.
- Derive the skill count in `npm run test:isolated` from the certified revision instead of a literal.

## [0.1.0] - 2026-09-24

### Added

- Run Cursor's official pstack plugin in Pi from an unmodified upstream checkout. The adapter downloads a pinned pstack revision, never edits it, and generates Pi skill wrappers and agent definitions from it. This release certifies pstack `0.15.2` at commit `6ed0f7a9504f577d7529064103cecce9be7dfc5e`.
- 47 upstream skills plus an adapter-owned status workflow, registered under the configurable `pistack` namespace as `/skill:pistack-*`.
- Both upstream pstack agents, registered with the installed delegation provider as `pistack-comment-sicko` and `pistack-poteto-agent`.
- Support tiers (`native`, `adapted`, `dependency-gated`, `experimental`, `unsupported`) published in each generated skill's frontmatter and in the status report, so no workflow claims verification it does not have.
- `/pistack-status`, `/pistack-check <skill>`, and `/pistack-mode on|off|status` commands, plus a `pstack_adapter` tool the agent can call for status, prerequisite checks, model listing, role assignment, and upstream source selection.
- Automatic activation of the `subagent` tool when a delegating pstack workflow starts. The adapter makes the same tool selection as `subagents_enable`. It does this for a `/skill:` command, for a model-initiated read of the skill's `SKILL.md`, and on each prompt while Poteto Mode is on. Delegating wrappers also tell the model to call `subagents_enable` if `subagent` is still missing.
- Capability detection for delegation and structured questions by tool shape rather than package name, with `pi-subagents` and `pi-ask-user` as the recommended providers and an actionable report when either is absent.
- Upstream source overrides by ref, repository, or local checkout, through config files or `PISTACK_*` environment variables. Untested refs warn, custom repositories warn harder, and a moving ref resolves to a recorded commit that startup reuses rather than advances.
- Offline operation after the first bootstrap. A noninteractive run with an empty cache refuses network access until `PISTACK_ALLOW_BOOTSTRAP=1` permits it.
- `pi-sandbox.sh`, which launches Pi against a throwaway config root holding only this adapter and its capability providers, optionally in a chosen project directory.
- `npm run test:isolated`, which clones, packs, and installs the package into an isolated Pi environment and asserts what Pi actually loaded.

### Security

- Reject git remote strings that name an executing transport such as `ext::`, cleartext or credential-bearing remotes, and refs git would parse as options.
- Require interactive user confirmation before `set_source` changes the upstream source or reaches the network, and refuse it outright without an interactive session. The tool is model-callable, so an untrusted upstream skill body could otherwise repoint the adapter at attacker-authored skills or use it as an outbound request channel.
- Accept only model ids the local Pi installation actually offers in `set_model`.
- Bracket every upstream skill body between explicit markers and repeat the host-precedence statement after it, so a body cannot close with an instruction to disregard the adapter notes. The body between the markers is still reproduced exactly.
- State host precedence above every upstream skill body and at the top of every converted agent's system prompt: Pi policy, host safety rules, and explicit user instructions override conflicting upstream autonomy instructions. The upstream text is preserved rather than deleted, so it stays auditable.
- Refuse upstream manifest paths and configured plugin paths that resolve outside the checkout, so a fetched repository cannot make the adapter read files elsewhere on disk.
- Ignore `__proto__`, `constructor`, and `prototype` keys when merging configuration files.
