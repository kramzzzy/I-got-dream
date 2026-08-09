#!/usr/bin/env node
import { audit, doctor, formatInspection, initDryRun, recall } from "./cli/commands.js";
import { inspectProject } from "./project/detector.js";

const VERSION = "0.1.0-alpha.1";

function help(): string {
  return `I Got Dream ${VERSION}\n\nUsage:\n  dream <command> [options]\n\nCommands:\n  inspect [--json]    Inspect a project without writing files\n  doctor              Check local Dream prerequisites\n  init --dry-run      Preview Dream initialization with zero writes\n  audit               Run foundation-level read-only checks\n  recall              Show persistent Dream project state when available\n\nOptions:\n  --help, -h           Show help\n  --version, -v        Show version\n\nPrinciple: inspect before assuming.`;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) return void console.log(help());
  if (args.includes("--version") || args.includes("-v")) return void console.log(VERSION);
  const [command] = args;
  if (command === "inspect") {
    const result = await inspectProject();
    console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : formatInspection(result));
  } else if (command === "doctor") console.log(await doctor());
  else if (command === "audit") console.log(await audit());
  else if (command === "recall") console.log(await recall());
  else if (command === "init") {
    if (!args.includes("--dry-run")) {
      console.error("Alpha 0.1 safety lock: `dream init` requires --dry-run and will not write project files yet.");
      process.exitCode = 2;
    } else console.log(await initDryRun());
  } else {
    console.error(`Unknown command: ${command ?? ""}\n\n${help()}`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error("Dream failed safely:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
