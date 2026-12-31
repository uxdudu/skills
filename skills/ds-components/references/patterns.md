# Component patterns and contracts

Use these patterns as a decision checklist. Existing project contracts, demonstrated user needs and platform semantics determine the final API.

## Specify the component

Start with the user task, reusable boundary and consumer contexts. Describe anatomy (required, optional and repeated parts), inputs and events, state ownership, allowed composition, role-based token bindings and expected behavior. Separate design variant axes from runtime states and product data.

| Dimension | Example decision |
| --- | --- |
| Appearance | Primary, secondary, neutral or destructive intent when required; names follow the existing system. |
| Size and density | Map logical sizes to established control height, padding, type, icon size and target-area roles. Density may change values without introducing a new API. |
| Runtime state | Derive hover, pressed, focus-visible, open, selected, loading, disabled and invalid where applicable; do not expose every CSS state as a consumer prop. |
| Content | Define slots or equivalent composition for label, supporting text, icon and actions; test empty, long, localized and mixed-direction content. |
| Binding | Map surfaces, text, border, focus, icon, spacing, shape, elevation and motion to semantic or component roles. Record exceptions. |
| Contract | Identify defaults, event semantics, valid combinations, ownership, platform differences and compatibility requirements. |

Use a state matrix to identify valid combinations and precedence, then cover relevant cases in documentation and tests. Preserve business rules outside the shared component when they are product-specific.

## Buttons and links

- Anatomy: focusable control, accessible label, optional leading/trailing icon, and optional pending indicator. Icon-only controls need an equivalent accessible name; preserve that name during pending transitions.
- Choose native or platform-equivalent button semantics for an action and link semantics for navigation. Define intent and size separately from disabled and pending states. Destructive appearance should communicate consequence, not replace confirmation or recovery when necessary.
- Define what pressing does, whether repeats are allowed, how errors or success are returned, and how pending state is represented. Avoid duplicate submissions without making keyboard recovery impossible. If the label changes while loading, avoid unpredictable width or focus shift.
- Test small and large labels, icons with and without text, pressed/focus/disabled treatment, touch interaction and action outcomes. Preserve the target area when the visible glyph is small.

## Inputs, controls and forms

- Anatomy: label, field or group, optional prefix/suffix or independent action, hint/help, error and required indication. A placeholder is not the primary label. Associate help and error text with its field; distinguish visual grouping from submission and validation semantics.
- Text inputs and text areas: define supported input type, value ownership, clear/reveal affordances, limits, read-only and disabled differences, multiline resizing, and paste/autofill behavior. Do not normalize or discard typed values unexpectedly.
- Select and combobox: distinguish native select, custom single/multi-select and searchable combobox by the behavior needed, not their appearance. Specify options, selected values, no-results/pending states, keyboard navigation and type-ahead/filtering, and positioning. Keep option text, selected label and underlying value distinct.
- Checkbox: define unchecked, checked and mixed when applicable; mixed represents a real aggregate condition rather than an arbitrary third value. Radio: use a named group for mutually exclusive selection; preserve the platform's group keyboard behavior. Switch: use for an immediate on/off setting rather than as an arbitrary replacement for a form choice.
- Compose fields with consistent rhythm, section titles, disclosure and action placement. Define required/optional fields, error summary or first-invalid focus as appropriate, cross-field dependencies, and whether validation runs on interaction, submit, or both. Do not show misleading errors before a user can reasonably act.
- For async validation, pending does not mean invalid. Tie results to the latest value/request; discard stale responses. For async submission, clarify retry, duplicate handling, success, errors, cancellation and preservation of values. Distinguish field validation from network/system failures; put each where users can recover.
- At small widths, allow labels, help, and errors to wrap. Do not compress controls or hide essential actions to preserve a desktop grid. Keep long forms usable with keyboard, touch, autofill and zoom.

## Cards and list items

- Anatomy: optional media, heading, content/metadata, actions and status. The component owns internal spacing, media clipping, surface roles, radius and elevation; the consuming layout owns arrangement and column count.
- Determine whether the card is informational or interactive. If the whole card opens a destination, define link semantics and avoid nested interactive controls that conflict with the primary action. Secondary actions must remain distinct and operable.
- Establish overflow, long-title and media-aspect behavior, optional parts, and empty states. Avoid mandatory fixed heights when content must grow; truncate only when the omitted information can be recovered appropriately.
- Test portrait/landscape media, long content, no image, multiple sizes, and applicable theme/density contexts. Use existing roles or local values instead of creating a public token for every private card spacing decision.

## Dialogs and overlays

- Anatomy: trigger or initiating action, overlay/surface, title, optional description and content, optional close control and action group. Confirm whether the interaction is modal; a nonmodal popover is not a modal dialog.
- Define opening/closing, initial focus, background interaction, Escape/back handling, focus restoration, scrolling, and the effect of closing dirty or pending content. Preserve the initiating action or a predictable fallback focus destination if the trigger disappears.
- Use confirmation when the consequence needs deliberate confirmation; make consequences and choices specific. Do not label every approval as destructive. Do not present a progress indicator as proof of success.
- Define responsive action and content placement. Test short screens, virtual keyboards, zoom, long copy, safe areas, stacking, and portal-based theme bindings.

## Feedback and status

Choose the pattern from action context, duration, urgency and recoverability. Use established project terminology.

| Situation | Possible pattern and contract |
| --- | --- |
| Field validation | Inline message associated with the field and guidance for correction. |
| Immediate action response | Brief local confirmation or transient feedback for the action; follow project terminology and duration. |
| Background/external event | Nonintrusive announcement or notification; retain history when users need to retrieve it later. |
| Persistent problem | Alert/banner near relevant content; keep it visible while resolution is necessary. |
| Required decision | Explicit confirmation or alert dialog when interruption is appropriate. |
| Loading, empty or error state | Distinct states for absent data, active requests, permission limits, and failures; provide recovery paths. |

Severity and feedback delivery are separate decisions. Avoid encoding all errors as blocking dialogs or all successes as disappearing messages. Coordinate duplicate announcements and notification history; use progress feedback rather than a success message while pending.

## State matrix and inspection

For each component, distinguish supported states, owner and expected action on transition. A synthetic form submission example:

| State | Trigger or owner | Visual / semantic result | Next action |
| --- | --- | --- | --- |
| Idle | Consumer ready | Field and primary action enabled | Edit or submit |
| Invalid | Current value fails a documented rule | Field marks invalid and explains correction | Correct value |
| Validating | Latest value/request pending | Preserve value; expose progress where needed | Await current response or edit |
| Submitting | Accepted submit | Prevent duplicate submissions, retain entered data | Await result or cancel if supported |
| Failure | Rejected or unavailable | Keep input, expose recoverable error | Retry or edit |
| Success | Confirmed completion | Confirm outcome, keep focus/navigation predictable | Continue |

Add hover, pressed, focus-visible, read-only, selected, expanded, disabled or other interaction states only when logically available. Inspect combinations (invalid and focused, selected and disabled), precedence, and token bindings in equivalent modes rather than screenshots alone.

Validate public behavior through the project's available runtime and design library. Use the installed accessibility specialist for normative requirements and testing; consult the [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/) for applicable web interaction patterns. Follow [Implementation](implementation.md) and [Parity](parity.md) for the rest of the workflow. Record unverified behavior explicitly.
