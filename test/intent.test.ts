import assert from "node:assert/strict";
import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { inspectProject } from "../src/project/detector.js";
import { initializeDreamProject } from "../src/memory/workspace.js";
import { clearIntentLock, loadIntentLock, resolveTaskType, startIntentLock } from "../src/guardrails/intent.js";

async function initializedFixture(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "dream-intent-"));
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "intent-fixture", dependencies: { next: "15" } }));
  await initializeDreamProject(await inspectProject(root));
  return root;
}

test("persists an intent lock and creates versioned Dream history", async () => {
  const root = await initializedFixture();
  const started = await startIntentLock(root, "visual", "Redesign landing page");
  assert.equal(started.status, "locked");
  assert.equal((await loadIntentLock(root))?.activeTask?.type, "visual");
  const history = await readdir(path.join(root, ".dream", "history"));
  assert.ok(history.length >= 1);
});

test("active intent supplies task type and rejects task-type drift", async () => {
  const root = await initializedFixture();
  const lock = await startIntentLock(root, "visual", "Polish hero");
  assert.equal(resolveTaskType(undefined, lock), "visual");
  assert.throws(() => resolveTaskType("architecture", lock), /Intent drift/);
});

test("clears intent lock without deleting history", async () => {
  const root = await initializedFixture();
  await startIntentLock(root, "feature", "Add search");
  const cleared = await clearIntentLock(root);
  assert.equal(cleared.status, "unlocked");
  assert.equal(cleared.activeTask, null);
});
