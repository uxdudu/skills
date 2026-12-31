# WCAG 2.2 measurement reference

This is a selective checklist for common design system concerns, not the entire standard or a substitute for checking applicability and exceptions. Use the linked normative criteria and their Understanding documents. Numerical examples use web CSS units.

## Visual foundations

| Criterion | Level | Practical verification |
| --- | --- | --- |
| [1.4.1 Use of Color](https://www.w3.org/TR/WCAG22/#use-of-color) | A | Information, state and actions remain distinguishable without color alone. Look for text, patterns, shape, or another appropriate cue. |
| [1.4.3 Contrast (Minimum)](https://www.w3.org/TR/WCAG22/#contrast-minimum) | AA | Text: 4.5:1; large text: 3:1. Large = at least 18pt (24 CSS px) regular or 14pt (about 18.67 CSS px) bold. Check exemptions for decorative/incidental text, inactive UI and logos. |
| [1.4.6 Contrast (Enhanced)](https://www.w3.org/TR/WCAG22/#contrast-enhanced) | AAA | Text: 7:1; large text: 4.5:1, subject to exceptions. |
| [1.4.11 Non-text Contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast) | AA | Information necessary to locate or understand controls, states and meaningful graphics: 3:1 against adjacent color(s), unless an exception applies. Do not require a contrast ratio for every decorative divider or inactive control. |
| [1.4.4 Resize Text](https://www.w3.org/TR/WCAG22/#resize-text) | AA | Test 200% enlargement without lost content or functionality; check captions and images-of-text exceptions. |
| [1.4.10 Reflow](https://www.w3.org/TR/WCAG22/#reflow) | AA | Verify equivalent width 320 CSS px for vertically scrolling content (or equivalent height 256 CSS px for horizontally scrolling content). No loss or need to scroll in both dimensions except for genuinely two-dimensional parts. A 1280px initial width at 400% zoom is one test setup. |
| [1.4.12 Text Spacing](https://www.w3.org/TR/WCAG22/#text-spacing) | AA | Apply simultaneous user overrides: line height 1.5× font size, paragraph spacing 2×, letter spacing 0.12×, word spacing 0.16×. Verify no loss or obstruction. Not a requirement to use these as the default style; language/script exceptions apply. |
| [1.4.13 Content on Hover or Focus](https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus) | AA | Additional content triggered by hover or focus can generally be dismissed, hovered without disappearing, and kept visible until appropriate dismissal. Review exceptions. |

For contrast, use `(Llighter + 0.05) / (Ldarker + 0.05)` with WCAG relative luminance. Check the standard's color-space conversion for modern color formats. Record foreground, adjacent/background colors, state, rendered opacity and ratio. Ensure any proposed token change is tested in its real use contexts.

## Interaction, forms and assistive technology

| Criterion | Level | Practical verification |
| --- | --- | --- |
| [2.1.1 Keyboard](https://www.w3.org/TR/WCAG22/#keyboard), [2.1.2 No Keyboard Trap](https://www.w3.org/TR/WCAG22/#no-keyboard-trap) | A | Complete representative tasks using only the keyboard; verify keyboard exit. Review the path-dependent functionality exception for 2.1.1. |
| [2.4.3 Focus Order](https://www.w3.org/TR/WCAG22/#focus-order) | A | Keyboard focus sequence preserves meaning and operability. |
| [2.4.7 Focus Visible](https://www.w3.org/TR/WCAG22/#focus-visible), [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum) | AA | Locate focus while navigating; sticky surfaces, overlays and other author-created content must not cover focused controls entirely. |
| [2.4.12 Focus Not Obscured (Enhanced)](https://www.w3.org/TR/WCAG22/#focus-not-obscured-enhanced), [2.4.13 Focus Appearance](https://www.w3.org/TR/WCAG22/#focus-appearance) | AAA | Stronger focus exposure and visual indicator requirements; assess area and contrast with the specific criterion, not merely a generic ring thickness. |
| [2.5.3 Label in Name](https://www.w3.org/TR/WCAG22/#label-in-name) | A | If a visible label uses text, that text appears in the accessible name. |
| [2.5.1 Pointer Gestures](https://www.w3.org/TR/WCAG22/#pointer-gestures), [2.5.2 Pointer Cancellation](https://www.w3.org/TR/WCAG22/#pointer-cancellation) | A | Alternatives to complex gestures, and appropriate cancellation/undo for pointer actions; consult exceptions. |
| [2.5.7 Dragging Movements](https://www.w3.org/TR/WCAG22/#dragging-movements) | AA | A single-pointer alternative without dragging, subject to essential and user-agent exceptions. |
| [2.5.8 Target Size (Minimum)](https://www.w3.org/TR/WCAG22/#target-size-minimum) | AA | Aim for an actual pointer target of at least 24×24 CSS px. For smaller targets, examine the 24px-diameter spacing exception and other exceptions (equivalent control, constrained inline target, unmodified user-agent control, essential presentation). |
| [2.5.5 Target Size (Enhanced)](https://www.w3.org/TR/WCAG22/#target-size-enhanced) | AAA | At least 44×44 CSS px, unless an applicable exception permits otherwise. Larger targets may still be preferable for usability at AA. |
| [1.1.1 Non-text Content](https://www.w3.org/TR/WCAG22/#non-text-content), [1.3.1 Info and Relationships](https://www.w3.org/TR/WCAG22/#info-and-relationships), [1.3.2 Meaningful Sequence](https://www.w3.org/TR/WCAG22/#meaningful-sequence) | A | Appropriate text alternatives and programmatically available structure/relationships; preserve meaningful programmatic reading order. |
| [3.3.1 Error Identification](https://www.w3.org/TR/WCAG22/#error-identification), [3.3.2 Labels or Instructions](https://www.w3.org/TR/WCAG22/#labels-or-instructions) | A | Automatically detected input errors have textual descriptions identifying the invalid item; users get labels or instructions when input is required. |
| [3.3.3 Error Suggestion](https://www.w3.org/TR/WCAG22/#error-suggestion), [3.3.4 Error Prevention (Legal, Financial, Data)](https://www.w3.org/TR/WCAG22/#error-prevention-legal-financial-data) | AA | Provide known correction suggestions where appropriate; reject, confirm/review, or support reversal for relevant consequential submissions as required. |
| [3.3.7 Redundant Entry](https://www.w3.org/TR/WCAG22/#redundant-entry) | A | Previously entered information required again within the same process should be available through autofill or selection when no exception applies. |
| [3.3.8 Accessible Authentication (Minimum)](https://www.w3.org/TR/WCAG22/#accessible-authentication-minimum) | AA | Authentication does not require a cognitive-function test unless an applicable alternative or exception exists. Support paste/password managers where applicable. |
| [4.1.2 Name, Role, Value](https://www.w3.org/TR/WCAG22/#name-role-value) | A | Programmatic names, roles, state/property/value and notifications are available to assistive technology as appropriate. |
| [4.1.3 Status Messages](https://www.w3.org/TR/WCAG22/#status-messages) | AA | Applicable status messages are announced through roles or properties without receiving focus. |

## Motion, video and audio

Check [2.2.2 Pause, Stop, Hide (A)](https://www.w3.org/TR/WCAG22/#pause-stop-hide), [2.3.1 Three Flashes or Below Threshold (A)](https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold), [2.3.3 Animation from Interactions (AAA)](https://www.w3.org/TR/WCAG22/#animation-from-interactions) and [2.5.4 Motion Actuation (A)](https://www.w3.org/TR/WCAG22/#motion-actuation) directly when those behaviors occur. Test actual motion, timing, ability to disable or control, and exceptions. A reduced-motion preference is a valuable design-system capability; implementing the preference alone is not a general WCAG AA criterion or assurance that motion is safe. Apply relevant requirements for captions, media alternatives and audio descriptions under [1.2 Time-based Media](https://www.w3.org/TR/WCAG22/#time-based-media).

Helpful but distinct design heuristics: reduce animation for motion-sensitive users even where not required, choose comfortable line length and spacing, provide comfortably sized targets above the minimum, allow additional contrast margin where possible, and label icons when otherwise ambiguous.

Use the [Understanding documents](https://www.w3.org/WAI/WCAG22/Understanding/) for interpretation, worked examples and exception details. A full WCAG conformance assessment includes all applicable criteria at the target level and the [conformance requirements](https://www.w3.org/TR/WCAG22/#conformance).
