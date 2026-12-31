# Checkout · design system adherence

**Score: 34 / 100**

| Category | Score | Compliant items | Weight |
| --- | ---: | ---: | ---: |
| Tokens | 26 | 6 of 23 | 50% |
| Components | 42 | 3 of 7 | 50% |

Not measured: Variants and props, Figma.

## What to correct

| Priority | Location | Found | Use instead | Reason |
| --- | --- | --- | --- | --- |
| High | `checkout.css:2` | `background: #ffffff` | `color.surface.default` | Value matches token color.surface.default; use the token. |
| High | `checkout.css:2` | `border-radius: 8px` | `radius.md` | Value matches token radius.md; use the token. |
| High | `checkout.css:3` | `font-size: 20px` | `font.size.lg` | Value matches token font.size.lg; use the token. |
| High | `checkout.css:4` | `color: #4b5563` | `color.text.muted` | Value matches token color.text.muted; use the token. |
| High | `checkout.css:4` | `font-size: 14px` | `font.size.sm` | Value matches token font.size.sm; use the token. |
| High | `checkout.css:5` | `color: #dc2626` | `color.feedback.error` | Value matches token color.feedback.error; use the token. |
| High | `checkout.css:6` | `padding: 12px` | `space.3` | Value matches token space.3; use the token. |
| High | `checkout.css:8` | `gap: 16px` | `space.4` | Value matches token space.4; use the token. |
| High | `Checkout.tsx:7` | `Card local` | `Card from @acme/ds` | Card is defined outside the design system. Use the official component or propose a new variant. |
| High | `Checkout.tsx:17` | `<input>` | `Input` | HTML element where the design system provides Input. |
| High | `Checkout.tsx:20` | `<button>` | `Button` | HTML element where the design system provides Button. |
| Medium | `checkout.css:2` | `padding: 18px` | `space.4` | No token for this value. The closest is space.4 (16px); confirm whether it is appropriate or a token is missing. |
| Medium | `checkout.css:2` | `box-shadow: 0 1px 2px rgba(0,0,0,.06)` | — | Literal value without an equivalent token. |
| Medium | `checkout.css:5` | `border-radius: 6px` | `radius.sm` | No token for this value. The closest is radius.sm (4px); confirm whether it is appropriate or a token is missing. |
| Medium | `checkout.css:7` | `font-size: 22px` | `font.size.lg` | No token for this value. The closest is font.size.lg (20px); confirm whether it is appropriate or a token is missing. |
| Medium | `checkout.css:8` | `background: #f3f4f6` | `color.surface.subtle` | No token for this value. The closest is color.surface.subtle (#f9fafb); confirm whether it is appropriate or a token is missing. |
| Medium | `checkout.css:8` | `padding: 10px` | `space.2` | No token for this value. The closest is space.2 (8px); confirm whether it is appropriate or a token is missing. |
| Medium | `Checkout.tsx:4` | `style background: #e5e7eb` | `color.gray.200` | Inline style with a literal value. |
| Medium | `Checkout.tsx:4` | `style padding: 6px` | `space.1` | Inline style with a literal value. |
| Medium | `Checkout.tsx:4` | `style borderRadius: 4px` | `radius.sm` | Inline style with a literal value. |
