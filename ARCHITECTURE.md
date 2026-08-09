# Architecture — Alpha Foundation

```text
Human
  ↓
Dream CLI / Orchestrator
  ↓
Project Truth (read-only first)
  ↓
Context / Planning
  ↓
Execution adapters (later: Codex, Claude Code, IDEs, local models)
  ↓
Guardrails + validation
  ↓
Project
```

## Phase 1A modules

```text
src/
├── cli/          command behavior and presentation
├── core/         stable types/contracts
├── filesystem/   read-only filesystem boundary
└── project/      project discovery and inspection
```

The initial build deliberately avoids runtime dependencies. Dream's first trusted capability is observing reality accurately without altering it.
