# I Got Dream — Project Plan

## Mission

Build **I Got Dream** as a human–AI creative development framework that translates human desire into distinctive creative vision, executes that vision through a disciplined frontend system, and protects real code through grounded recall, validation, controlled permissions, and recovery.

> **Dream boldly. Execute cautiously. Verify reality. Preserve recoverability.**

---

## Core Operating Model

```text
Human Desire
    ↓
Desire Engine
    ↓
Vision Engine
    ↓
Project Truth / Recall
    ↓
Design System
    ↓
Creation Engine
    ↓
Guardrail Engine
    ↓
Validation + Recovery
    ↓
Quality Output
```

The system must separate **creative freedom** from **code freedom**. The AI may be highly imaginative in presentation while remaining conservative around architecture, data, authentication, APIs, and other protected areas.

---

# Release Roadmap

## DREAM 0.1 — SAFE

### Phase 0 — Foundation & Constitution

**Goal:** Define the project before building it.

### Deliverables
- `README.md`
- `VISION.md`
- `PRINCIPLES.md`
- `ARCHITECTURE.md`
- `TERMINOLOGY.md`
- initial repository structure
- project boundaries and non-goals
- security and recoverability philosophy

### Key decisions
- Define Dream, Desire Engine, Vision Engine, Creation Engine, Recall Engine, Guardrail Engine, and Audit Engine.
- Establish the principle: **inspect before assuming**.
- Establish the principle: **creative freedom is allowed; destructive freedom is not**.
- Define what Dream may modify automatically and what requires elevated permission.

### Exit criteria
- The project can be explained clearly without implementation details.
- Major terms have one agreed meaning.
- Architectural boundaries are documented.

---

### Phase 1 — CLI Core

**Goal:** Build a safe Node.js + TypeScript CLI foundation.

### Initial commands

```bash
dream init
dream inspect
dream doctor
dream audit
dream recall
```

### Core modules

```text
src/
├── cli/
├── core/
├── config/
├── filesystem/
├── project/
├── recall/
├── guardrails/
└── utils/
```

### Capabilities
- detect project root
- detect frontend/backend separation
- detect framework and package manager
- inspect TypeScript/Tailwind/CSS setup
- safe filesystem utilities
- dry-run mode
- structured logging
- file backup abstraction
- manifest handling
- no blind overwrite behavior

### Exit criteria
- `dream inspect` can analyze a real project without modifying it.
- `dream init --dry-run` reports planned changes only.
- filesystem operations are idempotent and tested.

---

### Phase 2 — Project Truth & Recall Engine

**Goal:** Give the AI a grounded, machine-readable view of the actual project.

### Generated state

```text
.dream/
├── project-state.json
├── architecture.json
├── dependencies.json
├── components.json
├── protected-zones.json
├── task-state.json
└── history/
```

### Responsibilities
- inventory files and important directories
- detect components, exports, routes, dependencies, tokens, and config
- record project architecture
- record protected zones
- record current task intent
- provide compact recall context before AI execution

### Reality checks
Dream must verify before allowing assumptions about:
- files
- imports
- installed packages
- exported symbols
- components
- routes
- environment variables
- API contracts when discoverable
- design tokens

### Exit criteria
- Dream can reconstruct reliable project context from disk.
- Known nonexistent references are rejected instead of silently accepted.
- Recall snapshots are reproducible.

---

### Phase 3 — Guardrail & Safe Execution Engine

**Goal:** Prevent model drift and destructive code changes.

### Risk classes

```text
GREEN  — visual styling, layout, safe presentation
YELLOW — components, hooks, local state
ORANGE — routing, API integration, shared business logic
RED    — authentication, payments, database, secrets, permissions, deployment
```

### Guardrails
- Intent Lock
- Protected Zones
- Blast Radius Detection
- Dependency Reality Check
- Architecture Drift Detection
- Diff-before-apply
- checkpoint creation
- rollback support
- low-confidence stop condition
- repeated-failure recall trigger

### Execution pipeline

```text
REQUEST
  ↓
RECALL
  ↓
PLAN
  ↓
RISK ANALYSIS
  ↓
PROPOSED CHANGE
  ↓
DIFF
  ↓
VALIDATE
  ↓
APPLY OR REJECT
```

### Exit criteria
- A frontend task cannot silently modify protected RED areas.
- Unexpectedly large diffs trigger a stop/re-plan path.
- Failed validation can restore the previous checkpoint.

