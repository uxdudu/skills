# Design System Skills for AI Agents

A collection of [Agent Skills](https://agentskills.io/specification) by [Eduardo Amaral](https://eduardoamaral.me) to help AI agents create, consume, audit, and maintain design systems. The skills are designed to work with a project’s existing language, framework, tools, and source-of-truth conventions.

Make the system understandable to people and agents: expose semantic tokens, component contracts, examples, supported states and composition rules. Ground changes in actual design and code, and verify them before shipping.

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

## Use only what you need

The collection is modular. Install a single specialist, or the full collection and let the router load the relevant instructions progressively. Installing all skills does not mean their entire contents are loaded for every request.

| Mode | Skills |
| --- | --- |
| Contextual, automatically eligible | Component reuse, foundation/token work, accessibility, architecture, contracts, documentation, content, tooling, platforms and governance; the agent chooses only what applies. |
| Explicitly invoked workflow | `ds-audit`, `ds-sync`, `ds-tokens-map`, `ds-migrate`, `ds-release`. These do not launch automatically in supported clients. |
| Orchestrate multiple specialties | `ds`, including a progressive build from scratch when requested. |

Examples: invoke `ds-sync` to compare Figma and code, `ds-release` for a release, or `ds` to start a complete system. In Claude Code, use the slash command (for example, `/ds-sync`); in Codex CLI, use `$ds-sync`. Explicit selection is also available through supported skill pickers. The collection provides client-specific invocation settings for [Claude Code](https://code.claude.com/docs/en/skills) and [Codex](https://learn.chatgpt.com/docs/build-skills); other agents may not implement these metadata fields.

For day-to-day screen work, the components skill should discover and compose existing public controls and semantic tokens before creating anything. Do not run a full audit, generate a full token map, synchronize a library or release a package simply because the user asked for a screen.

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
| [DS Foundations](skills/ds-foundations/SKILL.md) | Audit borders, radii, spacing, elevation, layout, icons, imagery, and motion. |
| [DS Components](skills/ds-components/SKILL.md) | Evolve shared components and verify individual design-code contracts. |
| [DS Contracts](skills/ds-contracts/SKILL.md) | Describe machine-readable component contracts for reliable agent consumption and validation. |
| [DS Sync](skills/ds-sync/SKILL.md) | Track drift across design and code snapshots, with evidence and a reviewable reconciliation plan. |
| [DS Docs](skills/ds-docs/SKILL.md) | Document components and foundations across code, catalogs and Figma. |
| [DS Tokens Map](skills/ds-tokens-map/SKILL.md) | Visualize token dependencies, modes and usage in an interactive report. |
| [DS Audit](skills/ds-audit/SKILL.md) | Measure product-wide adherence against a declared design system. |
| [DS Accessibility](skills/ds-accessibility/SKILL.md) | Evaluate WCAG, inclusive interaction, contrast, motion, and assistive technology behavior. |
| [DS Architecture](skills/ds-architecture/SKILL.md) | Plan token layers, naming, themes, scales, and platform contracts. |
| [DS Governance](skills/ds-governance/SKILL.md) | Define ownership, contribution, adoption, DesignOps and safeguards for shared changes. |
| [DS Research](skills/ds-research/SKILL.md) | Research consumer needs, validate gaps, run pilots and prioritize evidence-based improvements. |
| [DS Content](skills/ds-content/SKILL.md) | Translate brand identity, voice, tone and reusable content patterns into system contracts. |
| [DS Platforms](skills/ds-platforms/SKILL.md) | Adapt shared token and component contracts to web, native and hybrid implementations. |
| [DS Tooling](skills/ds-tooling/SKILL.md) | Choose and configure token generation, catalogs, visual review, and CI tooling. |
| [DS Migrate](skills/ds-migrate/SKILL.md) | Plan and execute explicitly requested incremental adoption of an existing design system in products. |
| [DS Release](skills/ds-release/SKILL.md) | Prepare, validate and publish releases through the project's existing workflow. |

Read the [Design System guide](docs/design-system.md) for examples and more detail.

## Create, consume, and govern a design system

| Journey | Start here |
| --- | --- |
| Create or restructure the system | `ds` → research, architecture, foundations, platform and component contracts. |
| Consume it in everyday UI work | `ds-components` → find a component or screen template by purpose, reuse public tokens and components, verify the affected interface. |
| Migrate a legacy product | `ds-migrate` → inventory, readiness, pilot, reviewed adoption waves and regression evidence. |
| Govern and improve it | `ds-governance` → capture genuine gaps; explicitly invoke audit, synchronization or release when needed. |

## Make a design system agent-ready

1. Use DS Architecture to define token roles, naming, modes and platform boundaries.
2. Use DS Contracts and DS Docs to record component APIs, anatomy, states, composition and usage.
3. Give agents an explicit project entry point with approved imports, source-of-truth paths, a contract-derived discovery catalog and examples (DS Contracts and DS Governance).
4. Verify design-code alignment with DS Sync and readiness/adherence with DS Audit and DS Accessibility.
5. Ship through the existing tooling and release workflow, with evidence from checks and a reviewable list of genuine gaps.

## Example requests

- "Audit the checkout against our design system and prioritize fixes."
- "Document our Select component in Figma and Storybook."
- "Compare the Figma button variants with our public component API."
- "Build a token map and highlight broken or unused aliases."
- "Compare the design library and code snapshots, and prepare a reconciliation plan."
- "Choose a token naming convention and define how our themes and scales fit together."
- "Make our component library discoverable for AI coding agents without introducing new primitives."
- "Create and validate machine-readable contracts for the existing Button and TextField."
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

## Synchronization example

The [DS Sync comparator](skills/ds-sync/references/snapshots.md) includes synthetic design and code snapshots for detecting drift without changing either source.

## Development

The collection contains 22 independently installable skills. Each has a `SKILL.md` entry point; more detailed guidance and tools are bundled with the relevant skill.

Run the tests for the Design System tools:

```bash
node --test tests/*.test.mjs
```

The [older Figma export guide](docs/figma-design.md) is retained as a separate reference. It may require updated tool names in newer integrations.

For behavioral evaluation of agents, see the [evaluation protocol](docs/evaluation.md). Unit tests validate the bundled scripts; agent quality requires controlled trials and review.

## Related work

We use public design system work as references, including [Southleft’s DS Audit](https://github.com/southleft/ds-audit), [Figmalint](https://github.com/southleft/figmalint), and [DS Contracts](https://dscontracts.pages.dev/). We also draw on [Nayara Marques’s AI-ready design system case study](https://nayaramarques.com/design-system) and its [public framework](https://github.com/nayyymarques-eng/ai-ready-design-system) for the relationship between contracts, screen templates, verification and contribution triage. These are independent tools and approaches; the skills here are original guidance and examples, not wrappers or forks. DS Contracts is a candidate format in public beta, not a formal standard.

## Author

[Eduardo Amaral](https://eduardoamaral.me) · Product Design & Design Engineering

[design.how](https://github.com/arla6ka/design.how) is a further reference for staged adoption, regression checks and evidence-based component documentation. The workflows here are independently written and adapt to the consumer’s existing platform, tools and permissions.
