# Progressive design system build

For a request to create or substantially restructure a complete design system, use this dependency order as a starting point, not a mandatory checklist of unrelated work. Maintain one decision record and reuse evidence across steps. Load only the next applicable installed skill and its relevant references. Treat missing access, incomplete evidence and uninstalled skills as explicit limitations.

| Stage | Specialists as needed | Reviewable output |
| --- | --- | --- |
| Discover | ds-research, ds-governance, ds-content | Consumer needs, existing constraints, brand intent, scope, ownership |
| Define architecture | ds-architecture, ds-platforms, ds-tooling | Token identity and layers, modes, naming grammar, platform mappings, source-of-truth |
| Establish foundations | ds-colors, ds-typography, ds-foundations, ds-accessibility | Validated candidate scales, semantic roles, contrast and responsive rules |
| Build components | ds-components, ds-contracts | Public contracts, actual reuse, anatomy, variants, states and accessible examples |
| Document and enable | ds-docs, ds-content, ds-governance | Consumer docs, agent entry points, examples, ownership and change gates |
| Verify the pilot | ds-accessibility, ds-platforms, ds-tooling | Runtime behavior, design and platform evidence, tests and unresolved gaps |
| Optional diagnostic | ds-audit, ds-sync, ds-tokens-map | Explicitly requested adherence/health audit, drift comparison or token map |
| Optional adoption | ds-migrate | Explicitly requested adoption plan or authorized migration in verified slices |
| Optional release | ds-release | Explicitly requested release plan, validation and authorized publication |

For incremental work, start at the relevant stage. Do not redesign the system or require all prior deliverables for a small component change. Conversely, a new architecture without a pilot should be labeled proposed rather than proven.

A user may request a complete workflow in one conversation. Coordinate its steps progressively and, where the client requires explicit invocation for diagnostic or release tasks, guide the user to the command or use an expressly requested supported route. Do not bypass manual-only invocation or separate authorization for external state changes.

End with a concise outcome and evidence, scope, decisions, unresolved issues, and next recommended review. Never imply that all skills ran if they did not.
