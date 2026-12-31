# Diagnosis and reporting

Answer the specific question first. For a broad foundation audit, deliver the HTML report and results JSON, and trace each conclusion to its evidence. Do not report numbers from a visual reference as project results.

## Questions the report answers

- **Is it documented?** Each token needs a purpose, an example, and a source; roles and component tokens also need guidance on when to avoid using them. `documentedValues` compares the published value with the actual value and identifies discrepancies.
- **Does it pass?** Objective or contractual rules produce failures; heuristics produce warnings. When available, each finding includes the closest token that resolves it, excluding the current token and deprecated ones.
- **Should I create a primitive or a role?** A new scale value becomes a primitive; a meaningful use (card padding, menu elevation, enter duration) becomes a semantic role pointing to a primitive. Flag a role with a direct value when a scale of the same type already exists.
- **Where and how much is it used?** Counts per CSS rule with `var()`, most and least used tokens, unused tokens within scope, deprecated tokens still in use, and primitives used directly where a role already exists.
- **What is hardcoded?** Literal values that could use a token, with the closest token for each value. An identical value suggests a direct replacement; a different value suggests reviewing the design before replacing it.

## Inventory

Start from the examples in `examples/<fundação>/inventory.json` and write an adapter using the user's real sources; the user does not need to fill out the JSON. Common fields:

- `foundation`: `border`, `radius`, `spacing`, `shadow`, `grid`, `icons`, or `motion`.
- `scope`, `modes` (at least one), `files` (consumer paths relative to the inventory), `base` (px per rem, default 16), `baseUnit` (base grid; `null` disables it), and `rules` (contract thresholds).
- `tokens`: each entry has `type`, `layer` (`primitive`, `semantic`, `component`), `values` by mode or `*`, `css` (public custom property), and metadata (`purpose`, `example`, `source`, `avoid`, `documentedValues`, `deprecated`). `@nome` is an alias. Omit anything not found in the sources.

Accepted types for each foundation are listed in its reference. The order of primitives in the inventory is the order of the scale: it must increase.

## Generate

From the skill folder: `node scripts/foundation-report.mjs examples/radius/inventory.json /tmp/radius.html`. Exit code 2 indicates invalid input (broken alias, cycle, type outside the foundation, or measurement in `em` or `%`).

The summary calculates the score using the tokens without failures, tokens with complete documentation, and, when the foundation measures consumers, the checks performed on those consumers. Warnings, hardcoded values, and usage are excluded from the score and included in the remediation list. The list starts with failures, followed by documentation, hardcoded values, deprecated tokens, and warnings; each row opens the corresponding finding or filter.

The helper reads CSS (rules using `var()` and literal declarations) and, for icons, also names and props in JSX/TSX. It does not read framework utilities, generated inline styles, native code, or Figma instances. In those cases, count usage with the project's parser and report it separately. Without consumer files, usage is unknown, never zero.
