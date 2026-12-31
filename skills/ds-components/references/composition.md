# Composition and reuse

Use this workflow when building a new screen, a feature composition, or a reusable component in an existing design system. The aim is not maximum abstraction; it is the smallest implementation that honors the project's shared contract.

## Find before creating

1. Inspect the public package exports, actual examples and component contract. Search by purpose, not just visual name (a menu trigger, action button, or input group may be named differently). Record the import path, supported props, slots, and states of the candidate.
2. Trace the semantic tokens for the relevant theme, platform, density and interaction state. Compare intent rather than only resolved values. Prefer an existing token role; do not create a token because a screenshot uses a slightly different measurement.
3. Choose the smallest suitable layer:

| Need | Where it belongs |
| --- | --- |
| Existing action control | Reuse its public component, props, children and supported variants. |
| Domain-specific card containing existing controls | Feature composition built from shared primitives. |
| Repeated non-domain grouping with a stable contract | Existing shared composition or a proposed shared composition when demand justifies it. |
| Missing accessible interaction or genuine new shared variant | Propose a narrowly scoped extension to the owning component. |
| Visual change to a single screen | Local layout or composition using the existing foundations. |

Atomic Design is one possible vocabulary (atoms, molecules, organisms, templates and pages). Map it to the existing project boundaries; do not create five directory layers or a wrapper for every element just to conform to a taxonomy.

## Example (illustrative React-like API)

A product already exposes Button, Card and TextField. First verify the real API; this example is not a prescription for prop names or import paths.

```tsx
import { Button, Card, TextField } from "@example/ui";

export function ProfileForm({ name, onNameChange, onSave, saving }) {
  return (
    <Card>
      <form onSubmit={onSave}>
        <TextField label="Name" value={name} onChange={onNameChange} />
        <Button type="submit" disabled={saving}>Save</Button>
      </form>
    </Card>
  );
}
```

Use the project's actual composition, spacing and form patterns instead of copying this snippet directly. If the real button lacks a loading option, preserve its current API and apply the documented pending indicator; propose an extension only if meaningful. Do not implement a new native-looking button or a local clone of the design system component to make the example compile.

## Check the affected surface

- Inspect imports and the diff for duplicated components, private internals, hardcoded visual values, new global tokens and unnecessary wrappers.
- Verify default, pending, disabled, error, success and relevant interaction states using the actual component behavior.
- Render in the consumer with representative content, layout, themes, keyboard and focus.
- Run relevant existing lint, type checks, tests and build. Report any unavailable evidence or genuine gap.
- Only launch a complete adherence audit, sync, or token-map generation when specifically requested; a local reuse check is enough for ordinary screen work.

Keep business logic and data/API contracts in their owning layers. Do not authorize shared contract changes, deployment or publication merely because a screen is being implemented.
