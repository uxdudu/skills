---
name: ds-docs
description: Documents design system components and foundations across supported surfaces — Storybook stories (Docs, Examples, and Variants), the component's own documentation (props, usage, anatomy), and Figma documentation frames (header, variant grid, examples, and component description). Use to create, complete, or update component documentation.
---
# Document the design system

A single source of documentation per component, written once from the code and published across the project’s relevant surfaces, such as the repository itself, Storybook, and Figma. This skill handles the workflow; each project's file IDs, pages, and documentation components belong in its own skill or project rules.

Do not write changelogs, versions, or release notes. Those belong to `ds-release`.


## Before you start

1. Read `AGENTS.md`, `CLAUDE.md`, and the project's documentation guides. They establish what may appear in Storybook, which language to write in, and where each component's contract lives.
2. Look for a project-specific Figma skill. If one exists, use it for anything involving file IDs, scripts, and documentation components, and use this skill for the workflow and copy.
3. Open the documentation of a well-documented component in the project and follow its structure. The goal is to match the established pattern, not invent another one.

## Workflow

1. **Inventory.** List what already exists for the component in code, stories, documentation, and Figma. Compare it against the project's standard and distinguish what is missing, outdated, or already correct. When reviewing, change only what deviates from the standard and report what was left unchanged.
2. **Gather the copy.** Start with the code: API, accepted values, defaults, states, and accessibility. Then consult the project contract and existing documentation. Check every claim against the code; published copy can also be wrong. Record discrepancies between Figma and code instead of silently choosing a side.
3. **Document in code.** Describe props, provide a summary, explain anatomy and when to use or not use the component, following the project's format. See [writing.md](references/writing.md).
4. **Stories.** If Storybook or an equivalent catalog is in use, create or update the project’s expected stories and examples. See [storybook.md](references/storybook.md).
5. **Figma.** If Figma documentation is in scope, use the project’s documentation pattern and link to the code catalog when available. See [figma.md](references/figma.md).
6. **Verify.** Run the supported catalog, open the affected stories, and check links and console. For Figma changes, capture screenshots of changed frames. Confirm the documentation is consistent across the surfaces actually in scope.

## Trace documentation to evidence

For an API, variant, token or accessibility claim, include a source reference at the appropriate granularity (public type/export, implementation, story, Figma mapping or observed interaction). Include representative real or explicitly planned use cases when available. Usage guidance should explain a condition, recommended action, rationale and a concrete misuse or counterexample. Mark inferred claims as such and surface unresolved conflicts and known defects; do not invent examples, variants or guarantees to fill a template. Keep scope local to the documentation request.

## Writing rules

Use short, direct sentences in everyday language for people who design and implement screens. Keep the copy concise: explain what the component is and when to use it, leaving technical details to the API table. Avoid promotional language. Code terminology belongs in the API and component description, not in the frames.

## Report

State what was created, updated, and left unchanged. List discrepancies between Figma and code, components without a Storybook page, claims that could not be confirmed in the code, and anything that requires a person to complete (such as screenshots of Figma's properties panel).
