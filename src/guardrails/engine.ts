import type { GuardrailDecision, GuardrailFinding, GuardrailReport, ProtectedZonePolicy, RiskLevel, TaskType } from "../core/types.js";
import { defaultProtectedZonePolicy } from "../project/architecture.js";

const TASK_BUDGETS: Record<TaskType, { maxFiles: number; orange: GuardrailDecision; red: GuardrailDecision }> = {
  visual: { maxFiles: 12, orange: "block", red: "block" },
  feature: { maxFiles: 30, orange: "warn", red: "block" },
  architecture: { maxFiles: 50, orange: "warn", red: "block" },
  maintenance: { maxFiles: 20, orange: "warn", red: "block" }
};

const RANK: Record<GuardrailDecision, number> = { pass: 0, warn: 1, block: 2 };

function normalize(value: string): string {
  return value.replaceAll("\\", "/").replace(/^\.\//, "");
}

function patternMatches(pattern: string, filePath: string): boolean {
  const p = normalize(pattern);
  const f = normalize(filePath);
  if (p === "**/.env*") return f.split("/").some((part) => part.startsWith(".env"));
  const segmentMatch = /^\*\*\/([^*]+)\/\*\*$/.exec(p);
  if (segmentMatch?.[1]) {
    const segment = segmentMatch[1];
    return f === segment || f.startsWith(`${segment}/`) || f.includes(`/${segment}/`);
  }
  return f === p;
}

export function classifyPath(filePath: string, policy: ProtectedZonePolicy = defaultProtectedZonePolicy()): { risk: RiskLevel; reason: string; matchedPattern?: string } {
  let selected: { risk: RiskLevel; reason: string; matchedPattern?: string } = { risk: policy.defaultRisk, reason: "Default project risk" };
  let hasExplicitMatch = false;
  const riskRank: Record<RiskLevel, number> = { green: 0, yellow: 1, orange: 2, red: 3 };
  for (const zone of policy.zones) {
    if (!patternMatches(zone.pattern, filePath)) continue;
    if (!hasExplicitMatch || riskRank[zone.risk] >= riskRank[selected.risk]) {
      selected = { risk: zone.risk, reason: zone.reason, matchedPattern: zone.pattern };
      hasExplicitMatch = true;
    }
  }
  return selected;
}

function decisionForRisk(taskType: TaskType, risk: RiskLevel): GuardrailDecision {
  const budget = TASK_BUDGETS[taskType];
  if (risk === "red") return budget.red;
  if (risk === "orange") return budget.orange;
  if (taskType === "visual" && risk === "yellow") return "warn";
  return "pass";
}

function maxDecision(...values: GuardrailDecision[]): GuardrailDecision {
  return values.reduce((current, next) => RANK[next] > RANK[current] ? next : current, "pass");
}

export function evaluateGuardrails(paths: string[], taskType: TaskType, policy: ProtectedZonePolicy = defaultProtectedZonePolicy()): GuardrailReport {
  const budget = TASK_BUDGETS[taskType];
  const findings: GuardrailFinding[] = paths.map((filePath) => {
    const classified = classifyPath(filePath, policy);
    const finding: GuardrailFinding = {
      path: normalize(filePath),
      risk: classified.risk,
      decision: decisionForRisk(taskType, classified.risk),
      reason: classified.reason
    };
    if (classified.matchedPattern) finding.matchedPattern = classified.matchedPattern;
    return finding;
  });

  const blastRadius: GuardrailDecision = paths.length > budget.maxFiles ? "block" : paths.length > Math.floor(budget.maxFiles * 0.75) ? "warn" : "pass";
  const overall = maxDecision(blastRadius, ...findings.map((finding) => finding.decision));
  return { taskType, maxFiles: budget.maxFiles, proposedFiles: paths.length, blastRadius, overall, findings };
}

export function formatGuardrailReport(report: GuardrailReport): string {
  const lines = [
    "Dream Guardrail Report",
    "",
    `Task type:      ${report.taskType}`,
    `Proposed files: ${report.proposedFiles}/${report.maxFiles}`,
    `Blast radius:   ${report.blastRadius.toUpperCase()}`,
    `Decision:       ${report.overall.toUpperCase()}`,
    "",
    "Files:"
  ];
  for (const finding of report.findings) {
    lines.push(`  ${finding.decision.toUpperCase().padEnd(5)} ${finding.risk.toUpperCase().padEnd(6)} ${finding.path}`);
    lines.push(`        ${finding.reason}${finding.matchedPattern ? ` (${finding.matchedPattern})` : ""}`);
  }
  if (report.findings.length === 0) lines.push("  (no files supplied)");
  return lines.join("\n");
}
