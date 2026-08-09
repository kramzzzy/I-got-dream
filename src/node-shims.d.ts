declare const process: {
  argv: string[];
  cwd(): string;
  versions: { node: string };
  version: string;
  exitCode?: number;
};

declare module "node:path" {
  const path: any;
  export default path;
}

declare module "node:fs/promises" {
  export const access: any;
  export const readFile: any;
  export const readdir: any;
  export const stat: any;
  export const mkdtemp: any;
  export const mkdir: any;
  export const writeFile: any;
  export const rename: any;
  export const rm: any;
}

declare module "node:child_process" {
  export const spawnSync: any;
}

declare module "node:crypto" {
  export const randomUUID: any;
}

declare module "node:assert/strict" {
  const assert: any;
  export default assert;
}

declare module "node:os" {
  const os: any;
  export default os;
}

declare module "node:test" {
  const test: any;
  export default test;
}
