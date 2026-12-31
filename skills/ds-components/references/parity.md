# Design-to-code parity

Compare equivalent artifacts and turn each verified discrepancy into an explicit action or decision. An audit request should produce findings; change only the sources covered by the request.

## Identify the source of each claim

1. Locate the exact component, variant set, or collection in the design. Record its file, identifier or URL, version or inspection date, theme/mode, and state where relevant to the comparison. Verify whether you are looking at the published definition, a working version, or an instance with overrides, according to the user's request. If only an image or snapshot is available, identify its source and available date; treat the current library state as unverified.
2. In code, locate the exported API, implementation, token source, and at least one piece of behavioral evidence when behavior is in scope. Record the version/branch or paths and preview configuration. Follow the project's precedence rules for each dimension: the source of truth for the API may differ from the source for visual intent, token mapping, or behavior. If precedence is undefined, report verified discrepancies and make the decision needed for each one explicit.

## Compare by dimension

- **API:** compare names, the purpose of each axis, options, and default values. Distinguish configurable properties from states derived through interaction. Normalize capitalization or spelling only when the mapping is verified; identical names may represent different functions.
- **Anatomy and measurements:** compare parts, slots, conditional presence, sizing, and spacing in the same state, with the same content and mode. An image is visual evidence, but does not establish defaults, properties, bindings, or interactions. Verify keyboard behavior and focus in code or at runtime when they are in scope.
- **Tokens:** compare roles and bindings, then trace each alias to its resolved value in the corresponding theme/mode. If values match despite different bindings, record the contract discrepancy even when the appearance matches. A captured value with no visible binding proves only the recorded appearance.

## Record and verify the direction of adjustment

Classify each item as **aligned**, **divergent**, **intentional**, **design only**, **code only**, or **unverified**. Use **intentional** only when a decision has been recorded; classify an item as present on **one side only** only when its absence on the other can be verified. In a report, show `item | design | code | evidence | status | action and side`. Restrict totals to items actually compared.

If the request includes adjustments, preserve existing usages or make migration explicit. Update the authorized source, contract, documentation, and automated mappings that depend on the change. Regenerate reports from their sources; update a design snapshot only after a verified new inspection or export. Reopen the changed artifact and check the affected properties or bindings before declaring it aligned. If the design edit cannot be made or confirmed, deliver instructions containing the identifier and exact change, marked as pending.
