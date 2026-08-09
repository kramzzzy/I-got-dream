import path from "node:path";
import { exists, isDirectory, listDirectory, readUtf8 } from "../filesystem/read-only.js";
import type { PackageSummary, ProjectInspection, ProjectLayout } from "../core/types.js";

const ROOT_MARKERS = ["package.json", ".git", "pnpm-workspace.yaml", "turbo.json", "nx.json"];
const CONFIG_CANDIDATES = ["package.json", "tsconfig.json", "next.config.js", "next.config.mjs", "next.config.ts", "vite.config.js", "vite.config.ts", "tailwind.config.js", "tailwind.config.ts", "eslint.config.js", "eslint.config.mjs", "eslint.config.ts", "pnpm-workspace.yaml", "turbo.json", "nx.json"];
const IGNORED_TOP_LEVEL = new Set(["node_modules", "dist", "build", ".next", ".git", ".dream"]);

interface PackageJson {
  name?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
}

export async function findProjectRoot(start = process.cwd()): Promise<string> {
  let current = path.resolve(start);
  while (true) {
    for (const marker of ROOT_MARKERS) if (await exists(path.join(current, marker))) return current;
    const parent = path.dirname(current);
    if (parent === current) return path.resolve(start);
    current = parent;
  }
}

async function readPackageSummary(root: string): Promise<PackageSummary | null> {
  const file = path.join(root, "package.json");
  if (!(await exists(file))) return null;
  const parsed = JSON.parse(await readUtf8(file)) as PackageJson;
  const result: PackageSummary = {
    dependencies: Object.keys(parsed.dependencies ?? {}).sort(),
    devDependencies: Object.keys(parsed.devDependencies ?? {}).sort(),
    scripts: Object.keys(parsed.scripts ?? {}).sort()
  };
  if (parsed.name !== undefined) result.name = parsed.name;
  if (parsed.version !== undefined) result.version = parsed.version;
  return result;
}

function allPackages(...pkgs: Array<PackageSummary | null>): Set<string> {
  const result = new Set<string>();
  for (const pkg of pkgs) for (const item of [...(pkg?.dependencies ?? []), ...(pkg?.devDependencies ?? [])]) result.add(item);
  return result;
}

function frameworkNames(packages: Set<string>): string[] {
  const checks: Array<[string, string]> = [["next", "Next.js"], ["react", "React"], ["vite", "Vite"], ["vue", "Vue"], ["nuxt", "Nuxt"], ["@angular/core", "Angular"], ["svelte", "Svelte"], ["@nestjs/core", "NestJS"], ["express", "Express"], ["fastify", "Fastify"]];
  return checks.filter(([id]) => packages.has(id)).map(([, label]) => label);
}

async function packageManager(root: string): Promise<string> {
  if (await exists(path.join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (await exists(path.join(root, "yarn.lock"))) return "yarn";
  if (await exists(path.join(root, "bun.lockb")) || await exists(path.join(root, "bun.lock"))) return "bun";
  if (await exists(path.join(root, "package-lock.json"))) return "npm";
  return "unknown";
}

async function layout(root: string): Promise<{ layout: ProjectLayout; frontendPath?: string; backendPath?: string }> {
  const frontend = path.join(root, "frontend");
  const backend = path.join(root, "backend");
  if ((await isDirectory(path.join(root, "apps"))) && (await isDirectory(path.join(root, "packages")))) return { layout: "monorepo" };
  if ((await isDirectory(frontend)) && (await isDirectory(backend))) return { layout: "separated", frontendPath: frontend, backendPath: backend };
  if (await exists(path.join(root, "package.json"))) return { layout: "unified" };
  return { layout: "unknown" };
}

async function topLevelDirectories(root: string): Promise<string[]> {
  const entries = await listDirectory(root);
  const directories: string[] = [];
  for (const entry of entries.sort()) {
    if (IGNORED_TOP_LEVEL.has(entry)) continue;
    if (await isDirectory(path.join(root, entry))) directories.push(entry);
  }
  return directories;
}

export async function inspectProject(start = process.cwd()): Promise<ProjectInspection> {
  const root = await findProjectRoot(start);
  const layoutInfo = await layout(root);
  const rootPkg = await readPackageSummary(root);
  const frontendPkg = layoutInfo.frontendPath ? await readPackageSummary(layoutInfo.frontendPath) : null;
  const backendPkg = layoutInfo.backendPath ? await readPackageSummary(layoutInfo.backendPath) : null;
  const packages = allPackages(rootPkg, frontendPkg, backendPkg);
  const configFiles: string[] = [];
  for (const candidate of CONFIG_CANDIDATES) if (await exists(path.join(root, candidate))) configFiles.push(candidate);

  const languages: string[] = [];
  if (await exists(path.join(root, "tsconfig.json")) || packages.has("typescript")) languages.push("TypeScript");
  if (rootPkg || frontendPkg || backendPkg) languages.push("JavaScript/Node.js");

  const result: ProjectInspection = {
    root,
    layout: layoutInfo.layout,
    frameworks: frameworkNames(packages),
    languages,
    packageManager: await packageManager(root),
    hasGit: await exists(path.join(root, ".git")),
    hasTailwind: packages.has("tailwindcss") || configFiles.some((f) => f.startsWith("tailwind.config")),
    configFiles,
    topLevelDirectories: await topLevelDirectories(root),
    package: rootPkg,
    zeroWriteGuarantee: true,
    inspectedAt: new Date().toISOString()
  };
  if (layoutInfo.frontendPath) result.frontendPath = layoutInfo.frontendPath;
  if (layoutInfo.backendPath) result.backendPath = layoutInfo.backendPath;
  return result;
}
