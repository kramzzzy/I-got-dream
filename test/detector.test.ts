import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { inspectProject } from "../src/project/detector.js";

async function unifiedFixture(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "dream-test-"));
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "fixture", dependencies: { next: "15.0.0", react: "19.0.0" }, devDependencies: { typescript: "5.8.3", tailwindcss: "4.0.0" } }));
  await writeFile(path.join(root, "package-lock.json"), "{}");
  await writeFile(path.join(root, "tsconfig.json"), "{}");
  await mkdir(path.join(root, "src"));
  await mkdir(path.join(root, ".git"));
  return root;
}

test("detects a unified Next.js project without writes", async () => {
  const root = await unifiedFixture();
  const result = await inspectProject(root);
  assert.equal(result.layout, "unified");
  assert.equal(result.packageManager, "npm");
  assert.equal(result.hasGit, true);
  assert.equal(result.hasTailwind, true);
  assert.equal(result.zeroWriteGuarantee, true);
  assert.ok(result.frameworks.includes("Next.js"));
  assert.ok(result.languages.includes("TypeScript"));
  assert.ok(result.topLevelDirectories.includes("src"));
});

test("detects separated frontend/backend relationships", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "dream-separated-"));
  await mkdir(path.join(root, "frontend"));
  await mkdir(path.join(root, "backend"));
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "workspace" }));
  await writeFile(path.join(root, "frontend", "package.json"), JSON.stringify({ dependencies: { next: "15" } }));
  await writeFile(path.join(root, "backend", "package.json"), JSON.stringify({ dependencies: { "@nestjs/core": "11" } }));
  const result = await inspectProject(root);
  assert.equal(result.layout, "separated");
  assert.ok(result.frameworks.includes("Next.js"));
  assert.ok(result.frameworks.includes("NestJS"));
  assert.equal(result.frontendPath, path.join(root, "frontend"));
  assert.equal(result.backendPath, path.join(root, "backend"));
});
