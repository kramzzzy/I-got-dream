# Dream Design Feature Library

## Surface & Border Language

Dream should treat borders, corners, framing, and surface geometry as part of the creative direction—not as random decoration.

### Supported surface styles

- **Rounded Soft** — smooth rounded corners for friendly, calm, approachable interfaces.
- **Rounded Strong** — larger radii for expressive sections, hero modules, and bold product surfaces.
- **Sharp / Square** — precise 0–small radius geometry for technical, editorial, industrial, or authoritative design.
- **Boxed** — clearly framed sections and components with intentional borders and spacing.
- **Floating Box** — elevated visual grouping using restrained shadow, border, or contrast where appropriate.
- **Inset Box** — contained or recessed surfaces for controls, data regions, editors, or workspaces.
- **Cut Corner** — clipped/notched corners for futuristic, technical, or experimental identities.
- **Asymmetric Radius** — different corner treatment per edge to create a unique composition without random decoration.
- **Pill** — reserved mainly for compact controls, tags, toggles, and selected CTAs rather than entire interfaces.

### Border styles

- Hairline
- Solid structural border
- Double-line frame
- Offset border
- Partial border
- Corner-only frame
- Bracket frame
- Notched border
- Accent edge
- Inner stroke
- Outer stroke
- Layered frame
- Dashed / technical guide
- Grid-derived border
- Section divider border
- Interactive border that changes on hover/focus

### Unique border language

Dream may generate custom border systems when they support the user's desire, such as:

- architectural framing
- editorial rules
- sci-fi/technical brackets
- luxury thin-line framing
- industrial panels
- hand-drawn/organic edges
- geometric cutouts
- asymmetric frames
- corner markers
- segmented outlines

These should be generated from a coherent **Border Language Contract** rather than one-off arbitrary CSS.

Example:

```json
{
  "surfaceLanguage": {
    "baseRadius": "small",
    "heroRadius": "none",
    "controlRadius": "medium",
    "cardStyle": "open",
    "borderStyle": "corner-frame",
    "borderWeight": "hairline",
    "edgePersonality": "architectural"
  }
}
```

## Anti-Slop Rules

- Do not round every container by default.
- Do not use cards simply to group every piece of content.
- Do not mix many unrelated radius values.
- Do not use decorative borders without a purpose tied to the vision.
- Avoid generic `rounded-2xl + shadow + border` repetition.
- Prefer one coherent surface language across the product.
- Unique borders must remain responsive and accessible.
- Focus states must remain clearly visible even when custom borders are used.

## Creative Decision Rule

Every edge treatment should answer at least one question:

1. Does it reinforce the desired emotion or identity?
2. Does it improve hierarchy or grouping?
3. Does it improve interaction clarity?
4. Does it make the product more distinctive without hurting usability?

If none apply, Dream should simplify or remove the treatment.

## Future Library Direction

Dream should eventually maintain reusable surface-language presets such as:

- Quiet Editorial
- Architectural Precision
- Soft Human
- Industrial Command
- Technical Future
- Luxury Frame
- Brutalist Grid
- Organic Flow
- Minimal Open
- Experimental Geometry

Presets are starting points only. The Vision Engine may combine or evolve them into a project-specific language based on the user's desire.
