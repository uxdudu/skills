# Stories

Each component has three stories with the same names throughout the catalog:

| Story | Audience | Content |
| --- | --- | --- |
| `Docs` | People who will use the component | Summary, when to use it and when not to, anatomy, API and variant table, accessibility, technical notes |
| `Examples` | People choosing the component | Real use cases in cards labeled with the user's action, plus a Do and Don't block |
| `Variants` | People verifying the component | All variants, sizes, and states side by side in a grid |

Follow the file of an already completed component in the project: title, layout (`fullscreen` when the project uses pages), theme or mode selector, shared page components, and section order. If the project generates Docs and Variants pages from data (a component catalog), add the component to the catalog instead of writing the page manually.

Rules:

- Examples use real product scenarios with actual interface copy. No lorem ipsum or “Card title”.
- The Variants grid exposes states that would otherwise require interaction (hover, focus) by forcing them through a test class or property when the project provides such a mechanism.
- Accessibility: provide accessible names in icon-only examples and a predictable focus order, and verify using the project's accessibility addon.
- Publish only what the project has decided to expose in Storybook. Internal technical rules and foundations may be implementation context rather than page content.
- Check links: open the story and cross-check `--docs` slugs against the published Storybook's `index.json`.

Local verification: start Storybook, open all three stories and the console, and run the project's story and accessibility tests. Record any tests that could not be run.
