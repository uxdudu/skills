# Evolving design system components

Deliver the change at the narrowest layer that solves the problem for the intended consumers. Follow the project's architecture and vocabulary, even when it has no interactive catalog or visual library.

## Find the contract and the appropriate layer

1. Find the project rules, the component's public implementation, an executable example or test, and affected consumers. If there is a visual reference, confirm its version and scope. Distinguish the currently supported API from the requested change.
2. Choose where to implement the change based on the scope of the need:

   | If the need is to… | The change belongs in… |
   | --- | --- |
   | Configure an existing capability | The consumer, using the existing API |
   | Change the position, order, or spacing between elements on a screen | The composition or screen layout |
   | Fix a shared part, state, or behavior | The implementation that owns that part or behavior |
   | Reuse the same grouping in independent contexts | A shared composition, with content and data supplied by consumers |
   | Provide a visual or functional option that does not yet exist | The shared component's contract, if the use case requires that option |

   Preserve the distinction between the component's styling and the layout of its consumer. Inspect the shared implementation before working around a problem with screen-level overrides, duplicated markup, or a wrapper that only changes appearance.

## Evolve the API and demonstrate usage

- Keep appearance, size, interactive state, and business conditions as separate axes, using the project's established names. Use the existing composition mechanism and tokens for each role. When changing a default value or public option, also look for usages that omit that property and address their compatibility or migration.
- Update the project contract and documentation when the consumer's capabilities change. If a catalog exists, use the actual component in the preview, examples, and anatomy. Expose controls that genuinely change the preview; consider interactive states before deciding whether a theme selector makes sense. Label conceptual examples as such.
- Keep consumer-facing documentation, internal rules, and release records on the surfaces the project has designated for each purpose.

## Verify the change in context

- Run the project's checks for the affected code. When a runtime is available, reproduce the change in the catalog or demo and in at least one affected consumer, if available. Use relevant widths and themes. For overlay components, also check focus and theme when content renders outside the consumer's tree.
- Validate interaction by its effect on the user: the action occurs, state is announced when necessary, focus moves to its expected location, and inactive content is no longer operable. Avoid relying on a node being removed from the DOM when the contract only requires hiding or disabling it.
- On completion, report where the change was made, which usage confirmed the change, and what remains unverified. If a check is blocked, identify the blocker and distinguish code inspection from runtime validation.
