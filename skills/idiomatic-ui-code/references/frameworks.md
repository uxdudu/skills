# Framework guidance

Use only the sections matching the project's installed versions. These are review prompts, not a replacement for version-specific documentation or the codebase's conventions.

## React

- Keep rendering pure. Follow the Rules of Hooks and derive values during render when appropriate.
- Event handlers should own user-triggered actions; effects should synchronize with external systems rather than continually copying one piece of state into another.
- Preserve stable list keys, controlled/uncontrolled component semantics and ref behavior expected by the project's React version.
- Read [Rules of React](https://react.dev/reference/rules) and [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect).

## Vue

- Use the project's agreed Composition or Options API conventions. Review props, events, slots, reactivity and computed values in the context of its installed version.
- Avoid losing reactivity through careless destructuring or mutating parent-owned state from a child.
- Read [Composition API with TypeScript](https://vuejs.org/guide/typescript/composition-api.html) and [Reactivity Fundamentals](https://vuejs.org/guide/essentials/reactivity-fundamentals.html).

## Svelte

- Check whether the project uses Svelte 5 runes or legacy syntax; avoid introducing a migration incidentally.
- Use appropriate reactive declarations and component contracts for that version. Check reactive dependencies, event handling, slots/snippets and lifecycle cleanup.
- Read the [Svelte documentation](https://svelte.dev/docs/svelte/overview) and [migration guide](https://svelte.dev/docs/svelte/v5-migration-guide) if upgrading patterns is actually in scope.

## Solid

- Preserve granular reactivity and the semantics of reactive props; avoid treating its rendering model like React's.
- Use derived computations for derivations and reserve effects for side effects. Consider disposal and owner boundaries.
- Read [Solid's props guide](https://docs.solidjs.com/concepts/components/props) and [official concepts](https://docs.solidjs.com/concepts/intro-to-reactivity).

## Web platform and other frameworks

- Use established native HTML semantics, events and focus behavior. For custom elements, verify lifecycle cleanup, property/attribute reflection and event propagation across any shadow boundary.
- For other frameworks, consult their official docs for the installed version and assess analogous concerns: reactivity, lifecycle, events, public API, rendering and accessibility.
- Read [MDN Web Components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components) and [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/).

## Cross-framework component contract example

A disclosure widget has an expanded/collapsed state, a trigger, and a content region. Verify the public contract in each integration: state updates, callbacks/events, keyboard behavior, accessible state, focus and behavior when a consumer controls its state. Implementation details may differ between hooks, reactive templates, signal-based systems or custom elements. Prefer testing the observable behavior over enforcing one framework's architecture on another.
