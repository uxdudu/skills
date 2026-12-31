---
name: ds-content
description: Translate an existing brand into digital product expression and govern consistent, accessible, localized interface content. Use for brand-to-product alignment, semantic identity roles, voice and tone, UX writing, content contracts, messages and component copy, terminology, internationalization, and cross-surface messaging consistency.
---

# Design system brand and content

Help products express the same identity and communicate clearly across components, screens, themes, locales, and interaction states. Work from the approved brand, audience, product behavior, and source content. Do not invent a new brand, visual language, product claim, or voice policy when the user asked to apply an existing one.

## Output language

Default to English for generated reports and documentation. Use Portuguese or another language when explicitly requested. Preserve the project's required locales, existing UI labels, approved terminology, and technical identifiers. Deliver interface copy in the required product locale; do not translate existing product strings merely because the report is in English.

## 1. Establish the source and audience

Read the approved brand guidelines, product content standards, glossary, design library, relevant components, and localization setup. Identify current and legacy sources, their owners, and precedence. Establish the target product, audience and context, message constraints, themes, platforms, and locales.

Distinguish observed identity from proposed principles. Document uncertain or competing instructions, and ask the appropriate owner for a decision when conflicting sources cannot be resolved. If no brand or voice guidance exists, propose a small set of options with rationale for review, not a new approved brand.

## 2. Translate brand intent into product roles

Use [Brand expression](references/brand.md) to connect approved identity assets, values, and conventions with semantic product roles. Keep brand constants distinct from functional, interactive, feedback, and contextual semantics. Check the actual product surfaces and modes where identity will appear.

Define which expressions are required, flexible, or not appropriate in dense UI. Preserve recognizable identity without sacrificing clarity, accessible contrast, localization, or consistent behavior. Coordinate new foundations or assets with their existing ownership and token systems rather than creating parallel rules.

## 3. Define the content contract

Use [Voice, tone and content patterns](references/content-patterns.md) to make messages predictable.

- Establish approved terminology for important product concepts and user actions. Keep synonyms deliberate and distinguish user-facing terminology from internal code identifiers.
- Define voice across the product and tone adjustments by task severity, urgency, uncertainty, or audience. Brand personality must not obscure instructions, inflate claims, or minimize a problem.
- Specify shared message patterns by intent and state: navigation, inputs, helper text, actions, loading, empty states, errors, confirmations, success, warnings, and AI-assisted responses where relevant.
- Make the text describe the real action or outcome. Do not represent a pending request as completed, claim a recovery path that does not exist, or reuse generic copy where the user needs a specific next step.
- Keep important information perceivable without relying on color alone. Use content structure, meaningful labels, useful instructions, actionable errors, and context-sensitive alternatives. Coordinate semantic and announcement behavior with `ds-accessibility` and component owners.

## 4. Keep the system localized and consistent

Put recurring UI copy under the project's approved source of truth and localization workflow. Use stable content keys, translation context, named variables, locale-aware formatting and complete grammatical messages. Avoid duplicate strings spread across components, accidental hardcodes that bypass localization, concatenated sentence fragments, embedded copy in graphics when editable text is appropriate, and translations that change the meaning of states.

Do not put every product-specific sentence inside a reusable component. Separate shared labels and reusable message patterns from feature-owned content. Let components accept the localized content needed for their actual usage and preserve native platform or product contracts. Check length, plural forms, right-to-left layout, names, date/number/currency formats, and the actual locales rather than assuming a universal English presentation.

## 5. Verify the result

Inventory representative surfaces and compare the intended brand/content roles with the current design library and running product. Inspect the strings or resource keys responsible for each shared pattern. Verify state changes, actionable recovery, text expansion, language changes, accessible naming and announcements in context. Flag differences with evidence; do not claim an inaccessible product is compliant merely because content is clear.

For edits, reuse the approved sources and the project's actual validation workflow. Coordinate brand, localization and component changes with their owners when a shared contract is affected. Do not silently rewrite published product claims, legal copy, or localized resources without an authorized scope.

## Related skills and deliverable

Use `ds-colors`, `ds-typography`, and `ds-foundations` for implementing identity-related visual foundations; `ds-components` for shared slots, states and APIs; `ds-accessibility` for criteria and assistive-technology verification; `ds-docs` for publishing the approved guidance; and `ds-governance` for ownership and change review.

Return the source and scope, brand-to-semantic mapping, content/terminology decisions, reusable pattern specifications, confirmed discrepancies and actions, locale and accessibility considerations, and validation evidence or limitations. Keep optional recommendations separate from approved rules.
