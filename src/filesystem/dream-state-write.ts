import { mkdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { exists, readUtf8 } from "./read-only.js";

function assertInsideDream(root: string, relativePath: string): string {
  const dreamRoot = path.resolve(root, ".dream");
  const target = path.resolve(dreamRoot, relativePath);
  if (target !== dreamRoot && !target.startsWith(`${dreamRoot}${path.sep}`)) throw new Error(`Unsafe Dream state path: ${relativePath}`);
  return target;
}

export async function createDreamStateFile(root: string, relativePath: string, content: string): Promise<void> {
  const target = assertInsideDream(root, relativePath);
  if (await exists(target)) throw new Error(`Dream state file already exists: ${relativePath}`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, { encoding: "utf8", flag: "wx" });
}

export async function replaceDreamStateFile(root: string, relativePath: string, content: string): Promise<void> {
  const target = assertInsideDream(root, relativePath);
  if (!(await exists(target))) throw new Error(`Dream state file does not exist: ${relativePath}`);
  const previous = await readUtf8(target);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const historyTarget = assertInsideDream(root, path.join("history", stamp, relativePath));
  await mkdir(path.dirname(historyTarget), { recursive: true });
  await writeFile(historyTarget, previous, { encoding: "utf8", flag: "wx" });

  const tempTarget = `${target}.tmp-${randomUUID()}`;
  await writeFile(tempTarget, content, { encoding: "utf8", flag: "wx" });
  await rename(tempTarget, target);
}
