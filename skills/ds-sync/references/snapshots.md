# Normalized snapshot contract

The comparator is a standalone Node.js script; it has no network access, dependencies, or write actions. It prints JSON to standard output. Normalize exports into this small common contract rather than asking the script to infer a vendor-specific format.

## Snapshot

Each file contains:

```json
{
  "source": {
    "name": "Synthetic design library",
    "revision": "design-1",
    "capturedAt": "2026-01-10T00:00:00Z",
    "scope": "Example library",
    "complete": { "components": true, "tokens": true }
  },
  "components": [
    {
      "id": "design:button",
      "name": "Button",
      "properties": {
        "size": { "type": "enum", "values": ["small", "large"], "default": "small" },
        "disabled": { "type": "boolean", "default": false }
      }
    }
  ],
  "tokens": [
    {
      "id": "design:accent",
      "name": "color.accent",
      "type": "color",
      "modes": {
        "light": { "value": "#123456" },
        "dark": { "alias": "design:base-accent" }
      }
    }
  ]
}
```

Source metadata is required. Explicit `complete` flags are required for each inventory; true means the capture covers all objects in the declared scope. It does not imply each property's details were accessible. Source scopes must be the same, and revisions need not match because the sources use separate versioning.

Each item ID is required and unique within its inventory. Use identical IDs only when the two sides genuinely share an identity convention; otherwise list mappings. A missing item name, properties, type, default, mode collection, or variant-values field represents unknown evidence when it is needed. Explicit empty objects and arrays are known values. A property default of `null` is known; omit the default when it cannot be determined. Enum properties require an explicit values array; other property types need no enum-values list. The comparator compares property types, order-independent enum values, and defaults. It compares token type, name, explicit mode sets, values and alias targets. Use normalized common type vocabulary and comparable units/representations. It does not normalize CSS colors, typography objects, units, or platform-specific values for you.

A mode has exactly one of `value` (a JSON value) or `alias` (an existing token ID in that snapshot). Missing or invalid mode entries, unresolved targets, missing target modes, and alias cycles produce unknown findings. Aliases are compared by target identity across mappings; they are not silently flattened into their currently resolved values. A mode is compared to its mapped name or to an identical name. Mode and item maps are defined in the design-to-code direction:

```json
{
  "components": { "design:button": "pkg:Button" },
  "tokens": { "design:accent": "pkg:accent", "design:base-accent": "pkg:base-accent" },
  "modes": { "day": "light", "night": "dark" }
}
```

Mappings must be one-to-one, with no collisions with implicit exact-ID matches. Missing mapped targets are surfaced rather than guessed. Do not infer identities from similar names or equal token values.

## Run

```bash
node scripts/compare.mjs --design path/to/design.json --code path/to/code.json --mapping path/to/mapping.json --components-source design --tokens-source code --as-of 2026-01-15T00:00:00Z --max-age-days 30
```

All flags except `--design` and `--code` are optional; authority defaults to `undecided`, age threshold defaults to 30 days, and comparison time defaults to the current time. Supply `--as-of` for repeatable results. A missing or expired capture, a future capture, or different declared scopes makes affected comparisons unknown. Invalid JSON, duplicate IDs, invalid source metadata, invalid mapping, and unsupported arguments fail with exit code 2. Drift is a valid comparison result (exit code 0), not a process failure.

The report contains per-inventory counts, a top-level status (`matched`, `drift`, `unmatched`, or `unknown`), source metadata, comparison time, and detailed item entries. Every entry includes design and code IDs (or null), confirmed differences, unknown fields, and a review-only proposed action. Counts distinguish unknown from confirmed drift; an item with both retains `drift` status but lists its unresolved fields. A stale scope makes evidence unknown rather than inferring differences or absence. The report does not authorize or execute writes.
