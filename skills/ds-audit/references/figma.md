# Audit a Figma file

Read the product file or page with the available Figma tools and generate a `findings.json` file in the same format as the code scanner, so the report can combine both sources:

```json
{ "checks": { "figma": { "checked": 120, "passed": 96 }, "componentes": { "checked": 40, "passed": 33 } },
  "findings": [ { "category": "figma", "severity": "high", "rule": "sem-variavel", "file": "Checkout / Summary", "line": null,
                  "found": "Fill #E5E7EB", "expected": "color.gray.200", "suggestion": { "name": "color.gray.200" },
                  "message": "Fill has the same value as a published variable." } ] }
```

Rules and what to count:

- **Fills, strokes, radii, spacing, and text.** A compliant item is bound to a library variable or published style. An unbound value identical to an existing variable has high priority. A close match has medium priority.
- **Instances.** A compliant item is an instance of a component in the published library. A manually drawn frame that looks like a design system component, or a detached instance, is a finding classified as `desanexado` or `recriado`.
- **Variants.** An instance with a variant that does not exist in the component set, or overridden properties, is a finding classified as `variante-fora`.
- **Location.** Use the frame and page names in the `file` field, and include the node ID when available, so the person can navigate directly to the issue.

Read the published state of the library, not a modified local copy. If only a screenshot or image is available, the Figma category remains unmeasured. Inspect pages one at a time and return counts and short lists, because tool responses are limited in size.
