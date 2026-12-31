# Shadow

Type `shadow`: a DTCG object or list (`color`, `offsetX`, `offsetY`, `blur`, `spread`, `inset`) or CSS text. Measured elevation is the highest `y + blur/2 + spread` across the outer layers.

Measured rules:

- Roles with `level` must increase in elevation in level order for each mode; an inversion is a failure.
- An opaque color in a shadow layer warrants attention: it creates a harsh outline.
- More than three layers warrants attention.
- A role with the same shadow in light and dark modes warrants attention: in dark mode the shadow almost disappears. Compensate with a lighter surface, subtle outline, or higher opacity. Use `allowSameInDark: true` when the decision is intentional.
- Hardcoded values: literal `box-shadow`, with the closest existing elevation.

A focus ring created with a shadow belongs in its own primitive; focus width and color are checked under borders and colors.
