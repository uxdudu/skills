# Colors in Figma

Confirm the file and node from the URL, scope (selection, page, or library), and whether the request is for inventory or parity. Use the available connector/API with read access. To obtain values by mode, prefer local variables and collections to the published variables listing: the published listing does not include all values by mode. Respect plan, permission, and remote-library limitations; if only an export is available, record its date and scope.

1. Collect collections, mode IDs, default mode, IDs/keys of variables of type `COLOR`, names, descriptions, scopes, and `valuesByMode`. Retain IDs in the inventory even when normalizing names for comparison. List paint styles separately; a gradient/style is not necessarily a color variable.
2. For each variable/mode, record the raw value or alias ID, effective mode of the target collection, and final value when resolvable. Resolve for a representative consumer when inherited or explicit modes exist. Do not assume the same mode index across collections. Mark inaccessible external aliases as unverified.
3. Within scoped nodes, inspect fills, strokes, text (including mixed ranges), effects, and instance overrides. Compare the paint/property's `boundVariables` with the definition: matching RGB without binding is only a coincidence. Record node, part, mode, paint, opacity, and binding. If scope is a single page, “unused on this page” does not mean “orphaned in the library”.
4. Deliver an inventory: `collection/mode | variable/key | alias → value | observed uses | documentation | gap`. For code parity, add the canonical path and discrepancies. For a requested change, preserve a prior snapshot, apply to the correct file, and reread affected IDs, modes, and bindings; if you can only provide guidance, mark the change pending.

Sources: [variable endpoints](https://developers.figma.com/docs/rest-api/variables-endpoints/), [Variable in the Plugin API](https://developers.figma.com/docs/plugins/api/Variable/).
