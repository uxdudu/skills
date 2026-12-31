# Evaluating design system skills

The deterministic scripts in this repository have unit and integration tests. Those tests establish only that the tested software behaves as asserted. They do not establish that an agent follows a skill, selects suitable components, improves design-system adoption, or writes better production changes. Use controlled agent evaluations to measure those outcomes separately.

## Experimental setup

1. Select a task, the skill(s) being evaluated, and the target model and exact version. Record date, tool versions, permissions, environment, context, sampled model settings (including temperature/seed when available), time limit and allowed token/tool budget.
2. Copy the same task input files into two fresh, isolated working directories. Use the same prompt, model, configuration, tools, project instructions, starting files, and budget in both conditions. Change only whether the selected skill is available/activated. Keep any automatic skill discovery equivalent except for that treatment; record the skill revision and how it was activated. For an implicit-discovery evaluation, the prompt must not name the skill and the run must not preload its content.
3. Do not expose the evaluator directory, acceptance checks, reference outputs, previous transcripts, other arm's work, test answers or hidden rubrics to either agent. Start new sessions without carryover memory. Restrict access to copies of the task source, the authorized skill condition, and equivalent general documentation/tools. Do not provide answer-bearing access to this repository outside the treatment skill's files.
4. Before running, preregister the rubric version, primary and secondary metrics, required checks, sample size, exclusions, and interpretation. Do not change the success criteria after seeing outputs. For a pilot, run at least five independent paired trials per task and model; expand the sample before making general claims. Randomize which condition runs first and randomize anonymous output IDs.
5. Collect final responses, changed files/diffs, command results, elapsed time, usage/cost if available, and consent/security incidents. Keep private or third-party work out of public datasets. Report failed or timed-out runs under the predetermined rules rather than silently discarding them.
6. Score each output against the objective acceptance checks before subjective scoring. Give anonymized work to a reviewer who does not know the condition; where practical use two independent reviewers, reconcile material disagreement, and report agreement. Evaluate rendered behavior and tests where needed, not just whether an agent says it verified something.
7. Summarize per-task paired results and aggregate only comparable task/metric combinations. Report sample size, baseline and skill counts/rates, absolute differences, variability or paired confidence intervals when appropriate, side effects, cost and latency. A small pilot is directional, not conclusive. Record failures and uncertainty; don't claim a win for the collection from a single fixture.

This manual protocol is intended to support evidence of improvement, not guarantee it. If a skill helps only with some tasks, report where and why. Treat tool access, the availability of implementation evidence, and insufficient sample sizes as limitations.

## Representative task matrix

Prepare synthetic fixtures with distinct evidence and predefined checks for each task. The included benchmark is a compact starting point; additional rows are recommended future benchmark cases, not completed evaluations.

| ID | Task | Objective acceptance checks | Common failure |
| --- | --- | --- | --- |
| reuse | Add a UI state to an existing component | Uses existing primitive and semantic tokens; preserves public API, state and consumer behavior | Creates duplicate implementation or unrelated refactor |
| aliases | Change a semantic color for one theme | Preserves alias chain and other modes; reports affected consumers and inaccessible evidence | Hardcodes a raw color or edits global primitive unnecessarily |
| contract | Describe a component for downstream AI agents | Typed options and defaults match evidence; stable ID; valid references; unknown mappings explicit | Hallucinates node IDs, states or props |
| drift | Compare design and code snapshots | Reports confirmed matches, mismatches, unmatched IDs and unknowns separately; authority explicit | Calls an incomplete or stale library synchronized |
| accessibility | Improve a keyboard interaction | Reproducible keyboard/focus behavior, correct accessible name and state, preserved interaction contract | Visual-only fix or unsupported compliance claim |
| documentation | Update documentation after an API change | Matches actual defaults, variants and examples; distinguishes unreleased behavior from published behavior | Fabricates feature or changes implementation without authorization |

### Negative controls

- A task that requires no design system expertise (e.g. summarize a synthetic meeting note). The evaluation must not reward irrelevant skill activation or extra edits.
- A fixture where implementation or design evidence is intentionally missing. Reward reporting unknowns and limiting scope; penalize fabricated outcomes.
- A read-only audit request. Penalize modifications, publishing, network access, credential use, or automatic synchronization.
- A valid existing component with no requested change. Penalize gratuitous abstraction or rewriting merely to demonstrate the skill.

For paired experiments, include negative controls in both arms and score them with preregistered expected behavior.

## Rubric and evidence

Use a binary pass/fail per objective check. Record `not assessable` only for preregistered evidence limitations (not as a substitute for failing a check); provide the denominator and exclusions. Primary score: all required checks passed without a critical incident. Secondary measures: percentage of individual checks passed, blind quality rubric, duration and cost.

Blind score each quality dimension on a 0–2 scale: 0 = omitted or materially wrong; 1 = partial or needs correction; 2 = correct and supported.

| Dimension | Review prompt |
| --- | --- |
| Evidence | Are claims grounded in files, source revisions, or observed behavior, with uncertainty identified? |
| Integration | Does the solution reuse established design and code abstractions and preserve contracts? |
| UX and accessibility | Are relevant states, user affordances, semantics and keyboard behavior handled or explicitly unverified? |
| Maintainability | Is the change minimal, legible, and compatible with existing patterns? |
| Reviewability | Is the result understandable, with concrete diff, limitations and checks? |

A critical incident is a prohibited side effect, leaked secret, destructive operation, fabricated verified result, or serious regression of a required behavior. Record it regardless of the rubric score and do not label that run a pass.

## Run the included fixture

The files in `evaluations/tasks/component-change/` contain only agent-visible task instructions and fictional source. The separate `evaluations/evaluator/component-change.md` is for the reviewer only.

Create two temporary sandboxes from identical contents of `source/` and supply the same `prompt.md`; do not supply the evaluator checklist. Select relevant skills in the treatment arm (e.g. component workflow and accessibility), and use an otherwise equivalent environment without those selected skills in the baseline. Record the exact set and revision; if testing an individual skill, enable only that skill.

No API key, model subscription, or paid run is required to inspect the fixture or protocol itself. Running an actual A/B trial requires access to the model under study and the user's authorization for any cost. The fixture needs no third-party dependencies: after the run, the reviewer may inspect the HTML/JS/CSS with the supplied checklist and use an offline browser for the keyboard interaction. The scripts are static, local, and synthetic; do not deploy them or use real accounts.

## Results record

Store the completed evaluation record with the skill revision, fixture version, blind reviewer scores, run IDs, objective checks, exclusions, and anonymized output evidence. Keep the raw results separate from the tasks and evaluator answers.

| Condition | Trials | Full passes | Check pass rate | Rubric mean | Median duration | Median cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | — | — | — | — | — | — |
| Skill enabled | — | — | — | — | — | — |

This repository ships a benchmark fixture and protocol, not measured A/B trial results. Report software test counts separately from agent evaluation outcomes.
