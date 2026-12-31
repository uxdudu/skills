# Reusable screen templates and composition contracts

A screen template is a reusable arrangement of approved components and layout regions for a recognizable user task. It can be a coded composition, a design artifact, or an explicit composition contract. Its purpose is to make the appropriate layout and interaction decisions discoverable without turning every product screen into one rigid page. Use the project's existing system and terminology.

## Choose a template by the task

Inspect public exports, contracts, existing template catalog, runtime examples, and actual product use before writing. Identify what the user is doing, the primary outcome, content density, action scope, and platform constraints; then choose the nearest approved template based on those requirements rather than visual similarity alone.

| Task | Candidate arrangement | Questions to resolve |
| --- | --- | --- |
| Browse, search, filter or compare records | List or collection | Does comparison require a table, cards, or another collection? Where are filters, selection, bulk actions, pagination or progressive loading, and the empty state? |
| Understand or act on one entity | Detail | How is it identified? What status and metadata matter first? Where are scoped actions, optional sections, related data and the route back? |
| Enter, configure or update information | Form | Which fields/groups and dependencies apply? How do navigation, validation, pending, submission, dirty state, recovery and cancellation work? |
| Monitor a situation or decide what requires attention | Dashboard or overview | Which metrics and priorities are meaningful, how are they scoped and refreshed, and where do users drill into supporting evidence? What happens if data is absent, stale or partial? |

These are candidate patterns, not an exhaustive fixed taxonomy. Use a flow, conversation canvas, editor, native navigation or custom composition when it genuinely serves the task better. A dashboard should not replace a transactional form merely because the cards look similar. A detail template does not imply every entity has tabs.

## Define the composition contract

If an existing template already solves the task, preserve its public contract and extend only the authorized regions. If it is useful to document or introduce a reusable template, make the following information explicit:

- **Identity and purpose:** stable name, version/status, supported user task, prerequisites, known consumers, and alternatives or inappropriate uses.
- **Regions:** required versus optional layout areas; each area's purpose, ordering, relationships to other areas, which region owns scrolling/focus, and which regions may repeat. Avoid a template owning business-specific data and validation.
- **Composition:** existing public component contracts, allowed slot contents, data and action interfaces, and constraints on combinations. Reference the canonical component catalog or `ds-contracts` artifacts rather than inventing a parallel API inventory.
- **Foundations:** applicable surface, spacing, layout-width, typography, shape, elevation, color, breakpoint/context roles and their actual bindings. Specify enough to reproduce approved composition relationships: page margins, section gaps, internal component spacing ownership, title hierarchy and action alignment. Prefer named roles from the system; if a documented layout contract requires a measurement or ratio, use the verified project value rather than arbitrary defaults.
- **Responsive behavior:** how regions reflow or collapse at supported widths, localization, density, zoom or platform constraints; choose actual available space rather than assumed device labels. Document source order, scroll ownership, minimum sizes, overflow alternatives, and when a distinct arrangement is appropriate.
- **Behavior:** applicable page states, feedback placement, navigation and keyboard/focus relationships, enabled actions, recovery, and permissions boundaries. Distinguish feature behavior, such as business validation or an authorized mutation, from the presentation pattern.
- **Evidence:** link a representative executable instance, matching design artifacts if available, component/token contracts, testable rules, and known validation gaps. A screenshot or a visual design only demonstrates its observed state.

Maintain rules once at their appropriate ownership layer: component internals belong to the component, cross-component layout to the composition, and global definitions to the foundations. Update the dependent examples and checks when a shared rule changes.

## Establish a screen state matrix

Use the states that make sense for the task. Record applicability and precedence, not every hypothetical Cartesian combination.

| Screen state | Composition consequence | Verify |
| --- | --- | --- |
| Initial loading | Reserve meaningful space, pending affordance, no falsely populated values | Screen reader feedback as applicable, no unintended layout shift or premature actions |
| Populated | Show data and allowed scoped actions | Hierarchy, responsiveness, data formatting and interactions |
| Empty/no results | Distinguish first-use absence from filters yielding no matches | Context-specific recovery or reset, no misleading table/card values |
| Partial or stale | Identify unavailable or out-of-date sections/data | Correct indication, fallback, retry and retained valid context |
| Error | State which operation failed and where recovery lives | Preserve recoverable inputs/state and avoid duplicate actions |
| Restricted | Present only access or actions the user is authorized to use | Actual permission enforcement stays in the owning layer; hiding an action is not security |

Additional states might include editing, invalid, unsaved, pending submission and completion for a form; selection and bulk-update progress for a list; or missing metric configuration for an overview. Specify how simultaneous conditions are presented; for example, a locally unavailable related section should not hide valid detail content when the feature permits partial rendering.

## When a template does not fit

Identify the closest existing arrangement and precisely which requirement cannot be met. Verify other approved compositions, component options and known gaps; do not treat an inaccessible catalog, missing screenshot, or unsuccessful initial search as proof of absence.

If the feature can safely proceed within its authorized scope, build the smallest product-local composition using verified existing components and roles. Record the reason the nearest template was unsuitable, evidence, deviations, and the specific parts proposed for reuse later. If implementation depends on changing shared contracts or an unsupported capability, flag the dependency for review and follow the project's contribution workflow.

Do not introduce a lookalike template, global override, or a new shared component contract just to reproduce an image. Do not force templates on one-off experiments. Route genuinely recurring requirements to the appropriate maintainers; broad adoption or publication is a separate decision, not an automatic consequence of finding a gap.

## Synthetic example: reading-library catalog

A fictional library offers a browse screen for readers to locate available books. Task: compare titles, filter results and open one book. The existing source exposes a search field, select control, status label, collection item and a page layout component, all through its documented public APIs. This example supplies no real project identifiers or actual token values.

Choose the list arrangement because the reader is browsing a collection rather than maintaining one book. Define a page header with title and optional action, a collection-toolbar with search and filter slots, a results region and a conditional feedback region. On narrower windows, allow filters to wrap before deciding to replace them with a separate panel; if that panel is needed, reuse the approved overlay and keep labels, active-filter summary and reset available.

Bind the header's title treatment and section spacing to the project's established heading and layout roles; the collection component owns its internal padding and density. Search and filter state are owned by the catalog feature. The template must not invent loan or access rules. The collection remains navigable during a nonblocking background refresh when supported by the feature; if search fails, show the appropriate retry and preserve the query.

Test a populated result, first-use empty state, no matching filters, loading, and failed refresh; include long localized titles, keyboard operation of filter controls, predictable focus when clearing filters, and small/large viewport behavior. If the shared arrangement lacks a compatible way to render a product-specific availability summary, compose the existing status/display controls at the feature layer and record the unsupported recurring requirement for triage.

## Verification and handoff

Use actual component/catalog and token identity data for static checks (public imports, supported variants and known token names), and actual rendered results for cross-component spacing, overflow, region order, adaptive behavior, visible feedback, and state transitions. The accessibility specialist provides applicable normative criteria and checks; verify navigation, focus, accessible names, announcements and relevant alternate input in the target runtime. Use the project's existing testing and review gates; distinguish not applicable, failed, passed and unverified checks, including why.

Return the selected template or scoped fallback, composition contract, applicable states, exact evidence and constraints, deviations with proposed ownership, and actual test results. Delegate shared implementation or design-code review to [Implementation](implementation.md) and [Parity](parity.md); use [Component patterns](patterns.md) and [Composition and reuse](composition.md) for the pieces. Coordinate shared template governance with the maintainers. Do not publish, create external triage issues, or change shared resources without the relevant authorization.
