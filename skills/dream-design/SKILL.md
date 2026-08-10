---
name: dream-design
description: Create or redesign distinctive, project-aware web interfaces while preserving established patterns and guardrails. Use for landing pages, dashboards, application screens, components, design systems, responsive UI work, visual polish, and requests to make an interface feel more intentional, premium, expressive, or brand-specific.
---

# Dream Design

Design and implement interfaces from project evidence rather than generic templates. Use Dream CLI project intelligence when available.

## Workflow

1. Run `dream inspect` before proposing design changes. Identify the framework, source roots, existing components, styling approach, and project boundaries.
2. Read the relevant interface files and existing design tokens once. Preserve an established design system unless the request explicitly replaces it.
3. State a compact direction covering palette, typography, layout, motion, and one signature element. Make each choice specific to the product and audience.
4. For substantial work, lock intent with `dream task start --type visual <description>`.
5. Check proposed paths with `dream guard --type visual <paths...>` before editing sensitive or unusually broad areas.
6. Implement the smallest coherent set of changes. Reuse existing components and dependencies when they fit.
7. Confirm desktop and mobile behavior, keyboard focus, readable contrast, loading and empty states, and reduced-motion behavior where animation exists.

## Design Standard

- Treat the hero or primary screen as the visual thesis, not a container for generic cards.
- Choose expressive, purposeful typography. Avoid defaulting to Inter, Roboto, Arial, or system fonts in a new visual direction.
- Define a clear palette with CSS variables or the project's token system. Avoid an unmotivated purple-on-white or default dark dashboard look.
- Spend visual boldness in one place. Keep supporting structure disciplined.
- Use motion only where it explains hierarchy or creates a meaningful entrance.
- Write interface copy in plain language from the user's point of view.
- Avoid placeholder content when real project content is available.

## Safety

- Do not overwrite unrelated user work.
- Do not alter authentication, billing, secrets, infrastructure, or database code for a visual task without explicit approval.
- Do not add a dependency when native CSS or an existing package is sufficient.
- Do not claim validation that was not performed.
