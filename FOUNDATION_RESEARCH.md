# Dream Foundation Research

This file tracks primary-source references that can strengthen Dream's design-system, architecture, guardrail, component-library, and project-organization foundations.

## Research principle

Dream should not copy another product's visual style. It should study proven system thinking, extract reusable principles, record trade-offs, and adapt those principles to the human's desire and the project's real architecture.

## Core references

### Design Tokens Community Group
- Source: https://www.designtokens.org/
- Specification: https://www.designtokens.org/tr/drafts/format/
- Why it matters: standardized, interoperable design-token representation across tools and platforms.
- Dream lesson: prefer structured primitive, semantic, component, and theme tokens that can be compiled into CSS, framework configuration, native platforms, and future design-tool adapters.

### Atlassian Design System
- Source: https://atlassian.design/design-system/
- Tooling: https://atlassian.design/tools/
- Why it matters: mature separation of foundations, components, patterns, tokens, primitives, linting, and developer tooling.
- Dream lesson: design-system rules should be executable through linting/auditing, not merely documented.

### IBM Carbon Design System
- Source: https://carbondesignsystem.com/
- Components: https://carbondesignsystem.com/components/overview/components/
- Patterns: https://carbondesignsystem.com/patterns/overview/
- Why it matters: strong model for cohesive reusable components, patterns, guidance, and code.
- Dream lesson: every component and pattern should solve an identifiable UI or workflow problem and work as part of a larger system.

### GOV.UK Design System
- Source: https://design-system.service.gov.uk/
- Contribution process: https://design-system.service.gov.uk/community/develop-a-component-or-pattern/
- Contribution criteria: https://design-system.service.gov.uk/community/contribution-criteria/
- Why it matters: patterns are promoted through evidence, user needs, accessibility, review, coded examples, and community learning.
- Dream lesson: the Dream Library must be curated. Generated components/patterns do not become trusted library assets automatically.

### Atomic Design — Brad Frost
- Source: https://atomicdesign.bradfrost.com/
- Methodology: https://atomicdesign.bradfrost.com/chapter-2/
- Why it matters: interfaces can be understood as interconnected systems from small primitives through compositions and complete experiences.
- Dream lesson: maintain hierarchy and composability while avoiding rigid naming when another architecture better matches the project.

### Storybook / Component-Driven Development
- Source: https://storybook.js.org/
- Tutorial: https://storybook.js.org/tutorials/intro-to-storybook/react/en/simple-component
- Why it matters: components can be developed and verified in isolation before being composed into screens.
- Dream lesson: component quality, states, accessibility, visual regression, and variants should be testable independently of pages.

### Microsoft Azure Architecture Center
- Source: https://learn.microsoft.com/en-us/azure/architecture/
- Patterns: https://learn.microsoft.com/en-us/azure/architecture/patterns/
- Why it matters: architecture patterns address recurring system problems but come with explicit trade-offs.
- Dream lesson: never select architecture patterns because they are fashionable. Match a pattern to the actual problem, constraints, and system relationships.

### AWS Well-Architected Framework
- Source: https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
- Why it matters: architecture is continually reviewed against foundational questions, operational qualities, and trade-offs as systems evolve.
- Dream lesson: architecture audit should be continuous, especially after large feature additions or product-direction changes.

### Next.js Project Structure
- Source: https://nextjs.org/docs/app/getting-started/project-structure
- Why it matters: Next.js has required framework conventions while intentionally leaving many organizational decisions to teams.
- Dream lesson: framework adapters should respect required conventions but choose project organization according to complexity, features, domain boundaries, and expected growth rather than imposing one universal folder tree.

## Dream Foundation Model

```text
HUMAN DESIRE
    ↓
VISION
    ↓
FOUNDATIONS
├── color
├── typography
├── spacing
├── geometry / radius
├── borders
├── surfaces / elevation
├── motion
├── imagery
├── iconography
├── accessibility
└── content principles
    ↓
TOKENS
├── primitive
├── semantic
├── component
└── theme
    ↓
PRIMITIVES
    ↓
COMPONENTS
    ↓
PATTERNS
    ↓
EXPERIENCES
```

The visual system must connect to system architecture rather than exist independently:

```text
SYSTEM UNDERSTANDING
    ↓
Domains
    ↓
Relationships
    ↓
Business invariants
    ↓
Data flows
    ↓
Services / APIs
    ↓
Infrastructure
```

Dream connects the two through the Orchestrator, Project Truth, Vision Engine, Build Orchestrator, Guardrails, Anti-Slop Engine, and Experience Engine.

## Dream Library promotion rule

A generated asset should begin as experimental/candidate material. Promotion into a trusted Dream Library asset should consider:

- clear purpose and problem solved
- contexts where it should and should not be used
- accessibility
- responsive behavior
- design-token compliance
- component states and variants
- architecture/dependency requirements
- tests or validation evidence
- human approval and usage evidence
- known trade-offs and failure modes
- anti-slop review
- version and provenance

`Generated ≠ trusted.`

## Release watchlist

Dream should monitor meaningful changes to these foundations and evaluate whether they warrant changes to Dream rather than automatically copying updates.

Priority watch areas:

1. Design Tokens Community Group specifications
2. Atlassian Design System foundations, tokens, primitives, linting, and tooling
3. IBM Carbon components, patterns, platform/library changes
4. GOV.UK Design System releases, component/pattern evidence and contribution standards
5. Storybook component-development/testing capabilities
6. Next.js project structure and framework conventions
7. Microsoft architecture-pattern guidance
8. AWS Well-Architected guidance
9. Important evolution in component-driven and modular design-system methodology

## Update protocol

When a meaningful upstream release is detected:

```text
NEW RELEASE
    ↓
Read primary source
    ↓
Identify actual change
    ↓
Compare with Dream principles
    ↓
Classify
├── no impact
├── useful library knowledge
├── recommended Dream change
└── breaking/urgent compatibility issue
    ↓
Record evidence
    ↓
Human/Dream review
    ↓
Update Dream only when justified
```

Dream must never automatically modify its architecture merely because an upstream system released something new.

> Learn continuously. Adopt deliberately.
