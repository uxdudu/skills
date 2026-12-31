---
name: ds-tooling
description: Chooses, evaluates, and sets up appropriate design system tooling for tokens, design-to-code integration, component catalogs, visual regression, and CI quality gates. Use for questions about Style Dictionary, DTCG, Figma variables or Code Connect, Storybook, Chromatic, browser snapshot alternatives, and how to connect tools into the existing delivery workflow without imposing a vendor or framework.
---
# Design system tooling

Choose tools to solve an identified workflow problem, not to complete a checklist. Preserve the project's architecture, source of truth, conventions, budget, and deployment model. A small system may need only editable tokens, component examples, and automated checks. A multi-platform library may need a dedicated token pipeline, richer catalog, and controlled publications.

## Establish the requirements

1. Identify the source of truth in design and code, owners, token types and contexts, platforms, target artifacts, consumers, and existing CI and release flow.
2. Identify the workflow bottleneck: repeated exports, mismatched design and code, limited component examples, undetected visual regressions, or inconsistent release gates. Ask what must improve and how the team will verify that improvement.
3. Inspect existing configuration, tool versions, lockfiles, access, licensing and plan requirements, and whether the team can maintain the tool. Confirm support for the actual target platforms and versions in official documentation.
4. Offer the smallest compatible configuration. State which steps remain manual and which checks or tools are optional. Do not replace working tools or add dependencies without a demonstrated need.

| Problem | Consider | Skip or defer when |
| --- | --- | --- |
| Tokens need portable representation and contextual resolution | DTCG format and, where supported, Resolver Module | Existing internal format works and there is no interchange requirement |
| Tokens must generate artifacts for multiple consumers or platforms | Style Dictionary or the existing pipeline | A single consumer already reads canonical tokens with a small reliable generator |
| Design variables need inventory, alignment, or export | Figma API, Plugin API, or approved token integration | Access is unavailable or design variables are not in scope |
| Designers need accurate implementation examples linked to code | Code Connect when supported | Figma is not used, the integration is unavailable, or the component library is not mature enough |
| Developers need a component sandbox and living examples | Storybook or equivalent platform-native catalog | Existing examples and preview tooling already cover component contracts |
| Visual changes need repeatable review | Chromatic or a local/browser screenshot suite | No stable representative fixtures; first make the tests deterministic |
| Design system changes cause regressions in consumers | Existing CI with targeted validation, consumer tests, and preview builds | Avoid duplicating checks already run at the right integration boundary |

## Read the relevant implementation guide

- [Token pipelines and platform export](references/tokens.md): choose DTCG, context resolution, Style Dictionary, or a simpler pipeline.
- [Design and code integration](references/design-code.md): Figma variables, Code Connect, component catalogs, and documentation.
- [Visual testing, CI, and release integration](references/quality.md): stable component states, regression tools, gates, publication versus deployment.

When implementing, start with a narrow representative component or token family. Use documented commands for the installed versions; do not invent configuration or copy a modern API into an older toolchain. Verify generated output against the consumer, not just the build. Keep secrets in the approved secret store; never place API access tokens or service keys in configuration, examples, generated reports, logs or public files. Publishing a mapping, starting a hosted build, releasing a package, and deploying a site are separate operations. Obtain the required authorization for the actual destination and visibility.

Deliver a short tooling decision and rationale, architecture diagram or flow when useful, concrete configuration or commands if requested, ownership, verification evidence, and outstanding limitations. For token-specific design, contrast, typography and documentation work, use the corresponding design system skill if installed. Do not treat this tooling overview as an instruction to modify or publish unrelated artifacts.
