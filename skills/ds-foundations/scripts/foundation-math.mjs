// Medidas compartilhadas pelos relatórios de fundações. Sem dependências.
export class InputError extends Error {}
export const CSS_WIDE = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer', 'none', 'auto', 'normal']);
const round = (n, d = 3) => +n.toFixed(d);

// Aceita 8, "8px", "0.5rem" ou o objeto DTCG { value, unit }. Números sem unidade valem px.
export function parseDimension(input) {
  if (typeof input === 'number' && Number.isFinite(input)) return { value: input, unit: 'px' };
  if (input && typeof input === 'object' && Number.isFinite(input.value) && typeof input.unit === 'string') return { value: input.value, unit: input.unit.toLowerCase() };
  if (typeof input === 'string') {
    const m = input.trim().match(/^(-?(?:\d+\.?\d*|\.\d+))(px|rem|em|%)?$/i);
    if (m) return { value: Number(m[1]), unit: (m[2] ?? 'px').toLowerCase() };
  }
  throw new InputError(`Unsupported dimension: ${JSON.stringify(input)}`);
}
export const formatDimension = ({ value, unit }) => `${round(value, 4)}${unit}`;
// em e % dependem do elemento; nesses casos devolve null.
export function dimensionPx(input, base = 16) {
  const d = parseDimension(input);
  if (d.unit === 'px') return d.value;
  if (d.unit === 'rem') return d.value * base;
  return d.value === 0 ? 0 : null;
}

export function parseDuration(input) {
  if (typeof input === 'number' && Number.isFinite(input)) return input;
  if (input && typeof input === 'object' && Number.isFinite(input.value)) return input.unit === 's' ? input.value * 1000 : input.value;
  if (typeof input === 'string') {
    const m = input.trim().match(/^((?:\d+\.?\d*|\.\d+))(ms|s)$/i);
    if (m) return m[2].toLowerCase() === 's' ? Number(m[1]) * 1000 : Number(m[1]);
  }
  throw new InputError(`Unsupported duration: ${JSON.stringify(input)}`);
}
export const formatDuration = (ms) => `${round(ms, 1)}ms`;

const KEYWORD_EASING = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
export function parseCubic(input) {
  let p = null;
  if (Array.isArray(input)) p = input.map(Number);
  else if (typeof input === 'string') {
    const k = input.trim().toLowerCase();
    if (KEYWORD_EASING[k]) p = KEYWORD_EASING[k];
    else { const m = k.match(/^cubic-bezier\(([^)]*)\)$/); if (m) p = m[1].split(',').map(Number); }
  }
  if (!p || p.length !== 4 || p.some((n) => !Number.isFinite(n))) throw new InputError(`Unsupported easing: ${JSON.stringify(input)}`);
  return p;
}
export const formatCubic = (p) => `cubic-bezier(${p.map((n) => round(n)).join(', ')})`;
export const isEasingWord = (s) => Object.hasOwn(KEYWORD_EASING, s) || /^cubic-bezier\(/.test(s);

// Ponto da curva para t de 0 a 1.
const bez = (a, b, t) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3;
export function cubicPoints(p, steps = 32) {
  return Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps; return [bez(p[0], p[2], t), bez(p[1], p[3], t)]; });
}
// Progresso da animação num instante x (0 a 1 do tempo). Vale para curvas com x entre 0 e 1.
export function progressAt(p, x) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const t = (lo + hi) / 2; if (bez(p[0], p[2], t) < x) lo = t; else hi = t; }
  return bez(p[1], p[3], (lo + hi) / 2);
}
// No meio do tempo: abaixo de 0,45 a curva começa devagar; acima de 0,55 começa rápido.
export const progressAtHalf = (p) => progressAt(p, 0.5);
// Diferença média de progresso entre duas curvas, amostrada ao longo do tempo.
export function cubicDistance(a, b) {
  const valid = (p) => p[0] >= 0 && p[0] <= 1 && p[2] >= 0 && p[2] <= 1;
  if (!valid(a) || !valid(b)) return Math.hypot(...a.map((n, i) => n - b[i]));
  const xs = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  return xs.reduce((sum, x) => sum + Math.abs(progressAt(a, x) - progressAt(b, x)), 0) / xs.length;
}

