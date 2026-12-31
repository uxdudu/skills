---
name: ds-migrate
description: Plan or execute an explicitly requested incremental migration of an existing product onto its declared design system. Use for legacy component and token replacement, adoption across screens or platforms, compatibility, rollout waves, regression prevention, and retirement of obsolete UI. Does not create a new system or synchronize Figma libraries by default.
disable-model-invocation: true
---
# Adopt an existing design system

Migrate product consumers to an agreed system without changing their business behavior, losing accessibility, or creating parallel primitives. Keep the source design system and its product adoption as separate workstreams.

## Choose scope

- **Plan** (default): inventory legacy use, verify the target, and propose a pilot, migration waves, gaps and exit criteria. Do not edit application code or publish anything.
- **Apply**: only when the user requests implementation within a defined scope. Follow repository and design-file permissions; a broad request to improve UI is not authorization for whole-product migration.
- System creation or token taxonomy changes belong to architecture and foundation work; library-wide reconciliation belongs to `ds-sync`. Do not substitute a new system for the one already owned by the project.

## 1. Establish a baseline

Identify the target release, approved public component APIs, token semantics and sources of truth; record affected product platforms, routes, consumers, and owners. Inventory legacy imports, local replicas, raw values and usage contexts. Count the same units and scope at each checkpoint. Distinguish a verified absence from incomplete inventory. See [migration record](references/migration-record.md) for a compact plan.

Select a pilot with representative complexity and meaningful interaction states. Capture relevant visual and behavioral evidence from controlled environments using synthetic or approved test data. Include narrow/wide layouts, themes and localization where supported. Never allow a screenshot or test harness to submit changes to real customer data. If a safe runtime is unavailable, record the gap rather than claim parity.

## 2. Check readiness

Map legacy uses to the target's actual public exports, semantic tokens and supported properties. Verify representative states, keyboard/focus behavior, error and retry, localization, and platform variants. Identify missing contracts and capabilities, compatibility adapters, and intentional changes. Do not create silent local workarounds for system gaps.

If a required target capability is missing or its behavior cannot be preserved, block that slice until its owner approves an extension or exception. Keep independent slices moving if safe.

## 3. Pilot and adopt

For authorized implementation, preserve unrelated dirty work. Use a separate branch or isolated worktree consistent with the project's workflow. Restrict the diff to affected presentation and integration boundaries. Reuse components and tokens instead of duplicating them. Leave API payloads, permissions, form validation and domain logic unchanged unless specifically authorized.

Migrate shared layout and providers only when necessary and assess their downstream impact first. Validate the pilot with relevant tests, visual evidence and real interaction checks. Review intended appearance differences separately from accidental regressions. Use automated transformations only after a small hand-reviewed example; prove repeated execution is stable on disposable fixtures before fan-out.

Expand in independently reviewable slices with ownership, compatibility, acceptance criteria, and rollback strategy. Do not migrate a broken pilot or overwrite baselines to make checks pass. Preserve current routes and behavior until the replacement is ready.

## 4. Measure and finish

Record remaining legacy occurrences, exceptions and unmeasured consumers at the same scope and revision. A useful adoption gate prevents new legacy usage while allowing a shrinking, reviewed set of existing exceptions. Retire modules or token identities only after verified dependent usage and public compatibility obligations are cleared. Keep any external distribution or release separately authorized.

Deliver the plan or the implemented slices, baseline and final evidence, changes by category, outstanding gaps/exceptions, disposition of old APIs, and next review. Do not describe code-only validation as runtime parity or a successful pilot as completed migration of the entire product.

Related optional skills: ds-architecture, ds-components, ds-contracts, ds-audit, ds-governance, ds-tooling, ds-accessibility and ds-release. This workflow is usable on its own; invoke only installed, relevant skills as authorized.
