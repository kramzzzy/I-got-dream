import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { inspectProject } from "../src/project/detector.js";
import { buildArchitectureSnapshot, defaultProtectedZonePolicy } from "../src/project/architecture.js";

async function fixture(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "dream-architecture-"));
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "architecture-fixture", dependencies: { next: "15" } }));
  await mkdir(path.join(root, "src"));
  await mkdir(path.join(root, "components"));
  return root;
}

test("architecture snapshot preserves confirmed areas and explicit unknowns", async () => {
  const root = await fixture();
  const snapshot = await buildArchitectureSnapshot(await inspectProject(root));
  assert.ok(snapshot.areas.some((area) => area.name === "Source" && area.confidence === "confirmed"));
  assert.ok(snapshot.areas.some((area) => area.name === "Components" && area.kind === "frontend"));
  assert.ok(snapshot.unknowns.length >= 3);
});

test("protected zone defaults classify secrets and visual components differently", () => {
  const policy = defaultProtectedZonePolicy();
  assert.ok(policy.zones.some((zone) => zone.pattern === "**/.env*" && zone.risk === "red"));
  assert.ok(policy.zones.some((zone) => zone.pattern === "**/components/**" && zone.risk === "green"));
});
