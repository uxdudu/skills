# Text readability and accessibility

Identify the project criterion and the text role. The rules below separate measurements from heuristics. `node scripts/readability.mjs` applies token rules to a single style; the report applies them to all styles and modes.

| Rule | Type | Value |
| --- | --- | --- |
| Unitless line height | objective | Plain number; `24px` or `150%` do not follow the inherited size. |
| Line height for wrapping text | objective | 1.4 or higher for text with three or more lines, even in a height-constrained row. |
| Weight on small text | objective | Below 18 px, weight 400 or higher. Weights 100–300 only from 28 px. |
| Loaded face | objective | The requested weight exists among the loaded faces. |
| Web field | objective | 16 px or higher; Safari on iOS zooms the page when smaller fields receive focus. |
| Hierarchy | objective | A lower level is not larger than the level above it in any mode. |
| Line height range by role | heuristic | Display 1.0–1.25; headings 1.1–1.4; body 1.4–1.75. |
| Spacing | heuristic | In `em`; −0.01 to −0.02 em from 24 px; around 0.05 em for uppercase up to 14 px; 0 for body. |
| Size | heuristic | Body from 16 px; interface 14 px; caption 13 px; rarely below 12 px. Sizes in rem on the web. |

Beyond tokens, verify in the product: 60 to 75 characters per line for long text; text at 200% zoom without clipping or overlap (WCAG 1.4.4); reflow at 320 px width (1.4.10); no clipping when the user applies line height 1.5, paragraph spacing 2×, letter spacing 0.12 em, and word spacing 0.16 em (1.4.12). This requires heights that grow with content, without fixed `height` on text containers. Truncation needs a path to the full text. Changing numbers (prices, counters, columns) use `tabular-nums`. Align text to start; use `text-wrap: balance` for short headings and `pretty` for paragraphs. Uppercase comes from `text-transform`, not content. Use typographic punctuation (curly quotes, em dashes, ellipses) and correct document `lang`. On native platforms, test the largest Dynamic Type or system font sizes.

Text contrast is measured by `ds-colors`. Record `location | style/mode | rule | current | minimum or range | suggested primitive | measurement source | result`. High severity for unreadable text, truncated content without a path back to the full text, and clipping at 320 px or 200% zoom. Mark as **unverified** anything that depended solely on tokens.

References: [resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html).
