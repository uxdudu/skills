---
name: ds-contracts
description: Create and review portable, evidence-backed component contracts for design systems, including usage, typed props, parts, states, token roles, accessibility, composition limits, and design-to-code identity mappings. Use for AI-ready component catalogs, handoff, component discovery, or checking whether a proposed change respects a component's declared interface. Validate the draft locally without modifying design or implementation.
---

# Component contracts

A contract is a machine-readable description of the component a consumer may use, not a substitute for the implementation or a claim that an integration is verified. Prefer one stable component ID across versions, even when the display name, file path, or design node changes.

## Build from evidence

- Inspect the actual component exports, public types, documented usage, token bindings, accessibility implementation, and design library. Record revisions and traceable file/node references.
- Describe what the component is for, when to use it, when to avoid it, how to import it, and the allowed composition.
- Record types and accepted values, required props, defaults, accessible semantics, slots/parts, conditional states, and semantic token role bindings. Do not infer behavior from a screenshot or a name alone.
- Use explicit code and design mappings. Keep proposed and observed mappings distinct. Flag inaccessible or ambiguous evidence as unknown; never invent missing live IDs, accessibility outcomes, or binding details.
- Record contract version and lifecycle status. Breaking public API changes need a migration decision; a changed file path does not inherently change component identity.

Use [the original draft contract format](references/format.md) and [synthetic example](examples/action-button.json) when no project-specific contract format already exists. If an established contract is available, work with that format instead of replacing it.

## Validate

```bash
node scripts/validate.mjs examples/action-button.json
```

Validate one or multiple files to catch inconsistent values, duplicate identities, unrecognized references, missing mapping evidence, and invalid version/type declarations. Read validation issues as structural findings, not proof of parity. A valid contract can still contain unknown or draft fields and has not been verified against a live component merely because the script passed.

## Discover reusable components

Build a local, searchable index of validated contracts:

```bash
node scripts/index.mjs examples/action-button.json --query "save draft"
```

The index lists matches by declared purpose and use cases. Consult avoid cases, lifecycle and public mapping status before selecting a component; treat proposed and unknown mappings as gaps rather than live pointers. It validates contract structure, not runtime behavior or current library availability. The index is lexical, not a semantic search engine. For a request in a different language or with different wording, also try the canonical terms in the contracts and inspect relevant declared use cases and actual exports. A query with no matches is not proof that a reusable component is absent. See [the discovery index guide](references/format.md#discovery-index). Share only information authorized for the intended audience.

## Apply and verify only with approval

Recommend fixes to the contract and its associated implementation/design. If the user explicitly approves changes, follow the project workflow. Do not automatically modify or publish code, design nodes, token identities, or mappings. Verify the observed source after each change and update evidence. Use the synchronization audit when the user needs library-wide drift evidence.

## Further reading

[Southleft DS Contracts](https://github.com/southleft/ds-contracts) ([project site](https://dscontracts.pages.dev/)) is an existing public-beta candidate format and an optional alternative for teams evaluating real React/Figma synchronization. This skill's independent draft format and validator are not that project's schema, implementation, or a compatible adapter, and do not perform live synchronization.
