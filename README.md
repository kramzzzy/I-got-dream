# I Got Dream

**Dream boldly. Execute cautiously. Verify reality. Preserve recoverability.**

I Got Dream is a local-first human–AI creation system. Dream is being built to understand human desire, preserve project truth, coordinate AI execution, and protect real code through explicit architecture and safety boundaries.

## Alpha 0.1.0-alpha.3 — Guardrail Foundation

Implemented:

- `dream inspect` / `dream inspect --json` — read-only project inspection
- `dream doctor` — local prerequisite and Dream-state checks
- `dream init --dry-run` — zero-write workspace preview
- `dream init` — atomically create a new `.dream/` workspace
- `dream status` — compare stored truth with current project without rewriting it
- `dream recall` / `dream recall --json` — compact persistent context capsule
- `dream audit` — foundation health checks
- `dream guard --type <kind> <paths...>` — pre-execution path-risk and blast-radius evaluation
- project layout, framework, package-manager, Tailwind, TypeScript, Git, and top-level-area detection
- persistent project identity, progress, decisions, architecture, invariants, protected zones, intent lock, and memory summary slots
- architecture snapshots that distinguish confirmed/inferred knowledge and preserve explicit unknowns
- atomic/idempotent initialization that refuses to overwrite existing `.dream/` state
- GREEN/YELLOW/ORANGE/RED path risk classification
- task-specific blast-radius budgets for visual, feature, architecture, and maintenance work

## Local test

```bash
npm install
npm run check
npm link

dream --help
dream doctor
dream inspect
dream init --dry-run
dream init
dream status
dream recall
dream audit

dream guard --type visual src/components/button.tsx
dream guard --type visual src/components/button.tsx src/auth/session.ts
dream guard --type feature --json prisma/schema.prisma
```

To remove the global development link later:

```bash
npm unlink -g i-got-dream
```

## Current safety boundary

Most Dream commands remain read-only. `dream init` has one narrowly scoped write permission: it may create a **new** `.dream/` directory inside the detected project root. It refuses overwrite.

`dream guard` is also read-only. It evaluates a proposed file set and returns PASS, WARN, or BLOCK. It does not apply changes.

Dream still has **no permission to modify application source code** in this milestone.
