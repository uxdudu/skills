---
name: ds-colors
description: Creates, audits, and maintains a design system's color system. Use for brand scales, harmony, light and dark themes, contrast and accessibility, hardcoded values, aliases and unused colors, Figma variables, documentation, and token exports for the web or native platforms.
---
# Design system colors

Can be invoked directly without `ds`. Locate the editable color source, token architecture, modes, generation mechanism, consumers, and usage guide that actually exist in the project. Record the scope: product, platform, version, themes, and states. In a new project, start with the brand and the surfaces and actions the product needs to represent. Do not impose a framework, number of steps, or component layer.

| Requested deliverable | Open the reference |
| --- | --- |
| Answer “is it well documented?”, “what is the closest color that passes?”, “which layer should I create?”, “where and how much do we use it?”, or deliver a visual report | [Question-driven diagnosis and navigable report](references/diagnostic.md) |
| Create a family, assess an existing scale, harmonize a palette, or build light/dark themes | [Palette and modes](references/palette.md) |
| Measure readability, focus, state distinction, or color accessibility | [Contrast and color usage](references/accessibility.md) |
| Find unbound colors, incorrect roles, duplicates, unused colors, or missing documentation | [Inventory, cleanup, and usage guide](references/governance.md) |
| Identify collections, variables, aliases, and unbound paints in Figma | [Inspecting Figma](references/figma.md) |
| Standardize names, generate foundation JSON, configure Style Dictionary, or deliver CSS and iOS outputs | [Contract and export](references/export.md) |

Read only the required routes. Creating a theme combines palette + contrast; removal combines inventory + consumer verification; exporting uses approved aliases and does not redesign the palette. In a general audit, cover the available sources and identify gaps. A review request produces findings; a correction request includes changes to the source, relevant regeneration, and remeasurement. Inspecting Figma does not imply modifying or publishing the library.

For each finding, record **location, token or pair, mode/state, evidence, and impact**. Distinguish reproduced errors, hypotheses, and design choices; group recurring symptoms by cause. Deliver the requested artifacts, the coverage actually verified, and next steps only for real gaps. A screenshot does not prove binding, a token measurement does not prove the rendered surface, and an empty local search does not prove absence in other products.
