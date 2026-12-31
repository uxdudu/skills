# Visual testing, CI, and release integration

## Pick an appropriate regression mechanism

For a web component catalog, consider [Chromatic visual tests](https://www.chromatic.com/docs/visual/) when managed build capture and review of visual changes fit the team's needs. Check the applicable plan, supported integration, required permissions, repository visibility and whether externally hosted snapshots are permitted. If the team already uses a deterministic browser screenshot suite, such as [Playwright image snapshots](https://playwright.dev/docs/test-snapshots), reuse it rather than adding a second service. Native platforms may have their own screenshot or UI test framework; select the one already appropriate to the target and environment.

Visual regression catches changed appearance, not correctness by itself. Test interaction behavior (including keyboard use), accessibility, state transitions and native/consumer integration separately. Use semantically meaningful assertions where possible. For Storybook, verify the installed version's [accessibility testing](https://storybook.js.org/docs/writing-tests/accessibility-testing) and relevant interaction-testing facilities; automated checks do not certify WCAG compliance.

Construct stable examples and baselines: fix viewport, fonts, browser/device environment, animation state, data and time-dependent content as needed. Cover important states and supported modes without creating an exhaustive Cartesian product. Cover at least default, selected or focused, disabled or error, representative long content, and light/dark where relevant. Establish a baseline from an approved implementation. Inspect differences before accepting the baseline; never re-record or relax tolerances to conceal an unexplained change.

## CI quality gates

Add checks at the narrowest useful scope, using the project's existing CI and language/runtime. A tool-agnostic example, not a mandatory workflow:

| Gate | Evidence |
| --- | --- |
| Source changes | Formatting, lint, validation, types where supported, token references and supported contexts |
| Generated artifacts | Deterministic generation, expected output or checked-in artifact diff, target naming and units |
| Component behavior | Representative interaction, accessibility and platform tests |
| Visual presentation | Approved diff or review for changed representative states |
| Consumer integration | Compile/build or runtime smoke test in an affected consumer |
| Publication | Required checks pass, intended version and authorized destination match the release plan |

Pin dependencies through the project's lockfile, use a consistent runner/environment, and fail honestly when a required verification cannot run. Use protected branches, minimum permissions, and approved secret storage; do not expose project or customer data in logs, screenshots or hosted artifacts. [GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions) is one CI option, not a prerequisite. Reuse the existing CI provider when it fits. Keep fast checks on ordinary changes and use broader checks for shared dependencies or releases where risk and execution cost warrant it.

## Prove that a gate detects regressions

When adding a rule, include a small known-good fixture and a deliberately nonconforming fixture. Verify that the rule accepts the first and rejects the second. Prefer a disposable test fixture rather than planting a violation in live product source. Review the false-positive cases before making the rule blocking. If the checker is incomplete, label the coverage; do not equate syntax detection with design-system conformity.

When a legacy baseline prevents an immediate zero-violation gate, record existing exceptions with scope, rationale, owner and removal condition. Block new violations and review reductions to the exception set; keep identity stable so renames do not hide regressions. Do not remove valid exceptions solely to lower a count. Compare like-for-like inventory scope and distinguish counts of occurrences, files and unique rules. Changes to gates and exceptions should be reviewable.

## Integrate publication with the existing workflow

CI validates artifacts. A review preview lets people inspect a candidate. A release versions and distributes intended artifacts. A live deployment updates a hosted environment. These are different actions.

- When a configured integration automatically deploys a docs site or preview after an approved push, monitor that workflow; do not start another deployment.
- When distributing a package, verify artifact contents, version, registry, organization/scope and release channel. Follow the project's approved release and migration process.
- Treat publication of Figma libraries or mappings, hosted catalog/visual baselines, documentation sites, and app deployments as distinct destinations. Do not assume the same audience or permission. Publication is not required to validate a local pipeline.
- For manual deployment, use the established hosting procedure only if the requested scope and approval cover that environment. Prefer a preview when the user asks for review rather than production release.

The release skill, when available, handles release planning, version selection and publication. Record the checks that actually ran, the output/artifact links if authorized and verified, and anything blocked or still needing human review.
