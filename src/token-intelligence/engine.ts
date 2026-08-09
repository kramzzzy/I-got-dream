import path from "node:path";
import { randomUUID } from "node:crypto";
import { readdir, stat } from "node:fs/promises";
import type { TaskType } from "../core/types.js";
import { exists, readUtf8 } from "../filesystem/read-only.js";
import { createDreamStateFile, replaceDreamStateFile } from "../filesystem/dream-state-write.js";
import { inspectProject } from "../project/detector.js";
import { buildArchitectureSnapshot } from "../project/architecture.js";
import { loadIntentLock } from "../guardrails/intent.js";

const EXCLUDED_DIRECTORIES = new Set([
  ".git", ".dream", "node_modules", "dist", "build", ".next", ".nuxt", ".output",
  "coverage", ".turbo", ".cache", "vendor", "target", "out"
]);
const EXCLUDED_FILES = new Set(["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb"]);
const TEXT_EXTENSIONS = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".md", ".mdx", ".css", ".scss", ".sass", ".less",
  ".html", ".vue", ".svelte", ".py", ".go", ".rs", ".java", ".kt", ".kts", ".swift", ".sql", ".graphql", ".gql",
  ".yaml", ".yml", ".toml", ".prisma", ".txt", ".sh", ".ps1"
]);
const SPECIAL_TEXT_FILES = new Set(["Dockerfile", "Makefile", ".gitignore", ".env.example"]);
const MAX_TEXT_FILE_BYTES = 512 * 1024;
const MAX_SCANNED_FILES = 20_000;
const TASK_FILE_BUDGET: Record<TaskType, number> = { visual: 6, feature: 12, architecture: 20, maintenance: 8 };

export interface ScannedTextFile { path: string; characters: number; estimatedTokens: number; }
export interface TokenPreAssessment {
  schemaVersion: 1;
  kind: "pre-assessment";
  generatedAt: string;
  taskType: TaskType;
  baseline: { label: "without-dream-naive-full-context"; estimatedTokens: number; characters: number; scannedFiles: number; skippedFiles: number; };
  dream: { label: "with-dream-context-capsule"; estimatedTokens: number; capsuleTokens: number; relevantFileBudget: number; estimatedRelevantFileTokens: number; };
  potential: { savedTokens: number; savingsPercent: number; };
  assumptions: string[];
}
export interface TokenUsageRecord {
  id: string;
  recordedAt: string;
  label: string;
  provider?: string;
  model?: string;
  taskType?: TaskType;
  withoutDreamTokens: number;
  withDreamTokens: number;
  savedTokens: number;
  savingsPercent: number;
  source: "measured-manual";
}
interface TokenUsageStore { schemaVersion: 1; updatedAt: string; records: TokenUsageRecord[]; }
export interface TokenUsageReport {
  kind: "measured" | "no-data";
  records: TokenUsageRecord[];
  averageWithoutDreamTokens: number;
  averageWithDreamTokens: number;
  averageSavedTokens: number;
  averageSavingsPercent: number;
}

export function estimateTokensFromCharacters(characters: number): number {
  if (!Number.isFinite(characters) || characters <= 0) return 0;
  return Math.ceil(characters / 4);
}

function isTextCandidate(name: string): boolean {
  if (EXCLUDED_FILES.has(name)) return false;
  return SPECIAL_TEXT_FILES.has(name) || TEXT_EXTENSIONS.has(path.extname(name).toLowerCase());
}

