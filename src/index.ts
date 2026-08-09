#!/usr/bin/env node
import { audit, doctor, formatInspection, init, initDryRun, recall, status } from "./cli/commands.js";
import { inspectProject } from "./project/detector.js";
import { DREAM_VERSION } from "./memory/workspace.js";

function help(): string {
  return `I Got Dream ${DREAM_VERSION}\n\nUsage:\n  dream <command> [options]\n\nCommands:\n  inspect [--json]    Inspect a project without writing files\n  doctor              Check local Dream prerequisites and state\n  init --dry-run      Preview persistent Dream workspace creation\n  init                Create .dream state without overwriting existing state\n  status              Compare stored high-level truth with current project\n  audit               Run foundation-level checks\n  recall [--json]     Build a compact persistent context capsule\n\nOptions:\n  --help, -h           Show help\n  --version, -v        Show version\n\nPrinciple: inspect before assuming.`;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) return void console.log(help());
  if (args.includes("--version") || args.includes("-v")) return void console.log(DREAM_VERSION);
  const [command] = args;
  if (command === "inspect") {
    const result = await inspectProject();
    console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : formatInspection(result));
  } else if (command === "doctor") console.log(await doctor());
  else if (command === "audit") console.log(await audit());
  else if (command === "status") console.log(await status());
  else if (command === "recall") console.log(await recall(args.includes("--json")));
  else if (command === "init") console.log(args.includes("--dry-run") ? await initDryRun() : await init());
  else {
    console.error(`Unknown command: ${command ?? ""}\n\n${help()}`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error("Dream failed safely:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
