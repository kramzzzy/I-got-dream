export type ProjectLayout = "unified" | "separated" | "monorepo" | "unknown";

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
  package: PackageSummary | null;
  zeroWriteGuarantee: true;
  inspectedAt: string;
}

export interface DoctorCheck {
  name: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}
