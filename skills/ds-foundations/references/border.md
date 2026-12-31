# Border

Types: `dimension` for width and `strokeStyle` for stroke style (`solid`, `dashed`, `dotted`, and similar, or a DTCG object with `dashArray`). Border color belongs to `ds-colors`.

Measured rules (thresholds in `rules`):

- An out-of-order or duplicate width scale is a failure.
- `role: "focus"` below `focusMin` (default 2 px) is a failure. 2 px is the WCAG 2.4.13 reference width for a focus indicator; adjust the threshold if the project contract specifies otherwise.
- `role: "control"` below 1 px is a failure: the field boundary disappears, making WCAG 1.4.11 contrast ineffective in practice.
- A stroke between 0 and 1 px warrants attention: on 1x displays, the browser may round or erase the line.
- Hardcoded values: `border`, `outline`, and individual sides with literal width or style. Color in the same shorthand is ignored here.

Not verified: color contrast, focus visibility against different backgrounds, and strokes on 1x displays.
