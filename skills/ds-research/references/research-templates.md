# Research templates and decision records

The templates are optional starting points. Adapt them to the project's evidence, available research time and decisions.

## Intake and interview

Record the research question, product/platform scope, participant roles and recruitment criteria, accessibility accommodations, method, consent and data-retention plan, owner, and date. Collect only details needed to inform the decision; avoid collecting sensitive or identifying data when role-level information is sufficient.

Example prompts:

- Walk through a recent task that needed a design system component. Where did you start, and what happened next?
- How did you identify the right component or design token? What did you check before using it?
- Show an instance in which you had to override, rebuild, or avoid a shared pattern. What user or technical constraint made that necessary?
- Where did the design library, examples or code contract help or fail? What consequence did that have?
- What would a better workflow let you do? Which existing solution already gets close?

Ask for concrete artifacts or observations when permitted. Avoid suggesting the desired answer before hearing the current workflow.

## Evidence and opportunity log

| Field | What to record |
| --- | --- |
| Observation | What happened, not a proposed solution. |
| Source | Interview, observed task, inventory, audit, usage data, or support history; scope and date. |
| Affected task and consumers | Workflow context, product/platform and consumer role, with private details minimized. |
| Measurement | Count and denominator if measured; otherwise qualitative evidence or unmeasured. |
| Existing alternative | Approved component, token, example, local composition, training, or other workaround. |
| Hypothesis | Why the issue occurs and how a proposed change may improve it. |
| Confidence and open question | What evidence supports the hypothesis and what remains uncertain. |

Consider prioritization by user/accessibility risk, consumer friction and recurrence, breadth, evidence confidence, effort, dependencies and migration cost. For an ordinal rubric, define what each score means and record why it was assigned; do not manufacture precise ROI from subjective labels. Use the rubric to make tradeoffs visible rather than treat the ranking as proof.

## Baseline measures

| Measure | Example definition |
| --- | --- |
| Discovery success | Completed correctly in a defined time / observed discovery tasks. |
| Task completion | Users completing a defined task with the pattern / test participants attempting it. |
| Reuse or adherence | Verified approved-component uses / eligible measured opportunities, with exclusions and detection method. |
| Documented exception burden | Active exceptions with owners and resolution plans / exceptions in the observed scope. |
| Migration completion | Verified migrated consumers / known in-scope consumers. |
| Consumer friction | Qualitative themes from scoped observation or self-report; distinguish the two. |

Collect the same measure for the same scope, method, and comparable context over time. A coverage metric may miss unavailable services or unseen repositories. Interpret qualitative feedback and drop-off with attention to sample bias and confounding changes.

## Synthetic example: filter control discoverability

The following is hypothetical, not user or client data.

- **Question:** Does the existing filtering pattern meet consumers' needs, or is a new component required?
- **Illustrative observation:** Three example teams independently created a filter affordance because they did not know the catalog exposed the supported composition; one additionally needed a multi-select interaction. These are hypothetical observations, not empirical findings.
- **Hypothesis:** Improving discoverability could address the common workaround without introducing a new component; the multi-select case may require a distinct existing pattern or contract review.
- **Pilot:** Ask designers and frontend consumers to find and configure the current pattern using the existing catalog, then try the same task with updated instructions/example. Balance task order where feasible to reduce learning effects. Check that generated or implemented UI uses actual public APIs and verify keyboard, selection, reset and no-results states. Compare scope and task complexity rather than extrapolating a fixed savings percentage to other teams.
- **Success criteria (proposed):** Consumers identify the supported composition without assistance, complete the implementation with correct contract usage, and preserve the expected filter interaction. Quantitative targets should be agreed after measuring a baseline.
- **Decision:** Confirm, iterate or reject the documentation-first hypothesis using the pilot results; investigate multi-select separately if the existing contract is insufficient.

## Decision record

Capture the question; scope and date; responsible decision owner; evidence and limitations; alternatives considered; chosen option or unresolved decision; risks including accessibility, user impact and compatibility; measurable follow-up; and review point. A proposed roadmap is not an approved release plan. Reference the corresponding governance decision when ownership or authorization is required.
