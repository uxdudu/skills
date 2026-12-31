// Lê tokens de JSON DTCG ou de inventário (formato das skills ds-colors, ds-typography e ds-foundations).
// Devolve { modes, tokens }: cada token tem nome, tipo, camada, valor por modo e a cadeia de aliases.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export class SourceError extends Error {}
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

// DTCG: grupos aninhados, folhas com $value. Alias no formato {grupo.token}.
function flattenDtcg(node, path = [], inheritedType = null, out = {}) {
  const type = node.$type ?? inheritedType;
  if ('$value' in node) { out[path.join('.')] = { type: node.$type ?? type, value: node.$value, description: node.$description }; return out; }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$') && isObj(v)) flattenDtcg(v, [...path, k], type, out);
  return out;
}
const aliasOf = (v) => (typeof v === 'string' ? (v.match(/^\{(.+)\}$/)?.[1] ?? (v.startsWith('@') ? v.slice(1) : null)) : null);
const display = (v) => (typeof v === 'string' ? v : JSON.stringify(v));

// sources: [{ file, mode? }]. Inventário traz os modos dentro; DTCG usa o modo informado ou o nome do arquivo.
export function loadTokens(sources) {
  const tokens = new Map();
  const modes = [];
  const ensure = (name, meta) => { if (!tokens.has(name)) tokens.set(name, { name, type: meta.type ?? null, layer: meta.layer ?? null, css: meta.css ?? null, purpose: meta.purpose ?? null, raw: {} }); return tokens.get(name); };
  const addMode = (m) => { if (!modes.includes(m)) modes.push(m); };
  for (const { file, mode } of sources) {
    let json;
    try { json = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw new SourceError(`Could not read ${file}: ${e.message}`); }
    if (isObj(json.tokens) && Array.isArray(json.modes)) {
      for (const m of json.modes) addMode(m);
      for (const [name, t] of Object.entries(json.tokens)) {
        const tok = ensure(name, t);
        for (const m of json.modes) { const v = t.values?.[m] ?? t.values?.['*']; if (v == null) throw new SourceError(`${name}: no value in mode ${m}`); tok.raw[m] = v; }
      }
    } else {
      const m = mode ?? basename(file).replace(/\.(tokens\.)?json$/, '');
      addMode(m);
      for (const [name, t] of Object.entries(flattenDtcg(json))) { const tok = ensure(name, { type: t.type, purpose: t.description, css: `--${name.replace(/\./g, '-')}` }); tok.raw[m] = t.value; }
    }
  }
  if (!tokens.size) throw new SourceError('No tokens found.');
  // Resolve aliases por modo, com detecção de ciclo e referência quebrada.
  const issues = [];
  const resolve = (name, mode, seen = []) => {
    if (seen.includes(name)) throw new SourceError(`Cycle: ${[...seen, name].join(' → ')}`);
    const t = tokens.get(name);
    if (!t) return { broken: name };
    const raw = t.raw[mode] ?? Object.values(t.raw)[0];
    const target = aliasOf(raw);
    if (!target) return { value: raw, path: [name] };
    const r = resolve(target, mode, [...seen, name]);
    return r.broken ? r : { value: r.value, path: [name, ...r.path] };
  };
  const depth = new Map();
  const tierOf = (name, seen = []) => {
    if (depth.has(name)) return depth.get(name);
    if (seen.includes(name)) throw new SourceError(`Cycle: ${[...seen, name].join(' → ')}`);
    const targets = Object.values(tokens.get(name).raw).map(aliasOf).filter(Boolean).filter((t) => tokens.has(t));
    const d = targets.length ? 1 + Math.max(...targets.map((t) => tierOf(t, [...seen, name]))) : 0;
    depth.set(name, d); return d;
  };
  for (const t of tokens.values()) {
    t.values = {};
    for (const m of modes) {
      const r = resolve(t.name, m);
      if (r.broken) { issues.push({ kind: 'broken', token: t.name, mode: m, target: r.broken }); t.values[m] = { value: null, path: [t.name], broken: true }; }
      else t.values[m] = { value: r.value, text: display(r.value), path: r.path };
    }
    t.tier = Math.min(tierOf(t.name), 2);
    if (t.layer === 'primitive') t.tier = 0; else if (t.layer === 'semantic') t.tier = Math.max(t.tier, 1); else if (t.layer === 'component') t.tier = 2;
    t.refs = [...new Set(Object.values(t.raw).map(aliasOf).filter((x) => x && tokens.has(x)))];
  }
  return { modes, tokens, issues };
}
