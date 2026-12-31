# Figma documentation

A documentation pattern may have these three elements; adapt it to the existing project and the surfaces in scope. File, page, and documentation component IDs come from the project's skill or notes; in their absence, inspect an already documented component page and use it as a model.

1. **Main frame** (`❖ <Component>` or the project's convention): a header with the component name and summary, plus a block for each component on the page containing its variant grid. Components of the same type share a frame.
2. **Examples frame** (`Example - <Component>`): the component structure, a section for each property, and examples of each value showing the preview alongside the properties panel.
3. **Component configuration**: a formatted description (see [writing.md](writing.md)) and a link to the relevant code documentation when available.

Use the documentation components already present in the file and populate their properties. Do not detach instances or use standalone text layers when a documentation component serves the same purpose.

## Workflow

1. Inspect the component page and list variant sets, standalone components, documentation frames, and blocks. Read each set's `componentPropertyDefinitions`, description, and links, one set at a time.
2. Compare against the standard and distinguish what is missing, outdated (old copy, links to another library, labels with values that no longer exist), or already correct.
3. Save the component description with `descriptionMarkdown = figma.util.normalizeMarkdown(md)`; `description` loses the formatting. Save the link in `documentationLinks`.
4. Build or complete the main frame and variant grid. Preserve positions, names, and grids that are already correct; insert new blocks in the correct position and only renumber as needed.
5. Build or complete the examples frame. Enter all copy through the documentation component's properties.
6. Capture a screenshot of each frame and check for clipping, overlaps, variants outside cells, text overflow, and alignment. Check that the main frame has a solid background and correct clipping.

## Common pitfalls

- A variant set using auto layout ignores variant positions and places them in the wrong rows without reporting an error. Build the documentation grid using instances or a dedicated copy rather than modifying the library variant set just to arrange examples.
- Variants with the `STRETCH` constraint get mirrored when the set is resized. Check constraints and preserve the library definition; adjust only documentation copies when necessary.
- A variant that appears empty may contain text bound to the background color in that state. Flag it in the report; do not fix the component without a request.
- Variants that change a variable's mode (`explicitVariableModes`) look the same as the default when that mode no longer exists. Keep them, describe them without inventing an effect, and flag the issue.
- If the environment cannot load the design system fonts, ordinary text editing or instance creation fails or moves the text. Use the project's helpers or load the font before writing.
- Large-file inspection has a response limit. Iterate through pages individually (`page.loadAsync()`), avoid `loadAllPagesAsync` in large files, and return counts and short lists.
- A frame copied from another page retains the previous component's title and name. Check the header title.
- Do not change the width of an already documented frame: text using design system fonts does not recalculate without the font and becomes misaligned.
- Screenshots of the properties panel are added by a person. Leave a marked space identifying the component, values, and link, and list outdated screenshots to be replaced in the report.

## Audit descriptions and links across an entire file

Iterate through pages in batches. For each set, check its description format, verify that the link's slug exists in Storybook's `index.json`, confirm that links are absent only for design-only components, identify generic copy or copy in another language, and confirm that referenced code names exist in the code. Skip icon, brand, and asset pages, as well as the documentation components themselves.
