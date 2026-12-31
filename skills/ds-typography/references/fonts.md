# Families and loading

**Inventory.** For each family, record the files actually loaded: faces (weight and style), format, variable font axes, character subsets (Portuguese diacritics require extended Latin), origin (self-hosted or service), license, and fallback stack. Compare with weights and styles requested by tokens: a weight without a loaded face causes the browser to synthesize bold or italic and distorts the letterform. Declare these faces in `faces` in the inventory so the report can flag conflicts. Rarely use more than three families; never propose another font, paid or free, unless the task asks for a type change.

**Properties before tags.** Use `font-weight: 650` instead of `font-variation-settings: "wght" 650` and `font-variant-numeric: tabular-nums` instead of `font-feature-settings: "tnum"`: the properties continue to work when the fallback is not variable. Keep `font-optical-sizing` set to `auto`. Raw tags are reserved for axes and features with no property, such as `"ss01"`. Do not use `font-synthesis: none` across all text; disable only undesired synthesis after checking the fallback.

**Loading.** Preload only above-the-fold faces. Choose `font-display` by role: `swap` for text that must appear, `optional` for text that can stay in the fallback. Adjust the fallback with `size-adjust` and `ascent-override` when font swapping shifts the layout, and measure the shift rather than assuming. Apply font smoothing once at the root element.

**Native platforms.** Bundle the files, register them, and use the PostScript name, which differs from the family name. Map each weight to the correct file. Custom fonts need to scale with system size preferences (on iOS, `UIFontMetrics`; on Android, sizes in `sp`).

**Verification.** The report specimen uses fonts installed in the viewer's browser; this does not prove what the product loads. Confirm the effective face in the rendered fonts panel of browser developer tools or in `document.fonts` at each weight used. When switching families, compare x-height: the same nominal size may appear larger or smaller and change line breaks.
