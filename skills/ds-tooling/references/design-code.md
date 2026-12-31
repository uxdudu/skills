# Design and code integration

## Figma variables and tokens

Use Figma when it is part of the team's design workflow. Variables, text/paint styles, component properties, and code tokens are separate constructs. Establish which resource is canonical for a property and which identifiers link it to other resources.

- For a read-only inventory, confirm the file and scope first, then inspect collections, modes, variable IDs/keys, types, aliases, descriptions and actual bindings. Resolve consumer context rather than assuming mode indices match across collections. Inspect styles separately. Equal-looking values do not prove a binding.
- Use the [Variables REST API](https://developers.figma.com/docs/rest-api/variables-endpoints/) or [Plugin API](https://developers.figma.com/docs/plugins/api/Variable/) when available and authorized. Check plan, file and library access, endpoint scopes and whether write operations are supported. Use approved local exports or documented manual inspection if API access is limited. Distinguish a partial inventory from absence of a token.
- A synchronization flow must handle conflicting edits, renames, alias resolution, context IDs, remote library dependencies, lost metadata and generated artifacts. Make the source, intended targets and direction explicit and start with a dry-run diff before applying any change. Do not assume API access authorizes editing a shared library or publishing it.
- Use the companion color, typography, documentation, and design-code parity skills for their domain-specific audit and repair workflows.

## Code Connect

[Code Connect](https://developers.figma.com/docs/code-connect/) connects designed components with their actual implementations and useful code examples in Dev Mode. It is useful when the team's component library and public props are stable enough to map meaningfully. It improves design-to-code context but does not synchronize token values, prove rendered parity, or replace component documentation or tests.

Check whether the team can use the supported Code Connect UI or CLI for its plan, seats and framework. Avoid assuming a specific parser, integration or configuration from another project. Start with one published component and map only real component properties, variants and sample usage. Validate the generated snippet against the implementation. If a component is not connected, say so; offer the component's actual documentation or repository as an alternative. Configuration and local validation do not imply authorization to publish mappings to a shared library.

## Component catalog and docs

[Storybook](https://storybook.js.org/docs) is an option for an isolated component development environment and sample catalog. Adopt it if the team needs to render and interact with component states outside an application. A native preview/catalog, app-specific component playground, or existing documentation system may be sufficient. Do not assume a web application or a particular UI framework.

For a new or changed component, use the project's representative examples to expose the supported public contract: examples for actual variants, states, interactions, realistic content, disabled behavior, long/translated content, keyboard paths, focus, and supported themes. Document props, usage, and limitations from the code. Avoid maintaining duplicate descriptions in code, a catalog, and design by hand when a structured model or approved automation can keep them aligned.

The component sandbox is a development and documentation surface, not proof that production integration works. Exercise important behavior in both the catalog and a real consumer when possible. A public catalog may reveal pre-release features and internal assets; confirm that its hosting destination and visibility are authorized. See [writing stories](https://storybook.js.org/docs/writing-stories) for the installed Storybook version's supported story format.
