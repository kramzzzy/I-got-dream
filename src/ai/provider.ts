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
  apiKey?: string;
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

export async function updateProviderModel(model: string): Promise<ProviderConfig | undefined> {
  const config = await loadProvider();
  if (!config) return undefined;

  const requested = model.trim();
  const updated: ProviderConfig = requested.toLowerCase() === "default"
    ? { provider: config.provider, ...(config.apiKey ? { apiKey: config.apiKey } : {}) }
    : { ...config, model: requested };

  await saveProvider(updated);
  return updated;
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
      const codex = new Codex();
      this.codexThread = codex.startThread({
        workingDirectory: this.workingDirectory,
        skipGitRepoCheck: true,
        sandboxMode: "workspace-write",
        approvalPolicy: "never",
        ...(this.config.model ? { model: this.config.model } : {})
      });
    }
    console.log("\nDream is working...\n");
    const result = await this.codexThread.run(prompt);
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
