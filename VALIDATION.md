# Validation

Latest Alpha 0.1.0-alpha.4 local validation:

- Node.js 22.16.0
- TypeScript 5.8.3
- 14/14 tests passing

Validated layers:
- project/layout/framework/topology inspection
- persistent `.dream` initialization and no-overwrite behavior
- architecture snapshots and explicit unknowns
- protected-zone classification
- guardrail task budgets and blast-radius blocking
- RED auth blocking and ORANGE persistence warnings
- persistent Intent Lock
- versioned `.dream/history/` backup creation before Dream-owned state changes
- active task type inheritance
- task-type drift rejection
- safe Intent Lock clearing

Manual CLI checks cover inspection, init, status, recall, guard PASS/WARN/BLOCK flows, and task lifecycle commands.
