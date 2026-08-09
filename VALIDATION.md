# Validation

Latest Alpha 0.1.0-alpha.3 local validation:

- Node.js 22.16.0
- TypeScript 5.8.3
- 11/11 tests passing

Covered behaviors:
- unified Next.js detection
- separated frontend/backend detection
- top-level topology inventory
- architecture snapshot preserves confirmed areas and explicit unknowns
- protected-zone risk defaults
- dry-run workspace planning performs zero writes
- initialization creates persistent `.dream` state
- repeated initialization refuses overwrite and preserves the original state byte-for-byte
- component paths classify GREEN
- authentication paths classify RED
- visual tasks block RED paths
- oversized visual diffs trigger blast-radius BLOCK
- feature work on ORANGE persistence paths returns WARN

Manual CLI checks also covered:
- `dream inspect`
- `dream init --dry-run`
- `dream init`
- `dream status`
- `dream recall`
- repeated `dream init`
- passing visual guardrail check
- blocked visual/auth guardrail check
- JSON warning report for Prisma feature work
