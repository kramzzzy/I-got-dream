# I Got Dream

**Dream boldly. Execute cautiously. Verify reality. Preserve recoverability.**

I Got Dream is a local-first human–AI creation system. Dream is being built to understand human desire, preserve project truth, coordinate AI execution, and protect real code through explicit architecture and safety boundaries.

## Alpha 0.1.0-alpha.9 - Slash Commands and Model Switching

Implemented:
- read-only project inspection, status, recall, doctor, and audit
- atomic `.dream/` initialization with no overwrite
- persistent project truth and architecture snapshots
- GREEN/YELLOW/ORANGE/RED risk classification
- task-specific blast-radius PASS/WARN/BLOCK checks
- persistent Intent Lock and task-type drift rejection
- versioned `.dream/history/` backups before Dream-owned state changes
- **token pre-assessment** with a simple Without Dream vs With Dream terminal graph
- measured A/B token-usage recording and reporting
- token metrics stored only inside `.dream/metrics/`

```bash
npm install
npm run check
npm run release:artifact

dream init
dream task start --type visual "Redesign landing page"
dream guard src/components/hero.tsx

# Pre-assess possible context-token savings
dream tokens estimate
dream tokens estimate --type architecture --json

# After a matched A/B test, record real provider usage
dream tokens record --without 120000 --with 24000 --label test-01 --provider openai --type visual
dream tokens report
```

## Windows installation

### 1) Build a release artifact (tarball)

```bash
npm install
npm run release:artifact
```

This creates `release/i-got-dream-<version>.tgz` for shipping.

### 2) Install from the release artifact (Windows)

```bat
install.cmd
```

or

```powershell
.\install.ps1
```

Optional: `install.cmd 0.1.0-alpha.9` if you want to target a specific version.

### Uninstall

```bat
uninstall.cmd
```

or

```powershell
.\uninstall.ps1
```

## CLI usage

```bash
# interactive home screen (default)
dream

# explicit help (still supported)
dream --help

# direct command mode
dream init
dream inspect
dream status
dream task start --type visual "Redesign the landing page"
dream guard src/components/hero.tsx
```

## Token Intelligence

The pre-assessment is explicitly a **heuristic**, not a measured claim. It uses a transparent naive full-context baseline and compares that with Dream's compact persistent context plus a task-relevant file budget. It does not claim that existing coding agents load whole repositories.

![Dream token context pre-assessment](docs/token-savings-preassessment.svg)

Current source-tree pre-assessment: **17,964 estimated tokens without Dream vs 7,931 with Dream**, representing a **55.9% potential reduction**. These values are pre-assessment estimates only; real A/B measurements will replace them as evidence becomes available.

Real measurements are stored separately and become the evidence we use for future product claims. See `TOKEN_INTELLIGENCE.md`.

## Current safety boundary

Dream may create and version its own `.dream/` state. It still has **no authority to modify application source code**. Token estimates are read-only; measured token records write only to Dream-owned `.dream/metrics/` state.
