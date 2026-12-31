# Documentation copy

## Sources, in order of priority

1. Component code: types, accepted values, defaults, and states.
2. The project contract (component table, composition rules) and documents in `docs/`.
3. Published stories, after verifying them against the code.
4. The current Figma description, if still accurate.

Do not invent behavior. If a property exists only in Figma or only in code, record the discrepancy and do not present it as supported.

## Component document

A structure that works for both people and agents. Adapt it to the project's headings.

- **Overview.** What it is, in one or two sentences.
- **When to use** and **when not to use**, identifying the alternative (`Use DropdownMenu`).
- **Anatomy.** Numbered parts, identifying which are required.
- **API and variants.** A table with properties, values, and usage, marking the default.
- **Accessibility.** Accessible name, keyboard interaction, focus, and announced states.
- **Composition.** How it fits with other components.

## Short copy

| Location | Copy |
| --- | --- |
| Docs page summary | One or two sentences: what it is and what it is for |
| Each variant value | `<Value> - <short sentence>.` without prop names, `aria-*`, px, or tokens. Up to about 70 characters |
| States | Explain when the state appears: `Focus - used during keyboard navigation.` |
| Do and Don't | One sentence each, with a concrete example from the product domain |
| Example label | What the person is doing (`Save property`), not the name of the prop |

If a value's description is too technical for the page, simplify it there and leave the technical rule in the API table.

## Component description (Figma, JSDoc, or catalog tool)

It is read by implementers and agents, so it can contain code. Template:

````md
**<Name>** · `<file>`

<What it does, in one or two sentences.>

**Use when:** <situation>.

**Do not use when:** <situation>. <Alternative in `code`>.

**Options**
- `<design property>` → `<code prop>`: `<value>` (default) or `<value>`
- <Property that exists only in design or code: say so>

**Example**
```tsx
<Component prop="value">Label</Component>
```
````

The example is 1–8 lines long and uses the actual API. Internal parts (a menu item, a calendar day) show how they fit into the parent component. A component that exists only in design starts with `· Figma only` and has no link.
