import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { exists } from "./read-only.js";

export interface WorkspaceFile {
  path: string;
  content: string;
}

export type InitializeResult =
  | { status: "created"; root: string; files: string[] }
  | { status: "exists"; root: string; files: string[] };

function assertRelativeDreamPath(file: string): void {
  const normalized = file.replaceAll("\\", "/");
  if (!normalized.startsWith(".dream/") || normalized.includes("../")) {
    throw new Error(`Unsafe Dream workspace path: ${file}`);
  }
}

export async function initializeWorkspace(projectRoot: string, files: WorkspaceFile[]): Promise<InitializeResult> {
  const dreamRoot = path.join(projectRoot, ".dream");
  if (await exists(dreamRoot)) return { status: "exists", root: dreamRoot, files: [] };

  for (const file of files) assertRelativeDreamPath(file.path);

  const tempRoot = path.join(projectRoot, `.dream-init-${randomUUID()}`);
  const written: string[] = [];
  try {
    await mkdir(tempRoot, { recursive: false });
    for (const file of files) {
      const relative = file.path.replace(/^\.dream[\\/]/, "");
      const target = path.join(tempRoot, relative);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, file.content, { encoding: "utf8", flag: "wx" });
      written.push(file.path);
    }
    if (await exists(dreamRoot)) throw new Error("Dream workspace appeared during initialization; refusing to overwrite it.");
    await rename(tempRoot, dreamRoot);
    return { status: "created", root: dreamRoot, files: written };
  } catch (error) {
    await rm(tempRoot, { recursive: true, force: true });
    throw error;
  }
}
