#!/usr/bin/env node
import { audit, doctor, formatInspection, init, initDryRun, recall, status } from "./cli/commands.js";
import { inspectProject, findProjectRoot } from "./project/detector.js";
import { DREAM_VERSION } from "./memory/workspace.js";
import { evaluateGuardrails, formatGuardrailReport } from "./guardrails/engine.js";
import { clearIntentLock, loadIntentLock, resolveTaskType, startIntentLock } from "./guardrails/intent.js";
import type { TaskType } from "./core/types.js";
import { formatPreAssessment, formatTokenUsageReport, preAssessTokenSavings, recordTokenUsage, tokenUsageReport } from "./token-intelligence/engine.js";

const VALID_TASK_TYPES: TaskType[] = ["visual", "feature", "architecture", "maintenance"];

function help(): string {
  return `I Got Dream ${DREAM_VERSION}\n\nUsage:\n  dream <command> [options]\n\nCommands:\n  inspect [--json]    Inspect a project without writing files\n  doctor              Check local Dream prerequisites and state\n  init --dry-run      Preview persistent Dream workspace creation\n  init                Create .dream state without overwriting existing state\n  status              Compare stored high-level truth with current project\n  audit               Run foundation-level checks\n  recall [--json]     Build a compact persistent context capsule\n  task start --type <kind> <description>  Lock intent for the current task\n  task show           Show the active intent lock\n  task clear          Clear the active intent lock\n  guard [--type <kind>] <paths...>        Evaluate proposed file paths\n  tokens estimate [--type <kind>] [--json]  Pre-assess possible context-token savings\n  tokens record --without <n> --with <n> [metadata]  Save measured A/B usage\n  tokens report [--json]                    Report measured token savings\n\nOptions:\n  --help, -h           Show help\n  --version, -v        Show version\n\nPrinciple: inspect before assuming.`;
}

function explicitTaskType(args: string[]): TaskType | undefined {
  const index = args.indexOf("--type");
  const value = index >= 0 ? args[index + 1] as TaskType | undefined : undefined;
  return value && VALID_TASK_TYPES.includes(value) ? value : undefined;
}

function remainingValues(args: string[], start: number): string[] {
  return args.slice(start).filter((value, index, all) => value !== "--type" && value !== "--json" && all[index - 1] !== "--type");
}

function optionValue(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

function numericOption(args: string[], name: string): number | undefined {
  const raw = optionValue(args, name);
  if (raw === undefined) return undefined;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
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
  else if (command === "task") {
    const root = await findProjectRoot();
    const action = args[1];
    if (action === "show") {
      const lock = await loadIntentLock(root);
      console.log(lock ? JSON.stringify(lock, null, 2) : "Dream is not initialized.");
    } else if (action === "clear") {
      const lock = await clearIntentLock(root);
      console.log(`Dream task cleared. Intent lock: ${lock.status}.`);
    } else if (action === "start") {
      const type = explicitTaskType(args);
      if (!type) {
        console.error("Usage: dream task start --type <visual|feature|architecture|maintenance> <description>");
        process.exitCode = 2;
      } else {
        const description = remainingValues(args, 2).join(" ").trim();
        if (!description) {
          console.error("Dream task start requires a description.");
          process.exitCode = 2;
        } else {
          const lock = await startIntentLock(root, type, description);
          console.log(`Dream intent locked: ${lock.activeTask?.type} — ${lock.activeTask?.description}`);
        }
      }
    } else {
      console.error("Usage: dream task <start|show|clear>");
      process.exitCode = 2;
    }
  } else if (command === "guard") {
    const root = await findProjectRoot();
    const lock = await loadIntentLock(root);
    const explicit = explicitTaskType(args);
    const taskType = resolveTaskType(explicit, lock);
    if (!taskType) {
      console.error("Dream guard needs --type or an active `dream task start` intent lock.");
      process.exitCode = 2;
    } else {
      const paths = remainingValues(args, 1);
      if (paths.length === 0) {
        console.error("Dream guard requires at least one proposed file path.");
        process.exitCode = 2;
      } else {
        const report = evaluateGuardrails(paths, taskType);
        console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatGuardrailReport(report));
        if (report.overall === "block") process.exitCode = 3;
      }
    }
  } else if (command === "tokens") {
    const root = await findProjectRoot();
    const action = args[1];
    if (action === "estimate") {
      const result = await preAssessTokenSavings(root, explicitTaskType(args));
      console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : formatPreAssessment(result));
    } else if (action === "record") {
      const withoutDreamTokens = numericOption(args, "--without");
      const withDreamTokens = numericOption(args, "--with");
      if (withoutDreamTokens === undefined || withDreamTokens === undefined) {
        console.error("Usage: dream tokens record --without <tokens> --with <tokens> [--label <name>] [--provider <name>] [--model <name>] [--type <kind>]");
        process.exitCode = 2;
      } else {
        const input: { withoutDreamTokens: number; withDreamTokens: number; label?: string; provider?: string; model?: string; taskType?: TaskType } = { withoutDreamTokens, withDreamTokens };
        const label = optionValue(args, "--label");
        const provider = optionValue(args, "--provider");
        const model = optionValue(args, "--model");
        const taskType = explicitTaskType(args);
        if (label !== undefined) input.label = label;
        if (provider !== undefined) input.provider = provider;
        if (model !== undefined) input.model = model;
        if (taskType !== undefined) input.taskType = taskType;
        const record = await recordTokenUsage(root, input);
        console.log(args.includes("--json") ? JSON.stringify(record, null, 2) : `Recorded token test: ${record.label} — ${record.savingsPercent}% savings (${record.savedTokens.toLocaleString("en-US")} tokens).`);
      }
    } else if (action === "report") {
      const report = await tokenUsageReport(root);
      console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatTokenUsageReport(report));
    } else {
      console.error("Usage: dream tokens <estimate|record|report>");
      process.exitCode = 2;
    }
  } else if (command === "init") console.log(args.includes("--dry-run") ? await initDryRun() : await init());
  else {
    console.error(`Unknown command: ${command ?? ""}\n\n${help()}`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error("Dream failed safely:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
