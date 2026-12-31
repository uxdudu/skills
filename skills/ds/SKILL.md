---
name: ds
description: Routes design system tasks to the installed specialist for colors, typography, foundations, shared components and design-code parity, machine-readable contracts, documentation, token maps, adherence audits, architecture, synchronization, governance, research, brand and content, accessibility, platform implementation, tooling, or releases. Use for design system work spanning multiple specialties, constructing a system from scratch, or when the intended workflow is unclear.
---

# Design system

Identify the requested outcome, read project instructions, and load the installed specialist that matches the task. Naming a specialist alone is not the deliverable.

| Request | Skill |
| --- | --- |
| Color palettes, themes, contrast, aliases, Figma variables, and exports | `ds-colors` |
| Type scales, fonts, text styles, readability, and typography exports | `ds-typography` |
| Borders, radii, spacing, shadows, grids, icons, imagery, and motion | `ds-foundations` |
| Shared component implementation, variants, API, and individual design-code parity | `ds-components` |
| Author or validate machine-readable component contracts and agent consumption | `ds-contracts` |
| Library-wide synchronization, snapshots, drift, and reconciliation | `ds-sync` |
| Establish or restructure token architecture, scales, names, modes, and platform contracts | `ds-architecture` |
| Contribution, ownership, adoption, change review, DesignOps, and AI safeguards | `ds-governance` |
| Research consumer needs, validate opportunities, test pilots, and prioritize roadmap | `ds-research` |
| Brand expression, voice and tone, inclusive interface content, or content patterns | `ds-content` |
| Implement or adapt the system for web, native mobile, or hybrid platforms | `ds-platforms` |
| Select or configure token pipeline, catalog, visual testing, and CI tooling | `ds-tooling` |
| Component or foundation documentation in code, catalog, and Figma | `ds-docs` |
| Interactive token dependency and usage map | `ds-tokens-map` |
| Product-wide adherence, library health, and AI handoff readiness | `ds-audit` |
| WCAG accessibility audit, assistive technology, and inclusive interaction | `ds-accessibility` |
| Migrate existing product consumers to an approved target system | `ds-migrate` |
| Versioning, changelog, release readiness, and authorized publication | `ds-release` |

In a package checkout, specialists live at `skills/<name>/SKILL.md`. If one is not installed, state the missing skill and how to install it; do not pretend to have executed it.

When a task spans specialties, follow the dependency order. For example, a danger button that loses contrast in dark mode starts with colors; move to components only if the component misuses the token. A mismatch between one Figma variant and the implementation starts with component parity; recurring drift across a library starts with synchronization. Reuse evidence and return one coherent result. Keep audits read-only unless corrections are requested. For an explicit product adoption/migration request, use ds-migrate. An unclear whole-product request starts with bounded diagnosis and a proposed plan, never an automatic migration. Distinguish creating a system, replacing legacy consumer implementations, and synchronizing design/code.

## Building or restructuring a complete design system

For a broad request, use [the progressive build workflow](references/build-workflow.md). Load specialists only when the next deliverable needs them. Do not load the entire collection into context. If explicitly requested checks or releases are needed, invoke the named skill through the client; if a client prevents internal invocation of a manual-only skill, provide the exact next command rather than bypassing that behavior. A complete design-system build does not by itself authorize external publication.
