// Mede a aderência do código de um produto ao design system e lista cada local fora do padrão.
// Usage: node scan-code.mjs --tokens <fonte>... --src <pasta> [--components Button,Card] [--ds-path src/ds] [--out findings.json]
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadTokens, SourceError } from './token-source.mjs';
import { scannerMessage } from './report-text.mjs';

const SKIP = /^(node_modules|\.git|dist|build|coverage|storybook-static|\.next|\.vercel|\.turbo)$/;
const STYLE = /\.(css|scss|less)$/, MARKUP = /\.(tsx|jsx|vue|svelte|html)$/;
const TEST = /\.(test|spec|stories)\.[jt]sx?$/;
// Elementos HTML que o DS costuma cobrir com um componente.
const RAW = { button: 'Button', input: 'Input', select: 'Select', textarea: 'Textarea', dialog: 'Dialog', table: 'Table' };
const CATEGORY = [['color', /color|cor\b|bg|fg|surface|text\.|border\.color/i], ['radius', /radius|rounded/i], ['shadow', /shadow|elevation/i], ['spacing', /space|spacing|gap|inset|padding|margin/i], ['fontSize', /font.?size|text\.size|size/i]];
const PROPS = { color: /^(color|background(-color)?|border(-[a-z]+)?-color|fill|stroke|outline-color|caret-color)$/, radius: /^border(-[a-z]+)*-radius$/, shadow: /^box-shadow$/, spacing: /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-[a-z]+)*$/, fontSize: /^font-size$/ };

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.test(name)) continue;
    const p = join(dir, name), s = statSync(p);
    if (s.isDirectory()) walk(p, out); else if ((STYLE.test(name) || MARKUP.test(name)) && !TEST.test(name) && s.size < 400_000) out.push(p);
  }
  return out;
}
const hexOf = (c) => { let h = c.replace('#', '').toLowerCase(); if (h.length <= 4) h = [...h].map((x) => x + x).join(''); return h.length === 6 ? h : h.length === 8 && h.endsWith('ff') ? h.slice(0, 6) : h; };
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const px = (v) => { const m = String(v).trim().match(/^(-?[\d.]+)(px|rem)$/); return m ? Number(m[1]) * (m[2] === 'rem' ? 16 : 1) : null; };
const categoryOf = (t) => { if (t.type === 'color') return 'color'; if (t.type === 'shadow') return 'shadow'; if (t.type === 'fontSize') return 'fontSize'; for (const [c, re] of CATEGORY) if (re.test(t.name)) return c; return null; };

