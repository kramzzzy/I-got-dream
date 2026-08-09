export type ProjectLayout = "unified" | "separated" | "monorepo" | "unknown";
export type RiskLevel = "green" | "yellow" | "orange" | "red";

export interface PackageSummary {
  name?: string;
  version?: string;
  dependencies: string[];
  devDependencies: string[];
  scripts: string[];
}

export interface ProjectInspection {
  root: string;
  layout: ProjectLayout;
  frontendPath?: string;
  backendPath?: string;
  frameworks: string[];
  languages: string[];
  packageManager: string;
  hasGit: boolean;
  hasTailwind: boolean;
  configFiles: string[];
  topLevelDirectories: string[];
  package: PackageSummary | null;
  zeroWriteGuarantee: true;
  inspectedAt: string;
}

export interface DoctorCheck {
  name: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface ArchitectureArea {
  name: string;
  path: string;
  kind: "frontend" | "backend" | "shared" | "application" | "package" | "unknown";
  confidence: "confirmed" | "inferred";
}

export interface ArchitectureSnapshot {
  schemaVersion: 1;
  capturedAt: string;
  layout: ProjectLayout;
  frameworks: string[];
  areas: ArchitectureArea[];
  relationships: Array<{ from: string; to: string; type: string; confidence: "confirmed" | "inferred" }>;
  unknowns: string[];
}

export interface ProtectedZonePolicy {
  schemaVersion: 1;
  generatedAt: string;
  defaultRisk: RiskLevel;
  zones: Array<{ pattern: string; risk: RiskLevel; reason: string }>;
}

export interface DreamProjectState {
  schemaVersion: 1;
  dreamVersion: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  root: string;
  name: string;
  inspection: ProjectInspection;
}

export type TaskType = "visual" | "feature" | "architecture" | "maintenance";
export type GuardrailDecision = "pass" | "warn" | "block";

export interface GuardrailFinding {
  path: string;
  risk: RiskLevel;
  decision: GuardrailDecision;
  reason: string;
  matchedPattern?: string;
}

export interface GuardrailReport {
  taskType: TaskType;
  maxFiles: number;
  proposedFiles: number;
  blastRadius: GuardrailDecision;
  overall: GuardrailDecision;
  findings: GuardrailFinding[];
}

export interface IntentLockState {
  schemaVersion: 1;
  updatedAt: string;
  status: "locked" | "unlocked";
  activeTask: null | {
    id: string;
    type: TaskType;
    description: string;
    createdAt: string;
  };
  allowed: string[];
  denied: string[];
}
