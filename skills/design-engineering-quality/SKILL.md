---
name: design-engineering-quality
description: >-
  Implement and review UI code that can be safely integrated into an existing
  product. Use for design-to-code, frontend changes, design-system components,
  AI-generated prototypes, visual refactors, and UI pull requests where code
  quality, accessibility, maintainability, or preserving existing behavior matters.
  Adapt to the project's actual framework, architecture, and conventions.
---

# Design Engineering Quality

Help designers and engineers ship maintainable, accessible interfaces without turning visual work into unplanned changes to application behavior. Fit the codebase rather than imposing a preferred stack. For existing design systems, use the actual public components, variants and semantic tokens; do not recreate them for a screen. If installed, load ds-components for component reuse and composition. Keep this check local to the task rather than starting an unsolicited library-wide audit.

## 1. Understand the project before changing it

- Read project instructions and identify the framework, styling system, design tokens, existing UI primitives, feature boundaries, tests, and package scripts.
- Trace the target component from its call sites into state, data loading, events, permissions and API contracts. Identify which parts must remain unchanged; establish a baseline where practical.
- Inspect an analogous component or recent accepted change before introducing new patterns. If the repository has conventions, use them. Where conventions are absent, choose the simplest appropriate approach and make assumptions explicit.
- Classify the task: visual adjustment, interaction change, shared-system change, or integration/business change. Only expand beyond the requested scope with agreement. If changes are shared, identify downstream consumers before editing.

## 2. Keep responsibilities visible

| Layer | Typical responsibility |
| --- | --- |
| Presentation | Semantic structure, styling, tokens, responsive layout, visual variants, accessible state presentation |
| Interaction | Local UI state, focus, keyboard behavior, event callbacks and transitions |
| Feature/application | Orchestration, feature state, validation, permissions, data transformation |
| Data/API | Typed request and response contracts, caching, loading, retries and cancellation |
| Server/domain | Authorization, sensitive credentials, business invariants and persistence |

These are responsibilities, not mandated folders. Follow the project's existing boundaries. A UI component may consume data and callbacks through its established interface; it should not silently become the owner of unrelated business decisions.

For visual-only work, preserve public component contracts, event handlers, form semantics, focus, routes, loading/error behavior, data flow, validation and permissions. Do not change API calls, session handling, business rules, persistence or backend configuration just to reproduce a design. If the requested UX genuinely needs one of those changes, explain the dependency and coordinate with its owner.

For prototypes, use realistic synthetic fixtures behind the same view contract when possible. Mark simulated data and incomplete behavior; do not represent mock success as real integration. Keep API keys and privileged credentials out of browser bundles, fixtures, URLs, commits and logs. Client-side hiding is not authorization.

See [Architecture examples](references/architecture.md) for a small worked example and boundary decisions.

## 3. Build with the design system

- Reuse existing semantic tokens, components, variants, icons, typography, layout patterns, and accessibility behavior before making new ones.
- Trace token aliases and consumers before changing a global value. If only one surface should change, prefer an existing local variant or semantic component token. Add a new reusable abstraction only when recurring needs justify it.
- Preserve all applicable states: default, hover, focus, active, disabled, loading, empty, error, success and permission-restricted. For asynchronous actions, preserve entered data and make recovery and pending state clear.
- Use native controls or established accessible primitives; retain keyboard support, names, focus order, contrast, appropriate target sizes and reduced-motion behavior. Validate the actual rendered result at relevant widths, themes, locales and data lengths.
- Treat design references as evidence for intended appearance and behavior. Do not copy generated markup or fixed layout measurements blindly when existing responsive patterns achieve the same result.

## 4. Write code that another developer can maintain

- Make the smallest coherent change. Keep unrelated refactors, dependency changes, formatting churn and generated artifacts out of the diff.
- Use descriptive names, explicit interfaces and straightforward data flow. Prefer composition and existing abstractions to duplicated UI, speculative generic layers or deeply nested configuration.
- Retain the project's types, linting and formatting conventions. In typed code, avoid broad casts, unchecked assertions, overly permissive types or disabling checks to make a change compile. Validate untrusted data at its appropriate boundary.
- Avoid effects or subscriptions for values that can be derived during rendering. Clean up asynchronous work, event listeners and timers when applicable.
- Measure before adding memoization, caching or other complexity; protect loading responsiveness and layout stability.
- For unfamiliar framework conventions, consult the project's installed version and authoritative documentation rather than assuming a React, Tailwind or other specific implementation.

## 5. Verify quality instead of assuming it

Select checks appropriate to the change and existing toolchain:

1. Inspect the diff: scope, reuse, readable structure, protected behavior, no secrets or unintended generated output.
2. Run the project's formatter check, lint, type checks, relevant tests and build where available. Report exact commands and outcomes; do not claim a check passed if it was skipped.
3. Render the changed interface through its actual route or component harness. Compare before/after or against the design reference, including representative viewport sizes and relevant states.
4. Exercise critical behavior: keyboard/focus, submit/cancel, pending/error/retry, data preservation, and permission behavior where relevant. For visual-only changes, verify the original interaction still works. Use stable mock fixtures for isolated previews and clearly distinguish mocked from real integration tests.
5. Add or update tests for new or changed behavior. Prefer user-observable assertions to brittle implementation snapshots. Use visual regression checks when the project supports them.

A green build is necessary evidence in many projects, not proof of correct UX, security or behavior. Do not weaken checks to get a green result. If verification is limited, name the remaining risk and what should be tested next.

See [Review and handoff](references/review.md) for a practical severity rubric and pull-request checklist.

## 6. Deliver for review

Report:
- What changed and which user-facing problem it solves.
- What existing modules/tokens/components were reused, plus any shared impact.
- What boundaries and behavior remained unchanged; flag changes requiring engineering review.
- Checks performed, evidence, and limitations.
- Any remaining decision or follow-up, only if meaningful.

When reviewing rather than implementing, rank findings by impact, cite file/line or visible evidence, explain user and maintenance consequences, and suggest a concrete fix. Distinguish genuine defects from optional preferences. Respect the user's branching and publishing instructions; this skill does not authorize commits, deployments, credentials or access changes.
