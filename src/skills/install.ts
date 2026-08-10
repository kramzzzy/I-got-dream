import { access, cp, mkdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import process from "node:process";

const SKILL_NAME = "dream-design";

async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

export async function installDreamDesignSkill(force = false): Promise<number> {
  const projectRoot = (process as any).cwd();
  const skillRoot = path.join(projectRoot, ".agents", "skills");
  const target = path.join(skillRoot, SKILL_NAME);
  const source = fileURLToPath(new URL("../../../skills/dream-design/", import.meta.url));

  if (await exists(target)) {
    if (!force) {
      console.error(`Dream Design already exists at ${target}`);
      console.error("Run `dream skill install --force` to replace it.");
      return 2;
    }
    await rm(target, { recursive: true, force: true });
  }

  await mkdir(skillRoot, { recursive: true });
  await cp(source, target, { recursive: true, errorOnExist: true });
  console.log(`Dream Design skill installed: ${target}`);
  console.log("Your IDE agent can now invoke $dream-design for interface work.");
  return 0;
}

export function dreamDesignSkillPath(): string {
  return path.join((process as any).cwd(), ".agents", "skills", SKILL_NAME);
}
