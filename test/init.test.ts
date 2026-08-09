import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { inspectProject } from "../src/project/detector.js";
import { createWorkspaceFiles, initializeDreamProject, loadProjectState } from "../src/memory/workspace.js";
import { exists } from "../src/filesystem/read-only.js";

async function fixture(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "dream-init-"));
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "memory-fixture", dependencies: { next: "15" } }));
  return root;
}

test("workspace planning performs zero writes", async () => {
  const root = await fixture();
  const info = await inspectProject(root);
  const files = await createWorkspaceFiles(info);
  assert.ok(files.length >= 10);
  assert.equal(await exists(path.join(root, ".dream")), false);
});

test("initialization creates persistent state and refuses overwrite", async () => {
  const root = await fixture();
  const info = await inspectProject(root);
  const first = await initializeDreamProject(info);
  assert.equal(first.status, "created");
  assert.equal(await exists(path.join(root, ".dream", "state", "project.json")), true);
  assert.equal(await exists(path.join(root, ".dream", "architecture", "system.json")), true);
  const state = await loadProjectState(root);
  assert.equal(state?.name, "memory-fixture");
  const stateFile = path.join(root, ".dream", "state", "project.json");
  const before = await readFile(stateFile, "utf8");
  const second = await initializeDreamProject(await inspectProject(root));
  const after = await readFile(stateFile, "utf8");
  assert.equal(second.status, "exists");
  assert.equal(after, before);
});
