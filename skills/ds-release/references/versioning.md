# Versioning

Follow [SemVer 2.0.0](https://semver.org/). In a design system, the public API includes:

- Component props, variants, slots, and events.
- Names and values of published tokens (CSS, JSON, native platforms).
- Classes and attributes documented for consumer use.
- Default behavior (what happens without configuration) and accessibility commitments.

| Change | Version bump |
| --- | --- |
| Remove or rename a public prop, variant, token, or class | major |
| Change a default value, default behavior, or structure that consumers style | major |
| Change the value of a semantic token in a way that breaks consumers' contrast or layout | major; if the change fixes a violation of the existing contract, patch with a note |
| Add a component, variant, token, or template | minor |
| Deprecate something while keeping it functional | minor, with a migration path |
| Fix visual appearance or behavior to match what was already documented | patch |
| Documentation, stories, and examples without API changes | patch, or no version bump if the project does not release documentation-only changes |

While the version is `0.x`, the API is not stable: a breaking change increments the minor version (`0.3.0 → 0.4.0`), and everything else increments the patch version. Record breaking changes just the same.

Prereleases use `X.Y.Z-beta.N` and do not move the package's `latest` tag.

A version already written in `package.json` and the changelog, but without a tag, has not yet been published. Publish it with any changes made in the meantime, rather than skipping to the next version.
