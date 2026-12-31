---
name: ds-release
description: Prepare, validate, and publish a design system version using the project's existing package registry, repository, documentation and deployment workflow. Use for release planning, semantic versioning, changelogs, production-build checks, and authorized release or publication tasks.
disable-model-invocation: true
---

# Release a design system

Prepare a release when explicitly requested. Any publication, tag, deployment, or access change must have the applicable authorization; an ordinary component change is not a release request.

Follow the project's branch, versioning, package, documentation, and deployment conventions. A release may be documentation-only, a package publication, a Git tag and release, or a deployment. Do not assume all of them are required. Identify the expected artifacts, destinations and permissions; obtain approval for consequential steps not covered by the request.

## 1. Inspect and plan

Read the project's instructions, contribution guide and release workflow. For Node-based repositories, run `node scripts/release-plan.mjs <repo>` from this skill's directory. It inspects the version, tags, commits, changelog, suggested SemVer increment, references, checks, and any Vercel configuration without modifying the repository. For a project on another stack, inspect its equivalent configuration.

Review the actual changes since the last release, not only commit titles. Stop if unrelated modifications make the intended release scope unclear. If a version was already prepared but not published, verify that version's contents before creating another.

## 2. Determine version and notes

Use [Versioning](references/versioning.md) and the project's public API contract. Confirm breaking changes and the migration path before proceeding with a major release or first stable version. Update all current-version references consistently without rewriting history.

Use [Changelog](references/changelog.md) for consumer-facing notes. Describe what changed, what it affects, and migration steps when needed. Update the project's docs catalog and README only where applicable. If Storybook or another documentation surface renders changelog data, ensure it reflects the same notes.

## 3. Validate release artifacts

Use [Pre-release checks](references/checks.md). Reproduce the CI or production build using the project's pinned toolchain, lockfile and commands. Run the checks that apply to the change; inspect runtime or documentation artifacts when available. Resolve failures in scope. Report failures outside scope, and do not publish when required gates are failing.

## 4. Publish within scope

- Follow the existing branch/PR workflow; never bypass required checks or merge controls.
- Create the authorized tag and release from the verified commit, following host conventions. Publish packages only to the intended registry, with the intended version and distribution channel.
- If the repository automatically deploys on merge or push, observe that deployment rather than starting a duplicate. For manual deployment, use the project's approved hosting workflow; do not deploy merely because a GitHub release was requested.
- Confirm the published version, package/release URL and applicable deployment status using actual results. Report partial success when one stage fails.

For this release, report the version, why it was selected, the material changes, checks and evidence, verified destination links, and outstanding blockers.
