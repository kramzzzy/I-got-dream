import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { chmod, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import process from "node:process";
import { Codex, type Thread } from "@openai/codex-sdk";
import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { input, password, select } from "@inquirer/prompts";
import { streamText, type ModelMessage } from "ai";

export type ProviderId = "chatgpt" | "openai" | "anthropic" | "google" | "openrouter";

export type ProviderConfig = {
  provider: ProviderId;
  model?: string;
  reasoningEffort?: string;
  apiKey?: string;
};

type CodexCatalogModel = {
  slug: string;
  display_name: string;
  description?: string;
  visibility?: string;
  default_reasoning_level?: string;
  supported_reasoning_levels?: Array<{ effort: string; description?: string }>;
};

const DREAM_HOME = path.join(homedir(), ".dream");
const PROVIDER_FILE = path.join(DREAM_HOME, "provider.json");

const PROVIDER_NAMES: Record<ProviderId, string> = {
  chatgpt: "ChatGPT subscription (Codex)",
  openai: "OpenAI API",
  anthropic: "Anthropic API",
  google: "Google Gemini API",
  openrouter: "OpenRouter API"
};

const DEFAULT_MODELS: Record<Exclude<ProviderId, "chatgpt">, string> = {
  openai: "gpt-5.6",
  anthropic: "claude-sonnet-4-5",
  google: "gemini-3.1-pro-preview",
  openrouter: "openai/gpt-5.6"
};

const DREAM_WORKING_MESSAGES = [
  "Dreaming your idea into shape",
  "Following the spark of your imagination",
  "Turning desire into direction",
  "Building toward the vision in your mind",
  "Giving your idea a place to begin",
  "Dreaming in code",
  "Reaching for the version you imagined",
  "Making your next possibility real"
];

function startDreamAnimation(): () => void {
  const message = DREAM_WORKING_MESSAGES[Math.floor(Math.random() * DREAM_WORKING_MESSAGES.length)]!;
  const frames = ["✦", "✧", "⋆", "✧"];
  let frame = 0;

  if (!(process as any).stdout.isTTY) {
    console.log(`\n✦ ${message}...\n`);
    return () => undefined;
  }

  const render = () => {
    (process as any).stdout.write(`\r\u001b[2K${frames[frame % frames.length]} ${message}...`);
    frame += 1;
  };
  render();
  const timer = setInterval(render, 180);
  return () => {
    clearInterval(timer);
    (process as any).stdout.write("\r\u001b[2K");
  };
}

function codexCliPath(): string {
  const require = createRequire(import.meta.url);
  const packageFile = require.resolve("@openai/codex/package.json");
  return path.join(path.dirname(packageFile), "bin", "codex.js");
}

function runCodexCommand(args: string[], inherit = true): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn((process as any).execPath, [codexCliPath(), ...args], {
      stdio: inherit ? "inherit" : "ignore",
      windowsHide: false
    });
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
}

function loadCodexModelCatalog(): Promise<CodexCatalogModel[]> {
  return new Promise((resolve, reject) => {
    const child = spawn((process as any).execPath, [codexCliPath(), "debug", "models"], {
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true
    });
    let output = "";
    child.stdout?.on("data", (chunk) => { output += String(chunk); });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code !== 0) return reject(new Error("Could not load models from Codex."));
      try {
        const catalog = JSON.parse(output) as { models?: CodexCatalogModel[] };
        resolve((catalog.models ?? []).filter((model) => model.visibility === "list"));
      } catch {
        reject(new Error("Codex returned an unreadable model catalog."));
      }
    });
  });
}

