import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { T3_WORKTREE_HANDOFF_RULE } from "../../src/generate.ts";

const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", ["-c", "core.autocrlf=false", "-c", "user.email=t@example.test", "-c", "user.name=t", ...args], { cwd, encoding: "utf8" });

test("the T3 handoff patch carries tracked, staged, deleted, binary, and untracked changes into a fresh checkout without touching the index", () => {
  const command = /`(mkdir -p "\$W" && [^`]+)`/.exec(T3_WORKTREE_HANDOFF_RULE)?.[1];
  assert.ok(command, "the rule gives the patch command");
  const scratch = join(import.meta.dirname, "..", "..", ".work", "scratch");
  mkdirSync(scratch, { recursive: true });
  const root = mkdtempSync(join(scratch, "worktree-handoff-"));
  try {
    const parent = join(root, "parent");
    mkdirSync(parent);
    git(parent, "init", "-q");
    writeFileSync(join(parent, "kept.txt"), "one\n");
    writeFileSync(join(parent, "gone.bin"), Buffer.from([0, 1, 2]));
    git(parent, "add", ".");
    git(parent, "commit", "-qm", "base");
    writeFileSync(join(parent, "kept.txt"), "one\ntwo\n");
    rmSync(join(parent, "gone.bin"));
    writeFileSync(join(parent, "staged.txt"), "staged\n");
    git(parent, "add", "staged.txt");
    writeFileSync(join(parent, "new.bin"), Buffer.from([0, 255, 3]));
    writeFileSync(join(parent, "untracked.txt"), "untracked\n");
    writeFileSync(git(parent, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".work/\n");
    const indexBefore = git(parent, "status", "--porcelain");

    const work = join(parent, ".work", "handoff");
    execFileSync("bash", ["-c", command], { cwd: parent, env: { ...process.env, W: work.replace(/\\/g, "/") } });
    assert.equal(git(parent, "status", "--porcelain"), indexBefore, "the real index is not touched");

    const child = join(root, "child");
    git(root, "clone", "-q", parent, child);
    git(child, "apply", join(work, "changes.patch"));
    assert.equal(readFileSync(join(child, "kept.txt"), "utf8"), "one\ntwo\n");
    assert.equal(existsSync(join(child, "gone.bin")), false);
    assert.equal(readFileSync(join(child, "staged.txt"), "utf8"), "staged\n");
    assert.deepEqual([...readFileSync(join(child, "new.bin"))], [0, 255, 3]);
    assert.equal(readFileSync(join(child, "untracked.txt"), "utf8"), "untracked\n");
    assert.equal(existsSync(join(child, ".work")), false, "the ignored .work/ folder is not in the patch");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
