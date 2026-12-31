# Motion

Types: `duration` (ms or s) and `cubicBezier` (a list of four numbers, `cubic-bezier()`, or `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`). Roles use `role`: `enter`, `exit`, `feedback`, `ambient`, or `page`.

Measured rules (thresholds in `rules`):

- An out-of-order or duplicate duration scale is a failure.
- An easing curve with an x value outside 0 to 1 is a failure: the browser discards the curve.
- A role above 1 s is a failure; above `maxUi` (500 ms) warrants attention. `ambient` and `page` are excluded.
- A role between 0 and 50 ms warrants attention: too fast to perceive.
- An enter (`enter`) animation with a slowly starting curve, and linear enter or exit animations, warrant attention.
- An exit longer than the enter animation in the same group (same name prefix) warrants attention.
- Consumers with `transition` or `animation` but no `prefers-reduced-motion` query fail (WCAG 2.3.3). This check contributes to the score.
- Hardcoded values: literal durations and easing curves in `transition` and `animation`. The suggested curve is the one with the most similar progression over time.

In the report, hover over a duration or curve to see it in motion; when reduced motion is enabled, the samples remain still. Not verified: choreography, JavaScript springs, or whether the reduced-motion version keeps the state change visible.
