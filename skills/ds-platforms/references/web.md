# Web platform

Identify the supported browsers, rendering architecture, build tooling, component contract, and existing design token sources before changing a web adapter. Treat a design system component as a reusable representation of the user's intent, not a screenshot implemented in a specific framework. The same semantic roles, supported states, accessibility behavior, and public component contract should survive a change in framework even when the implementation differs.

## HTML and component semantics

- Use native elements when they already provide the relevant behavior: buttons for actions, links for navigation, form controls with associated labels, headings in document order, and appropriate lists or landmarks. Do not recreate a native control with a generic element and click handler just to match a visual design.
- The component's accessible name, disabled and pending semantics, focus indicators, keyboard behavior, and state changes must remain correct regardless of style variants. Add ARIA only where it expresses an otherwise unavailable semantic; test keyboard navigation and focus movement for complex widgets. For examples of expected behavior, see [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/).
- Preserve the DOM reading order when arranging layouts; avoid changing the visual order in a way that confuses keyboard and screen-reader users. Make labels and error text adaptable for localization, zoom, and text expansion.

## CSS and token integration

Use the existing style architecture. Generate platform artifacts from the approved token source rather than redefining the values in each adapter. CSS custom properties are runtime values, so inherited semantic tokens can be switched by theme or scoped to a surface. Keep raw primitives, semantic roles, and component-specific roles distinct only if the project uses those layers.

```css
/* Illustrative role names; use the actual design system contract. */
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-control-gap);
  padding-block: var(--space-control-block);
  padding-inline: var(--space-control-inline);
  color: var(--color-action-text);
  background: var(--color-action-surface);
  border-radius: var(--radius-control);
}
```

- Do not add local fallback colors that silently mask missing tokens. Keep intended fallback behavior explicit and test aliases in every supported context.
- Prefer Flexbox for one-dimensional groups and Grid for two-dimensional layouts. Use `gap`, intrinsic sizing, min/max constraints, wrapping, and logical spacing properties (`inline`/`block`) to keep components adaptable across content and writing directions. Avoid unnecessary fixed heights, absolute positioning for primary layout, or brittle pixel-by-pixel duplication of a design frame.
- Use viewport breakpoints for whole-page composition and container queries for components that must adapt to different available widths (sidebar, card, split view). Set appropriate containment on the supporting ancestor, consider intrinsic size effects, and use a flexible fallback if the browser matrix requires one.
- Prefer reusable variants and documented states over CSS selector tricks or one-off hardcodes. Keep specificity and cascade intentional; use the project's naming and scoping strategy rather than imposing CSS Modules, layers, utility CSS, or another method.

References: [CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties), [logical properties](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values), [container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries).

## Sass and Tailwind

Use Sass if the existing library uses it for build-time helpers, maps, mixins, or compilation. Sass variables are resolved during compilation; CSS custom properties control runtime inheritance and switching. Avoid maintaining independent Sass and CSS token values; generate or consume both from the canonical source when both are needed. For a new stylesheet, plain CSS may be enough. Check the installed Sass compiler and module conventions ([Sass variables](https://sass-lang.com/documentation/variables/), [modules](https://sass-lang.com/documentation/at-rules/use/)).

Tailwind is an optional adapter for the token architecture, not a second design system. Inspect the installed major version and working configuration: newer CSS-first configurations support theme variables; older versions often configure theme mappings in JavaScript. Reuse the project's approved utilities and semantic aliases. Do not hardcode arbitrary values where the token already exists or assume a utility has the same semantics across versions. Define component variant classes in a way the configured class detection mechanism can find; avoid interpolating fragments of an unknown class name. Verify generated utilities for representative modes and component states. See [Tailwind theme variables](https://tailwindcss.com/docs/theme) and [detecting classes](https://tailwindcss.com/docs/detecting-classes-in-source-files) for the applicable modern configuration.

## JavaScript and TypeScript adapters

- Preserve platform behavior before adding handlers. Use component state for genuinely interactive concerns, not a duplicate of styling state or derived values.
- Keep component input types, variant options, and event contracts explicit. Separate presentation and interaction from application data fetching, permissions, and persistence. Adapters should render shared contracts with native semantic elements or established accessible primitives.
- Prefer standard browser APIs and project primitives to unnecessary dependencies. Clean up listeners, subscriptions, timers, observers and pending requests that a component creates. Avoid assuming `window`, `document`, or browser storage exists in a server-rendering environment.
- Validate the contract in an actual consumer; verify passing events through wrapper components and checking disabled and pending states. Do not assume static type-checking proves runtime behavior.

## React and Next.js

Use the project's installed version and actual conventions. For a React adapter, render from props and state; use native behavior or existing shared primitives, expose necessary refs using the convention supported by the installed React version, and preserve a consistent props and variant API. Reserve effects for synchronization with external systems and clean up owned resources. Do not redesign the architecture merely because framework APIs have changed. See the [React API reference](https://react.dev/reference/react) and [Rules of React](https://react.dev/reference/rules).

In a Next.js App Router project, keep noninteractive components compatible with server rendering where possible, and place the client boundary where state, effects, event handlers, or browser APIs are required. Do not add `"use client"` to a whole library just to make one component interactive; inspect package exports and composition so consumers can select compatible entrypoints. Props that cross the actual server/client boundary must follow Next/React serialization rules. Server-only code and credentials stay out of client-adapter bundles.

Initial server-rendered content and initial client render should agree. Choose deterministic IDs and markup, initialize theme and preferences without unplanned first-render differences, and test interactions after hydration. Do not conceal a systematic hydration mismatch with warning suppression. If a library needs a browser-only enhancement, isolate it and start from markup that remains usable without the enhancement. See [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) and [React hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot). For Pages Router or older versions, follow the architecture supported by that project.

## Motion

Choose the lightest implementation that expresses the behavior. Reuse approved motion tokens (duration, easing, distance where applicable) and state rules.

- Use CSS transitions and keyframes for predictable state changes or simple animations.
- Use the [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API) when native imperative timing, playback control, or cancellation is useful.
- Reuse an existing motion library when it already covers component transitions or coordinates layout changes well.
- Consider GSAP for complex, coordinated timeline or sequencing needs when simpler tools cannot adequately express the behavior. Use the existing framework adapter or GSAP context/scoped cleanup, not uncontrolled global selectors or unmanaged timelines. See [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/) and [GSAP React integration](https://gsap.com/resources/React/).

Keep content and controls usable without animation; respect [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) in both CSS and imperative paths. Substitute or remove nonessential movement; never simply wait for a reduced-motion animation to finish before an action can complete. Cancel animation when interrupted, unmounted, or superseded; check that repeated open/close cycles do not create stale event handlers, stuck states, or leaked animations. Prefer inexpensive rendering properties where appropriate, measure actual runtime behavior, and avoid blanket optimization assumptions.

## Verify the web adapter

Use the project's test runner and catalog or consumer harness. Check:

1. Token resolution: semantic aliases and runtime switching across supported themes and surfaces, including overlays and inherited contexts.
2. Layout: parent widths, responsive changes, font loading, long strings, right-to-left when supported, and content at increased text size/zoom.
3. Behavior: accessible name and role, focus and keyboard interactions, variant and disabled states, form submission, and meaningful event callbacks.
4. Rendering: representative screenshots, first-render/hydration checks where applicable, reduced-motion behavior, and visual regression if supported. Check behavior in the browser/device combinations the project actually supports.
5. Integration: generated assets, package build, target app compilation, relevant type checks, and at least one real consuming surface. Report what was not run.

A visual match, snapshot, or successful build alone does not establish accessible behavior or integration correctness.
