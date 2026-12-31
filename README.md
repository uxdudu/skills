# Skills for Product Designers

A collection of agent skills by [Eduardo Amaral](https://eduardoamaral.me) for designing, building, reviewing, and maintaining digital products. Built on the [Agent Skills](https://agentskills.io/specification) format, with guidance that adapts to each project's existing tools and conventions.

## Install

```bash
npx skills add uxdudu/skills
```

Explore the catalog or install a single skill:

```bash
npx skills add uxdudu/skills --list
npx skills add uxdudu/skills --skill ds-docs
```

Use the [Skills CLI](https://github.com/vercel-labs/skills) or copy a skill's entire folder into your agent's project skills directory (`.agents/skills/` for Codex or `.claude/skills/` for Claude Code). Install the linked specialists when using the Design System router.

## Product design & engineering

| Skill | What it does |
| --- | --- |
| [Design Critique](skills/design-critique/SKILL.md) | Evaluate interface usability, visual hierarchy, accessibility and user experience. |
| [Design Engineering Quality](skills/design-engineering-quality/SKILL.md) | Ship maintainable frontend code with existing tokens, components, and behavior intact. |
| [Idiomatic UI Code](skills/idiomatic-ui-code/SKILL.md) | Write and review code in the conventions of the project's actual framework. |

## Design systems

Start with [DS](skills/ds/SKILL.md) for multi-step work, or install a specialty directly.

| Skill | What it does |
| --- | --- |
| [DS Colors](skills/ds-colors/SKILL.md) | Create and audit color scales, semantic roles, contrast, themes and exports. |
| [DS Typography](skills/ds-typography/SKILL.md) | Audit and evolve text scales, fonts, readability and typography tokens. |
| [DS Foundations](skills/ds-foundations/SKILL.md) | Audit borders, radii, spacing, elevation, layout, icons and motion. |
| [DS Components](skills/ds-components/SKILL.md) | Evolve shared components and verify parity between design and code. |
| [DS Docs](skills/ds-docs/SKILL.md) | Document components and foundations across code, catalogs and Figma. |
| [DS Tokens Map](skills/ds-tokens-map/SKILL.md) | Visualize token dependencies, modes and usage in an interactive report. |
| [DS Audit](skills/ds-audit/SKILL.md) | Measure product-wide adherence against a declared design system. |
| [DS Release](skills/ds-release/SKILL.md) | Prepare, validate and publish releases through the project's existing workflow. |

Read the [Design System guide](docs/design-system.md) for examples and more detail.

## Example requests

- "Audit the checkout against our design system and prioritize fixes."
- "Document our Select component in Figma and Storybook."
- "Compare the Figma button variants with our public component API."
- "Build a token map and highlight broken or unused aliases."
- "Improve this component's UI without changing its data flow."

## Report examples

These are example outputs generated from synthetic fixtures. Download or open the HTML files locally to interact with them.

| Example | Generated report |
| --- | --- |
| Colors | [Color inventory and contrast](skills/ds-colors/examples/color-report/report.html) |
| Typography | [Typography inventory](skills/ds-typography/examples/type-report/report.html) |
| Foundations | [Spacing](skills/ds-foundations/examples/spacing/report.html), [radius](skills/ds-foundations/examples/radius/report.html), [motion](skills/ds-foundations/examples/motion/report.html) |
| Tokens | [Interactive dependency map](skills/ds-tokens-map/examples/product-map/index.html) |
| Audit | [Design system adherence](skills/ds-audit/examples/product/report/report.html) |

## Development

The collection contains 12 independently installable skills. Each has a `SKILL.md` entry point; more detailed guidance and tools are bundled with the relevant skill.

Run the tests for the Design System tools:

```bash
node --test tests/*.test.mjs
```

The [older Figma export guide](docs/figma-design.md) is retained as a separate reference. It may require updated tool names in newer integrations.

## Author

[Eduardo Amaral](https://eduardoamaral.me) · Product Design & Design Engineering
