---
name: ds-audit
description: Audits a product (code, page, or design file) for adherence to its design system and returns a score from 0 to 100, with a table showing where to make corrections. Compares against a declared source of truth, such as the design system's tokens, components, and variants, or Figma. Use to assess how closely a screen or project follows the design system and where improvements are needed. Also evaluates design-system library health and AI-assisted handoff readiness as a separate review, with optional evidence-based scoring.
disable-model-invocation: true
---
# Design system adherence audit

Run a design-system adherence or library-readiness audit only when explicitly requested. Keep routine component checks local and scoped instead.

Answer two questions: how closely does this product follow its design system, and where should it be corrected? Return an overall score from 0 to 100, scores by category, and a table with the file and line number, what was found, what to use instead, and the priority.

This skill measures and reports without changing design or code. To compare the system’s design and code definitions library-wide, use `ds-sync`. To make corrections, use `ds-colors`, `ds-typography`, `ds-foundations`, or `ds-components`; the latter also handles component-level design-code parity.

## Choose the audit

- **Product adherence:** Follow the scoring workflow below to compare product consumption against an established design system.
- **Library health and AI handoff readiness:** Follow [agent-readiness.md](references/agent-readiness.md) to inspect the design library and code package themselves, including structured Figma metadata, live evidence, implementation mappings, tooling, and agent-facing guidance. Keep this separate from the product-adherence score; do not use the scanner below as a general library-health grade.


## 1. Declare the source of truth

A score is only meaningful when there is a source of truth. Identify the baseline and state it in the report; if one does not exist, establish it first. See [truth.md](references/truth.md).

- **Tokens:** DTCG JSON, the inventory from the color, typography, and foundations skills, or the generated CSS.
- **Components:** the list of design system components, their source package, and their directory.
- **Figma:** the published library and the product file or page, when the audit includes design.

If there are no reliable tokens or component list, say so and limit the audit to what can be measured. Do not treat a product's own values as if they were the design system's values.

## 2. Measure the code

```bash
node scripts/scan-code.mjs --tokens <sources...> --src <directory> --components Button,Card,Input --ds-path src/ds --package @acme/ds --out findings.json
```

The scanner searches for literal colors, spacing values, radii, shadows, and font sizes in CSS, SCSS, Vue, Svelte, HTML, and JSX inline styles, and suggests a corresponding token. It also searches for HTML elements covered by the design system (`button`, `input`, `select`, `textarea`, `dialog`, `table`) and locally redefined components that share a name with a design system component. Each finding includes the file, line number, what was found, and what to use instead. A value identical to an existing token has high priority; a close match has medium priority and requires confirmation, because the design may be correct and a token may be missing.

Treat scanner suggestions as candidates, not automatic replacements. A numerically identical token may represent the wrong semantic role. For review, classify each occurrence against the relevant property, role and resolved values in supported modes: exact semantic match, compatible candidate requiring approval, ambiguous candidates, or unresolved gap. Include all plausible semantic candidates when necessary, especially when multiple tokens resolve to the same value. The existing lightweight scanner is not a full parser or a semantic classifier; verify its candidates with the declared source and actual call site before changing code. If sources, mode resolution or context are incomplete, say so. This classification does not change the scanner's existing scoring behavior.

For a published page, read the computed styles in the browser and add the findings in the same format. For Figma, follow [figma.md](references/figma.md).

## 3. Calculate the score

```bash
node scripts/audit-report.mjs --findings findings.json [figma.json ...] --truth "Tokens: ...; Components: ..." --title "Checkout" --out docs/audit
```

Writes `report.html`, `report.md`, and `result.json`, and prints the score table. Each category's score is the proportion of checked items that adhere to the design system. The overall score is the weighted average of the measured categories (default weights: tokens 40, components 40, variants 10, Figma 10, renormalized across the measured categories). Change the weights with `--weights tokens=50,componentes=30`. See [scoring.md](references/scoring.md).

## 4. Deliver

Present the overall score, the table by category, and the corrections by priority, together with the report path. State the source of truth and what was not measured (categories with no items, rendered behavior, third-party components). A category with no items is excluded from the score and never counts as zero.
