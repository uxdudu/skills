---
name: ds-governance
description: Establish or improve how teams own, contribute to, review, maintain, and adopt a design system. Use for decision rights, contribution intake, design-to-code responsibilities, token naming governance, AI-assisted contributions, exceptions, deprecation, adoption metrics, release coordination, DesignOps operating models, leadership, roadmap prioritization, service support, and maturity.
---

# Design system governance

Design a lightweight operating model that helps product teams move quickly while protecting shared contracts. Fit the model to the project's maturity, resources, and existing decision-making process rather than imposing an organization chart or committee.

## 1. Understand the operating context

Identify the system's users, maintainers, repositories, design libraries, product surfaces, token sources, and distribution channels. Read existing contribution policies, ownership rules, recent changes and recurring exceptions before proposing new processes.

For operating model, DesignOps, leadership, roadmap, service support or maturity questions, use [Operating models](references/operating-models.md) to choose lightweight or distributed practices appropriate to the team.

Separate observed practice from proposed policy. Ask for a decision if ownership, authority, or the scope of a shared contract is unknown. Do not assign responsibilities to people or enforce a policy on their behalf without approval.

## 2. Establish ownership and decision rights

Use named roles, not necessarily separate teams. A small team may assign multiple responsibilities to one person.

| Responsibility | Typical accountable role |
| --- | --- |
| Contribution intake, prioritization and shared standards | Design system maintainer |
| Visual contract, usage guidance and accessibility intent | Design owner |
| Public API, runtime behavior and integration | Engineering owner |
| Token taxonomy, aliases and naming consistency | Token owner |
| Need validation, adoption and migration in dependent products | Consuming product owner |
| Readiness and coordinated distribution | Release coordinator |

For each change category, identify a proposer, accountable decision maker, reviewers, implementer and affected consumers. Establish primary and backup contacts and an escalation path for disagreements. Resolve conflicts using evidence, agreed priorities, compatibility and user impact; record the outcome.

Assign a source of truth per dimension (visual intent, token mapping, API, behavior and documentation). When one source changes, make one named owner responsible for reconciling the affected counterparts. A mismatch should be tracked and resolved or accepted as an explicitly documented exception, not treated as a new standard.

## 3. Make contribution and review predictable

1. **Intake:** Capture the user need, concrete use cases, current workaround, affected products, evidence and expected benefit.
2. **Triage:** Decide whether the change is consumer-local, an existing component or token configuration, a shared enhancement, or a new shared pattern. Prefer reuse and avoid promoting one-off solutions to global primitives.
3. **Proposal:** For shared changes, describe the contract, existing alternatives, accessibility implications, compatibility, design/code ownership, validation approach, and migration if applicable.
4. **Review:** Route the proposal and implementation to the owners appropriate to its impact. Keep routine fixes lightweight; reserve broader review for breaking changes, foundational tokens, cross-product impact, or disputes.
5. **Decision and implementation:** Record acceptance, changes requested, rejection, or a time-bounded experiment. Assign follow-through and link supporting evidence. A decision to proceed is not approval to publish.
6. **Adoption:** Identify target consumers, migration responsibility, communication and feedback. Measure whether the change solves the original need.

For token proposals, search existing semantics before introducing a new name. Define meaning, layer, usage scope, naming pattern, aliases, theme/mode behavior and downstream consumers. The token owner approves additions or renames according to the project's taxonomy; do not convert a local visual preference into a global semantic rule.

## 4. Apply review gates, including AI-assisted work

Use the same acceptance bar regardless of whether a change was authored by a person or assisted by AI. AI output is a proposal; it does not grant decisions, permissions, or design authority. Read [Agent-ready workflow](references/agent-workflow.md) when the task involves making project instructions, component/token contracts, examples, and verification discoverable to coding or design agents.

Require evidence proportionate to the change: reuse of approved existing components and tokens, coherent public contracts, matching design and implementation, accessibility checks, relevant runtime or visual tests, impact assessment, migration/docs when required, and human review when project policy requires it.

Agents should operate within approved paths and existing conventions, avoid inventing tokens or silently changing public contracts, keep diffs scoped, distinguish verified results from assumptions, and escalate ambiguous decisions. They must not bypass protected branches, required reviews, checks, secrets handling, or publication approval.

Block a PR when required gates fail. Record a documented exception only through the project's agreed decision owner, with rationale, scope, risks, expiry and remediation. Do not mistake absent or inaccessible evidence for passing validation.

## 5. Support adoption and lifecycle changes

Assign an owner to each deprecated contract. Inventory known consumers, provide the supported replacement, compatibility window, migration steps, milestone, and removal criteria. Coordinate through the project’s versioning and release workflow; do not remove a public contract merely because its replacement exists. Check for remaining users and document uncertainty where consumer discovery is incomplete.

Track a small set of metrics linked to decisions and user outcomes: adoption, unresolved inconsistencies, time to first actionable contribution response, migration completion, and reported consumer friction. See [Operating templates](references/operating-templates.md) for explicit denominators and example records. Use metrics to improve support and discover gaps, not to rank individuals or reward token counts.

## Related skills and deliverable

- Use `ds-components` for implementing changes or verifying component-level design-to-code parity.
- Use `ds-colors`, `ds-typography`, or `ds-foundations` for the relevant token/foundation changes.
- Use `ds-docs` for writing and verifying documentation.
- Use `ds-audit` to produce design system adherence findings and scores.
- Use `ds-release` to prepare and carry out an authorized release.

For the governance request, deliver the current-state assessment, proposed decision rights, intake and review workflow, exceptions and lifecycle policy, practical adoption measures, and the decisions or owners still needed. Keep change implementation, audit execution, and publishing within their separate authorized scope.
