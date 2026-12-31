// Medidas e regras de legibilidade compartilhadas pelos auxiliares de tipografia. Sem dependências.
export const CSS_WIDE = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);
const WEIGHT_NAMES = {
  thin: 100, hairline: 100, 'extra-light': 200, 'ultra-light': 200, light: 300, normal: 400, regular: 400, book: 400,
  medium: 500, 'semi-bold': 600, 'demi-bold': 600, bold: 700, 'extra-bold': 800, 'ultra-bold': 800,
  black: 900, heavy: 900, 'extra-black': 950, 'ultra-black': 950,
};

export class InputError extends Error {}

// Aceita 16, "1rem", "16px", "-0.02em", "150%" ou o objeto DTCG { value, unit }.
export function parseLength(input) {
  if (typeof input === 'number' && Number.isFinite(input)) return { value: input, unit: '' };
  if (input && typeof input === 'object' && Number.isFinite(input.value) && typeof input.unit === 'string') return { value: input.value, unit: input.unit.toLowerCase() };
  if (typeof input === 'string') {
    const m = input.trim().match(/^([+-]?(?:\d+\.?\d*|\.\d+))(px|rem|em|%)?$/i);
    if (m) return { value: Number(m[1]), unit: (m[2] ?? '').toLowerCase() };
  }
  throw new InputError(`Unsupported measurement: ${JSON.stringify(input)}`);
}

export const formatLength = ({ value, unit }) => `${+value.toFixed(4)}${unit}`;

// Converte para px. em e % dependem do tamanho da fonte do elemento; sem ele, devolve null.
export function toPx({ value, unit }, base = 16, fontPx = null) {
  if (unit === 'px') return value;
  if (unit === 'rem') return value * base;
  if (unit === 'em' && fontPx != null) return value * fontPx;
  if (unit === '%' && fontPx != null) return (value / 100) * fontPx;
  if (unit === '' && value === 0) return 0;
  return null;
}

export function parseWeight(input) {
  if (typeof input === 'number' && input >= 1 && input <= 1000) return input;
  if (typeof input === 'string') {
    const key = input.trim().toLowerCase();
    if (/^\d+$/.test(key)) return parseWeight(Number(key));
    if (Object.hasOwn(WEIGHT_NAMES, key)) return WEIGHT_NAMES[key];
  }
  throw new InputError(`Unsupported weight: ${JSON.stringify(input)}`);
}

export function parseFamily(input) {
  if (Array.isArray(input) && input.length && input.every((x) => typeof x === 'string' && x.trim())) return input.map((x) => x.trim());
  if (typeof input === 'string' && input.trim()) return input.match(/"[^"]*"|'[^']*'|[^,]+/g).map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  throw new InputError(`Unsupported family: ${JSON.stringify(input)}`);
}

// Entrelinha como múltiplo do tamanho. Também mede valores com unidade para poder reprová-los.
export function lineHeightRatio(len, sizePx, base = 16) {
  if (len.unit === '' || len.unit === 'em') return len.value;
  if (len.unit === '%') return len.value / 100;
  const px = toPx(len, base);
  return px == null || !sizePx ? null : px / sizePx;
}

export function trackingEm(len, sizePx, base = 16) {
  if (len.unit === 'em') return len.value;
  if (len.value === 0) return 0;
  if (len.unit === '%') return len.value / 100;
  const px = toPx(len, base);
  return px == null || !sizePx ? null : px / sizePx;
}

const WRAPPING_ROLES = new Set(['body', 'caption']);
const fmt = (n, d = 2) => (+n.toFixed(d)).toLocaleString('en');

