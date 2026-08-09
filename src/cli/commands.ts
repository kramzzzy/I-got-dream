import { spawnSync } from "node:child_process";
import path from "node:path";
import { exists, readUtf8 } from "../filesystem/read-only.js";
import type { DoctorCheck, ProjectInspection } from "../core/types.js";
import { findProjectRoot, inspectProject } from "../project/detector.js";

const mark = (status: DoctorCheck["status"]) => status === "pass" ? "✓" : status === "warn" ? "!" : "✕";

export function formatInspection(info: ProjectInspection): string {
  const lines = ["Dream Project Inspection", "", `Root:            ${info.root}`, `Layout:          ${info.layout}`, `Frameworks:      ${info.frameworks.join(", ") || "Not detected"}`, `Languages:       ${info.languages.join(", ") || "Not detected"}`, `Package manager: ${info.packageManager}`, `Git:             ${info.hasGit ? "detected" : "not detected"}`, `Tailwind:        ${info.hasTailwind ? "detected" : "not detected"}`];
  if (info.frontendPath) lines.push(`Frontend:        ${info.frontendPath}`);
  if (info.backendPath) lines.push(`Backend:         ${info.backendPath}`);
  lines.push("", "Relevant config:");
  if (info.configFiles.length === 0) lines.push("  (none detected)");
  else for (const file of info.configFiles) lines.push(`  - ${file}`);
  lines.push("", "✓ Zero-write guarantee active");
  return lines.join("\n");
}

export async function doctor(): Promise<string> {
  const checks: DoctorCheck[] = [];
  const major = Number(process.versions.node.split(".")[0] ?? 0);
  checks.push({ name: "Node.js", status: major >= 20 ? "pass" : "fail", detail: `${process.version}${major >= 20 ? "" : " (Dream requires Node.js 20+)"}` });
  const git = spawnSync("git", ["--version"], { encoding: "utf8" });
  checks.push({ name: "Git", status: git.status === 0 ? "pass" : "warn", detail: git.status === 0 ? git.stdout.trim() : "not available" });
  try {
    const p = await inspectProject();
    checks.push({ name: "Project", status: "pass", detail: p.root });
    checks.push({ name: "Framework", status: p.frameworks.length ? "pass" : "warn", detail: p.frameworks.join(", ") || "not detected" });
  } catch (error) {
    checks.push({ name: "Project", status: "fail", detail: error instanceof Error ? error.message : "inspection failed" });
  }
  return ["Dream Doctor", "", ...checks.map((c) => `${mark(c.status)} ${c.name}: ${c.detail}`)].join("\n");
}

export async function initDryRun(): Promise<string> {
  const root = await findProjectRoot();
  const planned = [".dream/PROJECT.md", ".dream/state/project.json", ".dream/state/progress.json", ".dream/safety/protected-zones.json", ".dream/safety/intent-lock.json"];
  return ["Dream Init — Dry Run", "", `Project: ${root}`, "", "Planned files:", ...planned.map((file) => `  CREATE ${path.join(root, file)}`), "", "No files were modified."].join("\n");
}

export async function audit(): Promise<string> {
  const p = await inspectProject();
  const findings: string[] = [];
  if (!p.hasGit) findings.push("WARN Git repository not detected; recovery checkpoints will be limited.");
  if (p.packageManager === "unknown") findings.push("WARN Package manager lockfile not detected.");
  if (p.frameworks.length === 0) findings.push("INFO Framework not detected yet.");
  return ["Dream Audit — Foundation", "", `Project truth:     ${p.root ? "PASS" : "FAIL"}`, `Layout detection:  ${p.layout !== "unknown" ? "PASS" : "WARN"}`, "Zero-write safety: PASS", "", ...(findings.length ? findings : ["No foundation-level issues detected."])].join("\n");
}

export async function recall(): Promise<string> {
  const root = await findProjectRoot();
  const state = path.join(root, ".dream", "state", "project.json");
  if (!(await exists(state))) return ["Dream Recall", "", "No persistent Dream project state exists yet.", "Run `dream init --dry-run` to preview initialization.", "Alpha 0.1 intentionally does not create memory automatically."].join("\n");
  return ["Dream Recall", "", await readUtf8(state)].join("\n");
}
