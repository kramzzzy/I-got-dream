import assert from "node:assert/strict";
import test from "node:test";
import { classifyPath, evaluateGuardrails } from "../src/guardrails/engine.js";

test("classifies visual component paths as green", () => {
  const result = classifyPath("src/components/button.tsx");
  assert.equal(result.risk, "green");
});

test("classifies authentication paths as red", () => {
  const result = classifyPath("src/auth/session.ts");
  assert.equal(result.risk, "red");
});

test("blocks red paths for visual tasks", () => {
  const report = evaluateGuardrails(["src/components/button.tsx", "src/auth/session.ts"], "visual");
  assert.equal(report.overall, "block");
  assert.equal(report.findings[1]?.decision, "block");
});

test("blocks unexpectedly large visual diffs", () => {
  const paths = Array.from({ length: 13 }, (_, index) => `src/components/item-${index}.tsx`);
  const report = evaluateGuardrails(paths, "visual");
  assert.equal(report.blastRadius, "block");
  assert.equal(report.overall, "block");
});

test("warns on orange paths for feature work", () => {
  const report = evaluateGuardrails(["prisma/schema.prisma"], "feature");
  assert.equal(report.overall, "warn");
});
