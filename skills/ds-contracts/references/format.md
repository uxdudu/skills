# Portable component contract — draft 0.1

This independently defined starter format captures a component's intended and observed public surface. Use standard JSON. Every example identifier is fictional. The bundled validator is the authoritative local structural check; there are no runtime or vendor dependencies.

## Top-level fields

| Field | Description |
| --- | --- |
| `format` | Exact identifier `portable-component/0.1`. This is the draft document format, not a component release. |
| `identity` | Object containing stable `id`, display `name`, and semantic `version` (x.y.z). |
| `lifecycle` | `draft`, `reviewed`, or `retired`. A reviewed contract still requires current evidence. |
| `intent` | `purpose`, nonempty `useCases`, and `avoidCases` (each string list except purpose). |
| `interface` | Arrays `inputs` and `parts`; each entry has a unique `id` within that array. |
| `stateCases` | Named conditional cases, with input conditions, affected part IDs, and behavior. |
| `tokenRoles` | Named semantic token roles; bindings reference role and part IDs. |
| `bindings` | Array of base or conditional role bindings on specific parts. |
| `a11y` | List of obligations; each has unique ID, statement, status, and affected part IDs. |
| `composition` | `allowed` and `prohibited` arrays of human-readable composition constraints. |
| `surfaceLinks` | Array of design or code mappings with evidence. |
| `unknowns` | Array of named unresolved claims with a field pointer and reason; never encode a guess as known. |

Optional fields used elsewhere in the DS may be retained as metadata but are not interpreted by the validator.

## Inputs

Each input has `id`, `kind`, and boolean `required`. Kinds: `boolean`, `number`, `string`, `enum`, `slot`, `event`, `unknown`. An enum needs nonempty unique string `options`. If provided, `default` must fit the type and accepted options. A required prop need not have a default; a missing default on an optional prop is ambiguous and must be documented in `unknowns` via `interface.inputs.<id>.default`. Slot and event inputs have no serialized runtime default (omit it). For `unknown` kind, omit values/defaults and explain the missing type at `interface.inputs.<id>.kind`.

A standard string input may legitimately default to an empty string; false and zero are valid defaults. Null is allowed only for kinds explicitly able to represent it (not modeled here; document project-specific nullable semantics in unknowns/notes until extending the draft).

## Parts, states, and roles

A part contains `id`, `kind` (`element`, `slot`, or `unknown`), and `description`. A state case has `id`, a nonempty `conditions` array, `affects` listing actual part IDs, and `behavior`. A condition is an object with `input` referencing an existing input ID and `equals` representing a typed known comparison value. Conditions are combined with AND; the validator rejects multiple conditions on the same input and does not evaluate the component. Runtime-only behavior that is not exposed as an input should be described as an accessibility obligation or documented in unknowns rather than represented with invented props.

A role contains a stable `id`, semantic `token` reference, and `type` (`color`, `dimension`, `typography`, `shadow`, `number`, `string`, or `unknown`). The token is a declared name, not a verified token-library lookup. A binding lists `part`, `role`, `property` (e.g. CSS property or design property), and optional `case` for a conditional state. Duplicate property bindings on the same part and case are rejected. Conditions are recorded in `stateCases`, not a free-form executable expression.

Accessibility obligations have `status` (`observed`, `proposed`, or `unknown`) and list part IDs in `affects`. An observed obligation must have evidence: an array of objects with `ref` and `revision`.

## Mappings and unknowns

Declare at least one code and one design mapping, even if unknown. Each surface mapping has an `id`, `surface` (`code` or `design`), `status` (`observed`, `proposed`, or `unknown`), a `pointer` unless unknown, and `evidence` (array of `ref`, `revision` objects). Observed claims require at least one evidence record; the validator checks shape, not truth.

Use real import/export pointers where known (for example package, named export, and source path), a design node ID and file/library revision, or a platform-specific adapter pointer. State an unknown mapping explicitly and omit the pointer if not verified. Place mapping notes in the contract's unknowns rather than assuming design and implementation identities match.

An unresolved item has `id`, `field` (a descriptive dotted field pointer), and `reason`. At minimum, unknown input types, unknown optional defaults, unknown parts/token types, and unknown mapping/obligation states must have corresponding field pointers. Extra unknowns are allowed so a team can express gaps outside the draft's schema.

## Validate and interpret

```bash
node scripts/validate.mjs examples/action-button.json
node scripts/validate.mjs path/to/a.json path/to/b.json
```

Exit 0: structurally valid; unresolved claims can remain. Exit 2: malformed input or validation errors; review the JSON output. Component IDs must be unique across the supplied files (validate a single selected revision per component). The validator does not access design files, read component code, prove accessibility compliance, validate token existence in an external registry, or execute changes.
