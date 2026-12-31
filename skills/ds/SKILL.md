---
name: ds
description: Routes design system tasks to the installed specialist for colors, typography, foundations, shared components and design-code parity, documentation, token maps, adherence audits, or releases. Use for design system work spanning multiple specialties or when the intended workflow is unclear.
---

# Design system

Identify the requested outcome, read project instructions, and load the installed specialist that matches the task. Naming a specialist alone is not the deliverable.

| Request | Skill |
| --- | --- |
| Color palettes, themes, contrast, aliases, Figma variables, and exports | `ds-colors` |
| Type scales, fonts, text styles, readability, and typography exports | `ds-typography` |
| Borders, radii, spacing, shadows, grids, icons, and motion | `ds-foundations` |
| Shared component implementation, variants, API, and design-code parity | `ds-components` |
| Component or foundation documentation in code, catalog, and Figma | `ds-docs` |
| Interactive token dependency and usage map | `ds-tokens-map` |
| Product-wide adherence score and prioritized findings | `ds-audit` |
| Versioning, changelog, release readiness, and authorized publication | `ds-release` |

In a package checkout, specialists live at `skills/<name>/SKILL.md`. If one is not installed, state the missing skill and how to install it; do not pretend to have executed it.

When a task spans specialties, follow the dependency order. For example, a danger button that loses contrast in dark mode starts with colors; move to components only if the component misuses the token. A mismatch between a Figma variant and the implementation starts with component parity. Reuse evidence and return one coherent result. Keep audits read-only unless corrections are requested.
