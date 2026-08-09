import path from "node:path";
import { isDirectory } from "../filesystem/read-only.js";
import type { ArchitectureArea, ArchitectureSnapshot, ProjectInspection, ProtectedZonePolicy } from "../core/types.js";

const AREA_CANDIDATES: Array<{ name: string; path: string; kind: ArchitectureArea["kind"] }> = [
  { name: "Applications", path: "apps", kind: "application" },
  { name: "Shared packages", path: "packages", kind: "package" },
  { name: "Source", path: "src", kind: "shared" },
  { name: "Components", path: "components", kind: "frontend" },
  { name: "Features", path: "features", kind: "shared" },
  { name: "Public assets", path: "public", kind: "frontend" },
  { name: "API", path: "api", kind: "backend" },
  { name: "Services", path: "services", kind: "backend" },
  { name: "Database", path: "database", kind: "backend" },
  { name: "Prisma", path: "prisma", kind: "backend" },
  { name: "Infrastructure", path: "infra", kind: "backend" }
];

async function detectedAreas(info: ProjectInspection): Promise<ArchitectureArea[]> {
  const areas: ArchitectureArea[] = [];
  if (info.frontendPath) areas.push({ name: "Frontend", path: info.frontendPath, kind: "frontend", confidence: "confirmed" });
  if (info.backendPath) areas.push({ name: "Backend", path: info.backendPath, kind: "backend", confidence: "confirmed" });

  for (const candidate of AREA_CANDIDATES) {
    const target = path.join(info.root, candidate.path);
    if (await isDirectory(target)) areas.push({ name: candidate.name, path: target, kind: candidate.kind, confidence: "confirmed" });
  }
  return areas;
}

export async function buildArchitectureSnapshot(info: ProjectInspection): Promise<ArchitectureSnapshot> {
  const areas = await detectedAreas(info);
  const relationships: ArchitectureSnapshot["relationships"] = [];
  if (info.frontendPath && info.backendPath) {
    relationships.push({ from: info.frontendPath, to: info.backendPath, type: "consumes API / service boundary", confidence: "inferred" });
  }
  return {
    schemaVersion: 1,
    capturedAt: new Date().toISOString(),
    layout: info.layout,
    frameworks: info.frameworks,
    areas,
    relationships,
    unknowns: [
      "Business-domain relationships are not confirmed yet.",
      "Authentication and authorization semantics are not confirmed yet.",
      "External integration contracts are not confirmed yet."
    ]
  };
}

export function defaultProtectedZonePolicy(): ProtectedZonePolicy {
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    defaultRisk: "yellow",
    zones: [
      { pattern: "**/.env*", risk: "red", reason: "Secrets and environment configuration" },
      { pattern: "**/auth/**", risk: "red", reason: "Authentication and identity logic" },
      { pattern: "**/permissions/**", risk: "red", reason: "Authorization and permissions" },
      { pattern: "**/migrations/**", risk: "red", reason: "Database schema/data migration" },
      { pattern: "**/prisma/**", risk: "orange", reason: "Database schema and persistence" },
      { pattern: "**/.github/workflows/**", risk: "orange", reason: "CI/CD and deployment automation" },
      { pattern: "**/infra/**", risk: "red", reason: "Infrastructure and deployment" },
      { pattern: "**/components/**", risk: "green", reason: "Visual component layer" },
      { pattern: "**/styles/**", risk: "green", reason: "Presentation layer" }
    ]
  };
}
