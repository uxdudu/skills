// Tailwind Gray for the interface, with separate accents for findings and charts.
export const reportTheme = `
:root {
  --color-gray-50: oklch(98.5% 0.002 247.839);
  --color-gray-100: oklch(96.7% 0.003 264.542);
  --color-gray-200: oklch(92.8% 0.006 264.531);
  --color-gray-300: oklch(87.2% 0.01 258.338);
  --color-gray-400: oklch(70.7% 0.022 261.325);
  --color-gray-500: oklch(55.1% 0.027 264.364);
  --color-gray-600: oklch(44.6% 0.03 256.802);
  --color-gray-700: oklch(37.3% 0.034 259.733);
  --color-gray-800: oklch(27.8% 0.033 256.848);
  --color-gray-900: oklch(21% 0.034 264.665);
  --color-gray-950: oklch(13% 0.028 261.692);

  --canvas: #fff;
  --bg: var(--color-gray-50);
  --surface: var(--color-gray-100);
  --ink: var(--color-gray-900);
  --body: var(--color-gray-800);
  --muted: var(--color-gray-600);
  --line: var(--color-gray-200);
  --line-strong: var(--color-gray-300);
  --dock-surface: color-mix(in oklch, var(--bg) 75%, transparent);

  --pass-bg: #e7f5ee;
  --pass-fg: #146449;
  --fail-bg: #fcebef;
  --fail-fg: #982c42;
  --warn-bg: #fff1d9;
  --warn-fg: #865009;
  --info-bg: #eaf1ff;
  --info-fg: #285497;
  --audit-pass-base: #d9efe6;
  --audit-pass-ink: #237d60;
  --audit-pending-base: #fae9cf;
  --audit-pending-ink: #a8611d;
  --usage-mark: #5279bc;
}

.status[data-status=pass]{--badge-bg:var(--pass-bg);--badge-fg:var(--pass-fg)}
.status[data-status=fail],[data-tone=fail]{--badge-bg:var(--fail-bg);--badge-fg:var(--fail-fg)}
.status[data-status=near],[data-tone=warn]{--badge-bg:var(--warn-bg);--badge-fg:var(--warn-fg)}
[data-tone=gap]{--badge-bg:var(--info-bg);--badge-fg:var(--info-fg)}
`;