async function saveProvider(config: ProviderConfig): Promise<void> {
  await mkdir(DREAM_HOME, { recursive: true });
  await writeFile(PROVIDER_FILE, `${JSON.stringify(config, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
  await chmod(PROVIDER_FILE, 0o600).catch(() => undefined);
}

export async function loadProvider(): Promise<ProviderConfig | undefined> {
  try {
    const parsed = JSON.parse(await readFile(PROVIDER_FILE, "utf8")) as ProviderConfig;
    return PROVIDER_NAMES[parsed.provider] ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function providerModel(config: ProviderConfig | undefined): string {
  return config?.model ?? "provider default";
}

export function providerReasoning(config: ProviderConfig | undefined): string {
  return config?.reasoningEffort ?? "provider default";
}

export async function updateProviderModel(model: string, reasoningEffort?: string): Promise<ProviderConfig | undefined> {
  const config = await loadProvider();
  if (!config) return undefined;

  const requested = model.trim();
  const updated: ProviderConfig = requested.toLowerCase() === "default"
    ? { provider: config.provider, ...(config.apiKey ? { apiKey: config.apiKey } : {}) }
    : { ...config, model: requested, ...(reasoningEffort ? { reasoningEffort } : {}) };

  await saveProvider(updated);
  return updated;
}

export async function selectProviderModel(config: ProviderConfig): Promise<ProviderConfig> {
  if (config.provider !== "chatgpt") {
    const model = await input({ message: "Model", default: config.model });
    return (await updateProviderModel(model)) ?? config;
  }

  const models = await loadCodexModelCatalog();
  if (models.length === 0) throw new Error("No selectable Codex models are available for this account.");
  const model = await select<string>({
    message: "Choose a model",
    choices: models.map((item) => ({
      name: `${item.display_name}${item.description ? ` - ${item.description}` : ""}`,
      value: item.slug
    })),
    default: models.some((item) => item.slug === config.model) ? config.model : undefined
  });
  const selected = models.find((item) => item.slug === model)!;
  const levels = selected.supported_reasoning_levels ?? [];
  const reasoningEffort = levels.length > 0
    ? await select<string>({
        message: "Choose reasoning level",
        choices: levels.map((level) => ({
          name: `${level.effort}${level.description ? ` - ${level.description}` : ""}`,
          value: level.effort
        })),
        default: levels.some((level) => level.effort === config.reasoningEffort)
          ? config.reasoningEffort
          : selected.default_reasoning_level
      })
    : undefined;
  return (await updateProviderModel(model, reasoningEffort)) ?? config;
}

export function providerName(config: ProviderConfig | undefined): string {
  return config ? PROVIDER_NAMES[config.provider] : "Not connected";
}

export async function providerReady(config: ProviderConfig | undefined): Promise<boolean> {
  if (!config) return false;
  if (config.provider === "chatgpt") return (await runCodexCommand(["login", "status"], false)) === 0;
  return Boolean(config.apiKey && config.model);
}

export async function setupProvider(preferred?: ProviderId): Promise<ProviderConfig | undefined> {
  console.log("\nConnect Dream\n");
  const provider = preferred ?? await select<ProviderId>({
    message: "Choose how Dream should think",
    choices: [
      { name: "ChatGPT subscription - browser login, full coding agent", value: "chatgpt" },
      { name: "OpenAI API - usage billed by OpenAI Platform", value: "openai" },
      { name: "Anthropic API - use a Claude API key", value: "anthropic" },
      { name: "Google Gemini API - use a Gemini API key", value: "google" },
      { name: "OpenRouter API - many model providers with one key", value: "openrouter" }
    ]
  });

  if (provider === "chatgpt") {
    console.log("\nYour browser will open for the official ChatGPT login.\n");
    const code = await runCodexCommand(["login"]);
    if (code !== 0) {
      console.error("ChatGPT login did not finish. Run `dream login` to try again.");
      return undefined;
    }
    const config: ProviderConfig = { provider };
    await saveProvider(config);
    console.log("\nDream is connected to ChatGPT.\n");
    return config;
  }

  const apiKey = await password({
    message: `Paste your ${PROVIDER_NAMES[provider]} key`,
    mask: "*",
    validate: (value) => value.trim().length > 10 || "Enter a valid API key."
  });
  const model = await input({ message: "Model", default: DEFAULT_MODELS[provider] });
  const config: ProviderConfig = { provider, apiKey: apiKey.trim(), model: model.trim() };
  await saveProvider(config);
  console.log(`\nDream is connected to ${PROVIDER_NAMES[provider]}.\n`);
  return config;
}

export async function disconnectProvider(): Promise<void> {
  const config = await loadProvider();
  if (config?.provider === "chatgpt") await runCodexCommand(["logout"]);
  await rm(PROVIDER_FILE, { force: true });
  console.log("Dream provider disconnected.");
}

export class DreamAgent {
  private codexThread?: Thread;
  private messages: ModelMessage[] = [];

  constructor(private readonly config: ProviderConfig, private readonly workingDirectory: string) {}

  async chat(prompt: string): Promise<void> {
    if (this.config.provider === "chatgpt") return this.chatWithCodex(prompt);
    return this.chatWithApi(prompt);
  }

  private async chatWithCodex(prompt: string): Promise<void> {
    if (!this.codexThread) {
      const codex = new Codex(this.config.reasoningEffort
        ? { config: { model_reasoning_effort: this.config.reasoningEffort } }
        : {});
      this.codexThread = codex.startThread({
        workingDirectory: this.workingDirectory,
        skipGitRepoCheck: true,
        sandboxMode: "workspace-write",
        approvalPolicy: "never",
        ...(this.config.model ? { model: this.config.model } : {})
      });
    }
    (process as any).stdout.write("\n");
    const stopAnimation = startDreamAnimation();
    let result;
    try {
      result = await this.codexThread.run(prompt);
    } finally {
      stopAnimation();
    }
    console.log(result.finalResponse || "Dream completed the request.");
    console.log();
  }

  private apiModel() {
    const key = this.config.apiKey || "";
    const model = this.config.model || "";
    if (this.config.provider === "openai") return createOpenAI({ apiKey: key })(model);
    if (this.config.provider === "anthropic") return createAnthropic({ apiKey: key })(model);
    if (this.config.provider === "google") return createGoogleGenerativeAI({ apiKey: key })(model);
    return createOpenAI({ apiKey: key, baseURL: "https://openrouter.ai/api/v1", name: "openrouter" })(model);
  }

  private async chatWithApi(prompt: string): Promise<void> {
    const nextMessages: ModelMessage[] = [...this.messages, { role: "user", content: prompt }];
    const result = streamText({
      model: this.apiModel(),
      system: `You are Dream, a concise software project assistant. The current working directory is ${this.workingDirectory}. Explain clearly when you cannot inspect or change a file directly.`,
      messages: nextMessages
    });
    let answer = "";
    (process as any).stdout.write("\n");
    for await (const chunk of result.textStream) {
      answer += chunk;
      (process as any).stdout.write(chunk);
    }
    (process as any).stdout.write("\n\n");
    this.messages = [...nextMessages, { role: "assistant", content: answer }];
  }
}
