#!/usr/bin/env node
import { createInterface } from "node:readline/promises";
import { spawn } from "node:child_process";
import process from "node:process";
import path from "node:path";
import { audit, doctor, formatInspection, init, initDryRun, recall, status } from "./cli/commands.js";
import { inspectProject, findProjectRoot } from "./project/detector.js";
import { DREAM_VERSION } from "./memory/workspace.js";
import { evaluateGuardrails, formatGuardrailReport } from "./guardrails/engine.js";
import { clearIntentLock, loadIntentLock, resolveTaskType, startIntentLock } from "./guardrails/intent.js";
import type { TaskType } from "./core/types.js";
import { formatPreAssessment, formatTokenUsageReport, preAssessTokenSavings, recordTokenUsage, tokenUsageReport } from "./token-intelligence/engine.js";
import { exists } from "./filesystem/read-only.js";
import { DreamAgent, disconnectProvider, loadProvider, providerModel, providerName, providerReady, providerReasoning, selectProviderModel, setupProvider, updateProviderModel } from "./ai/provider.js";
import { dreamDesignSkillPath, installDreamDesignSkill } from "./skills/install.js";

const VALID_TASK_TYPES: TaskType[] = ["visual", "feature", "architecture", "maintenance"];
const PROJECT_ROOT_MARKERS = ["package.json", ".git", "pnpm-workspace.yaml", "turbo.json", "nx.json"];

function baseHelp(): string {
  return `I Got Dream ${DREAM_VERSION}\n\nUsage:\n  dream <command> [options]\n\nCommands:\n  inspect [--json]    Inspect a project without writing files\n  doctor              Check local Dream prerequisites and state\n  init --dry-run      Preview persistent Dream workspace creation\n  init                Create .dream state without overwriting existing state\n  status              Compare stored high-level truth with current project\n  audit               Run foundation-level checks\n  recall [--json]     Build a compact persistent context capsule\n  task start --type <kind> <description>  Lock intent for the current task\n  task show           Show the active intent lock\n  task clear          Clear the active intent lock\n  guard [--type <kind>] <paths...>        Evaluate proposed file paths\n  tokens estimate [--type <kind>] [--json]  Pre-assess possible context-token savings\n  tokens record --without <n> --with <n> [metadata]  Save measured A/B usage\n  tokens report [--json]                    Report measured token savings\n\nOptions:\n  --help, -h           Show help\n  --version, -v        Show version\n\nPrinciple: inspect before assuming.`;
}

function help(): string {
  const providerCommands = [
    "  setup              Choose ChatGPT or an API provider",
    "  login              Sign in with a ChatGPT subscription",
    "  logout             Disconnect the active AI provider",
    "  provider           Show the active AI provider",
    "  model              Select the active AI model and reasoning",
    "  model current      Show the active model and reasoning",
    "  model <id> [level] Set a model directly",
    "  update             Install the newest Dream release",
    "  skill install      Install Dream Design into .agents/skills",
    "  skill path         Show the project skill destination"
  ].join("\n");
  return baseHelp().replace("\n\nOptions:", `\n${providerCommands}\n\nOptions:`);
}

