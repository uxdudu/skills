# Imagery and illustration

Imagery is a design foundation distinct from interface icons. It includes photography, editorial imagery, illustrations, avatars, thumbnails, decorative texture and other content-bearing or expressive assets. Do not force them into an icon scale or treat all image files as design tokens.

## Establish the visual contract

- Inventory image roles (hero, card cover, thumbnail, avatar, empty state, editorial, decoration), the actual source of assets, and which products or channels consume them. Record ownership, licensing, permissions, and update cadence; do not expose private imagery or embed sensitive metadata in public outputs.
- Define role-based aspect ratios and representative size ranges, crop and fit behavior (`cover`, `contain`, or another agreed policy), focal-point and safe-area treatment, and background/placeholder behavior. Validate small, unusual, portrait and landscape inputs before finalizing the rules.
- Define style choices for photography and illustration when the product calls for a coherent family: art direction, composition, lighting, line or shape vocabulary, color treatment, and permitted variation. Avoid enforcing a decorative treatment on user-uploaded images unless explicitly part of the product contract.
- Specify what happens when images are absent, slow, broken, inappropriate for the context, or unavailable in a given theme. Avoid making state or meaning depend on imagery alone.

## Illustration sizes and vector assets

For illustration families, define nominal size roles (for example compact, inline and feature), container bounds/aspect ratios, internal padding and safe areas. Validate legibility when illustrations shrink or their containers change. Names, size steps and permitted proportions belong to the product's foundations, not a universal grid.

For SVG illustrations, retain a consistent viewBox or a documented per-asset viewBox; verify scaling, proportions, clipping and stroke behavior. A shared color, size, stroke or spacing role may be represented by a token when it has stable meaning across illustrations. A supported inheritance mechanism such as currentColor may suit themeable monochrome symbols; do not recolor photography, multicolor brand assets or editorial illustrations indiscriminately. Use theme-specific SVG versions or documented bindings when a family requires them. Keep artwork and SVG paths in an asset library rather than embedding them as portable token values unless a verified interchange contract explicitly supports that resource type. Confirm SVG trust and sanitization when processing untrusted uploaded content.

## Delivery and verification

- Choose platform-appropriate file types, sizes, responsive variants, optimization, and caching. Consider photographic complexity, alpha, vector scalability, and supported formats; keep original assets separate from generated variants. Measure network and layout impact in actual consumer contexts.
- Preserve layout space during loading. Validate crop, quality, focal point, contrast with overlaying text, light/dark backgrounds, zoom, high-density displays, and responsive containers.
- Specify accessible text according to the image's role. Meaningful images need context-appropriate alternative text; decorative images should be omitted from the accessibility tree when appropriate. A linked or interactive image must expose the purpose of the control. Do not duplicate visible adjacent labels unnecessarily. See [WAI Images Tutorial](https://www.w3.org/WAI/tutorials/images/).
- Use a token only for shared measurable properties that genuinely need a design-system contract, such as aspect-ratio role, radius, placeholder color, or spacing. Use an asset manifest or component metadata to describe file paths, focal points, licenses and content roles. Asset identity and token identity are different concerns.

## Report

Return a role-to-specification matrix, examples of accepted and failing usage with evidence, gaps in source metadata, accessibility or rendering checks, and a prioritized list of corrections. Images may require visual review and device/browser validation; the foundation report script does not measure imagery automatically. Use the [icon guidance](icons.md) for interface icon size, stroke, accessible names, and touch targets instead.
