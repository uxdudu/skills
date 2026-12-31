# Radius

Type `dimension`. The default base grid is 2 px; pill values (999 px or more) are exempt from the grid.

Measured rules:

- An out-of-order or duplicate scale is a failure.
- Nested radii belong in `pairs`: `{ label, outer, inner, padding }`, where `padding` is a measurement or spacing token. The inner radius that follows the outer curve is the `outer radius − padding` (minimum 0). An inner radius larger than the outer radius is a failure; a difference of more than 2 px from the expected value warrants attention, showing the existing radius closest to the expected value.
- Hardcoded values: `border-radius` and its individual sides with a literal length. `50%` is excluded because it depends on the element.

Use roles by surface (control, card, dialog, chip), rather than asking the user to choose `md` or `lg`. Continuous corners (squircle) and image clipping require browser verification.
