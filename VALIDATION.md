# Validation

Latest Alpha 0.1.0-alpha.5 local validation:

- Node.js 22.16.0
- TypeScript 5.8.3
- **17/17 tests passing**

Validated layers:
- project/layout/framework/topology inspection
- persistent `.dream` initialization and no-overwrite behavior
- architecture snapshots and explicit unknowns
- protected-zone classification
- guardrail task budgets and blast-radius blocking
- RED auth blocking and ORANGE persistence warnings
- persistent Intent Lock and task-type drift rejection
- versioned `.dream/history/` backups before Dream-owned state changes
- token pre-assessment scan with generated folders/dependencies excluded
- explicit PRE-ASSESSMENT labeling and terminal comparison graph
- measured A/B token recording inside `.dream/metrics/`
- measured average token-savings reporting
- history preservation when token metrics are updated

Manual CLI validation also covered:

```text
dream tokens estimate --type feature

Without Dream* ██████████████████████████████ 17,964 est. tokens
With Dream*    █████████████                  7,931 est. tokens
Potential: 10,033 tokens | 55.9% potential reduction
```

That result is a heuristic pre-assessment on the current Dream source tree, **not measured provider usage**. It is included only to verify the feature and graph. Product claims must use matched A/B measurements collected with `dream tokens record`.
