# Operating templates

Adapt these to the team's existing issue tracker, PR template and documentation. A short issue may be sufficient for routine work; use the full proposal for shared contracts or consequential changes. The examples describe responsibilities, not an authorization to change tools, policies, or permissions.

## Contribution intake

- **Request and user problem:** What is difficult today? Who experiences it?
- **Concrete use cases:** Representative contexts, states, platforms and modes.
- **Existing options:** Components/tokens considered, and why they do or do not meet the need.
- **Scope:** Consumer-only, shared composition, component, or foundation.
- **Affected consumers:** Known products and teams; note where discovery is incomplete.
- **Evidence:** Design or code references, reproducible behavior, audit finding, or research.
- **Owner and next decision:** Who will triage it, by what milestone?

## Shared change proposal and decision record

| Field | Record |
| --- | --- |
| Problem and desired outcome | The specific need and how success will be recognized |
| Proposal and alternatives | Contract/behavior changes, rationale and trade-offs |
| Design/code responsibilities | Primary owner per affected artifact; counterpart sync owner |
| Token impact | Existing role or proposed name, meaning, layer, aliases, modes and consumers |
| Compatibility and accessibility | Existing behavior, defaults, accessibility needs, potential breakage |
| Acceptance evidence | Applicable review, tests, screenshots, and affected consumer validation |
| Adoption or migration | Replacement, consumers, owner, compatibility window and support |
| Decision | Accepted, changes requested, rejected, or time-bounded experiment |
| Decision owner and date | Accountable role and recorded decision date |
| Follow-through | Linked implementation, docs, release plan and pending tasks |

## PR review checklist

- [ ] Requested scope and decision evidence are linked.
- [ ] Existing components and semantic tokens were considered before new abstractions.
- [ ] Public names, props, defaults, behavior and bindings are compatible, or the migration is explicit.
- [ ] Design and code owners reviewed affected dimensions, as required.
- [ ] Relevant states, accessibility and runtime/visual evidence are attached.
- [ ] Required project checks passed; any check not run is identified and justified.
- [ ] Consumer impact, docs and release coordination are covered where applicable.
- [ ] AI-assisted contributions meet the same gates; generated assertions have supporting evidence.
- [ ] Required approvals and merge protections are satisfied; no unresolved blocker is hidden.

## Exception and deprecation record

- **Contract or rule:** identifier, version and affected dimensions.
- **Reason and scope:** why the normal standard does not apply, and which consumers are affected.
- **Decision owner and expiry:** responsible role, approval date and review/removal milestone.
- **Risk and mitigation:** guardrails, evidence limitations, interim support.
- **Migration:** replacement, guidance, compatibility window, owner and checkpoints.
- **Closure criteria:** what must be verified before ending the exception or removing the old contract.

## Adoption metrics

Define the population, measurement window, baseline and source for every measure. Exclude unobservable or inapplicable records from denominators and disclose exclusions; never silently score them as noncompliant.

| Measure | Example definition | Decision supported |
| --- | --- | --- |
| Component adoption | Eligible observed component instances using the supported system contract / all observed eligible instances in sampled products | Improve coverage and prioritize integration support |
| Design-to-code drift | Verified unresolved discrepancies / compared properties or bindings across a declared sample | Prioritize sync work and investigate repeated mismatch categories |
| Intake responsiveness | Median elapsed time from intake to first actionable triage response during a declared period; include open cases separately | Set realistic maintainer capacity and service expectations |
| Migration completion | Verified consumers migrated / known consumers affected by a defined deprecation | Decide whether to extend support or remove obsolete contracts |
| Consumer friction | Count and severity of reported blockers, repeated workarounds, and recurring support themes during a declared period | Identify documentation or capability gaps |

Use existing analytics or audit evidence where available. Pair quantitative measures with representative qualitative evidence and track changes over time, keeping sampling and definitions comparable. Do not assert causal improvement from adoption alone. Avoid vanity metrics such as total components created or a raw count of approved contributions.
