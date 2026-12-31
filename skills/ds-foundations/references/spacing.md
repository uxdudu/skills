# Spacing

Type `dimension` in px or rem. The default base grid is 4 px (`baseUnit`); steps smaller than the grid, such as 2 px, are exempt from the check.

Measured rules:

- An out-of-order or duplicate scale is a failure.
- A step off the base grid warrants attention, showing the closest multiple.
- A negative spacing token warrants attention: document the use case (overlapping cover, stacked avatar) or handle it within the component.
- A role with a direct value warrants attention when a scale exists for it to reference.
- Hardcoded values: `margin`, `padding`, `gap`, `inset`, `scroll-padding`, and `scroll-margin` with literal lengths; zero, `auto`, `em`, `%`, and functions are excluded.

Density (comfortable, compact) becomes a mode: the role points to different steps, while keeping a single scale. Before creating a step, check whether a new role could use an existing step; create a primitive only when the value recurs in more than one role.

Not verified: rendered vertical rhythm, margin collapse, and internal spacing of third-party components.
