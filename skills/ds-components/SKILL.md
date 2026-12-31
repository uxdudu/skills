---
name: ds-components
description: Design, compare, and evolve shared design system components and their public contracts. Use whenever building or changing a product screen, UI composition, shared component or variant in a project with an existing design system, fixing shared behavior, reviewing consumer usage, or comparing Figma and code for anatomy, props, defaults, states, accessibility, or token bindings.
---

# Design system components

Work from the existing component contract, design library and actual consumers. Keep a clear boundary between shared components, reusable compositions and screen-level layout.

## Consume before extending

For every UI implementation in an existing system, inspect its public component exports, actual examples, and semantic token source before writing new UI. Use existing controls through their supported public APIs. Compose them into a feature or screen; creating a composition does not justify copying its constituent primitives. Reuse a compatible shared composition if it already exists. If a capability is genuinely missing, identify the gap and propose the smallest extension at its owning layer. Do not silently change global tokens, introduce duplicate primitives, or guess a component API from a screenshot. Read [Composition and reuse](references/composition.md) for examples and targeted verification.

## Choose the workflow

| Requested outcome | Read |
| --- | --- |
| Build a product screen or new composition out of existing components | [Composition and reuse](references/composition.md) |
| Choose, document or validate a reusable screen template (collection, detail, form or overview) | [Screen templates](references/screen-templates.md) |
| Create, fix, or evolve a shared component, variant, or composition | [Implementation](references/implementation.md) |
| Define anatomy, variants, state matrices and patterns for controls, forms, cards, overlays, or feedback | [Component patterns](references/patterns.md) |
| Audit equivalence between a design library and its implementation | [Design-to-code parity](references/parity.md) |
| Align both design and code | Establish discrepancies using the parity workflow, then apply the implementation workflow only to the authorized sources |

When changing a shared primitive, compare representative legacy consumers with the proposed API, including meaningful slots/parts, defaults, required/disabled/error/pending behavior, focus and localization. Document gaps before broad adoption; use ds-migrate for explicitly requested product-wide migration.

For a read-only audit, do not silently change either artifact. Record the version, scope and evidence before comparing. If the design and code disagree, identify which source governs each dimension rather than assuming either is always authoritative.

## Related skills

- Component and foundation documentation across supported surfaces: `ds-docs`.
- Product-wide design system adherence and scoring: `ds-audit`.
- Machine-readable component API, anatomy, states and token contracts: `ds-contracts`.
- Library-wide snapshot drift and reconciliation: `ds-sync`.
- Changes to token definitions and foundations: `ds-colors`, `ds-typography`, or `ds-foundations`.
- Cross-cutting accessibility and WCAG verification: `ds-accessibility`.
- Code quality and safe integration independent of a design system: `design-engineering-quality`.

Use the project's actual validation commands and the corresponding design or runtime evidence. Explain the changes, affected consumers and any limitations. Do not expand into release, publishing or access changes without authorization.
