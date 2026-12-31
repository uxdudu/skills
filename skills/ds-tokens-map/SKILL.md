---
name: ds-tokens-map
description: Generates an interactive map of design tokens — primitives, semantic roles, component tokens, and the files that use each one — with mode switching (light and dark), search, and the full chain down to the resolved value. Use to understand how tokens connect, find unused tokens and broken references, and identify where each color or dimension is applied.
disable-model-invocation: true
---
# Token map

Generate the library token map only when explicitly requested. A routine token lookup does not require generating a complete map.

The result is a single HTML page with columns for each level (primitives → roles → components → used in). Click a token to see its incoming and outgoing dependency chains, its value in each mode, and the files that use it. Switch the mode at the top; the value and color of each token update.

This skill is read-only. To fix what the map reveals, use `ds-colors`, `ds-typography`, or `ds-foundations`; to measure a product's adherence, use `ds-audit`.

## Workflow

1. Locate the token source: DTCG JSON (one file per mode or per theme) or the JSON inventory from the color, typography, and foundations skills. If the project already has its own map command (for example, `pnpm tokens:map`), use it; reserve this skill for projects without one.
2. Generate:
   ```bash
   node scripts/token-map.mjs <fontes...> [--mode claro=a.json --mode escuro=b.json] [--usage src] [--title "Nome"] --out docs/token-map
   ```
   `--usage` reads code directories and counts `var(--nome)` references; `--mode` names the mode of each DTCG file. Inventories already contain their modes.
3. Read the summary printed by the script: broken references, unused tokens, and modes read. A broken reference or cycle is a finding to report; an incorrect mode or type indicates that the source was read incorrectly, so fix that before continuing.
4. Open `index.html` and check the columns, values, and mode switching. The file works directly from disk.

## What the map shows and does not show

- Layers come from alias depth: no alias is a primitive, an alias of a primitive is a role, and an alias of a role is a component. An explicitly declared inventory `layer` takes precedence.
- Usage is the number of `var(--nome)` references per file (CSS, SCSS, Vue, Svelte, HTML, TSX/JSX, MDX), with the public name derived from the token path (`color.gray.900` becomes `--color-gray-900`) or the `css` field. It does not count framework utilities, runtime-generated styles, native code, or Figma instances.
- A token appears as “unused” only when files have been read. Without `--usage`, usage is unknown, never zero.
- Tokens without a public CSS name (`css`) have no measured usage, only dependents.

See [inputs.md](references/inputs.md) for details of supported sources.
