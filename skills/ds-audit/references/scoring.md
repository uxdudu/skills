# How the score is calculated

Each category counts checked items and compliant items:

| Category | Checked item | Compliant when |
| --- | --- | --- |
| Tokens | Every declaration of color, spacing, radius, shadow, or font size | Uses `var(--token)` or a token |
| Components | Every use of a design system component, an HTML element covered by the design system, or a locally redefined component | Uses the official component |
| Variants and props | Every use of a design system component with a variant or prop | The variant or prop exists in the design system |
| Figma | Every fill, text item, effect, and instance inspected | Bound to a library variable, style, or component |

Category score = compliant items / checked items × 100. The overall score is the weighted average of the measured category scores. A category with zero items is excluded, and the remaining weights are renormalized.

| Range | Interpretation |
| --- | --- |
| 90 to 100 | Compliant |
| 70 to 89 | Needs attention |
| Below 70 | Critical |

Finding priorities: high when an exact equivalent token or component exists, medium when the value is close and requires a decision, and low when it only requires verification.

The score applies to the audited scope (directories, pages, or design file). It is useful for tracking the same audit over time and comparing parts of a product; it is not a quality certification.

A component used many times carries more weight, because every use counts as an item. This is intentional: the score reflects the actual surface area of the product.
