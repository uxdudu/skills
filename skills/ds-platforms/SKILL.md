---
name: ds-platforms
description: Implement and adapt a design system across web, iOS, Android, and cross-platform or hybrid apps. Use when translating shared tokens and component contracts into a platform's native styling, layout, accessibility, motion, rendering, or packaging conventions, including React, Next.js, Tailwind, Sass, SwiftUI, Compose, React Native, Flutter, and webviews.
---

# Design system platform implementation

A shared design system defines portable intent, not necessarily identical code or rendered pixels. Each implementation should preserve its semantic roles and observable component contracts while respecting platform conventions, accessibility, and capabilities.

## Choose the implementation target

| Target | Read |
| --- | --- |
| Web: HTML, CSS, Sass, JavaScript/TypeScript, React, Next.js, Tailwind, browser motion | [Web implementation](references/web.md) |
| Native iOS/Android, React Native, Flutter, or a hybrid webview | [Mobile implementation](references/native.md) |

Inspect the actual platform, framework/runtime versions, supported OS/browser matrix, token pipeline, component APIs, build conventions, and accessibility requirements. Do not introduce a second framework or rewrite working foundations because another platform uses different primitives.

## Adapt the contract

1. Establish canonical semantic tokens and component responsibilities, using `ds-architecture` when the source model needs decisions. Record units, context mapping, theme and dynamic type behavior, and permitted platform-specific overrides.
2. Translate at the platform boundary using the project's existing generation or adapter mechanism. Keep one editable source; generated CSS, Swift, Kotlin, Dart or other artifacts should not silently diverge.
3. Preserve the semantic behavior of components (purpose, state, input constraints, feedback, accessibility, and focus or navigation). Map appearance and gestures to the target platform's established interaction patterns.
4. Verify representative component states on each supported platform using the actual runtime. Include common device/viewport sizes, long localized text, right-to-left layouts when supported, zoom or font scaling, light and dark themes, reduced motion, keyboard or touch, and assistive technology. Record platform limitations separately rather than claiming full parity.
5. Document the mapping, exceptions, affected consumers, verification evidence, and unresolved differences. Use `ds-sync` for cross-library drift and `ds-accessibility` for deeper accessibility evaluation.

Keep this skill focused on platform adapters and interoperability. Use `idiomatic-ui-code` for detailed code style, `design-engineering-quality` for safe implementation boundaries, `ds-components` for individual component contracts, and `ds-tooling` for build and release infrastructure.
