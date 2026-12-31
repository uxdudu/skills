# Token pipelines and platform export

## Source of truth and format

Identify the canonical editable source and declare how other surfaces obtain their values. If both design and code are edited, define field ownership and a reconciliation procedure rather than allowing independent updates to silently overwrite one another.

DTCG provides an exchange format for design token values, types, groups, and references. The [Format Module 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) and [Resolver Module 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/) are final Design Tokens Community Group reports, not formal W3C Recommendations. Use the format version the participating tools actually support. Do not assume that every token exporter handles every type, composite value, reference form, color space, or resolver feature.

- Use DTCG when tokens are shared between products or tools, exported across platforms, or need a documented interchange contract.
- A simple internal token schema may be sufficient for a single platform when it already validates references and generates the necessary output. Avoid conversion solely for conformity.
- Explicit contexts (for example, light/dark, brand, density) should resolve the same semantic roles. Use the Resolver Module if the pipeline supports it; otherwise explicitly build each supported context from its shared base and approved override sources. Do not rely on accidental glob order to choose a theme.
- Preserve semantically distinct roles, even when their resolved values coincide today. Validate token types, missing and cyclic aliases, collisions after target-name conversion, incomplete contexts, and unsupported units or color spaces before publishing artifacts.

## Style Dictionary

[Style Dictionary](https://styledictionary.com/) is one choice for generating platform-specific artifacts from a canonical token set. It is helpful when multiple targets need different names, formats, or transformations. It is not required for a design system, nor a replacement for semantic token design or runtime visual testing.

Start small: use the current [configuration reference](https://styledictionary.com/reference/config/) and the [built-in transforms](https://styledictionary.com/reference/hooks/transforms/predefined/) for the project's installed version. Inspect destination-specific names, units, ordering, alias preservation, and composite expansion. Add custom transforms only when a required consumer cannot use the default behavior.

For an independent example, the companion `ds-colors` and `ds-typography` skills each include `examples/style-dictionary/` with a package manifest, inputs and a build. If those skills are installed, copy the appropriate example to a disposable workspace, install the declared dependency version, and run `npm run build`. Their export references explain platform transforms and how to check the generated files. Do not copy their example tokens into a real project's source of truth. For color audit, use the color skill's `audit-tokens.mjs` on real foundation and context files; for typography scale or readability, use the typography skill's existing `scale.mjs` and `readability.mjs`. Read those skills for invocation and supported profiles rather than duplicating their scripts.

## Validate at the consumer

An illustrative multi-target flow:

```text
Editable token sources
  → validate types and references
  → resolve one supported context at a time
  → generate CSS / Swift / Android resources as required
  → compile or load the generated artifacts in an actual consumer
  → verify representative semantic aliases and rendered states
```

Compare a small set of expected values for each supported context and platform; include an alias that changes between modes and a representative composite or transparent color when relevant. For CSS, examine custom property names and inheritance; for native outputs, check units, valid generated syntax, and runtime appearance switching. Do not infer equivalent colors across color spaces or equivalent text sizes across platform units. If a platform cannot preserve a feature, document the conversion explicitly and test it. Do not modify generated files alone: correct their editable source, regenerate and check the diff.