// Recebe os campos brutos de um estilo e devolve métricas e achados.
// level "fail" = regra objetiva; "warn" = heurística a confirmar com o contexto do projeto.
// fix descreve o intervalo aceitável no mesmo eixo da métrica, para buscar o degrau mais próximo que passa.
export function readability(style, { base = 16, web = true } = {}) {
  const size = parseLength(style.fontSize);
  const sizePx = toPx(size, base);
  if (sizePx == null || sizePx <= 0) throw new InputError('Style size must be absolute (px or rem) and positive.');
  const weight = style.fontWeight == null ? null : parseWeight(style.fontWeight);
  const lh = style.lineHeight == null ? null : parseLength(style.lineHeight);
  const ls = style.letterSpacing == null ? null : parseLength(style.letterSpacing);
  const lhRatio = lh ? lineHeightRatio(lh, sizePx, base) : null;
  const trackEm = ls ? trackingEm(ls, sizePx, base) : null;
  const role = style.role ?? 'other';
  const wraps = style.wraps ?? WRAPPING_ROLES.has(role);
  const faces = style.faces ?? null;
  const findings = [];
  const add = (rule, level, field, message, fix = null) => findings.push({ rule, level, field, message, fix });

  if (web && size.unit === 'px') add('size-px', 'warn', 'fontSize', 'Text in px ignores the browser’s chosen font size. Prefer rem.', { field: 'fontSize' });
  if (sizePx < 12) add('size-floor', 'warn', 'fontSize', `${fmt(sizePx)} px is below the usual 12 px floor. Document the reason or increase the step.`, { field: 'fontSize', min: 12 });
  if (role === 'body' && sizePx < 16) add('body-size', 'warn', 'fontSize', `Body text is ${fmt(sizePx)} px. Start at 16 px; document the reason for deviating.`, { field: 'fontSize', min: 16 });
  if (web && role === 'input' && sizePx < 16) add('input-size', 'fail', 'fontSize', `Input at ${fmt(sizePx)} px: Safari on iOS zooms the page when fields below 16 px receive focus.`, { field: 'fontSize', min: 16 });
  if (weight != null && sizePx < 18 && weight < 400) add('weight-small', 'fail', 'fontWeight', `Weight ${weight} at ${fmt(sizePx)} px. Below 18 px, use weight 400 or higher.`, { field: 'fontWeight', min: 400 });
  if (weight != null && faces && !facesInclude(faces, weight)) add('face-missing', 'fail', 'fontWeight', `The family does not load weight ${weight}; the browser will synthesize or substitute a face.`, { field: 'fontWeight' });
  if (lh && lh.unit !== '') add('line-height-unit', 'fail', 'lineHeight', `Line height ${formatLength(lh)} does not follow the inherited size. Use a unitless number${lhRatio ? ` (here, ${fmt(lhRatio, 3)})` : ''}.`, { field: 'lineHeight', min: wraps ? 1.4 : -Infinity });
  if (lhRatio != null && wraps && lhRatio < 1.4) add('line-height-wrap', 'fail', 'lineHeight', `Line height ${fmt(lhRatio, 3)} in wrapping text. Text with three or more lines needs 1.4 or higher.`, { field: 'lineHeight', min: 1.4 });
  else if (lhRatio != null) {
    const range = { display: [1, 1.25], heading: [1.1, 1.4], body: [1.4, 1.75] }[role];
    if (range && (lhRatio < range[0] - 1e-9 || lhRatio > range[1] + 1e-9)) add('line-height-role', 'warn', 'lineHeight', `Line height ${fmt(lhRatio, 3)} is outside the usual range for ${role} (${fmt(range[0])}–${fmt(range[1])}).`, { field: 'lineHeight', min: range[0], max: range[1] });
  }
  if (ls && ls.value !== 0 && (ls.unit === 'px' || ls.unit === 'rem')) add('tracking-unit', 'warn', 'letterSpacing', `Letter spacing in ${ls.unit} does not scale with size. It equals ${fmt(trackEm, 3)} em in this style.`);
  if (trackEm != null && sizePx >= 24 && trackEm > 0.001) add('tracking-large', 'warn', 'letterSpacing', `Text at ${fmt(sizePx)} px has positive letter spacing. Large headings typically use −0.01 to −0.02 em.`, { field: 'letterSpacing', min: -0.02, max: 0 });
  if (trackEm != null && style.uppercase && sizePx <= 14 && trackEm < 0.04) add('tracking-caps', 'warn', 'letterSpacing', `Uppercase at ${fmt(sizePx)} px with ${fmt(trackEm, 3)} em. Small uppercase labels need around 0.05 em.`, { field: 'letterSpacing', min: 0.04, max: 0.1 });
  if (trackEm != null && role === 'body' && Math.abs(trackEm) > 0.005) add('tracking-body', 'warn', 'letterSpacing', `Body text has ${fmt(trackEm, 3)} em letter spacing. The long-reading default is 0.`, { field: 'letterSpacing', min: 0, max: 0 });

  return { metrics: { sizePx, size: formatLength(size), weight, lineHeight: lh && formatLength(lh), lhRatio, letterSpacing: ls && formatLength(ls), trackEm, role, wraps }, findings };
}

export function facesInclude(faces, weight) {
  if (Array.isArray(faces)) return faces.includes(weight);
  if (faces && Number.isFinite(faces.min) && Number.isFinite(faces.max)) return weight >= faces.min && weight <= faces.max;
  return true;
}
