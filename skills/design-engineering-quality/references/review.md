# Review and handoff

Review the proposed change against the requested outcome and the codebase's own standards.

## Severity

| Level | Examples |
| --- | --- |
| Blocker | Leaked credential, authorization bypass, destructive behavior or broken critical path |
| High | Incorrect submission or validation, major keyboard/focus failure, lost data, broken shared-component contract |
| Medium | Unhandled edge state, meaningful responsive regression, duplicated pattern that creates maintenance risk |
| Low | Minor inconsistency, confusing naming or optional polish with limited impact |

Rank findings with evidence. Explain likely user impact, the location and a practical correction. Do not assert a security vulnerability or regression when all you have is an untested possibility.

## Pull-request checklist

- [ ] Scope is narrow and aligns with the design or product intent.
- [ ] Existing components, tokens and conventions were considered.
- [ ] Shared mutations were checked for downstream effects.
- [ ] API contracts, business rules and authorization are preserved or explicitly coordinated.
- [ ] Relevant keyboard, focus, responsive and visual states were checked.
- [ ] Important user flows handle loading, errors and recovery.
- [ ] Tests, type checks, lint and build have recorded results.
- [ ] Prototype-only behavior or missing verification is clearly described.

## Example review

**High — Save form, keyboard submit.** The diff replaced a native submit button with a non-interactive element. Mouse clicks work, but Enter no longer submits the form through its normal path. Keep the native button and preserve its handler, then apply the intended visual variant. Confirm mouse and keyboard submission and error recovery.

## Further reading

- [Google Engineering Practices: What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html)
- [W3C: Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/)
- [Testing Library guiding principles](https://testing-library.com/docs/guiding-principles/)
