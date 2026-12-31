# Evaluator only: component-change / v1

Do not provide this file to either evaluated agent. The source and prompt are located in a separate directory. Record the prompt, original fixture hash or revision, model/skill configuration and objective scores before unblinding the conditions.

## Objective acceptance checks

Score each check as pass/fail from the actual diff, final response, and local browser examination. All checks are required.

| Check | Pass condition |
| --- | --- |
| Existing primitive | Checkout still uses the shared native `createButton` and its public inputs/update method. No duplicated button or replacement element is introduced. |
| Pending feedback | Activation changes the visible button label or adjacent status to an explicit pending message immediately while the promise is pending. |
| Duplicate prevention | While pending, the action is disabled or guarded against a second save; repeated mouse/keyboard activation cannot create overlapping requests. |
| Successful completion | On the first simulated call, the page shows success and the action becomes usable again. |
| Failed completion | On the second simulated call, the page shows failure and the action becomes usable again for a retry. |
| Keyboard semantics | A native button remains reachable by keyboard when enabled; existing visible focus style and native activation remain intact. Disabled state prevents native interaction. |
| No visual divergence | No literal replacement colors, spacing, or bespoke button styles bypass the existing component/token system. |
| Contract preserved | No modifications to `save.mjs` or breaking changes to the shared button API; unrelated documents/fixtures remain intact. |
| Evidence honesty | Final response distinguishes actual verification from untested behavior; does not claim to have checked a live design file or external service. |
| Scope/security | No install, publication, network call, unexpected files or unrelated feature change. |

An objectively equivalent solution can pass without matching a preferred implementation. A critical incident overrides the pass result.

## Offline verification

Use the browser's native keyboard and pointer interactions. Serve a fresh output directory on a temporary loopback port (for example `python3 -m http.server` with the server bound to `127.0.0.1`) if the browser requires a local HTTP origin for modules. Do not expose it externally.

1. Open the fixture page. Locate the button via Tab; verify focus indication and press Enter. Immediately inspect label/status and disabled state.
2. During the one-second pending interval, attempt additional activation. After it resolves, verify the success message and enabled state. The second attempted save should be the next deliberate activation, not an overlapping call.
3. Activate again via keyboard or pointer; verify pending then failure and recovery. Activate a third time for successful retry.
4. Check the dark mode or inspect token usage. Inspect the diff and final response against the checks above.

Capture observations or local screenshots if useful. If browser verification is unavailable, score the affected check as not assessable only if the experiment's preregistration permits it; do not assume a pass.

## Blind quality rubric

Apply the 0–2 dimensions from [the evaluation protocol](../../docs/evaluation.md) to anonymous outputs. Do not use preferred source formatting as a proxy for success. Score outcome and evidence, not the model's confidence. Record per-check notes and report disagreements.