// Alfa de uma cor CSS. Devolve null quando a cor não pode ser lida sem o navegador.
export function colorAlpha(color) {
  const c = String(color).trim().toLowerCase();
  if (c === 'transparent') return 0;
  let m = c.match(/^#([0-9a-f]{3,8})$/);
  if (m) { const h = m[1]; if (h.length === 4) return parseInt(h[3] + h[3], 16) / 255; if (h.length === 8) return parseInt(h.slice(6), 16) / 255; return 1; }
  m = c.match(/^(?:rgba?|hsla?|oklch|oklab|lch|lab|color)\((.*)\)$/);
  if (!m) return /^[a-z]+$/.test(c) ? 1 : null;
  const slash = m[1].split('/');
  if (slash.length === 2) { const a = slash[1].trim(); return a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a); }
  const parts = m[1].split(',').map((s) => s.trim());
  return parts.length === 4 ? parseFloat(parts[3]) : 1;
}

// Separa por vírgula ou espaço fora de parênteses.
export function splitTop(value, sep) {
  const out = []; let depth = 0, cur = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (depth === 0 && (sep === ',' ? ch === ',' : /\s/.test(ch))) { if (cur.trim()) out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// Sombra DTCG (objeto ou lista) ou texto CSS. Cada camada vira { x, y, blur, spread, color, inset } em px.
export function parseShadow(input, base = 16) {
  const layers = typeof input === 'string' ? splitTop(input, ',').map((s) => cssLayer(s, base)) : (Array.isArray(input) ? input : [input]).map((l) => dtcgLayer(l, base));
  if (!layers.length) throw new InputError('Shadow without layers.');
  return layers;
}
function px(v, base) { const n = dimensionPx(v, base); if (n == null) throw new InputError(`Use px or rem in the shadow: ${JSON.stringify(v)}`); return n; }
function dtcgLayer(l, base) {
  if (!l || typeof l !== 'object' || l.color == null) throw new InputError(`Incomplete shadow layer: ${JSON.stringify(l)}`);
  const layer = { x: px(l.offsetX ?? 0, base), y: px(l.offsetY ?? 0, base), blur: px(l.blur ?? 0, base), spread: px(l.spread ?? 0, base), color: String(l.color), inset: !!l.inset };
  if (layer.blur < 0) throw new InputError('Negative blur does not exist in CSS.');
  return layer;
}
function cssLayer(text, base) {
  const parts = splitTop(text, ' ');
  const inset = parts.includes('inset');
  const lengths = [], color = [];
  for (const p of parts) { if (p === 'inset') continue; const n = (() => { try { return dimensionPx(p, base); } catch { return undefined; } })(); if (n != null) lengths.push(n); else color.push(p); }
  if (lengths.length < 2) throw new InputError(`CSS shadow without offset: ${text}`);
  const [x, y, blur = 0, spread = 0] = lengths;
  if (blur < 0) throw new InputError('Negative blur does not exist in CSS.');
  return { x, y, blur, spread, color: color.join(' ') || 'currentcolor', inset };
}
export const shadowCss = (layers) => layers.map((l) => `${l.inset ? 'inset ' : ''}${round(l.x)}px ${round(l.y)}px ${round(l.blur)}px ${round(l.spread)}px ${l.color}`).join(', ');
// Elevação percebida: quanto a sombra externa desce somada ao alcance do desfoque.
export const shadowElevation = (layers) => Math.max(0, ...layers.filter((l) => !l.inset).map((l) => l.y + l.blur / 2 + l.spread));
