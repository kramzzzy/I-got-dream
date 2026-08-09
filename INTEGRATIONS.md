# Dream Integration Strategy

Dream must not depend on one coding IDE, one agent, or one model provider.

> **Dream owns desire, project truth, memory, architecture, orchestration, guardrails, validation, learning, and recovery. Coding tools provide execution capability.**

## Integration Model

```text
Human
  ↓
Dream
  ├─ Desire / Vision
  ├─ Project Memory
  ├─ Architecture Graph
  ├─ Context Capsules
  ├─ Guardrails
  ├─ Anti-Slop Engine
  └─ Experience Engine
  ↓
Execution Adapter
  ├─ IDE Agent
  ├─ CLI Coding Agent
  ├─ Editor Extension
  ├─ MCP Client
  ├─ Local Model
  └─ Cloud Model
  ↓
Proposed Changes
  ↓
Dream Validation
  ↓
Project
```

## Adapter Targets

Dream should be able to integrate with existing coding environments and agents such as:

### AI Coding Agents / CLIs
- OpenAI Codex
- Claude Code
- Gemini CLI
- GitHub Copilot coding workflows
- Aider
- Cline
- Roo Code
- Continue
- OpenCode
- Amazon Q Developer
- other current or future coding agents through the universal adapter

### AI-First Editors / IDEs
- Cursor
- Windsurf
- VS Code-based AI editors
- other compatible editor environments

### General IDEs / Editors
- Visual Studio Code
- Visual Studio
- JetBrains IDE family
- Android Studio
- Xcode
- Zed
- Neovim
- Vim
- Emacs
- Sublime Text
- Eclipse-based IDEs
- other editors capable of shell, extension, protocol, or MCP integration

## Integration Levels

Dream should support several levels instead of requiring every tool to expose the same API.

### Level 0 — Workspace Instructions
Dream writes tool-readable project guidance such as:
- `AGENTS.md`
- `CLAUDE.md`
- Dream-generated architecture and safety context

No direct execution control is required.

### Level 1 — Shell Adapter
Dream can invoke an installed coding tool through a controlled local process and pass a Context Capsule.

```text
Dream → CLI agent → proposed work → Dream validation
```

### Level 2 — Protocol / MCP Adapter
Dream exposes structured tools such as:

```text
dream.get_project_truth
dream.get_current_task
dream.get_architecture
dream.get_vision
dream.get_design_system
dream.check_feature_impact
dream.validate_change
dream.create_checkpoint
dream.report_outcome
```

Compatible agents can query Dream instead of receiving one giant prompt.

### Level 3 — Native IDE Extension
A Dream extension can provide:
- project state panel
- Desire / Vision panel
- current task and plan
- risk status
- architecture map
- agent activity
- proposed diffs
- approval controls
- checkpoints / recovery
- learning feedback

### Level 4 — Full Orchestrated Execution
Dream chooses and coordinates one or more execution engines while remaining the authority for project truth and safety.

```text
Architecture reasoning → specialist agent
UI implementation       → coding agent
Design critique         → creative critic
Verification            → verifier
Final apply              → Dream
```

## Universal Adapter Contract

Every adapter should normalize capabilities into a common interface.

```ts
interface DreamExecutionAdapter {
  id: string;
  detect(): Promise<boolean>;
  capabilities(): Promise<AdapterCapabilities>;
  execute(task: DreamTask): Promise<DreamExecutionResult>;
  cancel?(operationId: string): Promise<void>;
}
```

Capabilities may include:
- read files
- propose patches
- edit files
- run commands
- run tests
- use MCP
- stream output
- structured JSON output
- sandbox execution
- tool calling

Dream must never assume a capability exists. It detects and records it first.

## Automatic Detection

On setup or project open:

```text
dream doctor
```

Dream may detect available execution environments and build a local capability registry.

Example:

```text
Execution environments

Codex        detected
Claude Code  detected
Cursor       detected
VS Code      detected
Gemini CLI   not detected
Local model  available
```

Detection does not grant permission. Availability and authorization remain separate.

## Engine Selection

Users may select explicitly:

```bash
dream --engine codex
dream --engine claude
dream --engine local
```

or allow Dream to select based on capability:

```bash
dream --engine auto
```

Auto-selection should consider:
- task type
- project permissions
- context requirements
- available tools
- model capability
- privacy requirements
- previous verified outcomes
- user preference

## Multi-Engine Use

Dream may use different engines for different bounded roles, but helper agents never become the source of project truth.

```text
Dream Orchestrator
   ├─ Architect
   ├─ Creative Director
   ├─ Implementer
   ├─ Verifier
   └─ Skeptic
```

All communication returns through Dream.

## Security Boundary

An IDE or coding agent must not automatically receive unrestricted access simply because it is installed.

Dream controls:
- workspace scope
- allowed paths
- protected zones
- command permissions
- environment access
- network policy when supported
- operation checkpoints
- diff validation

Example:

```text
Task: redesign landing page

ALLOW
frontend/**
public/images/**

PROTECT
backend/**
.env*
database/**
auth/**
deployment/**
```

## Future-Proofing Rule

Dream must never require a core release just to recognize every new coding product.

New integrations should be installable as adapters/plugins:

```text
~/.dream/adapters/
  codex/
  claude-code/
  cursor/
  vscode/
  custom-company-agent/
```

The core only understands the Dream Adapter Contract.

## Product Principle

> **Use whatever coding tool you already love. Dream becomes the persistent intelligence, creative direction, architecture awareness, memory, and safety layer that makes those tools work together coherently.**
