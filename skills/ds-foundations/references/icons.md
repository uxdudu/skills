# Icons

Types: `dimension` with `role` `size` (default), `stroke`, or `target`; and `icon` for each glyph in the library: `{ set, style, name }`. `iconLibrary` in the inventory defines the official set and style. Use `standalone: true` when the icon appears without text and `label` for its accessible name.

Measured rules (thresholds in `rules`):

- Out-of-order or duplicate scales are a failure; a size off the base grid warrants attention.
- A touch target below `targetMin` (24 px, WCAG 2.5.8) is a failure; below `targetComfort` (44 px) warrants attention because it falls below iOS and Android recommendations for frequent touch interaction.
- An icon smaller than `sizeMin` (12 px) warrants attention.
- A `standalone` icon without a `label` is a failure.
- A set or style different from the library and the same glyph used for two roles both warrant attention.
- Usage: icon names are counted in all files, including JSX; size and stroke tokens are counted through `var()`. Hardcoded values include `width`/`height`/`font-size` in icon selectors, literal `stroke-width`, and `size`/`strokeWidth` in icon components.

The report renders icons using Hugeicons when the name exists in the bundled package; unknown names appear as visual gaps without failing the check. Not verified: optical alignment with text, accessible names in rendered code, or SVGs pasted from outside the library.
