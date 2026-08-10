import path from "node:path";
import { randomUUID } from "node:crypto";
import type { ArchitectureSnapshot, DreamProjectState, ProjectInspection } from "../core/types.js";
import { exists, readUtf8 } from "../filesystem/read-only.js";
import { initializeWorkspace, type InitializeResult, type WorkspaceFile } from "../filesystem/safe-write.js";
import { buildArchitectureSnapshot, defaultProtectedZonePolicy } from "../project/architecture.js";

export const DREAM_VERSION = "0.1.0-alpha.12";

function pretty(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function projectName(info: ProjectInspection): string {
  return info.package?.name || path.basename(info.root);
}

export async function createWorkspaceFiles(info: ProjectInspection): Promise<WorkspaceFile[]> {
  const now = new Date().toISOString();
  const architecture = await buildArchitectureSnapshot(info);
  const state: DreamProjectState = {
    schemaVersion: 1,
    dreamVersion: DREAM_VERSION,
    projectId: randomUUID(),
    createdAt: now,
    updatedAt: now,
    root: info.root,
    name: projectName(info),
    inspection: info
  };

  const projectDoc = `# ${state.name}\n\nDream initialized this project as a persistent local-first workspace.\n\n## Current understanding\n- Layout: ${info.layout}\n- Frameworks: ${info.frameworks.join(", ") || "not confirmed"}\n- Package manager: ${info.packageManager}\n\n## Truth rule\nConversation history and agent suggestions are evidence. Confirmed project state is authoritative.\n`;

  return [
    { path: ".dream/manifest.json", content: pretty({ schemaVersion: 1, dreamVersion: DREAM_VERSION, projectId: state.projectId, createdAt: now }) },
    { path: ".dream/PROJECT.md", content: projectDoc },
    { path: ".dream/state/project.json", content: pretty(state) },
    { path: ".dream/state/progress.json", content: pretty({ schemaVersion: 1, updatedAt: now, phase: "initialized", currentTask: null, completed: [] }) },
    { path: ".dream/state/decisions.json", content: pretty({ schemaVersion: 1, updatedAt: now, decisions: [] }) },
    { path: ".dream/architecture/system.json", content: pretty(architecture) },
    { path: ".dream/architecture/relationships.json", content: pretty({ schemaVersion: 1, updatedAt: now, relationships: architecture.relationships, status: "evidence_required" }) },
    { path: ".dream/architecture/invariants.json", content: pretty({ schemaVersion: 1, updatedAt: now, invariants: [] }) },
    { path: ".dream/safety/protected-zones.json", content: pretty(defaultProtectedZonePolicy()) },
    { path: ".dream/safety/intent-lock.json", content: pretty({ schemaVersion: 1, updatedAt: now, activeTask: null, allowed: [], denied: [], status: "unlocked" }) },
    { path: ".dream/memory/session-summary.json", content: pretty({ schemaVersion: 1, updatedAt: now, summary: "Dream initialized. No project conversation has been summarized yet.", evidence: [] }) },
    { path: ".dream/metrics/token-usage.json", content: pretty({ schemaVersion: 1, updatedAt: now, records: [] }) }
  ];
}

export async function initializeDreamProject(info: ProjectInspection): Promise<InitializeResult> {
  return initializeWorkspace(info.root, await createWorkspaceFiles(info));
}

export async function loadProjectState(root: string): Promise<DreamProjectState | null> {
  const statePath = path.join(root, ".dream", "state", "project.json");
  if (!(await exists(statePath))) return null;
  return JSON.parse(await readUtf8(statePath)) as DreamProjectState;
}

export async function loadArchitecture(root: string): Promise<ArchitectureSnapshot | null> {
  const architecturePath = path.join(root, ".dream", "architecture", "system.json");
  if (!(await exists(architecturePath))) return null;
  return JSON.parse(await readUtf8(architecturePath)) as ArchitectureSnapshot;
}
