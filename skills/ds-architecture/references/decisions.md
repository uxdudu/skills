# Architecture decision example and migration

The following is a wholly synthetic example for a fictional reading application. It illustrates a decision process, not a recommended universal scale.

## Example decision record

| Decision | Proposed choice | Why / validation |
| --- | --- | --- |
| Targets | Responsive web and a shared Figma library first | Pilot screens are browser-based; defer native export until its requirements are known. |
| Editable source | Versioned DTCG definitions; generated CSS and Figma mappings | One definition per value; preserve design variable IDs during synchronization. |
| Naming | Dot paths; slash paths in Figma; kebab-case CSS | Predictable mappings; detect normalized-name collisions before generation. |
| Spacing | 4 px base, candidate steps 2, 4, 8, 12, 16, 24, 32 | 2 px exception for small alignments. Check the actual control and card density before approval. |
| Typography | Candidate sizes 12, 14, 16, 20, 28 px with role-specific line heights | Validate body readability, zoom, text wrapping, localization, and font availability. |
| Radius | Candidate steps 0, 4, 8, 12 px and a pill role | Check nested surfaces at actual padding, including clipping and focus. |
| Contexts | Light/dark and comfortable/compact | Themes change color role resolution; density changes spacing roles. Keep identities stable. |
| Distribution | Generated CSS with context selectors and a documented Figma mapping | Test explicit override, system theme fallback, combinations, and a design-to-code round trip. |

Illustrative resolution chains:

- `color.text.default` → `color.palette.ink` → `#172033` in light mode; the same role points to `color.palette.mist` → `#E8ECF2` in dark mode.
- `color.surface.default` resolves independently to `#FFFFFF` or `#161B24`; measure actual foreground/background pairs for contrast before adopting.
- `space.control.paddingInline` → `space.4` → 16 px in comfortable mode, or `space.3` → 12 px in compact mode.
- `radius.control` → `radius.2` → 8 px. A control's internal markup may reuse the semantic role without a new `button.radius` token.

These examples deliberately mix no real brand or codebase material. Validate every sample in the chosen target and declare which naming convention is actually adopted; if camelCase segments are disallowed, normalize the source paths consistently before adopting them.

## Existing-system migration

1. Inventory current token names, layers, sources and Figma bindings; identify consuming components/products and versions. Distinguish unused from unmeasured.
2. Record a mapping for each changed identity: old path, new path, meaning, compatibility strategy, verification evidence, owner, and planned removal. Preserve types and semantics for aliases; an alias cannot restore compatibility if a role's meaning changed incompatibly.
3. Introduce the target source and generate equivalent old/public names where possible. Build coexistence into the migration rather than replacing every consumer at once.
4. Pilot a representative component or flow in all supported modes: compare values and actual behavior, verify accessibility and responsive states, and check the design library bindings.
5. Adopt in slices. Make broken references and incompatible names visible in checks. Track legacy use before removal; external consumers may not be covered by a local scan.
6. Document deprecation and replacements, release changes at an appropriate version, coordinate consumers, and maintain a recovery plan. Do not remove deprecated identities solely because no references were found in the local repository.
