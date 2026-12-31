# Library health and AI handoff readiness

Use this review when the system itself is the subject: can people and AI-assisted tools find, understand, reuse, and validate its real components and foundations? Keep it separate from product adherence, which measures a consumer against an existing system, and from design-to-code parity, which compares corresponding definitions.

## 1. Establish evidence and scope

Record the design library file/branch, published or working version, relevant pages and collections, code package/version and commit, supported platforms/frameworks, the inspection date, and the available tools. Declare whether the review covers the whole library or a sample; identify exclusions, including intentionally design-only or platform-specific components.

Prefer a fresh read of the current definition and a reproducible code checkout/build. A design export, screenshot, cached response or package catalog is evidence of a specific point in time, not proof that the live library matches it. Check snapshot age and source revision; do not update snapshots to conceal a difference.

Check actual provider/tool access and returned metadata. An installed integration, a successful login or the presence of a configuration file does not establish that a model can retrieve or interpret current variables, components, annotations or code mappings. Verify the output for representative components when authorized; otherwise mark that evidence unavailable.

## 2. Figma readiness

Inspect canonical component definitions and relevant instances, using a component inventory and the project's naming, property and binding conventions.

| Dimension | Evidence and checks |
| --- | --- |
| Discoverability | Names of components, parts, groups, layers, variables and properties communicate their role; generic names do not obscure implementation-relevant structure. Do not require semantic names for every purely decorative vector. |
| Component contract | Variant axes, value spellings, defaults, component properties, boolean/text/instance-swap options and meaningful states match the actual set. Verify missing or impossible combinations with the documented contract; do not demand a Cartesian expansion of every axis. |
| Foundations | Inspect variable bindings and aliases for token-governed values; resolve modes and inherited values. Check text/color/effect styles where the system uses them. Code syntax or platform mappings, when used by handoff tools, should reference valid code names. Flag unintended literals separately from intentional unbound values. |
| Layout | Check auto layout/constraints for elements expected to respond to content or size. Verify wrapping, sizing, spacing and alignment. Intentional absolute positioning (overlays, decorative layers, custom graphics) is not an automatic failure; record the reason and evidence. |
| Reuse | Instances should normally reference the intended canonical component. Confirm unintended detached duplicates or privately forked variants by inspecting actual structure and library references, distinguishing legitimate custom composition or variants from copies. Similar appearance alone does not prove detachment. |
| Usage documentation | Describe intended use, exclusions, anatomy, variant semantics and examples. Avoid generic copy; specify unresolved assumptions and unsupported states where needed. |
| Behavioral annotations | Document requirements not visible in a static frame: keyboard interaction, focus, semantics, accessible labels, state transitions, resizing/reflow, validation, error recovery and motion. Verify live behavior separately; annotations express intent. |
| Implementation mapping | Inspect Code Connect or an equivalent mapping from design keys/properties to actual public code imports, prop values, slots and recipes. Check meaningful variants and defaults, version compatibility, and sample resolved snippets. Do not require Code Connect when a reliable, inspectable alternative exists. |

