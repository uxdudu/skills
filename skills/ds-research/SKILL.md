---
name: ds-research
description: Investigates design system needs, strategy, and adoption before or during an initiative. Use for consumer discovery, inventory and pain points, gap validation, audience and use-case research, prioritization and roadmap, pilot studies, adoption baselines, and evidence-backed design system decisions.
---
# Design system research and strategy

Discover which shared-system investments will help people design, build, and use products. Start with the problems and workflows of consumers, not the number of tokens or components the team could create.

## 1. Define the decision and scope

Identify the decision to inform: starting a system, improving a foundation, adding or evolving a component, reducing drift, improving adoption, or planning migration. Record products, platforms, maturity, stakeholders and constraints; distinguish the people consuming the design system from the people using products built with it. Consider both.

Identify designers, developers, product managers, design system maintainers, accessibility specialists and relevant consumer teams. Include perspectives with different workflows, experience levels, platform needs and access to tools. For research involving people with accessibility needs, choose an inclusive, accessible research method and collect only data necessary for the agreed study. Do not infer health conditions or collect unnecessary sensitive details. Explain purpose, consent, retention and who can see findings before collecting personal data; use anonymized or aggregated examples when appropriate.

## 2. Inventory and discover pain points

Review available evidence: design libraries, component catalog, public APIs, tokens, consumer usage, support questions, existing workarounds, bugs, release history, known migration barriers, and existing user research. Use `ds-audit` for measured implementation adherence; use this skill to understand what problems matter and why, not to duplicate its score.

Conduct proportionate research:

- Interview consumers about a specific recent task: where they found the component, what they did, what was difficult, and how they recovered. Ask for examples and observed workarounds, not only feature requests.
- Observe a representative design or implementation workflow (with permission). Note discovery, decision time, tooling, handoffs, reuse and exceptions. Distinguish a problem with the system from one with training, access, performance or project constraints.
- Inspect representative product surfaces and existing components. Sample products, variations and platforms; record what was inspected and where coverage is incomplete.
- Use existing telemetry or lightweight tracking if it directly supports an agreed question and respects privacy. An install, import, or library view does not by itself prove successful adoption.

Record observations with source, scope, date, frequency if measured, and affected workflow. Separate observations, assumptions and hypotheses. For a gap, verify if the capability is actually missing, inaccessible, undiscoverable, incomplete or unsuitable. An unsuccessful search is not proof of absence.

## 3. Validate use-case demand and establish a baseline

Group findings by underlying need. For each candidate change, describe the current task, consumers, recurring contexts, existing solutions, observed consequences and expected improvement. Investigate whether reuse, docs, a better example or training could solve it before creating a shared capability.

Measure current behavior on a defined sample. Possible measures include time to find a correct component, successful task completion, measured coverage of approved components/tokens, documented exceptions, repeat workaround frequency, migration burden and reported consumer confidence. Use explicit denominators and collection methods; do not combine distinct populations or compare unrelated audit scores.

Mix quantitative signals with qualitative evidence. A small sample can reveal a usability problem but cannot establish its population prevalence. Missing analytics are a measurement gap; do not substitute invented percentages or interpret no response as satisfaction.

## 4. Prioritize a research-backed roadmap

Compare candidates by validated consumer need, workflow/user impact, recurrence and breadth, accessibility or trust risk, dependencies, cost/complexity, confidence and migration burden. See [Research templates and example](references/research-templates.md).

Prefer foundational fixes or reusable changes where multiple verified use cases benefit. Do not force reuse when a consumer's requirements differ substantially. Record alternatives and unresolved questions. Order the roadmap by dependencies, risk and evidence, not an arbitrary component count. Treat estimated effort and projected benefit as hypotheses until verified.

Use `ds-architecture` when source-of-truth, platform, layering or distribution decisions are needed, `ds-governance` to establish owners and decision rights, and the relevant specialist for the actual implementation. Research can recommend a proposal; it does not approve shared contract changes or assign responsibilities to other people.

## 5. Validate with a pilot

Choose a representative slice and a measurable baseline. Try the current and proposed workflow under comparable conditions, including discovery, design usage, implementation, interactions and relevant accessible states. Use the real component or a faithful prototype and distinguish the two. Include product-specific constraints and a second consumer context when assessing reuse. Observe qualitative difficulties as well as completion and technical verification.

For a component improvement, evaluate both product usability (does the pattern support the user's task?) and consumer usability (can a designer or engineer identify, configure, implement and maintain the right pattern?). Assess API/token fit, integration, reuse and migration cost using relevant runtime evidence, not only the design screenshot.

Record what happened, sample size, task/scenario, variant, confounding changes, test limitations and whether the evidence supports a rollout, iteration, further research or no change. Do not present a simulated pilot or proposed target as a measured outcome.

## Deliver

Return a decision-focused research scope, consumer groups and methods, evidence-backed inventory and problem themes, a baseline with limitations, validated use-case gaps, prioritized opportunity/roadmap, pilot plan and success criteria, and a decision record with unresolved questions. Keep study findings separate from implementation, audit and governance deliverables. Do not publish or distribute research materials without the appropriate authorization.