---

# DREAM 0.2 — SYSTEM

## Phase 4 — Design System Injector

**Goal:** Enforce consistent frontend execution.

### Three tiers

```text
Tier 1 — Design Tokens
Tier 2 — Base Components
Tier 3 — Ready-Made Templates
```

### Canonical files

```text
design-system.json
styles/design-tokens.css
components/ui/
components/templates/
.dream/design-manifest.json
DESIGN_SYSTEM.md
AGENTS.md
```

### Commands

```bash
dream design init
dream design add button
dream design add modal
dream design add template dashboard
dream design sync
dream design audit
```

### Audit rules
- no raw HEX/RGB/HSL unless explicitly exempted
- no uncontrolled inline styles
- no arbitrary spacing/radius unless approved
- no duplicate base components
- reuse `components/ui` first
- Tier 3 depends on Tier 2; Tier 2 depends on Tier 1

### Exit criteria
- Generated frontend work follows one design language.
- Violations are reported with file, line, rule, and recommended correction.

---

# DREAM 0.3 — VISION

## Phase 5 — Desire Engine

**Goal:** Translate vague human ambition into structured creative intent.

### Inputs
- desired feeling
- emotional priority
- intensity
- originality
- authority
- energy
- luxury
- playfulness
- trust
- creative reach
- desired/avoid tension statements

### Example

```text
Futuristic — but never gaming-like
Minimal — but never generic
Powerful — but never chaotic
Luxury — but never decorative for its own sake
```

### Output

```text
.dream/creative/desire.json
```

### Exit criteria
- Dream can convert a natural-language creative conversation into stable structured intent.
- The user can recognize the interpretation as matching their intended direction.

---

## Phase 6 — Vision Engine

**Goal:** Turn desire into a coherent visual direction before code generation.

### Responsibilities
- interpret desire
- identify emotional and visual tensions
- propose multiple creative hypotheses
- synthesize user reactions
- generate a Creative Vision Contract

### Output

```text
.dream/creative/creative-direction.json
```

Contains:
- vision statement
- primary and secondary emotions
- visual principles
- anti-patterns
- creative temperature
- creative reach
- motion philosophy
- composition philosophy
- density philosophy
- interaction personality

### Exit criteria
- Dream produces a usable creative direction before implementation.
- Visual decisions can be traced back to the vision contract.

---

# DREAM 0.4 — CREATE

## Phase 7 — Creation Engine

**Goal:** Safely transform vision into implementation.

### Principle

```text
Creative Freedom ≠ Code Freedom
```

Example:

```text
Hero section          Creative 90% | Code 35%
Marketing experience Creative 85% | Code 35%
Dashboard shell      Creative 55% | Code 30%
Navigation           Creative 30% | Code 20%
Form                  Creative 20% | Code 15%
Checkout              Creative 10% | Code 10%
Authentication logic Creative  0% | Code  0%
```

### Responsibilities
- consume Desire + Vision + Project Truth + Design System
- generate implementation plan
- identify allowed files
- produce scoped diffs
- validate against design and architectural rules

### Exit criteria
- Creative output can be distinctive without uncontrolled architectural changes.

---

## Phase 8 — Grounded Recall Protocol

**Goal:** Make failure cause re-grounding, not blind retries.

### Recall triggers
- unknown component
- unknown import
- unknown API
- failed type check
- failed build
- failed tests
- architecture drift
- design-system violation
- intent drift
- unexpectedly large diff
- low confidence
- repeated failure

### Recovery loop

```text
FAILURE / DRIFT
      ↓
STOP
      ↓
RECALL TASK
      ↓
RECALL VISION
      ↓
RECALL PROJECT TRUTH
      ↓
RECALL CONSTRAINTS
      ↓
INSPECT FAILURE
      ↓
REDUCE SCOPE
      ↓
REPLAN
      ↓
RETRY OR ESCALATE
```

### Exit criteria
- Retry behavior is grounded in refreshed project state.
- Repeated failures reduce scope rather than expand it.

---

## Phase 9 — Unified Dream Audit

**Goal:** Produce one trustworthy project health and alignment report.

### Command

```bash
dream audit
```

### Report domains

```text
Project Truth
Architecture
Dependencies
Design System
Intent Alignment
Vision Alignment
Protected Zones
Build / Type Check / Tests
Operational Risk
Creative Alignment
```

### Exit criteria
- A developer can understand whether a proposed or completed AI change is safe, coherent, and aligned.