A library may look polished while missing the structured metadata required by an agent; conversely, a correctly annotated component still needs implementation validation. Use [Figma's MCP documentation](https://developers.figma.com/docs/figma-mcp-server/) and [Code Connect documentation](https://developers.figma.com/docs/code-connect/) to understand what the configured integration can actually retrieve, considering plan, access, framework and version constraints.

## 3. Code-library readiness

Evaluate the shared component source and public package boundaries, not just one product's usage.

| Dimension | Evidence and checks |
| --- | --- |
| Public exports | Verify supported component and token entry points resolve from the actual package and intended build target. Avoid requiring private imports or deep internal paths for common usage; stale documentation or broken exports are findings. |
| Public contracts | Inspect declared types or equivalent validated API contracts, defaults, variant/state semantics, slots, events and accessibility behavior. Confirm documentation reflects implementation and consumer usage. Use the project's language and typing mechanisms. |
| Token architecture | Confirm canonical token sources, semantic aliases, generated/platform artifacts and theme resolution. Test for broken mappings, cycles or invalid values; measure unintended hardcoding only on token-governed values. Inspect downstream usage before proposing changes. |
| Examples and discoverability | Verify meaningful usage examples, component docs, and variant/state previews can be found and run against supported APIs. A Storybook-like catalog is optional; runnable examples and verified documentation can provide equivalent evidence. |
| Coverage | Inventory eligible public components by supported implementation, documented contract, examples, and relevant regression tests. Separate presence of any test from evidence that required states or behaviors were exercised. |
| Validation and CI | Inspect pinned dependency/toolchain configuration, lint/build/type/test commands and relevant CI gates. Run the appropriate checks if authorized and possible. Record commands, exit status, versions, and missing evidence; configuration alone does not show that gates pass or are enforced. |
| Behavior and performance | Verify component interaction, accessibility and representative consumer behavior. Run relevant bundle/runtime measurements if performance is in scope. Static heuristics or a bundler configuration do not prove accessibility, high performance, or correct behavior. |

## 4. Agent workflow, privacy and reproducibility

Review any agent-facing instructions, mapping inventory, package/docs indexes and validation commands. Check whether they explain the canonical source of truth, public imports, selection of existing components, token rules, accessibility behavior, and how to verify a generated change. Instructions must not conflict with actual contracts or invite an agent to guess unsupported variants.

If the approved environment allows it, use a small representative read-only or isolated implementation task: retrieve design metadata, resolve a component and its tokens, map a non-default variant, compare imports/props with code, run relevant checks, and inspect the produced artifact. Use public/synthetic examples where possible. Do not merge, publish, or alter files as part of a readiness review.

Separate deterministic observations (bindings, inventory, package resolution, lint/test results) from qualitative judgments (clarity, suitability of examples, inferred intent). Record reviewer/model/versions and concrete evidence. Keep qualitative judgments explainable and do not use undocumented model opinion to override measured results.

Before using an external model, hosted plugin, remote endpoint or connector, verify the approved provider, data boundaries, minimum necessary content, credential handling, and project privacy requirements. A local plugin audit and optional AI-generated descriptions may have different data flows. Use deterministic/local inspection without external AI if authorization is absent; never send private designs, code, customer information, or secrets without appropriate authority.

### Trace each check to a source

For repeatable reviews, assign stable identifiers to project-specific rules and checks (for example, `LIB-EXPORT-01` or `UI-FOCUS-02`), or use an existing project identifier. A rule defines the expected contract; a check defines how to observe that rule in a specific artifact or environment. Preserve links between rules, component contracts, checks and results so maintainers can reproduce a finding and update the rule when the contract changes.

Record the rule/check ID, source and version, applicable target/state, method (static, runtime, manual or qualitative), actual evidence, expected result, observed status and any approved exception. For automated checks, include the command/rule version and output location. For visual or runtime checks, include the inspected revision, route or component, environment and reproducible observation. A skipped check, inferred intent or unreviewed AI suggestion is not equivalent to a verified pass.

Example: `LIB-EXPORT-01 | Public package manifest and component contract @ inspected commit | StatusBadge / web build | package import smoke test | exported symbol resolves | observed import succeeds | pass`. The identifier is project-specific and the evidence is illustrative. Use traceability to explain results; do not add a new grade, weight or score merely because IDs have been assigned.

## 5. Optional library-health rubric

Use a separate rubric with the same documented population, version, rules, categories, and weights over time. This is distinct from the product-adherence score in this skill; do not combine them or reuse product-adherence weighting for library health.

For each category, define measurable eligible units before looking at results:

| Example category | Eligible unit and sample denominator |
| --- | --- |
| Design structure | Applicable structural check × inspected canonical component; exclude documented intentional exceptions from the relevant checks |
| Design tokens and contract | Applicable token binding/property mapping × canonical definition or state/mode |
| Handoff and examples | Eligible component requiring a usage contract or code mapping; if multiple checks apply, enumerate them |
| Code reliability | Public export × supported target, or component × required contract/validation check; declare separate denominators |
| Runtime behavior | Defined interaction/state × implementation/consumer × relevant test environment |

Classify each unit as pass, fail, not applicable, or unverified (including not inspected, inaccessible, or indeterminate). A unit is not applicable only with a stated reason. Count confirmed failures even when other evidence is missing; do not turn missing evidence into automatic failures or passes.

For each category:

- **Observed pass rate** = confirmed passes / (confirmed passes + confirmed failures).
- **Verification coverage** = (confirmed passes + confirmed failures) / (confirmed passes + confirmed failures + unverified eligible units).
- Show the raw counts, not only percentages. If the denominator is zero, report the metric as unavailable. If the population itself cannot be inventoried, report coverage unknown rather than guessing.

A grade or aggregate is optional. Before measurement, declare categories, weighting, minimum verification coverage for each required category and any indispensable checks. Only calculate an aggregate/grade when required categories meet those conditions, the eligible sample is documented and critical checks are verified. If coverage is insufficient or unknown, withhold the aggregate and grade; show observed category results and evidence gaps. A high observed rate is not assurance about untested units. If no grade is requested, prioritize concrete findings rather than inventing one.

Report the source versions, coverage, confirmed findings, examples, recommended action/owner, priority based on user or engineering impact, and remaining unknowns. A library-health score describes this rubric and sample, not WCAG conformance, design-to-code parity, real-world usability, or a product adoption rate.

## Optional tools and references

- [Southleft FigmaLint](https://github.com/southleft/figmalint): Figma plugin offering rule-based checks of component structure and metadata, visual accessibility checks, handoff checks, and exports; optional model-assisted suggestions and generated descriptions are separate from core checks. Use its findings as evidence to confirm in the current library, not automatic proof of conformance or MCP behavior.
- [Southleft DSAudit](https://github.com/southleft/ds-audit): code-library auditing CLI with weighted categories, static inspections, reporting and an optional model-based qualitative review. It can complement library health inspection; verify the checked version and rule scope. Its static accessibility/performance heuristics and grades are not equivalent to verified runtime behavior or this skill's product-adherence score.

Both tools are optional external references, not dependencies. Check their current documentation, privacy/security settings and project approval before installing, executing, configuring a provider, or exporting project data.
