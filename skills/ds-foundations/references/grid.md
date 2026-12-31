# Grid

Types: `dimension` for breakpoints and `grid` for each range's layout: `{ minWidth, columns, gutter, margin, maxWidth? }`.

Measured rules (thresholds in `rules`):

- Out-of-order or duplicate breakpoints are a failure.
- Column width is measured at the smallest width in the range (at least `minViewport`, default 320 px, capped by `maxWidth`). Zero or negative column width is a failure; below `minColumn` (default 32 px) warrants attention.
- A grid starting outside a breakpoint warrants attention, showing the closest breakpoint.
- A gutter or margin off the base grid warrants attention, as does a lower column count in a wider range.
- Usage: media queries do not support `var()`, so a `min-width` equal to the breakpoint (or `max-width` 1 px or 0.02 px below it) counts as usage. Widths that do not match any breakpoint are reported as hardcoded values. `em` in media queries is treated as rem.

Not verified: behavior between breakpoints with real content, reflow at 400% zoom (WCAG 1.4.10), container queries, and nested grids.
