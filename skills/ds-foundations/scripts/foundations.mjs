// Regras de cada fundação. O motor em foundation-report.mjs resolve aliases, mede uso e valores soltos;
// aqui ficam os tipos aceitos, como ler cada valor e as verificações próprias do tema.
import { parseDimension, formatDimension, dimensionPx, parseDuration, formatDuration, parseCubic, formatCubic, progressAtHalf, cubicDistance, isEasingWord, parseShadow, shadowCss, shadowElevation, colorAlpha, splitTop, InputError } from './foundation-math.mjs';

const n = (v, d = 2) => (+v.toFixed(d)).toLocaleString('en');
const SKIP_FN = /\b(calc|min|max|clamp|env|var|fit-content)\(/;

function dimension(raw, ctx) {
  const d = parseDimension(raw);
  const metric = dimensionPx(raw, ctx.base);
  if (metric == null) throw new InputError(`Use px or rem: ${JSON.stringify(raw)}`);
  const value = formatDimension(d);
  return { value, metric, css: value, detail: d.unit === 'px' ? '' : `${n(metric)} px` };
}
// Comprimentos literais de uma declaração; ignora zero, em, %, palavras-chave e funções.
function lengths(value, ctx, kind) {
  if (SKIP_FN.test(value)) return [];
  return splitTop(value.replace(/\s*\/\s*/g, ' '), ' ').flatMap((raw) => {
    let metric = null;
    try { metric = dimensionPx(raw, ctx.base); } catch { return []; }
    return metric == null || metric === 0 ? [] : [{ raw, kind, metric }];
  });
}
const onGrid = (v, unit) => Math.abs(v / unit - Math.round(v / unit)) < 1e-6;
// Larguras de media query; em vale como rem, que é como o navegador lê em media queries.
function mediaWidths(text, ctx) {
  return [...text.matchAll(/@media[^{]*?\(\s*(min|max)-width\s*:\s*([\d.]+(?:px|rem|em))\s*\)/g)].flatMap((m) => {
    let px = null;
    try { px = dimensionPx(m[2].replace(/em$/, 'rem'), ctx.base); } catch {}
    return px ? [{ index: m.index, text: m[0].replace(/\s+/g, ' ').trim(), side: m[1], raw: m[2], px }] : [];
  });
}
// max-width costuma terminar 1 px (ou 0,02 px) antes do breakpoint seguinte.
const matchesBreakpoint = (q, bp) => (q.side === 'min' ? Math.abs(q.px - bp) < 1e-6 : [bp, bp - 1, bp - 0.02].some((v) => Math.abs(q.px - v) < 1e-6));

const spacing = {
  label: 'Spacing', baseUnit: 4,
  kinds: { space: 'Spacing' },
  kind: (t) => (t.type === 'dimension' ? 'space' : null),
  describe: (kind, raw, ctx) => dimension(raw, ctx),
  scaleKinds: ['space'], gridKinds: ['space'],
  rules: { 'space-negative': 'Review negative spacing' },
  checks({ inventory, add, ctx }) {
    for (const t of inventory) for (const [mode, v] of Object.entries(t.values)) {
      if (v.metric < 0) add({ token: t.name, mode, rule: 'space-negative', level: 'warn', message: `A negative spacing token (${v.value}) hides overlap. Document the use case or handle it within the component.` });
    }
  },
  looseDecl: (prop, value, selector, ctx) => (/^(margin|padding|gap|row-gap|column-gap|inset|scroll-padding|scroll-margin)(-|$)/.test(prop) ? lengths(value, ctx, 'space') : []),
  unverified: 'Rendered vertical rhythm, density on actual screens, margin collapse, and spacing inside third-party components.',
  leads: { tokens: 'The source scale and roles that reference it. The bar shows the real size of each step.' },
};

const radius = {
  label: 'Radius', baseUnit: 2,
  kinds: { radius: 'Radii' },
  kind: (t) => (t.type === 'dimension' ? 'radius' : null),
  describe: (kind, raw, ctx) => dimension(raw, ctx),
  scaleKinds: ['radius'], gridKinds: ['radius'],
  rules: { 'nested-inverted': 'Fix inner radii larger than outer radii', 'nested-mismatch': 'Adjust nested radii' },
  checks({ input, byName, modes, add, nearest, ctx }) {
    const results = [];
    for (const pair of input.pairs ?? []) {
      const outer = byName.get(pair.outer), inner = byName.get(pair.inner);
      if (!outer || !inner) throw new InputError(`Radius pair with a nonexistent token: ${pair.label}`);
      for (const mode of modes) {
        const pad = typeof pair.padding === 'string' && byName.has(pair.padding) ? byName.get(pair.padding).values[mode].metric : dimensionPx(pair.padding, ctx.base);
        const o = outer.values[mode].metric, i = inner.values[mode].metric, expected = Math.max(0, o - pad);
        const status = i > o ? 'fail' : Math.abs(i - expected) > 2 ? 'warn' : 'pass';
        results.push({ ...pair, mode, outerPx: o, innerPx: i, padding: pad, expected, status });
        if (status === 'pass') continue;
        const suggestion = nearest('radius', { metric: expected }, mode);
        add({ token: inner.name, mode, rule: status === 'fail' ? 'nested-inverted' : 'nested-mismatch', level: status, message: `${pair.label}: inner radius of ${n(i)} px within an outer radius of ${n(o)} px, with ${n(pad)} px padding. The radius that follows the outer curve is ${n(expected)} px.`, suggestion });
      }
    }
    return { nested: results };
  },
  looseDecl: (prop, value, selector, ctx) => (/^border(-[a-z]+)*-radius$/.test(prop) ? lengths(value, ctx, 'radius') : []),
  unverified: 'Rendered radii with real content, continuous corners (squircle), and image clipping inside cards. Nested pairs are measured only when declared in pairs.',
  leads: { tokens: 'Each radius is applied to an identically sized surface to compare curves across steps.' },
};

const STYLES = new Set(['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset']);
const WIDTH_WORDS = { thin: 1, medium: 3, thick: 5 };
const border = {
  label: 'Border', baseUnit: null,
  kinds: { 'border-width': 'Widths', 'border-style': 'Stroke styles' },
  kind: (t) => (t.type === 'dimension' ? 'border-width' : t.type === 'strokeStyle' ? 'border-style' : null),
  describe(kind, raw, ctx) {
    if (kind === 'border-width') return dimension(raw, ctx);
    const style = typeof raw === 'string' ? raw.trim().toLowerCase() : raw?.dashArray ? 'dashed' : null;
    if (!STYLES.has(style)) throw new InputError(`Unsupported stroke style: ${JSON.stringify(raw)}`);
    return { value: style, metric: null, css: style, data: style, detail: typeof raw === 'object' ? 'custom dash pattern' : '' };
  },
  distance: (kind, a, b) => (a === b ? 0 : Infinity),
  scaleKinds: ['border-width'], gridKinds: [],
  defaults: { focusMin: 2 },
  rules: { hairline: 'Review strokes below 1 px', 'focus-width': 'Increase focus ring thickness', 'control-width': 'Make field outlines visible' },
  checks({ inventory, add, ctx, nearest }) {
    for (const t of inventory) {
      if (t.kind !== 'border-width') continue;
      for (const [mode, v] of Object.entries(t.values)) {
        if (t.role === 'focus' && v.metric < ctx.rules.focusMin) add({ token: t.name, mode, rule: 'focus-width', level: 'fail', message: `Focus ring of ${n(v.metric)} px. The contract requires at least ${ctx.rules.focusMin} px, the WCAG 2.4.13 reference thickness for a focus indicator.`, suggestion: nearest('border-width', { metric: ctx.rules.focusMin }, mode, { min: ctx.rules.focusMin }) });
        else if (t.role === 'control' && v.metric < 1) add({ token: t.name, mode, rule: 'control-width', level: 'fail', message: `Field outline of ${n(v.metric)} px. Below 1 px the boundary disappears on common displays, undermining WCAG 1.4.11 contrast in practice.`, suggestion: nearest('border-width', { metric: 1 }, mode, { min: 1 }) });
        else if (v.metric > 0 && v.metric < 1 && v.path.length === 1) add({ token: t.name, mode, rule: 'hairline', level: 'warn', message: `Stroke of ${n(v.metric)} px. On 1x displays the browser may round it to 1 px or hide it; verify where it is used.` });
      }
    }
  },
  looseDecl(prop, value, selector, ctx) {
    if (!/^(border|outline)(-(top|right|bottom|left|inline|block)(-(start|end))?)?(-width|-style)?$/.test(prop) || /radius|color|image|collapse|spacing|offset/.test(prop) || SKIP_FN.test(value)) return [];
    return splitTop(value, ' ').flatMap((raw) => {
      const word = raw.toLowerCase();
      if (WIDTH_WORDS[word]) return [{ raw, kind: 'border-width', metric: WIDTH_WORDS[word] }];
      if (STYLES.has(word) && !prop.endsWith('-width')) return [{ raw, kind: 'border-style', metric: null, data: word }];
      let metric = null;
      try { metric = dimensionPx(raw, ctx.base); } catch { return []; }
      return metric ? [{ raw, kind: 'border-width', metric }] : [];
    });
  },
  unverified: 'Border and focus ring color contrast (measured by the color skill), focus visibility over different backgrounds, and strokes on 1x displays.',
  leads: { tokens: 'Widths and stroke styles applied to the same surface. Focus and field borders have their own rules.' },
};

const shadow = {
  label: 'Shadow', baseUnit: null,
  kinds: { shadow: 'Elevations' },
  kind: (t) => (t.type === 'shadow' ? 'shadow' : null),
  describe(kind, raw, ctx) {
    const layers = parseShadow(raw, ctx.base);
    const css = shadowCss(layers);
    return { value: css, metric: shadowElevation(layers), css, data: layers, detail: `${layers.length} ${layers.length === 1 ? 'layer' : 'layers'} · elevation ${n(shadowElevation(layers))}` };
  },
  scaleKinds: [], gridKinds: [],
  rules: { 'elevation-order': 'Reorder elevation', 'shadow-opaque': 'Use transparency in shadow colors', 'shadow-dark': 'Compensate for shadows in dark mode', 'shadow-layers': 'Reduce shadow layers' },
  checks({ inventory, modes, add, ctx }) {
    const leveled = inventory.filter((t) => t.kind === 'shadow' && t.level != null && !t.deprecated).sort((a, b) => a.level - b.level);
    for (const mode of modes) leveled.forEach((t, i) => {
      const prev = leveled[i - 1];
      if (prev && t.values[mode].metric <= prev.values[mode].metric) add({ token: t.name, mode, rule: 'elevation-order', level: 'fail', message: `Level ${t.level} has elevation ${n(t.values[mode].metric)}, at or below level ${prev.level} (${n(prev.values[mode].metric)}). Higher surfaces should cast a greater shadow.` });
    });
    const dark = modes.filter((m) => /dark|escuro/i.test(m)), light = modes.filter((m) => !/dark|escuro/i.test(m));
    for (const t of inventory) {
      if (t.kind !== 'shadow') continue;
      for (const [mode, v] of Object.entries(t.values)) {
        if (v.path.length > 1) continue;
        const opaque = v.data.filter((l) => colorAlpha(l.color) === 1);
        if (opaque.length) add({ token: t.name, mode, rule: 'shadow-opaque', level: 'warn', message: `Layer with an opaque color (${opaque[0].color}). A shadow without transparency becomes a harsh outline on any surface.` });
        if (v.data.length > 3) add({ token: t.name, mode, rule: 'shadow-layers', level: 'warn', message: `${v.data.length} layers. Beyond three, the visual benefit is small and painting costs increase in long lists.` });
      }
      if (t.layer !== 'primitive') for (const d of dark) for (const l of light) if (t.values[d].css === t.values[l].css && !t.raw.allowSameInDark) add({ token: t.name, mode: d, rule: 'shadow-dark', level: 'warn', message: `Same shadow in ${d} and ${l}. On a dark background it nearly disappears; compensate with a lighter surface, subtle border, or greater opacity.` });
    }
  },
  looseDecl(prop, value, selector, ctx) {
    if (prop !== 'box-shadow' || /^(none|inherit|initial|unset)$/i.test(value) || value.includes('var(')) return [];
    try { const layers = parseShadow(value, ctx.base); return [{ raw: value, kind: 'shadow', metric: shadowElevation(layers) }]; } catch { return [{ raw: value, kind: 'shadow', metric: null }]; }
  },
  unverified: 'Perceived elevation on real backgrounds, focus ring shadows (measured by the border and color skills), and painting costs in long lists.',
  leads: { tokens: 'Each elevation applied to a light card. Levels declared with level must increase in the same order.' },
};

const grid = {
  label: 'Grid', baseUnit: 4,
  kinds: { breakpoint: 'Breakpoints', grid: 'Grids by range' },
  kind: (t) => (t.type === 'dimension' ? 'breakpoint' : t.type === 'grid' ? 'grid' : null),
  describe(kind, raw, ctx) {
    if (kind === 'breakpoint') return dimension(raw, ctx);
    if (!raw || typeof raw !== 'object' || !Number.isInteger(raw.columns) || raw.columns < 1) throw new InputError(`Grid requires an integer columns value: ${JSON.stringify(raw)}`);
    const data = { columns: raw.columns, gutter: dimensionPx(raw.gutter ?? 0, ctx.base), margin: dimensionPx(raw.margin ?? 0, ctx.base), minWidth: dimensionPx(raw.minWidth ?? 0, ctx.base), maxWidth: raw.maxWidth == null ? null : dimensionPx(raw.maxWidth, ctx.base) };
    if (Object.values(data).some((v) => v === undefined || Number.isNaN(v))) throw new InputError(`Grid with invalid measurement: ${JSON.stringify(raw)}`);
    return { value: `${data.columns} columns · gutter ${n(data.gutter)} · margin ${n(data.margin)}`, metric: data.minWidth, css: '', data, detail: `from ${n(data.minWidth)} px${data.maxWidth ? ` · content up to ${n(data.maxWidth)} px` : ''}` };
  },
  scaleKinds: ['breakpoint'], gridKinds: [],
  defaults: { minViewport: 320, minColumn: 32 },
  rules: { 'grid-overflow': 'Fix grids that do not fit their minimum width', 'grid-narrow': 'Review narrow columns', 'grid-breakpoint': 'Align grids with breakpoints', 'grid-off-grid': 'Align gutter and margin with the base grid', 'grid-columns': 'Review column progression' },
  checks({ inventory, modes, add, nearest, ctx }) {
    const hasBreakpoints = inventory.some((t) => t.kind === 'breakpoint');
    for (const mode of modes) {
      const grids = inventory.filter((t) => t.kind === 'grid' && !t.deprecated).sort((a, b) => a.values[mode].metric - b.values[mode].metric);
      grids.forEach((t, i) => {
        const g = t.values[mode].data;
        const width = Math.min(Math.max(g.minWidth, ctx.rules.minViewport), g.maxWidth ?? Infinity);
        const column = (width - 2 * g.margin - (g.columns - 1) * g.gutter) / g.columns;
        t.values[mode].column = column;
        if (column <= 0) add({ token: t.name, mode, rule: 'grid-overflow', level: 'fail', message: `At ${n(width)} px, margins and gutters exceed the available width. The column is ${n(column)} px wide.` });
        else if (column < ctx.rules.minColumn) add({ token: t.name, mode, rule: 'grid-narrow', level: 'warn', message: `Column of ${n(column)} px at ${n(width)} px. Below ${ctx.rules.minColumn} px, little fits in one column; reduce the column count or gutter in this range.` });
        for (const [field, label] of [['gutter', 'Gutter'], ['margin', 'Margin']]) if (ctx.baseUnit && g[field] && !onGrid(g[field], ctx.baseUnit)) add({ token: t.name, mode, rule: 'grid-off-grid', level: 'warn', message: `${label} of ${n(g[field])} px is off the ${ctx.baseUnit} px grid.` });
        if (hasBreakpoints) {
          const bp = nearest('breakpoint', { metric: g.minWidth }, mode);
          if (g.minWidth > 0 && bp && bp.delta > 0) add({ token: t.name, mode, rule: 'grid-breakpoint', level: 'warn', message: `Starts at ${n(g.minWidth)} px, which is not a breakpoint. The layout changes grids at a point unknown to the rest of the system.`, suggestion: bp });
        }
        const prev = grids[i - 1]?.values[mode].data;
        if (prev && g.columns < prev.columns) add({ token: t.name, mode, rule: 'grid-columns', level: 'warn', message: `${g.columns} columns in a wider range than the previous one (${prev.columns}). Fractional layouts no longer align.` });
      });
    }
  },
  // Media queries não aceitam var(): o valor literal conta como uso quando bate com um breakpoint.
  count(t, sources, ctx) {
    if (t.kind === 'breakpoint') {
      const bp = Object.values(t.values)[0].metric;
      return sources.flatMap((s) => mediaWidths(s.text, ctx).filter((q) => matchesBreakpoint(q, bp)).map((q) => s.where(q.index)));
    }
    if (t.kind === 'grid' && t.css) {
      const re = new RegExp(`var\\(\\s*${t.css.replace(/[-]/g, '\\-')}(-[\\w-]+)?\\s*[,)]`, 'g');
      return sources.flatMap((s) => [...s.text.matchAll(re)].map((m) => s.where(m.index)));
    }
    return null;
  },
  looseSource(text, ctx, file, { inventory, modes }) {
    const breakpoints = inventory.filter((t) => t.kind === 'breakpoint').map((t) => t.values[modes[0]].metric);
    return mediaWidths(text, ctx).filter((q) => !breakpoints.some((bp) => matchesBreakpoint(q, bp)))
      .map((q) => ({ index: q.index, selector: q.text, prop: `${q.side}-width`, value: q.raw, parts: [{ raw: q.raw, kind: 'breakpoint', metric: q.side === 'max' ? q.px + (Number.isInteger(q.px) ? 1 : 0.02) : q.px }] }));
  },
  unverified: 'Behavior between breakpoints with real content, 400% zoom (WCAG 1.4.10), container queries, and grids nested within components.',
  leads: { tokens: 'Breakpoints and each range’s grid drawn at minimum width, with columns, gutters, and margins in proportion.' },
};

const icons = {
  label: 'Icons', baseUnit: 4,
  kinds: { 'icon-size': 'Sizes', 'icon-stroke': 'Strokes', 'icon-target': 'Touch targets', icon: 'Library' },
  kind: (t) => (t.type === 'icon' ? 'icon' : t.type === 'dimension' ? ({ stroke: 'icon-stroke', target: 'icon-target' }[t.role] ?? 'icon-size') : null),
  describe(kind, raw, ctx) {
    if (kind !== 'icon') return dimension(raw, ctx);
    if (!raw || typeof raw !== 'object' || !raw.name) throw new InputError(`Icon requires name: ${JSON.stringify(raw)}`);
    return { value: raw.name, metric: null, css: '', data: { set: raw.set ?? null, style: raw.style ?? null, name: raw.name }, detail: [raw.set, raw.style].filter(Boolean).join(' · ') };
  },
  scaleKinds: ['icon-size', 'icon-stroke', 'icon-target'], gridKinds: ['icon-size'],
  defaults: { targetMin: 24, targetComfort: 44, sizeMin: 12 },
  rules: { 'target-min': 'Increase touch targets below 24 px', 'target-comfort': 'Review touch targets below 44 px', 'icon-small': 'Review very small icons', 'icon-label': 'Give standalone icons accessible names', 'icon-style': 'Unify library style', 'icon-duplicate': 'Review duplicate icons' },
  checks({ inventory, add, ctx, input, nearest }) {
    const lib = input.iconLibrary ?? {};
    const byGlyph = new Map();
    for (const t of inventory) for (const [mode, v] of Object.entries(t.values)) {
      if (t.kind === 'icon-target' && v.metric < ctx.rules.targetMin) add({ token: t.name, mode, rule: 'target-min', level: 'fail', message: `Touch target of ${n(v.metric)} px. WCAG 2.5.8 requires at least 24 × 24 px for pointer targets.`, suggestion: nearest('icon-target', { metric: ctx.rules.targetMin }, mode, { min: ctx.rules.targetMin }) });
      else if (t.kind === 'icon-target' && v.metric < ctx.rules.targetComfort) add({ token: t.name, mode, rule: 'target-comfort', level: 'warn', message: `Touch target of ${n(v.metric)} px. It meets the minimum but is below the iOS 44 pt and Android 48 dp recommendations for frequent touch.` });
      if (t.kind === 'icon-size' && v.metric < ctx.rules.sizeMin && v.path.length === 1) add({ token: t.name, mode, rule: 'icon-small', level: 'warn', message: `Icon of ${n(v.metric)} px. Below ${ctx.rules.sizeMin} px the glyph loses detail and becomes indistinct.` });
    }
    for (const t of inventory) {
      if (t.kind !== 'icon') continue;
      const v = Object.values(t.values)[0].data;
      if (t.raw.standalone && !t.raw.label) add({ token: t.name, mode: null, rule: 'icon-label', level: 'fail', message: 'Used without adjacent text or a label. Screen readers announce only "button" or nothing; specify the accessible name in label.' });
      if ((lib.set && v.set && v.set !== lib.set) || (lib.style && v.style && v.style !== lib.style)) add({ token: t.name, mode: null, rule: 'icon-style', level: 'warn', message: `Comes from ${[v.set, v.style].filter(Boolean).join(' · ')}, while the library is ${[lib.set, lib.style].filter(Boolean).join(' · ')}. Different stroke weights stand out side by side.` });
      const key = `${v.set}|${v.name}`;
      if (byGlyph.has(key)) add({ token: t.name, mode: null, rule: 'icon-duplicate', level: 'warn', message: `Same glyph as ${byGlyph.get(key)}. Confirm these are distinct roles or combine them.` });
      else byGlyph.set(key, t.name);
    }
  },
  // Ícones da biblioteca são contados pelo nome nos arquivos, inclusive markup.
  count(t, sources) {
    if (t.kind !== 'icon') return null;
    const name = Object.values(t.values)[0].data.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![\\w-])${name}(?![\\w-])`, 'g');
    return sources.flatMap((s) => [...s.text.matchAll(re)].map((m) => s.where(m.index)));
  },
  looseDecl(prop, value, selector, ctx) {
    if (!/icon/i.test(selector)) return [];
    if (/^(width|height|inline-size|block-size|font-size)$/.test(prop)) return lengths(value, ctx, 'icon-size');
    if (prop === 'stroke-width') return [{ raw: value, kind: 'icon-stroke', metric: Number(value) }].filter((p) => Number.isFinite(p.metric) && p.metric > 0);
    return [];
  },
  looseSource(text, ctx, file) {
    if (/\.css$/i.test(file)) return [];
    const out = [];
    for (const m of text.matchAll(/<(\w*Icon\w*)[^>]*?\b(size|strokeWidth|stroke-width)=\{?["']?([\d.]+)["']?\}?/g)) {
      const kind = m[2] === 'size' ? 'icon-size' : 'icon-stroke';
      out.push({ index: m.index, selector: `<${m[1]}>`, prop: m[2], value: m[3], parts: [{ raw: m[3], kind, metric: Number(m[3]) }] });
    }
    return out;
  },
  unverified: 'Optical alignment with text, accessible names in rendered code, icons outside the library (pasted SVG), and each set’s license.',
  leads: { tokens: 'Sizes, stroke, and touch target illustrated with the search icon. The library shows each glyph by its code name.' },
};

const motion = {
  label: 'Motion', baseUnit: null,
  kinds: { duration: 'Durations', easing: 'Easing curves' },
  kind: (t) => (t.type === 'duration' ? 'duration' : t.type === 'cubicBezier' ? 'easing' : null),
  describe(kind, raw, ctx) {
    if (kind === 'duration') { const ms = parseDuration(raw); return { value: formatDuration(ms), metric: ms, css: formatDuration(ms), detail: '' }; }
    const p = parseCubic(raw);
    const half = progressAtHalf(p);
    return { value: formatCubic(p), metric: null, css: formatCubic(p), data: p, detail: half < 0.45 ? 'starts slowly' : half > 0.55 ? 'starts quickly and settles' : 'constant pace' };
  },
  distance: (kind, a, b) => cubicDistance(a, b),
  scaleKinds: ['duration'], gridKinds: [],
  defaults: { maxUi: 500, maxAny: 1000, minVisible: 50 },
  rules: { 'easing-invalid': 'Fix invalid easing curves', 'easing-enter': 'Change entry easing', 'easing-linear': 'Review linear UI easing', 'duration-long': 'Shorten UI durations', 'duration-excessive': 'Shorten durations above 1 s', 'duration-short': 'Review imperceptible durations', 'exit-longer': 'Make exit shorter than entry', 'reduced-motion': 'Respect reduced-motion preferences' },
  checks({ inventory, add, ctx }) {
    const ambient = (t) => t.role === 'ambient' || t.role === 'page';
    for (const t of inventory) for (const [mode, v] of Object.entries(t.values)) {
      if (t.kind === 'duration' && t.layer === 'primitive') continue;
      if (t.kind === 'duration') {
        if (v.metric > ctx.rules.maxAny && !ambient(t)) add({ token: t.name, mode, rule: 'duration-excessive', level: 'fail', message: `${v.value} for an interaction. Beyond 1 s, users wait for the interface to finish before acting.` });
        else if (v.metric > ctx.rules.maxUi && !ambient(t)) add({ token: t.name, mode, rule: 'duration-long', level: 'warn', message: `${v.value}. Interactions over ${ctx.rules.maxUi} ms feel slow when repeated; reserve them for page transitions.` });
        if (v.metric > 0 && v.metric < ctx.rules.minVisible) add({ token: t.name, mode, rule: 'duration-short', level: 'warn', message: `${v.value} is too fast to perceive. Use 0 or move to a visible step.` });
      } else {
        const p = v.data;
        if ((p[0] < 0 || p[0] > 1 || p[2] < 0 || p[2] > 1) && v.path.length === 1) add({ token: t.name, mode, rule: 'easing-invalid', level: 'fail', message: `X control points outside 0 to 1 (${v.value}). The browser discards the curve and the transition becomes instantaneous.` });
        else if (t.role === 'enter' && progressAtHalf(p) < 0.45) add({ token: t.name, mode, rule: 'easing-enter', level: 'warn', message: 'A slowly starting entry feels delayed. Incoming elements call for deceleration (ease-out).' });
        if ((t.role === 'enter' || t.role === 'exit') && cubicDistance(p, [0, 0, 1, 1]) < 0.05) add({ token: t.name, mode, rule: 'easing-linear', level: 'warn', message: 'Linear easing on UI entry or exit feels mechanical. Linear is appropriate for progress and continuous rotation.' });
      }
    }
    const durations = inventory.filter((t) => t.kind === 'duration');
    for (const exit of durations.filter((t) => t.role === 'exit')) {
      const prefix = exit.name.split('.').slice(0, -1).join('.');
      const enter = durations.find((t) => t.role === 'enter' && t.name.split('.').slice(0, -1).join('.') === prefix);
      if (!enter) continue;
      for (const mode of Object.keys(exit.values)) if (exit.values[mode].metric > enter.values[mode].metric) add({ token: exit.name, mode, rule: 'exit-longer', level: 'warn', message: `Exit of ${exit.values[mode].value} is longer than entry of ${enter.values[mode].value}. Outgoing elements should free the screen sooner.` });
    }
  },
  looseDecl(prop, value, selector, ctx) {
    if (!/^(transition|animation)(-duration|-timing-function)?$/.test(prop) || value.includes('var(')) return [];
    const out = [];
    for (const item of splitTop(value, ',')) {
      let firstTime = true;
      for (const raw of splitTop(item, ' ')) {
        const word = raw.toLowerCase();
        if (/^[\d.]+m?s$/.test(word) && !prop.endsWith('timing-function')) { if (firstTime) { const ms = parseDuration(word); if (ms > 0) out.push({ raw, kind: 'duration', metric: ms }); } firstTime = false; }
        else if (isEasingWord(word) && !prop.endsWith('-duration')) { try { out.push({ raw, kind: 'easing', metric: null, data: parseCubic(word) }); } catch {} }
      }
    }
    return out;
  },
  consumer(sources, { ctx }) {
    const css = sources.filter((s) => /\.(css|scss|less)$/i.test(s.file));
    const moving = css.flatMap((s) => [...s.text.matchAll(/(?:^|[;{\s])(transition|animation)(?:-[a-z-]+)?\s*:\s*(?!none\b)[^;}]+/g)].map((m) => s.where(m.index)));
    if (!moving.length) return [];
    const guarded = css.some((s) => /prefers-reduced-motion/.test(s.text));
    return [{ rule: 'reduced-motion', level: 'fail', passed: guarded, at: moving[0], message: guarded ? 'The supplied files contain a prefers-reduced-motion query.' : `${moving.length} motion declarations and no prefers-reduced-motion query in the supplied files. Users requesting reduced motion receive the same experience (WCAG 2.3.3).` }];
  },
  unverified: 'Rendered motion frame by frame, choreography between elements, JavaScript springs and animations, and whether reduced motion keeps state changes visible.',
  leads: { tokens: 'Durations on the same 1 s ruler and easing curves drawn over time. Hover to see each in motion.' },
};

export const FOUNDATIONS = { border, radius, spacing, shadow, grid, icons, motion };
