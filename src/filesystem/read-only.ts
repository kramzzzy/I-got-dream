import { access, readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

export async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

export async function isDirectory(target: string): Promise<boolean> {
  try {
    return (await stat(target)).isDirectory();
  } catch {
    return false;
  }
}

export async function readUtf8(target: string): Promise<string> {
  return readFile(target, "utf8");
}

export async function listDirectory(target: string): Promise<string[]> {
  try {
    return await readdir(target);
  } catch {
    return [];
  }
}

export function child(root: string, ...parts: string[]): string {
  return path.join(root, ...parts);
}
