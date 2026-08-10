import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const projectRoot = process.cwd();
const releaseDir = path.join(projectRoot, "release");
if (!fs.existsSync(releaseDir)) fs.mkdirSync(releaseDir, { recursive: true });

const pkg = JSON.parse(await fs.promises.readFile(path.join(projectRoot, "package.json"), "utf8"));
const expected = `i-got-dream-${pkg.version}.tgz`;
const tarballPath = path.join(releaseDir, expected);
if (fs.existsSync(tarballPath)) fs.rmSync(tarballPath);

execSync("npm pack", { stdio: "inherit", cwd: projectRoot });
const rootTarball = path.join(projectRoot, expected);
if (!fs.existsSync(rootTarball)) throw new Error(`Expected tarball not found: ${rootTarball}`);

if (fs.existsSync(tarballPath)) fs.rmSync(tarballPath);
fs.renameSync(rootTarball, tarballPath);
console.log(`Release artifact ready: ${tarballPath}`);
