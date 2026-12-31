// Analisa um inventário de tipografia e gera o relatório HTML e o JSON de resultados.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseLength, toPx, parseWeight, parseFamily, lineHeightRatio, trackingEm, readability, facesInclude, formatLength, CSS_WIDE, InputError } from './type-math.mjs';
import { render } from './report-view.mjs';

const FIELDS = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing'];
const CSS_SUFFIX = { 'font-family': 'fontFamily', 'font-size': 'fontSize', 'font-weight': 'fontWeight', 'line-height': 'lineHeight', 'letter-spacing': 'letterSpacing' };
const TYPO_PROPS = new Set([...Object.keys(CSS_SUFFIX), 'font']);

export function analyze(input, dir) {
  const { tokens, modes } = input;
  const base = input.base ?? 16;
  const entries = Object.entries(tokens ?? {});
  if (!modes?.length || !entries.length || !input.scope) throw new InputError('Supply scope, modes, and tokens.');
  const styles = entries.filter(([, t]) => t.type === 'typography');
  const primitives = entries.filter(([, t]) => t.type !== 'typography');

  function chain(key, mode, seen = []) {
    if (seen.includes(key)) throw new InputError('Cycle: ' + [...seen, key].join(' → '));
    const t = Object.hasOwn(tokens, key) ? tokens[key] : null;
    const v = t?.values?.[mode] ?? t?.values?.['*'];
    if (v == null) throw new InputError(`No value: ${key} (${mode})`);
    if (typeof v === 'string' && v.startsWith('@')) return chain(v.slice(1), mode, [...seen, key]);
    return { value: v, path: [...seen, key], token: t };
  }
  function field(raw, mode, owner) {
    if (typeof raw === 'string' && raw.startsWith('@')) return chain(raw.slice(1), mode, [owner]);
    return { value: raw, path: [owner], token: null };
  }

  // Métrica de uma primitiva no contexto de um estilo, para comparar candidatos no mesmo eixo.
  function metric(type, value, sizePx) {
    if (type === 'fontSize') return toPx(parseLength(value), base);
    if (type === 'fontWeight') return parseWeight(value);
    if (type === 'lineHeight') return lineHeightRatio(parseLength(value), sizePx, base);
    if (type === 'letterSpacing') return trackingEm(parseLength(value), sizePx, base);
    return null;
  }
  function nearest(type, current, mode, { min = -Infinity, max = Infinity, faces = null, sizePx = null } = {}) {
    let best = null;
    for (const [name, t] of primitives) {
      if (t.type !== type || t.deprecated) continue;
      const { value } = chain(name, mode);
      const m = metric(type, value, sizePx);
      if (m == null || m < min - 1e-9 || m > max + 1e-9) continue;
      if (type === 'fontWeight' && faces && !facesInclude(faces, m)) continue;
      const delta = Math.abs(m - current);
      if (!best || delta < best.delta - 1e-9) best = { name, value: typeof value === 'object' ? formatLength(parseLength(value)) : String(value), metric: m, delta };
    }
    return best;
  }

  const resolvedStyles = new Map();
  const dependents = new Map(entries.map(([k]) => [k, new Set()]));
  const findings = [];
  for (const [name, t] of styles) {
    const perMode = {};
    for (const mode of modes) {
      const { value: obj, path } = chain(name, mode);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new InputError(`Style without fields: ${name}`);
      const fields = {}, paths = {};
      for (const f of FIELDS) {
        if (obj[f] == null) continue;
        const r = field(obj[f], mode, path.at(-1));
        fields[f] = r.value; paths[f] = [...path.slice(0, -1), ...r.path];
        for (const dep of r.path.slice(1)) dependents.get(dep)?.add(name);
      }
      if (fields.fontSize == null) throw new InputError(`Style without size: ${name} (${mode})`);
      const familyToken = paths.fontFamily && paths.fontFamily.length > 1 ? tokens[paths.fontFamily.at(-1)] : null;
      const family = fields.fontFamily != null ? parseFamily(fields.fontFamily) : null;
      const { metrics, findings: rules } = readability({ ...fields, role: t.role, wraps: t.wraps, uppercase: t.uppercase, faces: familyToken?.faces ?? null }, { base, web: input.platform !== 'native' });
      perMode[mode] = { ...metrics, family, paths, missingFields: FIELDS.filter((f) => obj[f] == null) };
      for (const r of rules) {
        let suggestion = null;
        if (r.fix) {
          const current = { fontSize: metrics.sizePx, fontWeight: metrics.weight, lineHeight: metrics.lhRatio, letterSpacing: metrics.trackEm }[r.fix.field];
          if (current != null) suggestion = nearest(r.fix.field, current, mode, { ...r.fix, faces: familyToken?.faces ?? null, sizePx: metrics.sizePx });
        }
        findings.push({ style: name, mode, rule: r.rule, level: r.level, field: r.field, message: r.message, suggestion });
      }
    }
    resolvedStyles.set(name, perMode);
  }

  // Hierarquia: títulos descem com o nível em cada modo e não ficam menores que o corpo.
  const hierarchy = modes.map((mode) => {
    const headings = styles.filter(([, t]) => t.role === 'heading' && Number.isInteger(t.level) && !t.deprecated)
      .map(([name, t]) => ({ name, level: t.level, ...pick(resolvedStyles.get(name)[mode]) })).sort((a, b) => a.level - b.level);
    const bodies = styles.filter(([, t]) => t.role === 'body' && !t.deprecated).map(([name]) => resolvedStyles.get(name)[mode].sizePx);
    const bodyPx = bodies.length ? Math.max(...bodies) : null;
    headings.forEach((h, i) => {
      const prev = headings[i - 1];
      if (prev && h.sizePx > prev.sizePx) findings.push({ style: h.name, mode, rule: 'heading-order', level: 'fail', field: 'fontSize', message: `Level ${h.level} (${h.sizePx} px) is larger than level ${prev.level} (${prev.sizePx} px).`, suggestion: nearest('fontSize', h.sizePx, mode, { max: prev.sizePx - 0.01 }) });
      else if (prev && h.sizePx === prev.sizePx && h.weight === prev.weight && h.trackEm === prev.trackEm) findings.push({ style: h.name, mode, rule: 'heading-indistinct', level: 'warn', field: 'fontSize', message: `Level ${h.level} matches level ${prev.level} in size, weight, and spacing.`, suggestion: null });
      if (bodyPx && h.sizePx < bodyPx && !tokens[h.name].overline) findings.push({ style: h.name, mode, rule: 'heading-below-body', level: 'warn', field: 'fontSize', message: `Heading at ${h.sizePx} px is smaller than body text (${bodyPx} px).`, suggestion: null });
    });
    return { mode, headings, bodyPx };
  });

  // Escala de tamanhos na ordem do inventário.
  const scale = primitives.filter(([, t]) => t.type === 'fontSize').map(([name]) => ({ name, px: toPx(parseLength(chain(name, modes[0]).value), base), value: formatLength(parseLength(chain(name, modes[0]).value)) }));
  scale.forEach((s, i) => { if (i) s.ratio = s.px / scale[i - 1].px; });
  const scaleIssues = scale.filter((s) => s.ratio != null && s.ratio <= 1).map((s) => ({ name: s.name, kind: s.ratio === 1 ? 'duplicate' : 'inversion' }));

  // Consumo: referências var() por regra CSS e valores tipográficos soltos.
  const exact = new Map(), prefixes = [];
  for (const [name, t] of entries) {
    if (!t.css) continue;
    if (t.type === 'typography') prefixes.push([t.css, name]); else if (exact.has(t.css)) throw new InputError('Duplicate CSS: ' + t.css); else exact.set(t.css, name);
  }
  prefixes.sort((a, b) => b[0].length - a[0].length);
  const owner = (prop) => {
    if (exact.has(prop)) return exact.get(prop);
    for (const [p, name] of prefixes) if (prop === p || (prop.startsWith(p + '-') && Object.hasOwn(CSS_SUFFIX, prop.slice(p.length + 1)))) return name;
    return null;
  };
  const usage = new Map(entries.map(([k]) => [k, []]));
  const hardcodes = [];
  const files = input.files ?? [];
  for (const file of new Set(files)) {
    const source = readFileSync(resolve(dir, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' '));
    const where = (i) => { const before = source.slice(0, i); return `${file}:${before.split('\n').length}:${i - before.lastIndexOf('\n')}`; };
    for (const block of source.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      const selector = block[1].trim().replace(/\s+/g, ' ');
      const bodyAt = block.index + block[1].length + 1;
      const seen = new Set();
      const loose = [];
      let offset = 0;
      for (const decl of block[2].split(';')) {
        const at = bodyAt + offset; offset += decl.length + 1;
        const colon = decl.indexOf(':');
        if (colon < 0) continue;
        const prop = decl.slice(0, colon).trim().toLowerCase();
        const value = decl.slice(colon + 1).trim();
        const lead = at + decl.length - decl.trimStart().length;
        for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
          const name = owner(m[1]);
          if (name && !seen.has(name)) { seen.add(name); usage.get(name).push(where(at + colon + 1 + decl.slice(colon + 1).indexOf(m[0]))); }
        }
        if (TYPO_PROPS.has(prop) && !value.includes('var(') && !CSS_WIDE.has(value.toLowerCase())) loose.push({ prop, value, at: where(lead) });
      }
      if (loose.length) hardcodes.push(looseRule(selector, loose));
    }
  }

  function looseRule(selector, decls) {
    const parts = {};
    for (const d of decls) {
      if (d.prop === 'font') Object.assign(parts, parseFontShorthand(d.value) ?? {});
      else parts[CSS_SUFFIX[d.prop]] = d.value;
    }
    let sizePx = null;
    try { if (parts.fontSize) sizePx = toPx(parseLength(parts.fontSize), base); } catch {}
    const suggestions = [];
    const mode = modes[0];
    const tryNearest = (f, current) => { const n = current == null ? null : nearest(f, current, mode, { sizePx }); if (n) suggestions.push({ field: f, from: parts[f], to: n.name, value: n.value }); };
    try { if (parts.fontSize) tryNearest('fontSize', sizePx); } catch {}
    try { if (parts.fontWeight) tryNearest('fontWeight', parseWeight(parts.fontWeight)); } catch {}
    try { if (parts.lineHeight) tryNearest('lineHeight', lineHeightRatio(parseLength(parts.lineHeight), sizePx, base)); } catch {}
    try { if (parts.letterSpacing) tryNearest('letterSpacing', trackingEm(parseLength(parts.letterSpacing), sizePx, base)); } catch {}
    if (parts.fontFamily) {
      const first = parseFamily(parts.fontFamily)[0].toLowerCase();
      const match = primitives.find(([n, t]) => t.type === 'fontFamily' && parseFamily(chain(n, mode).value)[0].toLowerCase() === first);
      if (match) suggestions.push({ field: 'fontFamily', from: parts.fontFamily, to: match[0], value: parseFamily(chain(match[0], mode).value).join(', ') });
    }
    // Estilo mais próximo: só quando o tamanho é absoluto e a diferença fica em até 15%.
    let style = null;
    if (sizePx) {
      const weight = parts.fontWeight ? safe(() => parseWeight(parts.fontWeight)) : null;
      for (const [name, perMode] of resolvedStyles) {
        if (tokens[name].deprecated) continue;
        for (const m of modes) {
          const s = perMode[m];
          const score = Math.abs(s.sizePx - sizePx) / sizePx + (weight && s.weight ? Math.abs(s.weight - weight) / 1000 : 0);
          if (!style || score < style.score - 1e-9) style = { name, mode: m, score, sizePx: s.sizePx, weight: s.weight };
        }
      }
      if (style && Math.abs(style.sizePx - sizePx) / sizePx > 0.15) style = { none: true, sizePx };
    }
    return { selector, at: decls[0].at, declarations: decls.map(({ prop, value, at }) => ({ prop, value, at })), suggestions, style };
  }

  const coverage = files.length > 0;
  const inventory = entries.map(([name, t]) => {
    const primitive = t.layer === 'primitive';
    const missing = ['purpose', 'example', 'source', ...(primitive ? [] : ['avoid'])].filter((k) => !t[k]?.trim?.());
    const values = Object.fromEntries(modes.map((m) => [m, t.type === 'typography' ? resolvedStyles.get(name)[m] : describe(t.type, chain(name, m))]));
    const drift = [];
    for (const [m, doc] of Object.entries(t.documentedValues ?? {})) {
      for (const mode of m === '*' ? modes : [m]) {
        if (t.type !== 'typography') { if (String(doc) !== String(values[mode].value)) drift.push({ mode, field: 'value', documented: String(doc), actual: values[mode].value }); continue; }
        const s = values[mode];
        for (const [f, v] of Object.entries(doc)) {
          const actual = { fontSize: s.sizePx, fontWeight: s.weight, lineHeight: s.lhRatio, letterSpacing: s.trackEm }[f];
          const documented = safe(() => ({ fontSize: () => toPx(parseLength(v), base), fontWeight: () => parseWeight(v), lineHeight: () => lineHeightRatio(parseLength(v), s.sizePx, base), letterSpacing: () => trackingEm(parseLength(v), s.sizePx, base) })[f]());
          if (documented == null || Math.abs(documented - actual) > 1e-6) drift.push({ mode, field: f, documented: String(v), actual: { fontSize: `${s.sizePx}px`, fontWeight: String(s.weight), lineHeight: s.lineHeight, letterSpacing: s.letterSpacing }[f] });
        }
      }
    }
    const refs = usage.get(name);
    return {
      name, layer: t.layer, type: t.type, role: t.role ?? null, level: t.level ?? null, uppercase: !!t.uppercase, css: t.css ?? null, sample: t.sample ?? null,
      purpose: t.purpose, example: t.example, source: t.source, avoid: t.avoid, deprecated: t.deprecated ?? null, faces: t.faces ?? null,
      values, missing, drift, dependents: [...dependents.get(name)], locations: refs,
      count: coverage && t.css ? refs.length : null, direct: primitive && coverage && refs.length > 0,
    };
  });
  return { title: input.title ?? 'System typography', scope: input.scope, base, modes, files, inventory, findings, hierarchy, scale, scaleIssues, hardcodes };
}

