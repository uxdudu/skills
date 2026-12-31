# Voice, tone and reusable content patterns

Write for the user's task, language, and actual product state. The examples below are neutral illustrations, not prescribed product strings.

## Voice and tone contract

Start with the approved brand personality and product language guide. Make the voice stable across the experience, and adapt the tone to circumstance: concise for frequent actions, informative in unfamiliar situations, direct and supportive when an error blocks progress, factual for consequential decisions, and candid when results are uncertain. Avoid humor or celebratory language when it conflicts with the seriousness of the message.

Build a glossary with the preferred term, definition, context, synonyms to avoid or allow, translations and owner. Use plain language suited to the audience, name actions consistently, avoid unnecessary jargon, stereotypes or assumptions about the user, and use relevant person-first or identity-first terminology according to context and audience preference. Do not invent a universal wording rule for a term with different cultural meanings.

## Message patterns

| Intent or state | Content contract | Neutral example |
| --- | --- | --- |
| Navigation or primary action | Name the destination or an action that accurately predicts what happens next | "Review details" |
| Input label | Stable accessible label describing the required information; additional help when needed | "Email address" |
| Helper text | Explain an important constraint, preferred format or reason without repeating the label | "We’ll send a verification code to this address." |
| Loading | Explain the real operation and meaningful progress, if measurable; avoid false completion | "Checking your email address…" |
| Empty | Distinguish no data, no results, filtered results, or restricted access; offer a next step when available | "No saved items yet." |
| Validation error | Identify the affected field or problem and explain how to correct it, if known | "Enter an email address in the format name@example.com." |
| System error | Explain what failed, what happened to existing work when known, and available recovery | "Couldn’t save your changes. Try again." |
| Warning | State the concrete consequence and when it matters | "Unsaved changes will be lost when you leave this page." |
| Confirmation | Explain the real effect, including reversibility when known; identify actions specifically | "Delete this draft?" / "Delete draft" |
| Success | Confirm the verified outcome and useful next step if one exists | "Draft saved." |

Keep messages proportional to their context. A toast, inline message, alert or dialog should not repeat a notification elsewhere without a good reason. Determine which state is persistent, which feedback is transient, and whether an announcement or focus change is needed with the existing component behavior.

For forms, don't use a placeholder as the only label. Connect visible label and help/error copy to the rendered accessible semantics. Ensure wording is understandable without color or icon-only cues. Treat informative alt text, headings, links, captions and equivalent content as contextual communication: decorative images can be ignored by assistive technology, and functional alternatives describe purpose rather than appearance.

For AI-assisted experiences, distinguish human-authored and machine-generated content where needed; communicate uncertainty honestly, identify whether a tool action is proposed, pending, failed, or confirmed, and provide useful recovery or human escalation where the product supports it. Avoid misleading assurances, invented citations, ambiguous permission requests, or promises about accuracy/privacy that the product cannot substantiate. Define predictable fallback and refusal/recovery patterns appropriate to the actual product policy; do not hardcode policy assumptions or force a single tone for all conversations.

## Content contract template

| Field | Specification |
| --- | --- |
| Pattern ID and state | Stable intent/state name in the approved source |
| Trigger and verified outcome | Runtime condition when the message appears |
| Visible and accessible copy | Required slots, preserve visible label in accessible name where applicable |
| Required variables | Named typed inputs, formatted by the supported locale workflow |
| Localization context | Meaning, audience, translator notes, plural/selection rules and length considerations |
| Severity and behavior | Appropriate component, announcement/focus responsibility and persistence |
| Next action | Available recovery, dismissal or consequential action when relevant |
| Ownership and validation | Feature or system owner, examples, test scenarios and approved terminology |

## Localization and content maintenance

Use the project's catalog, CMS or message-format resources for shared copy. Give translators the full message with context and variable names, not concatenated fragments that assume English grammar. Use supported locale-aware pluralization and formatting. Preserve the original locale and semantic direction of code, email and mixed-script identifiers where relevant; use platform language/direction mechanisms. Check string expansion, short and long variants, and dynamic interpolation safely in actual layouts.

Confirm that shared pattern resources do not conflict with existing feature-owned strings or localized UI contracts. When repeated copy drifts, identify the canonical message or document why contexts differ. Treat hardcodes as findings where they bypass the established localization or approved content contract; not every bespoke or feature-owned string is a design system defect. Avoid changing stable IDs merely to revise wording.

Use the project's localization, accessibility and regression checks. Compare UI messages across key routes and states; verify their factual triggers and user effect, not only matching words. Include relevant localization reviewers and real users when appropriate.

## References

- [W3C: Writing for Web Accessibility](https://www.w3.org/WAI/tips/writing/) for practical accessible content guidance.
- [W3C: Internationalization Quick Tips](https://www.w3.org/International/quicktips/) for language, encoding, formatting, direction and authoring considerations.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for applicable normative criteria. Use `ds-accessibility` to measure and report compliance with relevant criteria; content-writing heuristics are not additional WCAG requirements.
