import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { inspectProject } from "../src/project/detector.js";
import { initializeDreamProject } from "../src/memory/workspace.js";
import { formatPreAssessment, preAssessTokenSavings, recordTokenUsage, tokenUsageReport } from "../src/token-intelligence/engine.js";

async function fixture(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "dream-token-"));
  await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "token-fixture", dependencies: { next: "15" } }));
  await mkdir(path.join(root, "src"));
  await writeFile(path.join(root, "src", "page.tsx"), "export default function Page(){return <main>Hello Dream</main>}\n".repeat(80));
  await writeFile(path.join(root, "src", "feature.ts"), "export const value = 42;\n".repeat(120));
  await initializeDreamProject(await inspectProject(root));
  return root;
}

test("creates a transparent token pre-assessment with an ASCII comparison graph", async () => {
  const root = await fixture();
  const estimate = await preAssessTokenSavings(root, "visual");
  assert.equal(estimate.kind, "pre-assessment");
  assert.equal(estimate.taskType, "visual");
  assert.ok(estimate.baseline.estimatedTokens > 0);
  assert.ok(estimate.dream.capsuleTokens > 0);
  assert.match(formatPreAssessment(estimate), /PRE-ASSESSMENT ONLY/);
  assert.match(formatPreAssessment(estimate), /Without Dream/);
  assert.match(formatPreAssessment(estimate), /With Dream/);
});

test("records measured token A/B data and reports actual averages", async () => {
  const root = await fixture();
  const record = await recordTokenUsage(root, { withoutDreamTokens: 100000, withDreamTokens: 20000, label: "landing-page-1", provider: "test" });
  assert.equal(record.savedTokens, 80000);
  assert.equal(record.savingsPercent, 80);
  const report = await tokenUsageReport(root);
  assert.equal(report.kind, "measured");
  assert.equal(report.records.length, 1);
  assert.equal(report.averageSavingsPercent, 80);
});

test("preserves prior measured metrics through Dream history when adding another record", async () => {
  const root = await fixture();
  await recordTokenUsage(root, { withoutDreamTokens: 1000, withDreamTokens: 500, label: "first" });
  await recordTokenUsage(root, { withoutDreamTokens: 1200, withDreamTokens: 600, label: "second" });
  const report = await tokenUsageReport(root);
  assert.equal(report.records.length, 2);
});
