---
name: ds-foundations
description: Audits and maintains the shape, space, and motion foundations of a design system — borders, radii, spacing, shadows and elevation, grids and breakpoints, icons, imagery, and motion. Use for scales, semantic roles, hardcoded values, unused or outdated tokens, accessibility (focus, touch targets, reduced motion), documentation, and visual reports for individual foundations.
---
# Design system foundations

Can be invoked directly, without `ds`. Color belongs to `ds-colors` and typography to `ds-typography`. Locate the editable token source (DTCG JSON, theme, Figma variables, utilities), existing layers (primitive, semantic role, component), modes (density, theme, platform), consumers, and usage guide. Record the scope. For a new project, start with the roles the product needs and any existing scale; do not impose a grid, number of steps, or naming scheme unless requested.

| Requested foundation | Open the reference |
| --- | --- |
| Any foundation: “Is it documented?”, “Does it pass?”, “What is the closest match?”, “Should I create a primitive or a role?”, “Where and how much is it used?”, or a visual report | [Diagnosis and reporting](references/diagnostic.md) |
| Spacing, padding, gap, density | [Spacing](references/spacing.md) |
| Radius, corners, nested radii | [Radius](references/radius.md) |
| Border width and style, dividers, focus ring | [Border](references/border.md) |
| Shadow, elevation, depth in dark mode | [Shadow](references/shadow.md) |
| Breakpoints, columns, gutters, margins, maximum width | [Grid](references/grid.md) |
| Icon size, stroke, touch target, library, accessible name | [Icons](references/icons.md) |
| Photography, illustrations, thumbnails, avatars, aspect ratio, crop, and asset delivery | [Imagery](references/imagery.md) |
| Duration, easing, enter and exit, reduced motion | [Motion](references/motion.md) |

Read only the relevant references. Imagery uses a qualitative and rendered-asset review; it is not an input foundation of the report script. For a request spanning foundations (for example, “the card feels heavy”), start with the one most likely to explain the symptom and reuse the evidence across the others. A review produces findings; a fix includes changing the source, regenerating the tokens, and measuring again.

For each finding, record **location, token, mode, evidence, and impact**. Distinguish objective or contractual rules (out-of-order scale, focus indicator below the minimum, touch target below 24 px, invalid easing curve, lack of `prefers-reduced-motion`) from heuristics (base grid, number of layers, long duration). Group recurring symptoms by root cause. Measuring tokens does not prove the rendered interface works: visible focus, actual touch targets, perceived elevation, and frame-by-frame motion require a browser or device. An empty local search does not prove absence in other products.