function describe(type, { value, path }) {
  if (type === 'fontFamily') return { value: parseFamily(value).join(', '), path };
  if (type === 'fontWeight') return { value: String(parseWeight(value)), path };
  if (typeof value === 'object') return { value: formatLength(parseLength(value)), path };
  return { value: String(value), path };
}
const pick = (s) => ({ sizePx: s.sizePx, weight: s.weight, trackEm: s.trackEm });
function safe(fn) { try { return fn(); } catch { return null; } }

// font: [style] [variant] [weight] [stretch] size[/line-height] family
export function parseFontShorthand(value) {
  const m = value.match(/^(.*?)(?:^|\s)([\d.]+(?:px|rem|em|%)|xx-small|x-small|small|medium|large|x-large|xx-large)(?:\s*\/\s*([\d.]+(?:px|rem|em|%)?|normal))?\s+(.+)$/i);
  if (!m) return null;
  const parts = { fontSize: m[2], fontFamily: m[4] };
  const weight = m[1].split(/\s+/).find((w) => /^(\d{3}|bold|bolder|lighter|normal)$/i.test(w) && !/^normal$/i.test(w));
  if (weight) parts.fontWeight = weight;
  if (m[3] && m[3].toLowerCase() !== 'normal') parts.lineHeight = m[3];
  return parts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [src, out] = process.argv.slice(2);
  if (!src || !out) { console.error('Usage: node type-report.mjs inventory.json report.html'); process.exit(2); }
  const input = JSON.parse(readFileSync(src, 'utf8'));
  const result = analyze(input, dirname(resolve(src)));
  writeFileSync(out, render(input.title == null ? { ...result, title: 'System typography' } : result));
  writeFileSync(out + '.json', JSON.stringify(result, null, 2) + '\n');
}
