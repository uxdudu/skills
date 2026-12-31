# Skills for Product Designers

A growing collection of agent skills by [Eduardo Amaral](https://github.com/uxdudu) for designing, building, and reviewing better digital products.

These skills are framework-agnostic and follow the [Agent Skills](https://agentskills.io/specification) format. They help AI coding agents collaborate with designers while respecting the conventions of each project.

## Install

Install from the repository using the [Skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add uxdudu/skills
```

Or install one skill at a time:

```bash
npx skills add uxdudu/skills --skill design-critique
npx skills add uxdudu/skills --skill design-engineering-quality
npx skills add uxdudu/skills --skill idiomatic-ui-code
```

You can also copy the individual skill folder, including its references, to your agent's project skills directory (for example, `.agents/skills/` in Codex or `.claude/skills/` in Claude Code).

## Available skills

| Skill | Purpose |
| --- | --- |
| [Design Critique](skills/design-critique/SKILL.md) | Reviews interfaces against UX principles, accessibility and visual consistency, delivering prioritized improvements. |
| [Design Engineering Quality](skills/design-engineering-quality/SKILL.md) | Helps design and engineering teams implement and review maintainable frontend code, reuse design systems and protect existing behavior. |
| [Idiomatic UI Code](skills/idiomatic-ui-code/SKILL.md) | Writes and reviews frontend code using the conventions of the project’s framework, with guidance for component libraries and adapters. |

## Example prompts

- "Review this screen using Design Critique and prioritize the issues."
- "Use Design Engineering Quality to adjust this component without changing its behavior."
- "Review this UI pull request for component reuse, accessibility, code quality and regression risk."
- "Review this component using Idiomatic UI Code. Simplify the implementation while preserving the public API."

## Repository structure

```text
skills/
  design-critique/
    SKILL.md
  design-engineering-quality/
    SKILL.md
    references/
      architecture.md
      review.md
  idiomatic-ui-code/
    SKILL.md
    references/
      frameworks.md
docs/
  figma-design.md
```

The [older Figma export guide](docs/figma-design.md) is retained as a separate reference. It may require different tool names in newer integrations.

## Author

[Eduardo Amaral](https://eduardoamaral.me) • Product Design & Design Engineering