async function walkTextFiles(root: string): Promise<{ files: ScannedTextFile[]; skippedFiles: number }> {
  const files: ScannedTextFile[] = [];
  let skippedFiles = 0;
  async function walk(current: string): Promise<void> {
    if (files.length >= MAX_SCANNED_FILES) return;
    let entries: any[];
    try { entries = await readdir(current, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      if (files.length >= MAX_SCANNED_FILES) break;
      if (entry.isDirectory()) {
        if (!EXCLUDED_DIRECTORIES.has(entry.name)) await walk(path.join(current, entry.name));
        continue;
      }
      if (!entry.isFile() || !isTextCandidate(entry.name)) continue;
      const absolute = path.join(current, entry.name);
      try {
        const metadata = await stat(absolute);
        if (metadata.size > MAX_TEXT_FILE_BYTES) { skippedFiles += 1; continue; }
        const text = await readUtf8(absolute);
        files.push({ path: path.relative(root, absolute) || entry.name, characters: text.length, estimatedTokens: estimateTokensFromCharacters(text.length) });
      } catch { skippedFiles += 1; }
    }
  }
  await walk(root);
  return { files, skippedFiles };
}

async function contextCapsuleCharacters(root: string): Promise<number> {
  const candidates = [
    ".dream/state/project.json", ".dream/state/progress.json", ".dream/state/decisions.json", ".dream/architecture/system.json",
    ".dream/architecture/relationships.json", ".dream/architecture/invariants.json", ".dream/safety/intent-lock.json", ".dream/memory/session-summary.json"
  ];
  let total = 0;
  let found = 0;
  for (const relative of candidates) {
    const target = path.join(root, relative);
    if (!(await exists(target))) continue;
    total += (await readUtf8(target)).length;
    found += 1;
  }
  if (found > 0) return total;
  const inspection = await inspectProject(root);
  const architecture = await buildArchitectureSnapshot(inspection);
  return JSON.stringify({ inspection, architecture }).length;
}

export async function preAssessTokenSavings(root: string, explicitTaskType?: TaskType): Promise<TokenPreAssessment> {
  const lock = await loadIntentLock(root);
  const taskType = explicitTaskType ?? lock?.activeTask?.type ?? "feature";
  const scan = await walkTextFiles(root);
  const baselineCharacters = scan.files.reduce((sum, file) => sum + file.characters, 0);
  const baselineTokens = scan.files.reduce((sum, file) => sum + file.estimatedTokens, 0);
  const capsuleTokens = estimateTokensFromCharacters(await contextCapsuleCharacters(root));
  const averageFileTokens = scan.files.length ? baselineTokens / scan.files.length : 0;
  const relevantFileBudget = TASK_FILE_BUDGET[taskType];
  const estimatedRelevantFileTokens = Math.round(Math.min(baselineTokens, averageFileTokens * relevantFileBudget));
  const dreamTokens = capsuleTokens + estimatedRelevantFileTokens;
  const savedTokens = baselineTokens - dreamTokens;
  const savingsPercent = baselineTokens > 0 ? (savedTokens / baselineTokens) * 100 : 0;
  return {
    schemaVersion: 1,
    kind: "pre-assessment",
    generatedAt: new Date().toISOString(),
    taskType,
    baseline: { label: "without-dream-naive-full-context", estimatedTokens: baselineTokens, characters: baselineCharacters, scannedFiles: scan.files.length, skippedFiles: scan.skippedFiles },
    dream: { label: "with-dream-context-capsule", estimatedTokens: dreamTokens, capsuleTokens, relevantFileBudget, estimatedRelevantFileTokens },
    potential: { savedTokens, savingsPercent: Number(savingsPercent.toFixed(1)) },
    assumptions: [
      "Token counts are rough pre-assessment estimates using approximately 1 token per 4 UTF-8 characters; provider tokenizers differ.",
      "The without-Dream baseline is a deliberately naive full eligible-text context model, not a claim about Codex, Claude Code, or any provider's actual retrieval system.",
      `The Dream estimate models the persistent context capsule plus up to ${relevantFileBudget} task-relevant average-sized files for a ${taskType} task.`,
      "Dependency, generated-output, lockfile, binary, and files larger than 512 KiB are excluded from the baseline scan.",
      "Measured A/B token usage should replace this estimate as soon as matched tests are available."
    ]
  };
}

function formatNumber(value: number): string { return Math.round(value).toLocaleString("en-US"); }
function bar(value: number, max: number, width = 30): string {
  if (max <= 0 || value <= 0) return "";
  return "█".repeat(Math.max(1, Math.round((value / max) * width)));
}

export function formatPreAssessment(result: TokenPreAssessment): string {
  const max = Math.max(result.baseline.estimatedTokens, result.dream.estimatedTokens, 1);
  const savings = result.potential.savedTokens >= 0 ? `${result.potential.savingsPercent}% potential reduction` : `${Math.abs(result.potential.savingsPercent)}% estimated overhead on this project/task`;
  return [
    "Dream Token Pre-Assessment", "", `Task type: ${result.taskType}`, "",
    `Without Dream* ${bar(result.baseline.estimatedTokens, max)} ${formatNumber(result.baseline.estimatedTokens)} est. tokens`,
    `With Dream*    ${bar(result.dream.estimatedTokens, max)} ${formatNumber(result.dream.estimatedTokens)} est. tokens`, "",
    `Potential: ${formatNumber(result.potential.savedTokens)} tokens | ${savings}`,
    `Scanned: ${result.baseline.scannedFiles} eligible text files (${result.baseline.skippedFiles} skipped)`, "",
    "* PRE-ASSESSMENT ONLY — heuristic, not measured provider usage.",
    "Run matched tests and save real results with `dream tokens record`."
  ].join("\n");
}

function tokenStorePath(root: string): string { return path.join(root, ".dream", "metrics", "token-usage.json"); }
async function loadTokenStore(root: string): Promise<TokenUsageStore> {
  const target = tokenStorePath(root);
  if (!(await exists(target))) return { schemaVersion: 1, updatedAt: new Date().toISOString(), records: [] };
  return JSON.parse(await readUtf8(target)) as TokenUsageStore;
}

export async function recordTokenUsage(root: string, input: {
  withoutDreamTokens: number; withDreamTokens: number; label?: string; provider?: string; model?: string; taskType?: TaskType;
}): Promise<TokenUsageRecord> {
  if (!Number.isFinite(input.withoutDreamTokens) || !Number.isFinite(input.withDreamTokens) || input.withoutDreamTokens <= 0 || input.withDreamTokens < 0) {
    throw new Error("Token measurements must use --without > 0 and --with >= 0.");
  }
  if (!(await exists(path.join(root, ".dream")))) throw new Error("Dream is not initialized. Run `dream init` first.");
  const savedTokens = input.withoutDreamTokens - input.withDreamTokens;
  const savingsPercent = (savedTokens / input.withoutDreamTokens) * 100;
  const record: TokenUsageRecord = {
    id: randomUUID(), recordedAt: new Date().toISOString(), label: input.label?.trim() || `token-test-${new Date().toISOString()}`,
    withoutDreamTokens: Math.round(input.withoutDreamTokens), withDreamTokens: Math.round(input.withDreamTokens), savedTokens: Math.round(savedTokens),
    savingsPercent: Number(savingsPercent.toFixed(1)), source: "measured-manual"
  };
  if (input.provider) record.provider = input.provider;
  if (input.model) record.model = input.model;
  if (input.taskType) record.taskType = input.taskType;
  const store = await loadTokenStore(root);
  store.updatedAt = new Date().toISOString();
  store.records.push(record);
  const relative = path.join("metrics", "token-usage.json");
  const content = `${JSON.stringify(store, null, 2)}\n`;
  if (await exists(tokenStorePath(root))) await replaceDreamStateFile(root, relative, content);
  else await createDreamStateFile(root, relative, content);
  return record;
}

export async function tokenUsageReport(root: string): Promise<TokenUsageReport> {
  const store = await loadTokenStore(root);
  if (store.records.length === 0) return { kind: "no-data", records: [], averageWithoutDreamTokens: 0, averageWithDreamTokens: 0, averageSavedTokens: 0, averageSavingsPercent: 0 };
  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return {
    kind: "measured", records: store.records,
    averageWithoutDreamTokens: Math.round(average(store.records.map((r) => r.withoutDreamTokens))),
    averageWithDreamTokens: Math.round(average(store.records.map((r) => r.withDreamTokens))),
    averageSavedTokens: Math.round(average(store.records.map((r) => r.savedTokens))),
    averageSavingsPercent: Number(average(store.records.map((r) => r.savingsPercent)).toFixed(1))
  };
}

export function formatTokenUsageReport(report: TokenUsageReport): string {
  if (report.kind === "no-data") return ["Dream Token Measurement Report", "", "No measured token A/B tests recorded yet.", "Use `dream tokens record --without <tokens> --with <tokens> --label <name>` after a matched test."].join("\n");
  const max = Math.max(report.averageWithoutDreamTokens, report.averageWithDreamTokens, 1);
  return [
    "Dream Token Measurement Report", "", `Tests:         ${report.records.length}`,
    `Without Dream ${bar(report.averageWithoutDreamTokens, max)} ${formatNumber(report.averageWithoutDreamTokens)} avg. tokens`,
    `With Dream    ${bar(report.averageWithDreamTokens, max)} ${formatNumber(report.averageWithDreamTokens)} avg. tokens`, "",
    `Average saved: ${formatNumber(report.averageSavedTokens)} tokens (${report.averageSavingsPercent}%)`,
    "Source: measured values entered from matched A/B tests."
  ].join("\n");
}
