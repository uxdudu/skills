# Make an existing design system ready for AI-assisted work

Agent-readiness means the system's approved components, tokens, APIs and boundaries are discoverable, actionable and verifiable. A prompt alone is not a source of truth, and access to a design library does not confer authority to change it.

## Discover the actual system

Inspect the repository instructions, package exports, design library and published versions, token definitions and generation commands, component types, runnable examples, existing usage, ownership rules, and checks. Determine which artifacts are authoritative for each contract dimension. Distinguish an inaccessible artifact from a missing one.

For an established system, make the existing sources easier to find and use; do not silently introduce a framework, reorganize component directories, or create a parallel design system. If no system or ownership rules exist, document the gaps, identify the smallest viable contract, and use the architecture and governance workflows before introducing a new shared layer.

## Give agents an explicit entry point

Use brief, project-specific root instructions, such as AGENTS.md and/or CLAUDE.md, depending on the clients the project actually uses. Confirm instruction discovery and precedence for the installed clients; link to a canonical document instead of copying several divergent policies. These instructions should route agents to the source they need for the task, not reproduce every token or component in prose.

Include:

- Canonical package/module imports and the directory boundaries for shared components, feature compositions and screen-specific layout.
- Location of editable token sources, design/library mappings, component contracts, catalog/examples, and generation scripts. Mark generated directories and artifacts clearly.
- Read-before-write workflow: locate component/token definitions and examples, inspect consumers and compatibility, then pick the narrowest authorized layer for the change.
- Existing checks, documented commands, required review gates, and the expected evidence for visual, behavioral, and accessibility changes.
- Escalation rules for missing patterns, cross-product APIs, public-token additions, inconsistent design and code, and release/publishing. Do not grant an agent blanket permission to publish or change third-party resources.

A compact, synthetic example (adapt to actual paths and commands):

~~~text
For UI work, read docs/ui-contract.md first.
Search the component catalog and types before creating a wrapper or control.
Import approved components from the package's public exports.
Token sources are under design/tokens; build outputs are generated.
Do not hand-edit generated tokens or invent a new semantic role to match a screenshot.
Use existing approved examples for composition. Keep domain and API behavior in the owning feature.
Run the relevant checks documented in CONTRIBUTING.md; report unavailable previews or checks.
Flag shared API gaps or library divergence for review.
Never publish, release, or alter permissions without separate authorization.
~~~

This example is not intended to be copied into unrelated projects. Confirm each route and command works before adopting it.

## Provide machine-readable, evidence-backed discovery

Use the installed contracts workflow, such as ds-contracts, for the structured component and token contract and its validation. Prefer stable identifiers, typed props and events, supported states, anatomy/slots, defaults, public imports, links to actual implementations and examples, and platform mappings. Publish only what the project's owners have authorized; distinguish conceptual examples from executable ones.

Generate catalog entries from verified source or keep a documented, validated mapping when automatic extraction is impractical. Version the catalog alongside the corresponding package/library and distinguish planned, experimental, stable, deprecated and unavailable capabilities using the project's lifecycle vocabulary. An agent must not infer an available API from an image or a prose description alone.

Token discovery should expose identities, aliases, semantic intent, theme/context resolution and public consumer names. Keep generated values traceable back to editable definitions. An agent can choose an existing compatible role, but cannot infer permission to create a role or change a public token just because a visual design differs.

Provide small runnable examples for common compositions, including default, loading, invalid, empty, success and error states where applicable. Link the examples to actual components and package types, and demonstrate responsive and accessible usage; avoid maintaining an alternative example-only implementation that conceals API differences.

## Prevent common agent-generated regressions

| Anti-pattern | Preferred behavior |
| --- | --- |
| Recreating a button, field, dialog or status from scratch | Search public exports and existing examples; use the component and supported options. |
| Importing internals to reach a visual detail | Use the documented public entry point or propose a compatible contract change. |
| Copying a literal color, radius or padding from a screenshot | Trace intended semantic meaning and relevant mode; report a genuine missing role. |
| Adding a new UI wrapper that simply duplicates styling | Reuse an existing composition or solve in the owning layer. |
| Treating design screenshots as complete product behavior | Verify API, states, keyboard/focus, data ownership and constraints in the actual implementation. |
| Modifying generated tokens or exported library snapshots | Change the authorized editable source, regenerate with the supported process, and verify consumers. |
| Introducing unrelated infrastructure to satisfy a small visual request | Keep the diff scoped; record and escalate unsupported architecture or missing capability. |
| Claiming success after a compiler/build check alone | Exercise the rendered interface and relevant interaction/a11y states, or report what remains unverified. |

## Agent workflow for proposed changes

1. Read the project entry point and the smallest relevant contract before writing.
2. Search the catalog and real consumers for supported components, token roles and examples. Inspect affected variants, defaults, behavior and public imports.
3. Classify the request: consumer-local change, existing capability, reusable composition, shared component/token change, design-code mismatch, or missing architecture. Route it to the appropriate specialist. A shared capability gap remains a proposal until owners decide.
4. Implement only the authorized changes. Retain domain logic, permissions, service/API behavior, data and integration boundaries. If behavior is intentionally changed, surface the dependency and coordinate the contract with the responsible owner.
5. Verify the diff, run existing checks, inspect rendered output at relevant sizes, modes and states, and test observable interaction and accessibility behavior. Use ds-audit for adherence findings and ds-sync for observed cross-source drift.
6. Document the evidence, affected consumers and unresolved decisions. If a required tool or library is unavailable, use ds-tooling to identify supported alternatives and report the remaining gap; do not invent test results or bypass protections.
7. Route contribution review through the project's normal governance and release process. A passing check or accepted design decision does not authorize publication, deployment, permission changes or external communication.

## Deliver and maintain

Return an agent-readiness assessment listing discoverability, authority, stable contracts, example coverage, automated checks, boundary gaps and owner decisions. Propose concise entry-point changes and verifiable catalog/contract improvements; implement only the authorized files. Test the workflow on a representative UI task against actual project artifacts and verify whether the agent selected approved components and tokens rather than merely describing the desired rules.

Review the entry point and generated contracts when exports, token sources, component APIs, themes, checks, ownership, or framework versions change. Assign responsibility to the existing maintainers; do not create a second documentation source without ownership or a maintenance strategy.
