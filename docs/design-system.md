# DS Skills

A collection of skills for maintaining a design system across different projects. Start with `ds` when the work spans multiple areas, or invoke the relevant specialist directly. The brand rules, platform, tools, and sources of truth come from the project at hand.

| Skill | When to use it |
| --- | --- |
| `ds` | Route requests and combine specialists without repeating the diagnosis |
| `ds-colors` | Create palettes and modes, measure contrast, audit usage and variables, document roles, and distribute tokens |
| `ds-typography` | Audit scales, styles, fonts, readability, and usage; map unbound values and export typography tokens |
| `ds-foundations` | Audit borders, radii, spacing, shadows, grids, icons, imagery, and motion, with a visual report for each foundation |
| `ds-components` | Evolve shared components and compare individual Figma and code contracts |
| `ds-contracts` | Create and validate machine-readable contracts for safe agent reuse |
| `ds-sync` | Compare normalized design and code snapshots and plan library-wide reconciliation |
| `ds-architecture` | Establish layers, token nomenclature, scales, modes, and platform contracts |
| `ds-governance` | Establish contribution, ownership, change approvals, adoption, DesignOps, and agent safeguards |
| `ds-research` | Research consumer needs, test assumptions, run pilots and prioritize system improvements |
| `ds-content` | Align brand expression, voice, tone, accessible copy and reusable content patterns |
| `ds-platforms` | Adapt token and component contracts to web, native iOS/Android and hybrid implementations |
| `ds-tooling` | Choose and configure token generation, documentation catalogs, visual testing, and CI |
| `ds-migrate` | Plan and carry out explicitly requested incremental product adoption of an existing design system |
| `ds-release` | Prepare and publish an authorized release using the project’s existing distribution and deployment workflow |
| `ds-docs` | Document components and foundations: Storybook stories, component documentation, and Figma frames |
| `ds-tokens-map` | Interactive token map with mode switching, usage by file, unused tokens, and broken references |
| `ds-audit` | Score product adherence to the DS from 0 to 100, with a table of locations to fix |
| `ds-accessibility` | Evaluate WCAG criteria, inclusive interaction and assistive technology behavior |

## Installation

From a consuming project, install from a local checkout with `npx skills add /path/to/skills` (replace the path with the actual folder). Use `--list` to inspect or `--skill ds-colors` to install only that specialist. Select the router and all eighteen specialists to give it access to every design-system workflow. The public collection is `uxdudu/skills`: `npx skills add uxdudu/skills`. No npm package publication is required. Invocation prefixes depend on the agent: use `$ds-colors` in Codex or `/ds-colors` in clients that expose skills as slash commands.


## Workflow selection

Invoke an individual skill for a bounded task or `ds` to orchestrate a broader workflow. The five explicit-only workflows are `ds-audit`, `ds-sync`, `ds-tokens-map`, `ds-migrate`, and `ds-release`. Contextual implementation tasks should still verify existing components, semantic tokens, and affected behavior without automatically running a whole-library workflow. See the router for staged system construction.

## Example requests

- `ds`: "The button loses contrast in dark mode; find out whether it is the theme alias or the component and fix it at the source."
- `ds-colors`: "Start from our brand color, preserve the original value, and propose action roles in light and dark modes with measured contrast pairs."
- `ds-colors`: "In this design file, find unbound fills and undocumented variables. Separate confirmed absence from an inaccessible library."
- `ds-colors`: "Generate the foundation DTCG JSON and verify that aliases resolve to the expected values in CSS and Swift."
- `ds-typography`: "Audit hierarchy and readability across modes, suggest the nearest scale step that fixes each issue, and find unbound typography values in code."
- `ds-foundations`: "Generate a radius report: check nested card and dialog radii, unbound CSS values, and unused tokens."
- `ds-foundations`: "Does our motion respect reduced-motion preferences? Identify long durations and inappropriate entrance easing curves."
- `ds-docs`: "Document the Select component: stories, code descriptions, and Figma frames."
- `ds-tokens-map`: "Generate a token map with light and dark modes and show what is unused."
- `ds-audit`: "Audit the checkout against the DS and give me a score with the locations to fix."
- `ds-release`: "Update the DS on GitHub."

## Maintenance

Each subfolder of `skills/` can be installed independently. To add a specialist, create `skills/<name>/SKILL.md` with `name` and `description`, add its route to `skills/ds/SKILL.md`, and test discovery and selective installation in a disposable folder. `node --test tests/*.test.mjs` covers color, typography, and foundations tools, the token map, the audit, and the release plan. The Style Dictionary examples have separate builds in `skills/ds-colors/examples/style-dictionary` and `skills/ds-typography/examples/style-dictionary`.

The perceptual scale and contextual contrast approach was inspired by the `better-colors` skill. These guides are independent of it and link to the relevant specifications. The package contains no credentials, private fonts, or client project dependencies.