function slashHelp(): string {
  return [
    "Dream commands",
    "",
    "  /                         Show this command list",
    "  /model                    Select model and reasoning from a menu",
    "  /model current            Show the active model and reasoning",
    "  /model <id> [level]       Set a model directly",
    "  /model default            Use the provider default model",
    "  /update                   Install the newest Dream release",
    "  /provider                 Show the connected provider",
    "  /setup                    Connect or change AI provider",
    "  /status                   Show project status",
    "  /inspect                  Inspect the current project",
    "  /home                     Redraw Dream home",
    "  /clear                    Clear the screen",
    "  /help                     Show the full command reference",
    "  /exit                     Exit Dream"
  ].join("\n");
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

function parseInput(line: string): string[] {
  const found = line.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
  return found.map((token) => token.replace(/^["']|["']$/g, ""));
}

function commandExists(command: string): boolean {
  return [
    "inspect",
    "doctor",
    "init",
    "status",
    "audit",
    "recall",
    "task",
    "guard",
    "tokens",
    "setup",
    "login",
    "logout",
    "provider",
    "model",
    "update",
    "skill",
    "help",
    "home",
    "exit",
    "quit",
    "clear"
  ].includes(command);
}

async function projectContext() {
  const cwd = process.cwd();
  const root = await findProjectRoot(cwd);
  const detected = root !== cwd || (await exists(path.join(cwd, "package.json"))) || (await exists(path.join(cwd, ".git")));
  return { root, detected };
}

function updateDream(): Promise<number> {
  return new Promise((resolve, reject) => {
    console.log(`Updating Dream v${DREAM_VERSION}...\n`);
    const child = spawn("powershell.exe", [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-Command",
      "irm https://raw.githubusercontent.com/kramzzzy/I-got-dream/main/install.ps1 | iex"
    ], { stdio: "inherit", windowsHide: false });
    child.once("error", reject);
    child.once("exit", (code) => {
      const result = code ?? 1;
      if (result === 0) console.log("\nDream updated. Type `/exit`, then run `dream` again.");
      resolve(result);
    });
  });
}

function homeBanner(): string {
  return [
    "██████╗ ██████╗ ███████╗ █████╗ ███╗   ███╗",
    "██╔══██╗██╔══██╗██╔════╝██╔══██╗████╗ ████║",
    "██║  ██║██████╔╝█████╗  ███████║██╔████╔██║",
    "██║  ██║██╔══██╗██╔══╝  ██╔══██║██║╚██╔╝██║",
    "██████╔╝██║  ██║███████╗██║  ██║██║ ╚═╝ ██║",
    "╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝",
    "                    I GOT DREAM"
  ].join("\n");
}

async function printHome(): Promise<void> {
  const { root, detected } = await projectContext();
  const provider = await loadProvider();
  const connected = await providerReady(provider);
  let project = "No project detected in current directory.";
  let framework = "Not detected";
  let memory = "○ Not initialized";
  let intent = "○ No active task";
  let tokenData = "○ No data";

  if (detected) {
    try {
      const info = await inspectProject();
      project = info.package?.name || path.basename(info.root);
      framework = info.frameworks.join(" / ") || "Not detected";
      memory = (await exists(path.join(info.root, ".dream"))) ? "● Active" : "○ Not initialized";
      const lock = await loadIntentLock(info.root);
      if (lock?.activeTask) intent = `● ${lock.activeTask.type} — ${lock.activeTask.description}`;
      const report = await tokenUsageReport(info.root);
      tokenData = report.kind === "no-data" ? "◑ Pre-assessment only" : "● Measured data available";
    } catch {
      project = "No project context available.";
      framework = "Not detected";
    }
  }

  console.log(homeBanner());
  console.log(`\nDream v${DREAM_VERSION}\n`);
  console.log(`Project      ${project}`);
  if (detected) console.log(`Project root  ${root}`);
  console.log(`Framework    ${framework}`);
  console.log(`Memory       ${memory}`);
  console.log("Guardrails   ● Active");
  console.log(`Intent Lock  ${intent}`);
  console.log(`Token Data   ${tokenData}`);
  console.log(`AI Provider  ${connected ? "â—" : "â—‹"} ${providerName(provider)}`);
  console.log(`AI Model     ${providerModel(provider)}`);
  console.log(`Reasoning    ${providerReasoning(provider)}`);
  console.log("\n────────────────────────────────────────────\n");

  if (!detected) {
    console.log("No project detected in current directory.\n");
    console.log("> Open a project");
    console.log("> Initialize a new project");
    console.log("> Continue without project");
  } else {
    console.log("What do you want to create?");
  }
}

async function runCommand(args: string[]): Promise<number> {
  if (args.includes("--help") || args.includes("-h")) {
    console.log(help());
    return 0;
  }
  if (args.includes("--version") || args.includes("-v")) {
    console.log(DREAM_VERSION);
    return 0;
  }

  const [command] = args;
  if (command === "skill") {
    const action = args[1] || "install";
    if (action === "install") return installDreamDesignSkill(args.includes("--force"));
    if (action === "path") {
      console.log(dreamDesignSkillPath());
      return 0;
    }
    console.error("Usage: dream skill <install|path> [--force]");
    return 2;
  }
  if (command === "setup") {
    await setupProvider();
    return 0;
  }
  if (command === "login") {
    await setupProvider("chatgpt");
    return 0;
  }
  if (command === "logout") {
    await disconnectProvider();
    return 0;
  }
  if (command === "provider") {
    const provider = await loadProvider();
    console.log(`${providerName(provider)} - ${await providerReady(provider) ? "connected" : "not connected"}`);
    return 0;
  }
  if (command === "model") {
    const provider = await loadProvider();
    if (!provider) {
      console.error("No AI provider is connected. Run `dream setup`.");
      return 1;
    }
    if (!args[1]) {
      const updated = await selectProviderModel(provider);
      console.log(`Model changed to: ${providerModel(updated)}`);
      console.log(`Reasoning: ${providerReasoning(updated)}`);
      return 0;
    }
    if (args[1] === "current") {
      console.log(`Provider: ${providerName(provider)}`);
      console.log(`Model: ${providerModel(provider)}`);
      console.log(`Reasoning: ${providerReasoning(provider)}`);
      return 0;
    }
    const updated = await updateProviderModel(args[1], args[2]);
    console.log(`Model changed to: ${providerModel(updated)}`);
    console.log(`Reasoning: ${providerReasoning(updated)}`);
    return 0;
  }
  if (command === "update") return updateDream();
  if (command === "inspect") {
    const result = await inspectProject();
    console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : formatInspection(result));
    return 0;
  }
  if (command === "doctor") {
    console.log(await doctor());
    return 0;
  }
  if (command === "audit") {
    console.log(await audit());
    return 0;
  }
  if (command === "status") {
    console.log(await status());
    return 0;
  }
  if (command === "recall") {
    console.log(await recall(args.includes("--json")));
    return 0;
  }
  if (command === "task") {
    const root = await findProjectRoot();
    const action = args[1];
    if (action === "show") {
      const lock = await loadIntentLock(root);
      console.log(lock ? JSON.stringify(lock, null, 2) : "Dream is not initialized.");
      return 0;
    }
    if (action === "clear") {
      const lock = await clearIntentLock(root);
      console.log(`Dream task cleared. Intent lock: ${lock.status}.`);
      return 0;
    }
    if (action === "start") {
      const type = explicitTaskType(args);
      if (!type) {
        console.error("Usage: dream task start --type <visual|feature|architecture|maintenance> <description>");
        return 2;
      }
      const description = remainingValues(args, 2).join(" ").trim();
      if (!description) {
        console.error("Dream task start requires a description.");
        return 2;
      }
      const lock = await startIntentLock(root, type, description);
      console.log(`Dream intent locked: ${lock.activeTask?.type} — ${lock.activeTask?.description}`);
      return 0;
    }
    console.error("Usage: dream task <start|show|clear>");
    return 2;
  }
  if (command === "guard") {
    const root = await findProjectRoot();
    const lock = await loadIntentLock(root);
    const explicit = explicitTaskType(args);
    const taskType = resolveTaskType(explicit, lock);
    if (!taskType) {
      console.error("Dream guard needs --type or an active `dream task start` intent lock.");
      return 2;
    }
    const paths = remainingValues(args, 1);
    if (paths.length === 0) {
      console.error("Dream guard requires at least one proposed file path.");
      return 2;
    }
    const report = evaluateGuardrails(paths, taskType);
    console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatGuardrailReport(report));
    if (report.overall === "block") return 3;
    return 0;
  }
  if (command === "tokens") {
    const root = await findProjectRoot();
    const action = args[1];
    if (action === "estimate") {
      const result = await preAssessTokenSavings(root, explicitTaskType(args));
      console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : formatPreAssessment(result));
      return 0;
    }
    if (action === "record") {
      const withoutDreamTokens = numericOption(args, "--without");
      const withDreamTokens = numericOption(args, "--with");
      if (withoutDreamTokens === undefined || withDreamTokens === undefined) {
        console.error("Usage: dream tokens record --without <tokens> --with <tokens> [--label <name>] [--provider <name>] [--model <name>] [--type <kind>]");
        return 2;
      }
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
      return 0;
    }
    if (action === "report") {
      const report = await tokenUsageReport(root);
      console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatTokenUsageReport(report));
      return 0;
    }
    console.error("Usage: dream tokens <estimate|record|report>");
    return 2;
  }
  if (command === "init") {
    console.log(args.includes("--dry-run") ? await initDryRun() : await init());
    return 0;
  }
  console.error(`Unknown command: ${command ?? ""}\n\n${help()}`);
  return 1;
}

