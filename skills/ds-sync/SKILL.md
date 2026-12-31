---
name: ds-sync
description: Audit design system synchronization across an entire design library and implementation. Compare normalized design and code snapshots for component identity, variants, defaults, token types, aliases, modes, and unmatched items. Use for a library-wide drift assessment, a reviewed reconciliation plan, or post-change sync verification without assuming that design or code is universally authoritative.
disable-model-invocation: true
---
# Design system synchronization

Run a library-wide synchronization assessment only when explicitly requested; ordinary component work may check its affected contract without launching a full sync.

Use `ds-contracts` to establish a reviewable component contract where the project needs one. A snapshot comparison observes current evidence; a validated contract records intended behavior, and neither by itself proves visual or runtime parity.

Produce an inventory of known differences, confirmed matches, unmatched items, and unknowns across the selected library and implementation. A synchronization audit is read-only unless the user separately requests specific changes.

## 1. Establish scope and authority

- Identify the library, implementation, exact release or revision, capture time, and coverage on both sides. Use authorized read-only tools or existing exports; do not invent data from screenshots or unavailable libraries.
- Record whether the component and token inventories are complete. Record the source of truth for components and tokens separately: design, code, or undecided. If authority varies by item or property, write the exceptions in the review notes and do not apply a blanket sync.
- Confirm the scope is comparable (published vs working state, project and consumer versions, platform, themes and modes). Flag stale snapshots or incompatible coverage rather than calling them in sync.

## 2. Normalize identities and contracts

Use stable design component/variable IDs and stable code identifiers, not display names. Keep mappings explicit where identifiers differ. Preserve identity through renames, moves, and updates; a name match alone does not prove two objects are the same.

Record comparable fields:
- Component name, property types, accepted variant values, default values, and any other documented public contract relevant to the review.
- Token name, type, values or alias targets by mode, and whether a mode or alias is missing or inaccessible.
- Mode identities, including explicit correspondences between differently named modes.

Do not confuse unknown fields with empty fields: an observed empty list or object is evidence, while a missing field is not. Preserve published defaults and stable identifiers when collecting or proposing changes.

See [normalized snapshot format](references/snapshots.md) for the standalone comparator and synthetic fixtures.

## 3. Compare and report

Run the deterministic comparison on normalized snapshots:

```bash
node scripts/compare.mjs --design examples/design.json --code examples/code.json --mapping examples/mapping.json --components-source design --tokens-source code --as-of 2026-01-15T00:00:00Z --max-age-days 30
```

Return the snapshot metadata, scope, authority, summary, and item-level findings. Distinguish:
- **Matched:** mapped identities have complete, comparable, matching contracts.
- **Drift:** an observed field differs, with evidence for both values.
- **Unmatched:** an item is present on one side and absent from a complete, fresh inventory on the other side.
- **Unknown:** a missing field, unresolved alias, incomplete inventory, or stale snapshot prevents a conclusion.

Where both drift and unknowns occur, report the confirmed differences and the unresolved fields separately. Do not report the library as in sync from a partial comparison. Never silently treat a missing mapping or unpublished item as a deletion request.

## 4. Review and reconcile

Prepare a proposed plan, not a set of automatic writes. For each item, list the authoritative side, the affected fields, dependency impact, potentially breaking changes, owners, and evidence links. When authority is undecided or evidence is stale/incomplete, resolve that question before proposing an update. Unmatched items need explicit decisions (mapping, addition, retirement, exclusion); preserve stable identity and existing consumers.

Review with the user before applying changes. If changes are subsequently approved, follow existing repository and design editing practices; use the smallest change, preserve IDs/aliases and consumers, and document any necessary migration. Never publish simply because a comparison completed.

## 5. Verify synchronization

After authorized changes, recapture both snapshots from the actual updated sources, including version/revision and coverage, and run the same comparison. Compare the previous findings with the new findings. Record what was resolved, what remains unknown, and what could not be verified. Check dependent components, token modes, references, and public API compatibility. A successful change to one side is not proof that both sources are synchronized.
