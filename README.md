# I Got Dream

**Dream boldly. Execute cautiously. Verify reality. Preserve recoverability.**

I Got Dream is a local-first human–AI creation system. The first runnable prototype focuses on trustworthy project inspection before any AI is allowed to write code.

## Alpha 0.1 — SAFE foundation

Implemented today:

- `dream inspect` — read-only project inspection
- `dream inspect --json` — machine-readable project truth
- `dream doctor` — local prerequisite checks
- `dream init --dry-run` — preview initialization without touching files
- `dream audit` — foundation health checks
- `dream recall` — read persistent project state when it exists
- unified, separated frontend/backend, and basic monorepo detection
- framework/package-manager/Tailwind/TypeScript/Git detection
- explicit zero-write safety lock for initialization

## Local test

```bash
npm install
npm run check
npm link

dream --help
dream doctor
dream inspect
dream inspect --json
dream init --dry-run
dream audit
dream recall
```

To remove the global development link later:

```bash
npm unlink -g i-got-dream
```

## Current safety boundary

`dream inspect`, `dream doctor`, `dream audit`, and `dream init --dry-run` are read-only. In Alpha 0.1, `dream init` without `--dry-run` is intentionally blocked.

This is deliberate: Dream must learn to understand a project before it earns permission to modify one.
