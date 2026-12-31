---
name: ds-typography
description: Creates, audits, and maintains a design system's typography. Use for size scales, heading hierarchy, composite styles, font families and loading, text readability and accessibility, unbound values and unused styles, Figma text styles and variables, documentation, and token exports for web or native platforms.
---
# Design system typography

Can be invoked directly without `ds`. Locate the editable typography source (tokens, text styles, theme, utilities), existing architecture (per-property primitives, composite styles, component tokens), modes (breakpoint, density, platform), generation mechanism, fonts actually loaded, consumers, and usage guide. Record the scope. In a new project, start with the text roles the product needs (reading, navigation, labeling, typing, displaying numbers) and the family already chosen. Do not propose another font or impose a number of steps, modular ratio, or component layer unless requested.

| Requested deliverable | Open the reference |
| --- | --- |
| Answer “is it well documented?”, “does it pass?”, “what is the closest step?”, “should I create a primitive or style?”, “where and how much do we use it?”, or deliver a visual report | [Question-driven diagnosis and navigable report](references/diagnostic.md) |
| Create or assess the scale, roles, heading hierarchy, or variations by breakpoint and density | [Scale and hierarchy](references/scale.md) |
| Audit, load, or switch families, weights, variable fonts, and fallbacks | [Families and loading](references/fonts.md) |
| Measure text readability and accessibility: size, line height, spacing, measure, zoom, Dynamic Type | [Readability and accessibility](references/readability.md) |
| Find unbound values, duplicate, unused, or outdated styles and document usage | [Inventory, cleanup, and usage guide](references/governance.md) |
| Inspect text styles, typography variables, and unbound text in Figma | [Inspecting Figma](references/figma.md) |
| Standardize names, generate DTCG JSON, configure Style Dictionary, or deliver CSS and iOS outputs | [Contract and export](references/export.md) |

Read only the necessary routes. Creating a scale combines scale + readability; changing families combines families + readability, because differing metrics change apparent size; removing a style combines inventory + consumer verification; exporting uses approved styles and does not redesign the scale. In a general audit, cover available sources and identify gaps. Review produces findings; correction includes source changes, regeneration, and remeasurement. Text contrast belongs to `ds-colors`; here it is tracked only as a pending issue.

For each finding, record **location, style or token, mode, evidence, and impact**. Separate objective rules (unit-bearing line height, light weight on small text, fields below 16 px on the web, headings that invert the hierarchy) from heuristics (spacing, scale ratio, minimum size). Group recurring symptoms by cause. A token measurement does not prove rendered text: loaded fonts, line breaks, truncation, zoom, and Dynamic Type require a browser or device. An empty local search does not prove absence in other products.