async function runHome(): Promise<void> {
  await printHome();
  let provider = await loadProvider();
  if (!provider) provider = await setupProvider();
  if (!provider) return;
  let agent = new DreamAgent(provider, process.cwd());
  const rl = createInterface({ input: (process as any).stdin, output: (process as any).stdout, prompt: "dream > " });
  for await (const line of rl) {
    const input = line.trim();
    if (input === "/" || input === "/commands") {
      console.log(`\n${slashHelp()}\n`);
      rl.prompt();
      continue;
    }
    const effectiveInput = input.startsWith("/") ? input.slice(1).trim() : input;
    if (!effectiveInput) {
      rl.prompt();
      continue;
    }
    if (effectiveInput === "exit" || effectiveInput === "quit") break;
    if (effectiveInput === "clear") {
      console.clear();
      await printHome();
      rl.prompt();
      continue;
    }
    if (effectiveInput === "home") {
      await printHome();
      rl.prompt();
      continue;
    }
    if (effectiveInput === "help") {
      console.log(help());
      rl.prompt();
      continue;
    }
    const parts = parseInput(effectiveInput);
    if (parts.length === 0) {
      rl.prompt();
      continue;
    }
    if (!commandExists(parts[0] || "")) {
      try {
        await agent.chat(effectiveInput);
      } catch (error) {
        console.error(`Dream AI failed: ${error instanceof Error ? error.message : error}`);
        console.log("Run `dream setup` to reconnect or choose another provider.");
      }
      rl.prompt();
      continue;
    }
    if (parts[0] === "setup" || parts[0] === "login" || parts[0] === "logout" || (parts[0] === "model" && parts.length === 1)) {
      rl.close();
      await runCommand(parts);
      return runHome();
    }
    const code = await runCommand(parts);
    if (parts[0] === "model" && parts[1] !== "current" && code === 0) {
      const updated = await loadProvider();
      if (updated) agent = new DreamAgent(updated, process.cwd());
    }
    if (code !== 0) console.log(`Command returned exit code ${code}.`);
    rl.prompt();
  }
  rl.close();
}

async function main(): Promise<void> {
  const args = (process as { argv: string[] }).argv.slice(2);
  if (args.includes("--version") || args.includes("-v")) return void console.log(DREAM_VERSION);
  if (args.includes("--help") || args.includes("-h")) return void console.log(help());
  if (args.length === 0) return runHome();
  if (!commandExists(args[0] || "")) {
    let provider = await loadProvider();
    if (!provider) provider = await setupProvider();
    if (!provider) return;
    return new DreamAgent(provider, process.cwd()).chat(args.join(" "));
  }
  const code = await runCommand(args);
  if (code !== 0) (process as any).exit(code);
}

main().catch((error: unknown) => {
  console.error("Dream failed safely:", error instanceof Error ? error.message : error);
  (process as any).exit(1);
});
