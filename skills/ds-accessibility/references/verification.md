# Verification and reporting

## Scope and evidence

Record the inspected artifact/version, routes or component instances, states, viewports/themes, supported inputs, browser/OS/assistive technology versions, criterion target, and evidence available. Distinguish component-only checks, design-stage predictions, runtime consumer checks and complete process evaluation.

## Suggested verification sequence

| Check | How to verify |
| --- | --- |
| Automated | Run existing accessibility scanner/tests in representative component and consumer states. Review rule mapping and confirmed failures; missing test coverage is not a pass. |
| Semantics | Inspect the rendered accessibility tree and DOM or platform accessibility inspector. Verify meaningful names, descriptions, roles, headings, language, relationships, values and state updates. Test dynamic announcements where relevant. |
| Keyboard | Navigate from a realistic starting point with Tab/Shift+Tab and relevant keys; operate controls and composite widgets, open/close overlays, check visible focus and return behavior. Test no unintended trapping or obscuration. |
| Screen reader | Test with a relevant supported combination of browser, OS and assistive technology. Verify meaningful labels, navigation, controls, errors, changes and completion of tasks using speech output. Examples: VoiceOver with Safari on macOS/iOS, NVDA with Firefox or Chrome on Windows, TalkBack with Chrome on Android. Record the combination actually tested. |
| Visual | Measure contextual text/non-text contrast across states and themes. Verify absence of color-only meaning with real labels/cues and optionally simulate protanopia, deuteranopia and tritanopia. Test forced colors/high contrast where relevant. |
| Low vision | Verify 200% text scaling, required reflow dimensions, and all WCAG spacing overrides simultaneously. Check clipping, overlaps, fixed headers, tooltips and operability. |
| Pointer and touch | Verify the actual active hit rectangle, spacing exceptions and alternatives to dragging or multi-point gestures. Check interaction on target viewport/input device. |
| Motion | Verify relevant controls, timing, flash safety, and reduced-motion preference across transitions and states. |
| Forms | Complete a flow with valid input, empty/invalid input, correction, and successful submission. Observe linked error messages, instructions, focus behavior, announcements and recovery. |

Use the project's supported tooling: automated browser rules, component tests for accessible name/role and keyboard behavior, interaction tests, visual snapshots where useful, platform inspectors and manual assistive-technology checks. Test the implemented feature instead of assuming a screenshot or static lint validates its runtime. Where possible, involve people with disabilities in representative research and validation in addition to the technical checks.

Consult [W3C evaluating accessibility overview](https://www.w3.org/WAI/test-evaluate/), [W3C conformance evaluation methodology](https://www.w3.org/WAI/test-evaluate/conformance/wcag-em/), and [ARIA design patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) for further guidance.

## Findings

| Location and state | Criterion/level or heuristic | Evidence | Result | User impact | Recommended change | Retest |
| --- | --- | --- | --- | --- | --- | --- |
| Example: form field error (dark theme) | 1.4.3 AA | Resolved foreground/background and measured ratio | Fail | Error message is difficult to read | Use an existing semantic text token with sufficient contrast | Pending |

Possible results:

- **Pass**: sufficient evidence for this specific criterion, state, and scope.
- **Fail**: observed violation of an applicable criterion. Identify the interaction and effect.
- **Not applicable**: explain why the criterion does not apply.
- **Not tested**: within possible scope but testing was not performed.
- **Cannot determine**: evidence or access is insufficient, or a criterion requires further clarification.

Use severity to prioritize the user's ability to perceive information, navigate, operate controls, recover from errors or complete important tasks. Keep severity separate from WCAG levels; a Level A criterion is not automatically higher or lower severity than an AA criterion. Record any applicable exception and rationale; do not mark a heuristic as a WCAG failure.

Provide actionable evidence (including relevant actual values, test commands, screenshots, accessibility-tree observations and reproducible interaction steps). Label automated rule alerts that have not been confirmed. Do not report a conformance percentage based on a scanner, partial sample, or isolated component. A conformance claim requires the WCAG conformance requirements, including applicable whole pages and complete processes.
