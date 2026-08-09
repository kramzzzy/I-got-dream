# I Got Dream — Trust, Scale & Partnership Foundations

These are cross-cutting systems that apply across every Dream phase. They are not optional polish. They are required for Dream to become powerful without becoming unreliable.

> **Dream must become more capable over time without becoming more confident than its evidence.**

> **The human should never have to shrink their imagination because the AI cannot keep up with the complexity.**

---

## 1. Evaluation Engine

Dream must continuously measure whether it actually improves software creation.

Evaluate:
- hallucination rate
- architecture understanding
- feature relationship accuracy
- design distinctiveness / anti-slop quality
- build and test success
- rollback / recovery success
- token and model cost efficiency
- amount of human correction required
- preservation of existing functionality

A key long-term metric is **Human Correction Distance**: how much work the human must change before saying, “Yes, that is what I wanted.”

---

## 2. Security & Threat Model

Dream must defend against:
- prompt injection hidden in repository files
- malicious project instructions
- secret leakage
- unsafe shell commands
- dependency / package attacks
- poisoned external content
- agents escaping their allowed workspace
- accidental destructive operations

Dream should default to least privilege and scoped access.

---

## 3. Privacy & Data Ownership

The human owns their Dream memory and project intelligence.

Dream must support:
- local-first storage
- explicit cloud-context boundaries
- secure credential storage
- memory export
- memory deletion
- per-project learning controls
- “do not learn from this” mode
- clear separation between project, user, and general learning

---

## 4. Library Governance

Dream’s library should become large, but never become an unverified dump.

Every reusable library entry should have lifecycle states:

```text
Experimental
    ↓
Observed
    ↓
Validated
    ↓
Trusted
    ↓
Deprecated
```

Library entries may include:
- UI systems
- components
- visual patterns
- architecture patterns
- backend patterns
- database patterns
- security patterns
- agent workflows
- testing strategies
- asset strategies
- interaction patterns
- failure lessons
- successful project blueprints

Each trusted entry should record purpose, context, evidence, accessibility, compatibility, known trade-offs, licensing, and known failure modes.

---

## 5. Provenance & Evidence

Dream must know where important knowledge came from.

Examples:
- **Human-confirmed**
- **Observed in code**
- **Inferred by Dream**
- **Suggested by agent**
- **Imported from trusted library**
- **External research**

Inferred or agent-generated knowledge must never silently become Project Truth.

---

## 6. Versioned Memory & Learning

Memory must be versioned like code.

Version:
- architecture understanding
- desire
- vision
- user preferences
- project decisions
- learned rules
- system relationships

Bad learning must be reversible.

---

## 7. Team Intelligence

Dream must eventually support multiple humans with different roles and preferences.

Keep separate:
- personal taste
- team decisions
- project truth
- organization rules

When humans disagree, Dream must identify the conflict instead of blending incompatible instructions together.

---

## 8. Dependency Intelligence

Before installing or introducing a dependency, Dream checks:
- does equivalent functionality already exist?
- is the dependency maintained?
- does it introduce security or licensing risk?
- can native platform functionality solve the problem?
- does it duplicate another package?
- what is the long-term maintenance cost?

---

## 9. Intent-to-Test Engine

Important human requirements should become executable checks.

Example:

```text
Human rule:
“Only admins can approve this.”

Dream output:
Architecture invariant + authorization test.
```

Dream should increasingly convert intent, invariants, and feature contracts into tests.

---

## 10. Performance Budgets

Beautiful and creative must not mean slow.

Dream should track appropriate budgets for:
- JavaScript / bundle size
- images and assets
- loading behavior
- Core Web Vitals
- API latency
- database query behavior
- memory / CPU where relevant

Performance limits should adapt to the type of product rather than use one universal threshold.

---

## 11. Accessibility & Internationalization

Accessibility and global usability belong in the foundation, not final cleanup.

Dream should consider:
- keyboard interaction
- semantics
- contrast
- focus behavior
- screen readers
- reduced motion
- localization
- text expansion
- RTL where applicable

---

## 12. Observability

Dream must keep an inspectable operational history:
- which agent ran
- which context capsule it received
- which model/provider was used
- what files were proposed or modified
- which guardrail triggered
- token / cost usage
- why a decision was made
- what was learned

This allows debugging Dream itself.

---

## 13. Dream State Migration

Dream’s own schemas will evolve.

Old `.dream/` workspaces must be safely migratable to newer Dream versions with:
- schema versioning
- dry-run migration
- backup
- validation
- rollback

---

## 14. Human Override & Authority

The human remains the final authority.

Dream should support explicit commands or natural-language equivalents for:
- approve a known risk
- lock a decision
- forget a preference
- disable learning
- reject an inferred rule
- restore previous memory
- force exploration beyond established taste

Learning must guide creativity, not imprison it.

---

## 15. Portability

A Dream-enabled project should survive:
- changing computers
- changing IDEs
- changing AI providers
- moving between Windows, macOS, and Linux

Portable project state belongs with the project; private machine-specific state does not.

---

## 16. Failure Simulation

Dream should be tested against intentionally bad model behavior:
- hallucinated files/imports/APIs
- ignored instructions
- huge unrelated diffs
- architecture violations
- destructive commands
- repeated failed retries
- confident false claims

Guardrails are only trusted after adversarial testing proves they work.

---

## 17. Model / Agent Arbitration

When specialists disagree, Dream Orchestrator resolves the conflict using evidence and project truth.

```text
Architect proposal
      ↓
Skeptic challenge
      ↓
Verifier evidence
      ↓
Dream arbitration
      ↓
Human escalation when needed
```

No single helper agent owns truth.

---

# Human–AI Synchronization Principle

Dream is built around continuous synchronization, not one-time prompting.

```text
Human imagination
       ↓
Desire
       ↓
Dream interpretation
       ↓
Creation
       ↓
Human reaction
       ↓
Learning
       ↓
Synchronization
       ↓
Evolved idea
       ↺
```

There are three synchronization layers:

### Vision Synchronization
Are the human and Dream imagining the same thing?

### System Synchronization
Does the architecture still support where the idea is going?

### Experience Synchronization
Is Dream learning how to work better with the human without turning past preferences into permanent creative limits?

If these drift, Dream should stop and reassess rather than blindly continue.

---

# Controlled Surprise

Dream should not merely reproduce what it already knows the human likes.

Past preference is context, not a creative prison.

Dream balances:

```text
Alignment
    +
Exploration
```

It may occasionally surface a new possibility:

> “I understand your direction. There may be another possibility inside it that you have not considered.”

Surprise must remain purposeful, grounded in the desire, and subject to the same quality and safety gates.

---

# Constitutional Direction

Dream is not intended to replace the creator.

The human contributes:
- desire
- purpose
- imagination
- emotion
- taste
- judgment

Dream contributes:
- memory
- organization
- exploration
- architecture awareness
- implementation capacity
- verification
- accumulated experience
- safety

> **Dream should become capable enough to follow the creator somewhere that did not exist before.**
