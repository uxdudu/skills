# Changelog

Follow the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format: one section per version (`## [X.Y.Z] - YYYY-MM-DD`), newest first, with the groups `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, and `Security`. Use the group names already used in the file; do not translate or change them partway through the history.

Write for design system consumers:

- Start with the component, token, or page name: `` `Tabs`: `segmented` distributes the width evenly among the tabs. ``
- Describe the effect, not the implementation. "Fixes keyboard focus when opening `Select`" rather than "adjusts useEffect".
- For `Removed`, `Deprecated`, and breaking changes, say what to use instead.
- Combine several commits for a single deliverable into one entry; omit internal refactors, tests, and CI changes that do not affect consumers.
- Cite the design reference (Figma node, issue, PR) when this is an existing project convention.

Use the publication date in the user's time zone.

GitHub release notes: use the same text as the version section, with the groups as subheadings, plus a short introductory paragraph when there are breaking changes or migration requirements. Put comparison links (`compare/vA...vB`) at the end.

Storybook: when the Changelog page imports `CHANGELOG.md`, it updates automatically; verify that its parser accepts the content (version headings, `###` groups, and `-` list items). When the page has its own content, replicate the text.