export function scan({ tokenSources, src, components = [], dsPath = null, pkg = null }) {
  const { modes, tokens } = loadTokens(tokenSources);
  const mode = modes[0];
  const byCategory = {};
  for (const t of tokens.values()) {
    const cat = categoryOf(t); const v = t.values[mode];
    if (!cat || v.value == null) continue;
    const entry = { name: t.name, css: t.css, layer: t.layer, tier: t.tier, text: v.text };
    if (cat === 'color') { const m = String(v.value).match(/^#([0-9a-f]{3,8})$/i); if (!m) continue; entry.hex = hexOf(v.value); entry.metric = rgb(entry.hex); }
    else if (cat === 'shadow') entry.metric = null;
    else { entry.metric = px(typeof v.value === 'object' ? `${v.value.value}${v.value.unit}` : v.value); if (entry.metric == null) continue; }
    (byCategory[cat] ??= []).push(entry);
  }
  const best = (cat, find, exactOnly = false) => {
    const list = byCategory[cat] ?? [];
    let hit = null;
    for (const t of list) {
      const d = cat === 'color' ? Math.hypot(...find.map((x, i) => x - t.metric[i])) : cat === 'shadow' ? (t.text.replace(/\s+/g, '') === find ? 0 : Infinity) : Math.abs(t.metric - find);
      if (!Number.isFinite(d)) continue;
      // Desempate: em cor e sombra o papel vence a primitiva; em medidas, a primitiva, porque o papel (inset.card) serve a um contexto só.
      const rank = d + ((cat === 'color' || cat === 'shadow') === (t.tier >= 1) ? -0.001 : 0);
      if (!hit || rank < hit.rank) hit = { name: t.name, css: t.css, value: t.text, delta: d, rank };
    }
    return hit && (!exactOnly || hit.delta === 0) ? hit : null;
  };

  const findings = [], checks = { tokens: { checked: 0, passed: 0 }, componentes: { checked: 0, passed: 0 } };
  const files = walk(src);
  const dsAbs = dsPath ? resolve(dsPath) : null;
  const inDs = (f) => dsAbs && resolve(f).startsWith(dsAbs);
  const add = (f) => findings.push({ ...f, message: scannerMessage(f) ?? f.message });
  const cssFiles = [];

  for (const file of files) {
    if (inDs(file)) continue;
    const text = readFileSync(file, 'utf8');
    const rel = relative(src, file);
    const lineOf = (i) => text.slice(0, i).split('\n').length;
    if (STYLE.test(file) || /\.(vue|svelte|html)$/.test(file)) {
      const css = /\.(vue|svelte|html)$/.test(file) ? [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({ body: m[1], at: m.index + m[0].indexOf(m[1]) })) : [{ body: text, at: 0 }];
      for (const { body, at } of css) {
        let offset = 0;
        for (const decl of body.replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' ')).split(/[;{}]/)) {
          const here = at + offset; offset += decl.length + 1;
          const colon = decl.indexOf(':');
          if (colon < 0) continue;
          const prop = decl.slice(0, colon).trim().toLowerCase(), value = decl.slice(colon + 1).trim();
          if (prop.startsWith('--')) continue; // definição de variável, não uso
          const cat = Object.keys(PROPS).find((c) => PROPS[c].test(prop));
          if (!cat) continue;
          const line = lineOf(here + decl.indexOf(prop));
          if (/var\(\s*--/.test(value)) { checks.tokens.checked++; checks.tokens.passed++; continue; }
          const found = literals(cat, prop, value);
          for (const lit of found) {
            checks.tokens.checked++;
            const hit = best(cat, lit.key, false);
            add({ category: 'tokens', severity: hit && hit.delta === 0 ? 'high' : 'medium', rule: `literal-${cat}`, file: rel, line, found: `${prop}: ${lit.raw}`, expected: hit ? hit.name : null, suggestion: hit ? { name: hit.name, css: hit.css, value: hit.value, exact: hit.delta === 0 } : null });
          }
        }
      }
      if (STYLE.test(file)) cssFiles.push(rel);
    }
    if (MARKUP.test(file)) {
      for (const m of text.matchAll(/<([a-z][a-z0-9]*)(?=[\s>/])/g)) {
        const comp = RAW[m[1]];
        if (!comp || (components.length && !components.includes(comp))) continue;
        checks.componentes.checked++;
        add({ category: 'componentes', severity: 'high', rule: 'html-cru', file: rel, line: lineOf(m.index), found: `<${m[1]}>`, expected: comp, suggestion: { name: comp } });
      }
      for (const comp of components) {
        const local = [...text.matchAll(new RegExp(`(?:function|const|class)\\s+${comp}\\b`, 'g'))];
        const uses = [...text.matchAll(new RegExp(`<${comp}(?=[\\s>/])`, 'g'))].length;
        checks.componentes.checked += uses; if (!local.length) checks.componentes.passed += uses;
        for (const m of local) {
          checks.componentes.checked++;
          add({ category: 'componentes', severity: 'high', rule: 'recriado', file: rel, line: lineOf(m.index), found: `${comp} local`, expected: pkg ? `${comp} from ${pkg}` : comp, suggestion: { name: comp } });
        }
      }
      // Estilo inline literal em JSX.
      for (const m of text.matchAll(/style=\{\{([^}]*)\}\}/g)) for (const pair of m[1].split(',')) {
        const [k, v] = pair.split(':').map((s) => s?.trim());
        if (!k || !v) continue;
        const prop = k.replace(/([A-Z])/g, '-$1').toLowerCase();
        const cat = Object.keys(PROPS).find((c) => PROPS[c].test(prop));
        if (!cat) continue;
        const value = v.replace(/^['"`]|['"`]$/g, '');
        const lits = /^-?[\d.]+$/.test(value) && cat !== 'color' ? [{ raw: `${value}px`, key: Number(value) }] : literals(cat, prop, value);
        for (const lit of lits) {
          checks.tokens.checked++;
          const hit = best(cat, lit.key, false);
          add({ category: 'tokens', severity: 'medium', rule: `inline-${cat}`, file: rel, line: lineOf(m.index), found: `style ${k}: ${lit.raw}`, expected: hit?.name ?? null, suggestion: hit && { name: hit.name, css: hit.css, value: hit.value, exact: hit.delta === 0 } });
        }
      }
    }
  }

  function literals(cat, prop, value) {
    const out = [];
    if (cat === 'color') for (const m of value.matchAll(/#[0-9a-f]{3,8}\b/gi)) out.push({ raw: m[0], key: rgb(hexOf(m[0])) });
    else if (cat === 'shadow') { if (value !== 'none' && !/inherit|initial|unset/.test(value)) out.push({ raw: value, key: value.replace(/\s+/g, '') }); }
    else for (const part of value.split(/\s+/)) { const n = px(part); if (n != null && n !== 0) out.push({ raw: part, key: n }); }
    return out;
  }
  return { modes, tokensRead: tokens.size, filesRead: files.length, checks, findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const a = process.argv.slice(2), o = { tokens: [], components: [] };
    for (let i = 0; i < a.length; i++) {
      if (a[i] === '--tokens') { while (a[i + 1] && !a[i + 1].startsWith('--')) o.tokens.push({ file: a[++i] }); }
      else if (a[i] === '--mode') { const [mode, file] = a[++i].split('='); o.tokens.push({ mode, file }); }
      else if (a[i] === '--src') o.src = a[++i];
      else if (a[i] === '--components') o.components = a[++i].split(',').map((s) => s.trim()).filter(Boolean);
      else if (a[i] === '--ds-path') o.dsPath = a[++i];
      else if (a[i] === '--package') o.pkg = a[++i];
      else if (a[i] === '--out') o.out = a[++i];
      else throw new SourceError(`Unknown option: ${a[i]}`);
    }
    if (!o.tokens.length || !o.src) throw new SourceError('Usage: node scan-code.mjs --tokens <fonte>... --src <pasta> [--components Button,Card] [--ds-path pasta-do-ds] [--package @acme/ds] [--out findings.json]');
    const result = scan({ tokenSources: o.tokens, src: resolve(o.src), components: o.components, dsPath: o.dsPath, pkg: o.pkg });
    const json = JSON.stringify(result, null, 2) + '\n';
    if (o.out) writeFileSync(o.out, json); else process.stdout.write(json);
  } catch (error) {
    if (!(error instanceof SourceError)) throw error;
    console.error(error.message);
    process.exit(2);
  }
}
