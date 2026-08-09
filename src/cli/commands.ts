import { spawnSync } from "node:child_process";
import path from "node:path";
import { exists, readUtf8 } from "../filesystem/read-only.js";
import type { DoctorCheck, ProjectInspection } from "../core/types.js";
import { findProjectRoot, inspectProject } from "../project/detector.js";
import { createWorkspaceFiles, initializeDreamProject, loadArchitecture, loadProjectState } from "../memory/workspace.js";

const mark = (status: DoctorCheck["status"]) => status === "pass" ? "✓" : status === "warn" ? "!" : "✕";

export function formatInspection(info: ProjectInspection): string {
  const lines = ["Dream Project Inspection", "", `Root:            ${info.root}`, `Layout:          ${info.layout}`, `Frameworks:      ${info.frameworks.join(", ") || "Not detected"}`, `Languages:       ${info.languages.join(", ") || "Not detected"}`, `Package manager: ${info.packageManager}`, `Git:             ${info.hasGit ? "detected" : "not detected"}`, `Tailwind:        ${info.hasTailwind ? "detected" : "not detected"}`];
  if (info.frontendPath) lines.push(`Frontend:        ${info.frontendPath}`);
  if (info.backendPath) lines.push(`Backend:         ${info.backendPath}`);
  lines.push("", "Top-level areas:");
  if (info.topLevelDirectories.length === 0) lines.push("  (none detected)");
  else for (const directory of info.topLevelDirectories) lines.push(`  - ${directory}`);
  lines.push("", "Relevant config:");
  if (info.configFiles.length === 0) lines.push("  (none detected)");
  else for (const file of info.configFiles) lines.push(`  - ${file}`);
  lines.push("", "✓ Inspection is read-only");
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
    const initialized = await exists(path.join(p.root, ".dream"));
    checks.push({ name: "Project", status: "pass", detail: p.root });
    checks.push({ name: "Framework", status: p.frameworks.length ? "pass" : "warn", detail: p.frameworks.join(", ") || "not detected" });
    checks.push({ name: "Dream state", status: initialized ? "pass" : "warn", detail: initialized ? "initialized" : "not initialized" });
  } catch (error) {
    checks.push({ name: "Project", status: "fail", detail: error instanceof Error ? error.message : "inspection failed" });
  }
  return ["Dream Doctor", "", ...checks.map((c) => `${mark(c.status)} ${c.name}: ${c.detail}`)].join("\n");
}

export async function initDryRun(): Promise<string> {
  const info = await inspectProject();
  const files = await createWorkspaceFiles(info);
  return ["Dream Init — Dry Run", "", `Project: ${info.root}`, "", "Planned files:", ...files.map((file) => `  CREATE ${path.join(info.root, file.path)}`), "", "No files were modified."].join("\n");
}

export async function init(): Promise<string> {
  const info = await inspectProject();
  const result = await initializeDreamProject(info);
  if (result.status === "exists") {
    return ["Dream Init", "", `Project: ${info.root}`, "", "Dream is already initialized.", "No existing .dream files were modified."].join("\n");
  }
  return ["Dream Init", "", `Project: ${info.root}`, `Created: ${result.files.length} files`, "", ...result.files.map((file) => `  ✓ ${file}`), "", "Persistent Dream project memory is now active."].join("\n");
}

export async function status(): Promise<string> {
  const live = await inspectProject();
  const stored = await loadProjectState(live.root);
  if (!stored) return ["Dream Status", "", "Not initialized.", "Run `dream init --dry-run` first, then `dream init`."].join("\n");
  const drift: string[] = [];
  if (stored.inspection.layout !== live.layout) drift.push(`layout: ${stored.inspection.layout} → ${live.layout}`);
  if (stored.inspection.packageManager !== live.packageManager) drift.push(`package manager: ${stored.inspection.packageManager} → ${live.packageManager}`);
  const oldFrameworks = stored.inspection.frameworks.join("|");
  const newFrameworks = live.frameworks.join("|");
  if (oldFrameworks !== newFrameworks) drift.push(`frameworks: ${stored.inspection.frameworks.join(", ") || "none"} → ${live.frameworks.join(", ") || "none"}`);
  return ["Dream Status", "", `Project: ${stored.name}`, "Dream state: initialized", `Stored: ${stored.updatedAt}`, `Live inspection: ${live.inspectedAt}`, "", drift.length ? "Detected architecture drift:" : "No high-level architecture drift detected.", ...drift.map((item) => `  ! ${item}`), "", "Note: status does not modify stored truth."].join("\n");
}

export async function audit(): Promise<string> {
  const p = await inspectProject();
  const findings: string[] = [];
  if (!p.hasGit) findings.push("WARN Git repository not detected; recovery checkpoints will be limited.");
  if (p.packageManager === "unknown") findings.push("WARN Package manager lockfile not detected.");
  if (p.frameworks.length === 0) findings.push("INFO Framework not detected yet.");
  const state = await loadProjectState(p.root);
  if (!state) findings.push("WARN Dream persistent project state is not initialized.");
  return ["Dream Audit — Foundation", "", `Project truth:     ${p.root ? "PASS" : "FAIL"}`, `Layout detection:  ${p.layout !== "unknown" ? "PASS" : "WARN"}`, `Persistent state:  ${state ? "PASS" : "WARN"}`, "Inspection safety: PASS", "", ...(findings.length ? findings : ["No foundation-level issues detected."])].join("\n");
}

export async function recall(json = false): Promise<string> {
  const root = await findProjectRoot();
  const state = await loadProjectState(root);
  if (!state) return ["Dream Recall", "", "No persistent Dream project state exists yet.", "Run `dream init --dry-run` to preview initialization, then `dream init`."].join("\n");
  const architecture = await loadArchitecture(root);
  const progressPath = path.join(root, ".dream", "state", "progress.json");
  const decisionsPath = path.join(root, ".dream", "state", "decisions.json");
  const progress = await exists(progressPath) ? JSON.parse(await readUtf8(progressPath)) : null;
  const decisions = await exists(decisionsPath) ? JSON.parse(await readUtf8(decisionsPath)) : null;
  const capsule = {
    project: { id: state.projectId, name: state.name, root: state.root, layout: state.inspection.layout, frameworks: state.inspection.frameworks },
    architecture,
    progress,
    decisions,
    truthPolicy: "Conversation and agent output are evidence; confirmed project state is authoritative."
  };
  if (json) return JSON.stringify(capsule, null, 2);
  return ["Dream Recall — Context Capsule", "", `Project: ${state.name}`, `Layout: ${state.inspection.layout}`, `Frameworks: ${state.inspection.frameworks.join(", ") || "not confirmed"}`, `Architecture areas: ${architecture?.areas.length ?? 0}`, `Architecture unknowns: ${architecture?.unknowns.length ?? 0}`, `Decisions recorded: ${Array.isArray(decisions?.decisions) ? decisions.decisions.length : 0}`, `Current phase: ${progress?.phase ?? "unknown"}`, "", "Truth policy: confirmed project state outranks conversation inference."].join("\n");
}
