---
name: idiomatic-ui-code
description: >-
  Write and review frontend components, UI libraries, and framework integrations
  so the result follows the conventions of the project's actual framework and
  is easy to maintain. Use for component implementation, cross-framework
  adapters, refactoring generated UI code, or reviews of overcomplicated,
  non-idiomatic frontend code.
---

# Idiomatic UI Code

Make the code feel native to the framework and familiar to the people who maintain the project. Prioritize correctness, legibility and coherent public interfaces; optimize only where evidence supports it.

## Start with evidence

- Detect the actual framework and versions from manifests and lockfiles, including workspace-specific dependencies. Read repository instructions, relevant configuration, and an existing well-maintained component with similar behavior.
- Trace its consumers, public interface and tests. Learn the project's patterns for naming, exports, state ownership, composition, styling and error handling.
- Prefer the conventions already used by the project when they are sound. If comparable components disagree, identify the inconsistency and choose a justified, minimal approach. Don't automatically replicate defects or migrate unrelated components.
- Consult documentation for the installed version if an API or pattern is uncertain. Use [Framework guidance](references/frameworks.md) to select relevant checks.

## Implementation

- Express the behavior through the framework's normal primitives. Avoid manually recreating a built-in capability or mixing conventions from unrelated frameworks.
- Give components and functions one clear purpose. Use a direct implementation unless genuine repetition or complexity warrants extraction. Don't create abstractions just to reduce line count.
- Prefer names that communicate intent and relationships. Keep public names and types consistent with existing APIs; changing an exported contract requires explicit consideration of consumers.
- Keep comments that clarify constraints, non-obvious decisions or browser behavior. Remove redundant explanations only when reviewing within scope; preserve useful documentation.
- Make invalid states difficult to represent through appropriate types, validation and state models. Distinguish trusted internal invariants from untrusted user input, API responses and public component inputs.
- Avoid needless state, effects or event subscriptions. Clean up external subscriptions, timers and asynchronous work. Handle relevant loading, errors, cancellation and race conditions.
- Use native accessibility behavior or well-tested primitives. Preserve focus, semantics, keyboard interactions and user control.

## Libraries and multiple frameworks

If providing the same component across frameworks, agree on what is shared: public behavior, state model, accessibility requirements and observable interaction contracts. Let each integration express them with its framework's expected patterns. Keep dependencies pointing in the direction supported by the architecture.

Share platform-independent behavior where the existing system benefits from it. Keep rendering, lifecycle and framework-specific event translation in their appropriate layers. Do not force identical source structure or API syntax when framework semantics differ. Review each adapter on its own and test the common observable contract.

## Review the implementation

Read the proposed change as a maintainer, without relying on the implementation narrative:

- Is it clear why each module, type, public property and function exists?
- Is this how the installed framework expects state, rendering and lifecycle to work?
- Are there extra helpers, wrappers, duplicated validation, derived state or needless conversions?
- Are old consumers still valid, and do shared changes reach unintended components?
- Are event semantics, accessibility, cleanup and edge states correct?
- Is performance justified by profiling or a clear cost rather than premature optimizations?

Use the project's existing checks, from its documented entrypoints. Run lint, formatting checks, type checks, component tests, relevant integration/contract tests and builds as applicable. For UI changes, render the actual component and exercise its behavior. In multi-framework packages, verify every affected integration or clearly report what remains untested.

Do not silence rules or introduce new tooling merely to make a review pass. A green build is not a substitute for runtime evidence or a successful code review.

## Report

For an implementation, summarize the affected behavior, framework/version, reused patterns, test commands/results and remaining risks. For a review, prioritize actionable findings with evidence and a concrete remedy. Separate correctness issues from optional style preferences; avoid unrelated wholesale rewrites. Follow the project's instructions and the user's scope for changes, commits and publishing.
