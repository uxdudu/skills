# Token identity and translation

## Name semantics first

A naming scheme is a decision, not a design-token standard. Select one canonical identity convention, document it, and map it deterministically to each consumer.

| Concept | Possible representation |
| --- | --- |
| Canonical path (segments) | `color.text.default` |
| DTCG group nesting | `color` → `text` → `default` |
| Figma collection variable | `color/text/default` |
| CSS custom property | `--color-text-default` (kebab-case) |
| JavaScript object path | `color.text.default` or a typed accessor |
| Swift/Kotlin/etc. generated accessor | `colorTextDefault` (camelCase), or native grouped form |

Dot notation in this example is a path, not a literal DTCG segment. Keep segment casing and separators explicit. DTCG 2025.10 prohibits segments beginning with `$` or containing `.`, `{`, or `}`; reserved properties such as `$type`, `$value`, `$description` and `$root` are format metadata, not ordinary token names. Confirm the format edition supported by the actual toolchain. CSS, Figma, and native targets have their own naming limits and collision behavior; do not treat a string transformation as a universally lossless conversion.

Write a grammar with a limited vocabulary, for example `<category>.<role>.<variant>[.<state>]`. Use only the segments required for that family. Primitive names can encode scale identity; semantic names should not describe an incidental value or the name of a particular mode. For example, prefer `color.text.muted` over `gray-600-light` for a text role.

Choose how to normalize acronyms, digits, separators and invalid characters; test names such as `onBrand` and `on-brand` for collisions. The distribution manifest should map canonical token paths to target names and types. A collision should stop a build rather than silently overwrite a token. Preserve original capitalization or case-sensitive identity where the target supports it.

## Interchange and platform contracts

[DTCG Format](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) describes an interchange representation. It does not mandate a palette count, a naming grammar, a component-token layer, or a particular build library. Model a supported token type with its required metadata and structured value, and use aliases rather than copying resolved values when the semantic dependency should remain.

Figma variables and collections provide a design-side model of values, aliases, mode assignments, scopes and bindings. Figma does not have a one-to-one variable representation for all composite token types. Where a token becomes a text style, effect style, multiple properties, an unsupported unit, or an external asset, record the conversion and avoid pretending it is lossless. Preserve Figma variable IDs and style/component bindings when migrating whenever the platform permits it. Validate library access and publishing rights before changing bindings.

CSS custom properties are a web implementation contract: distinguish primitive and semantic public values from private helper properties; emit valid CSS units, color spaces, and syntax. Respect mode selectors (system preference and any explicit product override), scoping, inheritance, and runtime alias behavior. Native outputs require target-specific value formats and appearance mechanisms; validate the generated resources on the supported platforms rather than assuming a web build proves parity.

Use a resolver or documented independent build inputs for modes. Check support for each target; do not concatenate all mode files and rely on file order. Ensure changes to one primitive produce every intended downstream change and no unintended cross-mode change.

## Validation

- Validate token types, required values in supported contexts, missing references, cycles, naming rules and target-name collisions.
- Build each target/context, compare a small set of primitive and resolved semantic values, including alpha, typography, units and composite transformations.
- Confirm source changes flow into generated outputs; don't independently edit generated values. Verify aliases and mapping identifiers remain traceable.
- Check rendered components, design variants and accessibility where data-level checks cannot prove behavior. Record unsupported target constraints and any approval needed for shared changes.

For specific guidance, consult `ds-colors` and `ds-typography` exports, `ds-foundations`, `ds-components` for design-code parity, and `ds-tokens-map` for dependency inspection.
