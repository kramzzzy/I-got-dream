# I Got Dream

**Dream boldly. Execute cautiously. Verify reality. Preserve recoverability.**

I Got Dream is a local-first human–AI creation system. Dream is being built to understand human desire, preserve project truth, coordinate AI execution, and protect real code through explicit architecture and safety boundaries.

## Alpha 0.1.0-alpha.4 — Intent-Locked Guardrails

Implemented:
- read-only project inspection, status, recall, doctor, and audit
- atomic `.dream/` initialization with no overwrite
- persistent project truth and architecture snapshots
- GREEN/YELLOW/ORANGE/RED risk classification
- task-specific blast-radius PASS/WARN/BLOCK checks
- `dream task start --type <kind> <description>` persistent Intent Lock
- `dream task show` and `dream task clear`
- `dream guard` automatically inherits the active task type
- explicit task-type drift rejection
- versioned `.dream/history/` backups before Dream-owned state changes

```bash
npm install
npm run check
npm link

dream init
dream task start --type visual "Redesign landing page"
dream guard src/components/hero.tsx
dream guard src/auth/session.ts
dream task show
dream task clear
```

## Current safety boundary

Dream may create and version its own `.dream/` state. It still has **no authority to modify application source code**. Guardrails evaluate proposed changes before future Codex, Claude Code, IDE, or other execution adapters receive them.
