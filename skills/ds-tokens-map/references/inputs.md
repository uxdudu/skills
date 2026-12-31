# Supported sources

## DTCG

Nested groups, leaves with `$value` and `$type` (inherited from the group). Aliases use the format `{grupo.token}`. Each file represents one mode: pass `--mode claro=light.tokens.json --mode escuro=dark.tokens.json`, or let the filename determine the mode (`dark.tokens.json` becomes `dark`). Tokens with the same name in different files become the same token in different modes; primitives are usually in a `foundation` file included in every mode, so repeat it or use an inventory.

## Inventory

The format used by the `ds-colors`, `ds-typography`, and `ds-foundations` skills: `modes` and `tokens`, with each token containing `layer`, `type`, `values` by mode or `*`, `css`, and metadata. `@nome` is an alias.

## Other sources

Figma variables, Style Dictionary, Tailwind, Swift, and plain CSS: convert to an inventory or DTCG per mode and pass the result. For CSS with custom properties, extract the blocks for each theme (`:root`, `[data-theme=dark]`) into one file per mode first.

## Limitations

Composite values (typography, shadow, gradient) are displayed as text; only colors get a swatch. Aliases with transformations (`color-mix`, `calc`) are shown as raw values rather than connections.
