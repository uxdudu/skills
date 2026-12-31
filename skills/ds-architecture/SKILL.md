---
name: ds-architecture
description: Designs a design system architecture from scratch or restructures an existing one. Use for choosing platforms and distribution, token and component layers, naming conventions, scale foundations, semantic roles, themes and density modes, design-code contracts, compatibility, migration, and governance before implementation.
---
# Design system architecture

Establish the contracts that let a design system evolve without breaking consumers. Start with the product's needs, not a predetermined token taxonomy, library, or technology stack.

## 1. Understand the scope

- Identify products, teams, target platforms (web, iOS, Android, or others), and consumer workflows. Record accessibility requirements, supported themes, density, localization, brand constraints, and release ownership.
- For an existing system, inspect the editable source, generated assets, component APIs, design libraries, dependencies, recurring inconsistencies, and consumers. Distinguish a genuine architectural constraint from a historical implementation choice.
- Choose supported platforms and delivery mechanisms intentionally. A CSS custom property, native asset catalog, Kotlin resource, Figma variable, and component API have different constraints. Share meaning where possible; do not require identical implementation across platforms.
- Decide which source owns each contract. A repository may own portable token definitions while Figma owns design components; a variable library may be the editable token source if a reliable export workflow exists. Avoid two independent editable copies of the same value.

## 2. Define foundation scales

Choose scale parameters against representative screens, content, and interaction states. Existing product rhythm and platform constraints take precedence over arbitrary uniformity.

| Foundation | Architecture decision |
| --- | --- |
| Spacing | Base unit, permitted small exceptions, scale steps and density-dependent semantic roles. |
| Typography | Supported font families and fallbacks, role-based text styles, sizes, line heights, responsive or platform-specific behavior, and font loading. |
| Shape | Radius and border width scales, roles for nested surfaces, and focus indicator treatment. |
| Color | Primitive palettes, semantic foreground/background pairs, interaction states, theme and contrast requirements. |
| Layout | Breakpoints or container rules, column and gutter behavior, content width, and reflow. |
| Motion and elevation | Supported motion roles, reduced-motion behavior, layering, and elevation across themes. |
| Icons and imagery | Asset types, sizing and naming, accessibility, delivery, and lifecycle. |

Use the specialist skills for measured decisions and concrete output: `ds-colors`, `ds-typography`, and `ds-foundations`. Avoid imposing a fixed number of scale steps without evidence of demand.

## 3. Establish token identity and layering

See [Token identity and translation](references/token-contract.md) for naming, DTCG interchange, Figma mappings, platform exports, and validation.

- **Primitives** describe available values (a palette color, space step, or type size).
- **Semantic tokens** describe stable intent (text default, surface raised, space control padding, focus outline).
- **Component tokens**, when justified, expose a reusable component-specific decision that cannot be expressed cleanly by a semantic role. Prefer a semantic role directly if it already expresses the intent. Components can have local implementation details without making each value a global token.
- Decide dependency direction and permitted exceptions. Avoid alias cycles, duplicate identities, hardcoded components derived from shared roles, and semantic roles that merely rename one brand color.
- Define the naming grammar, reserved segments, casing, singular/plural convention, namespace ownership, and collision checks. Keep conceptual identity independent from a generated CSS, Swift, Kotlin, or Figma name.

## 4. Model contexts without combinatorial growth

Record which axes genuinely change values: theme, brand, density, contrast, platform, or adaptive text size. Define supported combinations and how selections interact. Keep names and types stable across modes whenever meaning is unchanged.

For light and dark, map the same semantic roles to different resolved primitives. For density, map the same padding or spacing roles to different scale steps. A new mode is not necessarily a new primitive or component variant. Do not duplicate component variants merely to represent token contexts. Define fallback and precedence explicitly; never rely on accidental import order.

## 5. Define component and distribution contracts

Choose component ownership and catalog strategy; establish the boundaries between reusable primitives, shared components, feature compositions, and product code. Use `ds-components` for anatomy, props, variants, state contracts, accessibility, consumption, and design-code parity.

Describe how changes pass from editable sources to generated destinations, how aliases are resolved, how platform names map back to the same token, and how consumers verify the version they use. Specify generated artifacts, checks, and human-readable documentation. Use `ds-docs` for documentation and `ds-tokens-map` to make dependencies inspectable.

## 6. Plan migration and governance

See [Architecture decision example and migration](references/decisions.md). Treat existing public token paths, component APIs, Figma bindings, variants, and package versions as consumer contracts. Map the old system to the target before renaming or deleting anything.

Start with a pilot slice that exposes key differences in themes, density, accessibility, and platform behavior. Validate each consumer, record measured gaps and unavailable evidence, and adjust architecture before widening the rollout. Preserve compatibility through aliases or adapters where feasible, deprecate with a documented replacement, and schedule removals with owners and a version boundary. Use `ds-audit` for evidence, `ds-migrate` for explicitly requested product adoption, and `ds-release` for release preparation and authorized publication.

## Deliver

Return an architecture decision record, token hierarchy and naming grammar, supported mode matrix, source of truth and distribution map, initial candidate scales with rationale, component boundaries, validation plan, and incremental adoption or migration plan. Explicitly separate confirmed constraints from assumptions and open decisions. Architecture recommendations alone do not authorize editing a shared library, publishing packages, or migrating consumers.
