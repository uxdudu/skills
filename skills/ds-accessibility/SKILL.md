---
name: ds-accessibility
description: Design, implement, and review accessibility across design system foundations, components, and product flows. Use for WCAG 2.2 criteria, contrast and color use, typography and scaling, keyboard and focus, semantics and assistive technology, form errors, motion, pointer targets, accessible component states, and accessibility acceptance testing.
---

# Accessible design systems

Design components and foundations that support different sensory, motor, cognitive, and interaction needs. Evaluate actual behavior, not only appearance or token values. Fix issues at the narrowest appropriate source without silently changing shared contracts or unrelated consumer code.

## Scope and standard

- Start with the project's accessibility requirements, target platforms, supported environments, components, states, themes, and flows. For web, use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) Level AA as the default review target unless a different target is established. Level AA includes applicable Level A criteria; Level AAA is a separate, higher target.
- Consult [W3C ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/) for widget semantics and keyboard interaction patterns. APG guidance and design-system heuristics are not additional WCAG success criteria.
- Apply WCAG web criteria directly to web content, including hybrid web surfaces. For native applications, consult platform semantics and the relevant accessibility standard, such as [WCAG2ICT guidance](https://www.w3.org/TR/wcag2ict-22/); do not treat CSS pixel thresholds as universal native-platform units.
- A Figma or token review can identify visual or proposed design issues but cannot verify runtime semantics, keyboard behavior, announcements, or full-page conformance. Report the scope and evidence per check. Do not infer legal compliance or complete conformance from a component or sample.

## Output language

Default to English for generated reports and documentation. Use Portuguese or another language when explicitly requested. Preserve the project's required locale, existing UI labels, and technical identifiers.

## 1. Measure visual foundations

Read [WCAG criteria and measurements](references/criteria.md). Inspect resolved semantic foreground/background pairs, including text, icons, controls, boundaries conveying information, focus indicators, selection, validation and other functional states.

- Calculate contrast from actual colors in context (opacity, compositing, gradients, and relevant backgrounds), not simply isolated palette swatches. Cover supported themes, modes, states and contextual surfaces. Do not round a failing ratio into a pass.
- Check that color never acts as the only signal of meaning or action. Supplement it with readable labels, shapes, patterns or other non-color information as appropriate. Protanopia, deuteranopia and tritanopia simulations can expose indistinguishable signals; simulations are supplemental evidence, not a WCAG requirement, a contrast test, or proof of universal perception.
- Check text enlargement, reflow, and user-defined spacing without losing content or functionality. Prefer flexible layouts, readable text, and semantic typography. A minimum font size, fixed line-height recommendation, or preferred target size may be useful design guidance, not automatically a WCAG rule.
- Use sufficient input target geometry and spacing; distinguish the visible icon from its actual hit area. Provide accessible alternatives to complex gestures and dragging.
- Avoid unnecessary motion and support reduced-motion preferences where the platform permits. Review autoplay, flashing, motion-triggered controls and the relevant WCAG criteria; reduced-motion preferences alone do not establish conformance.

## 2. Build accessible component contracts

Prefer native semantics and proven native interaction before adding ARIA or custom gestures. For custom widgets, identify the relevant pattern and define the expected roles, accessible names, state/value updates, keyboard bindings, focus transitions, announcements, dismissal and restoration. ARIA changes semantic exposure; it does not implement interaction.

- Every operable element needs an appropriate role, meaningful accessible name and exposed state. Avoid replacing a visible label with an unrelated accessible name; preserve visible text in the accessible name when it functions as a label.
- Preserve logical reading and focus order. All functionality that does not genuinely require path-dependent input must be keyboard-operable. Make focus visible, avoid trapping it unintentionally, and keep focused controls from being fully obscured.
- Define dialog entry/exit focus, Escape behavior, tab containment when modal, and an appropriate focus return target. Follow keyboard conventions for composite widgets such as menus, tabs, comboboxes and grids. Do not apply a menu role to ordinary navigation just for styling.
- Connect labels, instructions, errors, required state and descriptions to form controls programmatically. Show precise, actionable errors in text as well as any visual styling; preserve data on error and support accessible recovery. Check announcements for dynamic messages without forcing unnecessary focus changes.
- Ensure loading, disabled, empty, error, selected, pressed and expanded states communicate meaning consistently. Distinguish disabled controls from read-only controls and hidden content; never hide an accessible action accidentally through inappropriate ARIA or CSS.
- Include alternatives for meaningful non-text content and ignore purely decorative assets appropriately. Preserve logical headings, structural relationships, language, and text alternatives in documentation and consumer composition.

## 3. Verify in context

Use [Verification and reporting](references/verification.md) for a repeatable manual and automated review. Test the actual component, relevant variants, and at least one representative consumer flow when available.

Use the project's accessibility tooling and tests. Combine automated rules with keyboard interaction, accessibility-tree inspection, screen-reader use, zoom/reflow, spacing overrides, visual contrast, color distinction, pointer geometry, and user-preference checks. A passing scan or design review is never proof that everything is accessible.

For new components, establish the accessible contract as part of implementation and add regression tests. For existing issues, preserve intended public behavior, explain the correction and validate affected consumers. Follow project ownership for token or contract changes rather than bypassing review.

## Related skills and deliverable

Use `ds-colors`, `ds-typography`, and `ds-foundations` to implement relevant foundation changes; `ds-components` for component behavior; `ds-docs` for documenting the accessible contract; `ds-audit` for design system adherence scoring; and `ds-governance` for acceptance gates and ownership.

Return findings prioritized by user impact. For each finding, cite the criterion ID, level and source when applicable (or label a heuristic), identify the affected surface/state, provide measured or observed evidence, suggest a concrete fix, and record retest status. Distinguish verified pass/fail, not applicable, not tested, and cannot determine. Do not claim WCAG 2.2 AA conformance from incomplete checks.
