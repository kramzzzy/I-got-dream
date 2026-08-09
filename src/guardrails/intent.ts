import path from "node:path";
import { randomUUID } from "node:crypto";
import type { IntentLockState, TaskType } from "../core/types.js";
import { exists, readUtf8 } from "../filesystem/read-only.js";
import { replaceDreamStateFile } from "../filesystem/dream-state-write.js";

function pretty(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export async function loadIntentLock(root: string): Promise<IntentLockState | null> {
  const target = path.join(root, ".dream", "safety", "intent-lock.json");
  if (!(await exists(target))) return null;
  return JSON.parse(await readUtf8(target)) as IntentLockState;
}

export async function startIntentLock(root: string, type: TaskType, description: string): Promise<IntentLockState> {
  const current = await loadIntentLock(root);
  if (!current) throw new Error("Dream is not initialized. Run `dream init` first.");
  if (current.status === "locked" && current.activeTask) throw new Error(`A Dream task is already active: ${current.activeTask.description}`);
  const now = new Date().toISOString();
  const next: IntentLockState = {
    schemaVersion: 1,
    updatedAt: now,
    status: "locked",
    activeTask: { id: randomUUID(), type, description, createdAt: now },
    allowed: [],
    denied: ["red"]
  };
  await replaceDreamStateFile(root, path.join("safety", "intent-lock.json"), pretty(next));
  return next;
}

export async function clearIntentLock(root: string): Promise<IntentLockState> {
  const current = await loadIntentLock(root);
  if (!current) throw new Error("Dream is not initialized. Run `dream init` first.");
  const next: IntentLockState = {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    status: "unlocked",
    activeTask: null,
    allowed: [],
    denied: []
  };
  await replaceDreamStateFile(root, path.join("safety", "intent-lock.json"), pretty(next));
  return next;
}

export function resolveTaskType(explicit: TaskType | undefined, lock: IntentLockState | null): TaskType | null {
  const active = lock?.status === "locked" ? lock.activeTask?.type ?? null : null;
  if (explicit && active && explicit !== active) throw new Error(`Intent drift: active task is ${active}, but guard requested ${explicit}.`);
  return explicit ?? active;
}
