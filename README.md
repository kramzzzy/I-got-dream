# I Got Dream

**Dream boldly. Execute cautiously. Verify reality. Preserve recoverability.**

I Got Dream is a local-first human–AI creation system. Dream is being built to understand human desire, preserve project truth, coordinate AI execution, and protect real code through explicit architecture and safety boundaries.

## Alpha 0.1.0-alpha.2 — Persistent Project Truth

Implemented:

- `dream inspect` — read-only project inspection
- `dream inspect --json` — machine-readable live project inspection
- `dream doctor` — local prerequisite and Dream-state checks
- `dream init --dry-run` — preview the persistent Dream workspace with zero writes
- `dream init` — atomically create a new `.dream/` workspace
- `dream status` — compare stored high-level truth with the current project without rewriting it
- `dream recall` — produce a compact persistent context capsule
- `dream recall --json` — machine-readable context capsule for future AI adapters
- `dream audit` — foundation health checks
- unified, separated frontend/backend, and basic monorepo detection
- framework/package-manager/Tailwind/TypeScript/Git detection
- top-level project-area inventory
- persistent project identity, progress, decisions, architecture, invariants, protected zones, intent lock, and memory summary slots
- explicit architecture unknowns instead of fabricated business relationships
- atomic/idempotent initialization that refuses to overwrite an existing `.dream/` directory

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
dream init
dream status
dream recall
dream recall --json
dream audit
```

To remove the global development link later:

```bash
npm unlink -g i-got-dream
```

## Current safety boundary

`dream inspect`, `dream doctor`, `dream status`, `dream recall`, `dream audit`, and `dream init --dry-run` are read-only.

`dream init` has one narrowly scoped write permission: it may create a **new** `.dream/` directory inside the detected project root. It writes through a temporary workspace and then atomically renames it into place. If `.dream/` already exists, initialization refuses to overwrite it.

Dream still has **no permission to modify application source code** in this milestone.

This is deliberate: Dream must maintain trustworthy project memory before it earns broader execution authority.