---

# DREAM 1.0 — PLATFORM

## Phase 10 — AI Adapter Layer

**Goal:** Keep Dream model-agnostic.

```text
Dream Core
   ↓
AI Adapter Interface
   ├── OpenAI
   ├── Anthropic
   ├── Gemini
   ├── Local models
   └── future providers
```

Dream owns:
- project truth
- memory/recall
- rules
- vision
- execution permissions
- audit
- recovery

The model supplies:
- interpretation
- generation
- creative exploration
- implementation proposals

### Exit criteria
- Swapping model providers does not change Dream's safety or design contracts.

---

## Phase 11 — Existing Project Adoption

**Goal:** Bring messy existing frontends under Dream without a destructive rewrite.

### Command

```bash
dream adopt
```

### Migration waves
1. inventory and audit
2. token normalization
3. component consolidation
4. template extraction
5. cleanup
6. guardrail activation

### Exit criteria
- Existing applications can migrate incrementally with rollback at each wave.

---

## Phase 12 — Dream Studio

**Goal:** Add a visual human–AI creative direction surface.

The human should be able to express reactions such as:
- “more alive”
- “less corporate”
- “too safe”
- “this direction feels right”
- “make it quieter”
- “this moment needs to stop people”

Dream translates those reactions into structured changes to the desire and vision models rather than random prompt changes.

### Exit criteria
- Creative iteration becomes a persistent human–AI feedback loop.

---

# Development Order

We will deliberately build **trust before imagination**.

```text
1. Foundation
2. Safe CLI
3. Project Truth
4. Guardrails / Recovery
5. Design System
6. Desire Engine
7. Vision Engine
8. Creation Engine
9. Grounded Recall
10. Unified Audit
11. AI Adapters
12. Adoption
13. Dream Studio
```

The Desire/Vision features are strategically important, but they must sit on top of a code execution system that is already safe and recoverable.

---

# First Implementation Sprint — Phase 0 + Phase 1A

## Sprint objective

Create the smallest trustworthy Dream CLI that can inspect a project without changing it.

## Work items

### A. Repository foundation
- [ ] Create `README.md`
- [ ] Create `VISION.md`
- [ ] Create `PRINCIPLES.md`
- [ ] Create `ARCHITECTURE.md`
- [ ] Create `TERMINOLOGY.md`
- [ ] Add `.gitignore`
- [ ] Add license decision placeholder

### B. TypeScript CLI scaffold
- [ ] `package.json`
- [ ] `tsconfig.json`
- [ ] `src/index.ts`
- [ ] command parser
- [ ] `dream --help`
- [ ] `dream --version`

### C. Project detector
- [ ] locate project root
- [ ] detect `frontend/` and `backend/`
- [ ] detect Next.js / Vite / React
- [ ] detect TypeScript
- [ ] detect Tailwind
- [ ] detect package manager
- [ ] detect git repository

### D. `dream inspect`
- [ ] print detected framework
- [ ] print frontend path
- [ ] print relevant config files
- [ ] print dependencies summary
- [ ] print zero-write guarantee

### E. Safety baseline
- [ ] filesystem wrapper
- [ ] read-only mode
- [ ] dry-run contract
- [ ] structured error handling
- [ ] operation ID for logs

## Sprint acceptance test

Given an existing frontend/backend project:

```bash
dream inspect
```

must return an accurate summary and must create, modify, or delete **zero project files**.

---

# Engineering Principles

1. **Inspect before assuming.**
2. **Plan before writing.**
3. **Diff before applying.**
4. **Never silently cross task boundaries.**
5. **Protected code requires stronger permission than visual code.**
6. **Unknown means inspect, not invent.**
7. **Retries must re-ground on current reality.**
8. **Every destructive operation must be recoverable.**
9. **Creative freedom and code freedom are separate controls.**
10. **Vision must be traceable to human desire.**
11. **Design decisions should be systematic, not random.**
12. **Dream must remain model-agnostic.**

---

# Definition of Success

Dream succeeds when a human can communicate an incomplete creative desire and an AI can:

1. understand the intent behind it,
2. formulate a distinctive visual direction,
3. build within an enforced design system,
4. verify every important assumption against the real project,
5. avoid unrequested architectural changes,
6. recover safely when the model drifts or fails,
7. and produce an outcome that feels intentional rather than templated.

The long-term product is not merely an AI design generator. It is a **controlled imagination layer for human–AI software creation**.
