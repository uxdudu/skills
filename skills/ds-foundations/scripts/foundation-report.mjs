// Analisa o inventário de uma fundação e gera o relatório HTML e o JSON de resultados.
// Uso: node foundation-report.mjs inventario.json relatorio.html
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { InputError } from './foundation-math.mjs';
import { FOUNDATIONS } from './foundations.mjs';
import { render } from './report-view.mjs';


const fmt = (v) => (+v.toFixed(2)).toLocaleString('en');

export function analyze(input, dir) {
  const config = FOUNDATIONS[input.foundation];
  if (!config) throw new InputError(`Unsupported foundation: ${input.foundation}. Use ${Object.keys(FOUNDATIONS).join(', ')}.`);
  const { tokens, modes } = input;
  const entries = Object.entries(tokens ?? {});
  if (!modes?.length || !entries.length || !input.scope) throw new InputError('Provide scope, modes, and tokens.');
  const ctx = { base: input.base ?? 16, baseUnit: input.baseUnit === undefined ? config.baseUnit : input.baseUnit, rules: { ...config.defaults, ...input.rules }, modes };

  function chain(key, mode, seen = []) {
    if (seen.includes(key)) throw new InputError('Cycle: ' + [...seen, key].join(' → '));
    const t = Object.hasOwn(tokens, key) ? tokens[key] : null;
    const v = t?.values?.[mode] ?? t?.values?.['*'];
    if (v == null) throw new InputError(`Missing value: ${key} (${mode})`);
    if (typeof v === 'string' && v.startsWith('@')) return chain(v.slice(1), mode, [...seen, key]);
    return { raw: v, path: [...seen, key] };
  }
  const describe = (name, kind, raw) => { try { return config.describe(kind, raw, ctx); } catch (error) { throw new InputError(`${name}: ${error.message}`); } };

  const inventory = entries.map(([name, t]) => {
    const kind = config.kind(t);
    if (!kind) throw new InputError(`${name}: type ${t.type} does not belong to ${config.label}.`);
    const values = {};
    for (const mode of modes) { const { raw, path } = chain(name, mode); values[mode] = { ...describe(name, kind, raw), path }; }
    const layer = t.layer ?? 'primitive';
    const missing = ['purpose', 'example', 'source', ...(layer === 'primitive' ? [] : ['avoid'])].filter((k) => !String(t[k] ?? '').trim());
    const drift = [];
    for (const [m, doc] of Object.entries(t.documentedValues ?? {})) for (const mode of m === '*' ? modes : [m]) {
      const documented = describe(name, kind, doc), actual = values[mode];
      const same = documented.metric != null && actual.metric != null ? Math.abs(documented.metric - actual.metric) < 1e-6 : documented.value === actual.value;
      if (!same) drift.push({ mode, documented: documented.value, actual: actual.value });
    }
    return { name, kind, layer, type: t.type, role: t.role ?? null, level: t.level ?? null, css: t.css ?? null, purpose: t.purpose ?? null, example: t.example ?? null, source: t.source ?? null, avoid: t.avoid ?? null, deprecated: t.deprecated ?? null, values, missing, drift, dependents: [], raw: t };
  });
  const byName = new Map(inventory.map((t) => [t.name, t]));
  for (const t of inventory) for (const v of Object.values(t.values)) { const target = byName.get(v.path[1]); if (target && !target.dependents.includes(t.name)) target.dependents.push(t.name); }

  // Token existente mais próximo do alvo. Empate favorece quem tem nome público e papel semântico.
  function nearest(kind, target, mode, { min = -Infinity, max = Infinity } = {}) {
    let best = null;
    for (const t of inventory) {
      if (t.kind !== kind || t.deprecated) continue;
      const v = t.values[mode];
      let delta;
      if (target.metric != null && v.metric != null) { if (v.metric < min - 1e-9 || v.metric > max + 1e-9) continue; delta = Math.abs(v.metric - target.metric); }
      else delta = config.distance?.(kind, target.data, v.data) ?? Infinity;
      if (!Number.isFinite(delta)) continue;
      const score = delta + (t.css ? 0 : 1e-6) + (t.layer === 'primitive' ? 1e-7 : 0);
      if (!best || score < best.score) best = { name: t.name, value: v.value, metric: v.metric, delta, score };
    }
    return best && { name: best.name, value: best.value, metric: best.metric, delta: best.delta };
  }

  const findings = [];
  const add = (f) => findings.push({ suggestion: null, ...f });

  // Escala: ordem do inventário, sem repetição, e na grade base quando a fundação tem uma.
  const scales = [];
  for (const kind of config.scaleKinds) for (const mode of modes) {
    const steps = inventory.filter((t) => t.kind === kind && t.layer === 'primitive' && !t.deprecated);
    steps.forEach((t, i) => {
      const prev = steps[i - 1], v = t.values[mode].metric;
      if (prev && v < prev.values[mode].metric) add({ token: t.name, mode, rule: 'scale-order', level: 'fail', message: `${t.values[mode].value} follows ${prev.name} (${prev.values[mode].value}) and is smaller. The scale must increase in name order.` });
      else if (prev && v === prev.values[mode].metric) add({ token: t.name, mode, rule: 'scale-duplicate', level: 'fail', message: `Same value as ${prev.name} (${t.values[mode].value}). Two names for one step confuse users choosing a token.`, suggestion: { name: prev.name, value: prev.values[mode].value } });
      if (config.gridKinds.includes(kind) && ctx.baseUnit && Math.abs(v) >= ctx.baseUnit && Math.abs(v) < 999 && Math.abs(v / ctx.baseUnit - Math.round(v / ctx.baseUnit)) > 1e-6) {
        const target = Math.round(v / ctx.baseUnit) * ctx.baseUnit;
        const hit = nearest(kind, { metric: target }, mode);
        add({ token: t.name, mode, rule: 'off-grid', level: 'warn', message: `${fmt(v)} px is off the ${ctx.baseUnit} px grid. The nearest multiple is ${fmt(target)} px.`, suggestion: hit && hit.delta === 0 ? hit : { name: null, value: `${+target.toFixed(2)}px` } });
      }
    });
    if (mode === modes[0]) scales.push({ kind, steps: steps.map((t) => t.name) });
  }
  // Papel com valor direto só conta onde existe escala primitiva do mesmo tipo para apontar.
  const primitiveKinds = new Set(inventory.filter((t) => t.layer === 'primitive').map((t) => t.kind));
  for (const t of inventory) for (const [mode, v] of Object.entries(t.values)) {
    if (t.layer !== 'primitive' && v.path.length === 1 && primitiveKinds.has(t.kind)) add({ token: t.name, mode, rule: 'semantic-raw', level: 'warn', message: 'Direct value in a role token. Reference a primitive so that the scale remains the single source.' });
  }
  const extra = config.checks?.({ input, inventory, byName, modes, ctx, add, nearest }) ?? {};

  // Consumo: referências var() por regra CSS, contagem própria da fundação e valores literais.
  const owner = new Map();
  for (const t of inventory) if (t.css) { if (owner.has(t.css)) throw new InputError('Duplicate CSS name: ' + t.css); owner.set(t.css, t.name); }
  const usage = new Map(inventory.map((t) => [t.name, []]));
  const hardcodes = [];
  const files = input.files ?? [];
  const sources = [];
  const suggest = (parts, mode) => parts.map((p) => ({ ...p, suggestion: nearest(p.kind, p, mode) }));
  for (const file of new Set(files)) {
    const text = readFileSync(resolve(dir, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' '));
    const where = (i) => { const before = text.slice(0, i); return `${file}:${before.split('\n').length}:${i - before.lastIndexOf('\n')}`; };
    sources.push({ file, text, where });
    const isCss = /\.(css|scss|less)$/i.test(file);
    if (isCss) {
      for (const block of text.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
        const selector = block[1].trim().replace(/\s+/g, ' ');
        const bodyAt = block.index + block[1].length + 1;
        const seen = new Set(), loose = [];
        let offset = 0;
        for (const decl of block[2].split(';')) {
          const at = bodyAt + offset; offset += decl.length + 1;
          const colon = decl.indexOf(':');
          if (colon < 0) continue;
          const prop = decl.slice(0, colon).trim().toLowerCase(), value = decl.slice(colon + 1).trim();
          for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
            const name = owner.get(m[1]);
            if (name && !seen.has(name)) { seen.add(name); usage.get(name).push(where(at + colon + 1 + decl.slice(colon + 1).indexOf(m[0]))); }
          }
          const parts = config.looseDecl?.(prop, value, selector, ctx) ?? [];
          if (parts.length) loose.push({ prop, value, at: where(at + decl.length - decl.trimStart().length), parts: suggest(parts, modes[0]) });
        }
        if (loose.length) hardcodes.push({ selector, at: loose[0].at, declarations: loose });
      }
    } else {
      for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) { const name = owner.get(m[1]); if (name) usage.get(name).push(where(m.index)); }
    }
    for (const hit of config.looseSource?.(text, ctx, file, { inventory, modes }) ?? []) {
      const at = where(hit.index);
      hardcodes.push({ selector: hit.selector, at, declarations: [{ prop: hit.prop, value: hit.value, at, parts: suggest(hit.parts, modes[0]) }] });
    }
  }
  const coverage = files.length > 0;
  for (const t of inventory) {
    const counted = coverage ? config.count?.(t, sources, ctx) : null;
    t.locations = counted ?? usage.get(t.name);
    t.count = coverage && (counted || t.css) ? t.locations.length : null;
  }
  const consumer = coverage ? (config.consumer?.(sources, { inventory, ctx }) ?? []) : [];
  for (const c of consumer) if (!c.passed) add({ token: null, mode: null, rule: c.rule, level: c.level, message: c.message, at: c.at });

  return { foundation: input.foundation, label: config.label, title: input.title ?? `System ${config.label.toLowerCase()}`, scope: input.scope, base: ctx.base, baseUnit: ctx.baseUnit, rules: ctx.rules, modes, files, inventory: inventory.map(({ raw, ...t }) => ({ ...t, label: raw.label ?? null, standalone: !!raw.standalone })), findings, scales, hardcodes, consumer, ...extra };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [src, out] = process.argv.slice(2);
  if (!src || !out) { console.error('Usage: node foundation-report.mjs inventory.json report.html'); process.exit(2); }
  try {
    const result = analyze(JSON.parse(readFileSync(src, 'utf8')), dirname(resolve(src)));
    writeFileSync(out, render(result));
    writeFileSync(out + '.json', JSON.stringify(result, null, 2) + '\n');
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    console.error(error.message);
    process.exit(2);
  }
}
