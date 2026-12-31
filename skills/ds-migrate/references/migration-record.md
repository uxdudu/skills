# Migration plan and evidence

Use the following shape or the project's equivalent. It is a review artifact, not instructions to change a product that has not been authorized for migration.

| Record | Fields |
| --- | --- |
| Source and target | Legacy revision, target release, component and token authority, supported platforms |
| Scope | In-scope routes/consumers, exclusions, observed inventory coverage, units counted |
| Slice | ID, affected paths, owner, target APIs, dependencies, compatibility or rollback |
| Gap | Missing capability, evidence, affected consumers, proposed owner, decision status |
| Intended change | Before/after expectation, approved rationale, impacted states |
| Verification | Revision, environment, commands, before/after captures, interaction observations, limitations |
| Exit | Remaining legacy references, known external consumers, exceptions, deprecation window |

## Example: fictional settings screen

A settings form uses a locally styled button. The target library exports an accessible ActionButton with a supported pending state and the existing semantic action color. First compare its contract against the form's submit callback, name, disabled state and recovery behavior. Illustrative migration:

- Plan: replace only the visual control; preserve the existing action, permission check and form submission.
- Pilot: run a local fixture with success, failure and retry, keyboard use, long translated labels and theme changes. Keep data writes in an isolated stub.
- Evidence: record the exact revision, test outcomes, captured states and any unavailable checks.
- Expand: use an approved replacement on additional forms only when their contracts fit. Cases needing an unsupported action remain blocked by a shared component gap.
- Close: retire the obsolete local component after confirming known references and package consumers; distinguish unscanned external use from zero usage.

## Regression scope

For a visual-only migration, compare public contracts and render the affected interface in representative states. For a write-capable flow, use controlled fixtures and verify that the same action, arguments and error/retry behavior occur; do not perform live writes. For an intentional behavioral change, document its approval and test the new behavior. Preserve the original approved baseline and record intended differences instead of changing comparison settings to conceal defects.

For large rollouts use a separate read-only review when available. Recheck findings against the final revision; mark stale and not-run evidence clearly. A clean build alone is not behavioral parity.
