// Relatório de tipografia em HTML estático. Mesma linguagem visual do relatório de cores:
// página clara, escala de 13 a 16 px, linhas quase invisíveis e um dock flutuante. Os dados vêm de analyze().
import { renderOverview, overviewStyles, overviewScript } from './audit-overview.mjs';
import { reportTheme } from './report-theme.mjs';
import { iconLicense, renderIcon } from './report-icons.mjs';

const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function render(r) {
const lang = 'en';
const num = (n, d = 2) => (n == null ? '—' : (+n.toFixed(d)).toLocaleString(lang));
const plural = (n, one, many) => `${n.toLocaleString(lang)} ${n === 1 ? one : many}`;
const title = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const code = (v) => `<code>${e(v)}</code>`;
const LEVEL = { fail: ['fail', "Fail"], warn: ['near', "Warning"], pass: ['pass', "Pass"] };
const ROLE = { display: 'Display', heading: "Heading", body: "Body text", ui: "UI", caption: "Caption", label: "Label", input: "Input", code: "Code" };
const FIELD = { fontFamily: "family", fontSize: "size", fontWeight: "weight", lineHeight: "line height", letterSpacing: "spacing", value: "value" };
const TYPE = { fontFamily: "Families", fontSize: "Sizes", fontWeight: "Weights", lineHeight: "Line heights", letterSpacing: "Letter spacing" };
const MISSING = { purpose: "purpose", example: "example", source: "source", avoid: "when to avoid" };
const SAMPLE = { display: "Reading that goes with you", heading: "Section heading", body: "Good body text gets out of the reader’s way: line height gives it room to breathe, line length avoids fatigue, and size respects the reader’s preferences.", ui: "Account settings and notifications", caption: "Updated 3 min ago · 2 comments", label: "New", input: "name@example.com", code: 'npm run build' };
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji']);
const familyCss = (list) => (list ?? ['system-ui']).map((f) => (GENERIC.has(f) ? f : `"${f.replace(/"/g, '')}"`)).join(', ');
const worst = (levels) => (levels.includes('fail') ? 'fail' : levels.includes('warn') ? 'warn' : 'pass');

function textStyle(s, uppercase) {
  return `font-family:${familyCss(s.family)};font-size:${s.size};font-weight:${s.weight ?? 400};line-height:${s.lineHeight ?? 'normal'};letter-spacing:${s.letterSpacing ?? 'normal'};${uppercase ? 'text-transform:uppercase;' : ''}`;
}
const metrics = (s) => `${num(s.sizePx)} px / ${num(s.lhRatio, 3)} · ${s.weight ?? '—'} · ${num(s.trackEm, 3)} em`;

function overview(r, styles, groups, gaps) {
  const failures = groups.filter((g) => g.level === 'fail');
  const order = failures.filter((g) => g.rule === 'heading-order');
  const reading = failures.filter((g) => g.rule !== 'heading-order');
  const warnings = groups.filter((g) => g.level === 'warn');
  const failedModes = new Set(r.findings.filter((f) => f.level === 'fail').map((f) => JSON.stringify([f.style, f.mode])));
  const totalStyles = styles.length * r.modes.length;
  const deprecated = r.inventory.filter((t) => t.deprecated && t.count > 0);
  const doc = gaps[0];
  const findingDetail = (g) => g ? `${g.style} · ${g.modes.map(title).join(', ')}: ${g.message}${g.suggestion ? ` ${"Suggestion:"} ${g.suggestion.name}.` : ''}` : '';
  return renderOverview({
    metrics: [
      { label: "Styles without failures by mode", passed: totalStyles - failedModes.size, total: totalStyles },
      { label: "Documentation by token", passed: r.inventory.length - gaps.length, total: r.inventory.length },
    ],
    coverage: "Warnings, primitive scale, and usage data are excluded from the score. Zoom, reflow, and loaded fonts require verification in the product.",
    notice: totalStyles ? '' : "No typography styles supplied",
    tasks: [
      { tone: 'fail', count: reading.length, label: "Fix readability rules", detail: findingDetail(reading[0]), href: '#leitura', filter: 'findings:fail' },
      { tone: 'fail', count: order.length, label: "Correct heading hierarchy", detail: findingDetail(order[0]), href: order.length ? '#achado-' + groups.indexOf(order[0]) : '#leitura', filter: 'findings:fail' },
      { tone: 'fail', count: r.scaleIssues.length, label: "Correct scale steps", detail: r.scaleIssues.length ? `${r.scaleIssues[0].name}: ${"step"} ${r.scaleIssues[0].kind === 'duplicate' ? "duplicate" : "inverted"}.` : '', href: '#escala' },
      { tone: 'gap', count: gaps.length, label: "Update documentation", detail: doc ? `${doc.name}: ${doc.drift.length ? "published value differs from source" : `${"missing "}${MISSING[doc.missing[0]]}`}.` : '', href: '#documentacao' },
      { tone: 'warn', count: r.hardcodes.length, label: "Bind hardcoded values to tokens", detail: r.hardcodes.length ? `${r.hardcodes[0].selector} · ${r.hardcodes[0].at}` : '', href: '#soltos' },
      { tone: 'warn', count: deprecated.length, label: "Migrate deprecated styles still in use", detail: deprecated.length ? `${deprecated[0].name} · ${plural(deprecated[0].count, "reference", "references")} ${"in scope."}` : '', href: '#uso', filter: 'usage:desc' },
      { tone: 'warn', count: warnings.length, label: "Review warnings", detail: findingDetail(warnings[0]), href: '#leitura', filter: 'findings:warn' },
    ],
  });
}


  const { inventory, modes } = r;
  const styles = inventory.filter((x) => x.type === 'typography');
  const prims = inventory.filter((x) => x.type !== 'typography');
  const first = modes[0];
  const mi = (m) => modes.indexOf(m);

  // Agrupa achados iguais entre modos.
  const groups = [];
  for (const f of r.findings) {
    const key = `${f.style}|${f.rule}|${f.message}`;
    const g = groups.find((x) => x.key === key);
    if (g) g.modes.push(f.mode); else groups.push({ key, ...f, modes: [f.mode] });
  }
  const statusOf = new Map(styles.map((s) => [s.name, worst(groups.filter((g) => g.style === s.name).map((g) => g.level))]));

  const head = (id, name) => `<div class="section-head"><h2 id="${id}-title">${name}</h2><span class="rule" aria-hidden="true"></span></div>`;
  const segmented = (label, target, options, attrs = '') => `<div class="segmented" role="group" aria-label="${e(label)}" data-target="${target}"${attrs}>${options.map(([v, l], i) => `<button type="button" data-value="${v}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>`;
  const pill = (level) => `<span class="status" data-status="${LEVEL[level][0]}">${LEVEL[level][1]}</span>`;
  const modeSwitch = modes.length > 1 ? segmented("Displayed mode", 'mode', modes.map((m, i) => [i, e(title(m))])) : '';


  const display = styles.find((s) => s.role === 'display') ?? styles[0];
  const families = prims.filter((x) => x.type === 'fontFamily');
  const familyRows = families.map((x) => {
    const stack = x.values[first].value.split(', ');
    const faces = Array.isArray(x.faces) ? `${"Loaded weights:"} ${x.faces.join(', ')}` : x.faces ? `${"Variable:"} ${x.faces.min}–${x.faces.max}` : "Loaded weights not specified";
    return `<li class="family"><span class="family-glyph" style="font-family:${e(familyCss(stack))}" aria-hidden="true">Aa</span><div class="family-meta">${code(x.name)}<span>${e(x.values[first].value)}</span><small>${e(faces)} · ${plural(x.dependents.length, "style", "styles")}</small></div></li>`;
  }).join('');
  const sans = families[0] ? familyCss(families[0].values[first].value.split(', ')) : 'system-ui';
  const issueOf = new Map(r.scaleIssues.map((i) => [i.name, i.kind === 'duplicate' ? "Duplicate" : "Inverted"]));
  const sizeRows = r.scale.map((s) => {
    const tok = inventory.find((x) => x.name === s.name);
    return `<li class="size"><span class="size-glyph" style="font-family:${e(sans)};font-size:${e(s.value)}" aria-hidden="true">Aa</span><span class="size-name">${code(s.name)}<small>${e(s.value)} · ${num(s.px)} px</small></span><span class="size-ratio">${s.ratio ? `×${num(s.ratio, 3)}` : 'base'}</span><span class="size-deps">${issueOf.has(s.name) ? `<span class="tag" data-tone="fail">${issueOf.get(s.name)}</span>` : ''}${tok.dependents.length ? plural(tok.dependents.length, "style", "styles") : `<span class="tag">${"No style"}</span>`}</span></li>`;
  }).join('');
  const otherRows = ['fontWeight', 'lineHeight', 'letterSpacing'].map((type) => {
    const list = prims.filter((x) => x.type === type);
    if (!list.length) return '';
    return `<div class="prim-group"><p class="prim-title">${TYPE[type]} <span>${list.length}</span></p><ul class="prim-list">${list.map((x) => `<li>${code(x.name)}<span class="prim-value">${e(x.values[first].value)}</span><span class="prim-deps">${x.dependents.length ? plural(x.dependents.length, "style", "styles") : `<span class="tag">${"No style"}</span>`}</span></li>`).join('')}</ul></div>`;
  }).join('');

  const styleRows = styles.map((s) => {
    const sample = s.sample ?? SAMPLE[s.role] ?? "Sample text";
    const role = `${ROLE[s.role] ?? s.role ?? "No role"}${s.level ? ` ${s.level}` : ''}`;
    const perMode = modes.map((m) => {
      const v = s.values[m];
      const chain = ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing'].map((f) => v.paths[f]?.length > 1 ? v.paths[f].at(-1) : v.paths[f] ? `${FIELD[f]} ${"unbound"}` : null).filter(Boolean).join(' · ');
      return `<div class="style-mode" data-m="${mi(m)}"><p class="specimen-text" style="${e(textStyle(v, s.uppercase))}">${e(sample)}</p><p class="style-metrics"><span>${e(metrics(v))} · ${e(v.family?.[0] ?? '—')}</span><small>${e(chain)}</small></p></div>`;
    }).join('');
    return `<li class="style" data-search="${e([s.name, role, s.purpose ?? ''].join(' ').toLowerCase())}"><div class="style-head"><span class="style-name">${code(s.name)}<span>${e(role)}${s.purpose ? ` · ${e(s.purpose)}` : ''}</span></span><span class="style-tags">${s.deprecated ? `<span class="tag" data-tone="warn">${"Deprecated"}</span>` : ''}${pill(statusOf.get(s.name))}</span></div>${perMode}</li>`;
  }).join('');

  const counts = { fail: 0, warn: 0 };
  for (const g of groups) counts[g.level]++;
  const findingRows = groups.map((g, i) => `<li id="achado-${i}" class="finding" data-level="${g.level}"><div class="finding-head"><span class="finding-name">${code(g.style)}<span>${e(FIELD[g.field] ?? g.field)} · ${g.modes.length === modes.length ? "all modes" : e(g.modes.map(title).join(', '))}</span></span>${pill(g.level)}</div><p>${e(g.message)}</p>${g.suggestion ? `<div class="fix"><span class="fix-label">${"Closest option that"} ${g.level === 'fail' ? "passes" : "meets the rule"}</span><span class="swap">${code(g.suggestion.name)}<span class="arrow" aria-hidden="true">·</span><span>${e(g.suggestion.value)}</span></span></div>` : ''}</li>`).join('');
  const findingFilter = segmented("Filter findings", 'findings', [['all', `${"All"} <span>${groups.length}</span>`], ...[['fail', "Failures"], ['warn', "Warning"]].filter(([k]) => counts[k]).map(([k, l]) => [k, `${l} <span>${counts[k]}</span>`])]);

  const measured = styles.filter((x) => x.count !== null).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const usageRows = measured.map((x) => `<li class="usage" data-count="${x.count}" data-name="${e(x.name)}"><div class="usage-name">${code(x.name)}${x.deprecated ? `<span class="tag" data-tone="warn">${"Deprecated"}</span>` : ''}</div><span class="units" aria-hidden="true">${'<i></i>'.repeat(Math.min(x.count, 48))}${x.count > 48 ? `<em>+${x.count - 48}</em>` : ''}</span><span class="count">${x.count}</span><p class="locations">${x.locations.length ? x.locations.map(e).join(' · ') : "No rules in the supplied files"}</p></li>`).join('');
  const usageFilter = segmented("Sort usage", 'usage', [['desc', "Most used"], ['asc', "Least used"], ['zero', "Unused"]]);
  const direct = prims.filter((x) => x.direct);
  const unmeasured = inventory.filter((x) => x.count === null);

  const looseRows = r.hardcodes.map((h) => `<li class="loose"><div class="loose-head">${code(h.selector)}<small>${e(h.at)}</small></div><ul class="decls">${h.declarations.map((d) => {
    const sug = h.suggestions.filter((s) => d.prop === 'font' ? true : FIELD[s.field] && ({ 'font-size': 'fontSize', 'font-weight': 'fontWeight', 'line-height': 'lineHeight', 'letter-spacing': 'letterSpacing', 'font-family': 'fontFamily' })[d.prop] === s.field);
    return `<li>${code(`${d.prop}: ${d.value}`)}${sug.length ? `<span class="arrow">${renderIcon('ArrowRight02', 14)}</span>${sug.map((s) => `${code(s.to)}<small class="inline">${e(s.value)}</small>`).join('')}` : `<small class="inline">${"no equivalent step"}</small>`}</li>`;
  }).join('')}</ul>${h.style ? `<p class="loose-style">${h.style.none ? `${"No style within 15% of"} ${num(h.style.sizePx)} px. ${"This could be a new role; check whether it recurs before creating one."}` : `${"Closest style:"} ${code(h.style.name)} ${"in"} ${e(h.style.mode)} (${num(h.style.sizePx)} px · ${h.style.weight}).`}</p>` : ''}</li>`).join('');

  const gaps = inventory.filter((x) => x.missing.length || x.drift.length);
  const complete = inventory.filter((x) => !x.missing.length && !x.drift.length);
  const driftItems = (x) => {
    const seen = new Map();
    for (const d of x.drift) { const k = `${d.field}|${d.documented}|${d.actual}`; if (!seen.has(k)) seen.set(k, { ...d, modes: [] }); seen.get(k).modes.push(d.mode); }
    return [...seen.values()].map((d) => `<li>${e(title(FIELD[d.field] ?? d.field))}${d.modes.length === modes.length ? '' : ` ${"in"} ${e(d.modes.join(', '))}`}: ${"documented"} <code>${e(d.documented)}</code>, ${"actual"} <code>${e(d.actual)}</code></li>`).join('');
  };
  const docRows = gaps.map((x) => `<li class="doc"><div class="doc-name">${code(x.name)}<span>${x.type === 'typography' ? "Style" : "Primitive"}</span></div><p>${e(x.purpose ?? "No purpose recorded")}</p><ul class="issues">${x.missing.map((k) => `<li>${"Missing"} ${MISSING[k] ?? k}</li>`).join('')}${driftItems(x)}</ul></li>`).join('');

  const modeCss = modes.map((m, i) => `body[data-mode="${i}"] [data-m]:not([data-m="${i}"]){display:none}`).join('\n');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
${iconLicense}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(r.title)} · ${"Typography"}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${reportTheme}
:root{--radius:.5rem;--radius-sm:calc(var(--radius)*.5);--radius-lg:calc(var(--radius)*1.5);--radius-pill:calc(var(--radius)*999);--ease:cubic-bezier(.23,1,.32,1);--mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;color-scheme:light}
*{box-sizing:border-box}html{background:var(--canvas);-webkit-text-size-adjust:100%}
@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
body{margin:0;color:var(--body);font:400 15px/26px Inter,ui-sans-serif,system-ui,sans-serif;text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}
code{font:400 13px/19.5px var(--mono);color:var(--ink)}
small{display:block;color:var(--muted);font-size:13px;line-height:19.5px}
a{color:inherit}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px;border-radius:var(--radius-sm)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
main{max-width:720px;margin:0 auto;padding:100px 24px 180px}
section{margin-top:104px;scroll-margin-top:48px}
ol,ul{list-style:none;margin:0;padding:0}
p{margin:0}
.tag{display:inline-flex;align-items:center;font-size:12px;line-height:18px;font-weight:500;color:var(--badge-fg,var(--ink));background:var(--badge-bg);padding:1px 8px;border-radius:var(--radius-pill);white-space:nowrap}
.tag:not([data-tone]){box-shadow:inset 0 0 0 1px var(--line-strong)}

.intro{display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px 14px;align-items:center}
.mark{display:grid;place-items:center;width:56px;height:56px;border-radius:var(--radius);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent);color:var(--ink);font-size:26px;line-height:1}
h1{margin:4px 0 0;font-size:15px;line-height:18px;font-weight:500;color:var(--ink)}
.subtitle{color:var(--muted);font-size:15px;line-height:18px}
.scope{grid-column:1/-1;max-width:600px;font-size:13px;line-height:1.5;color:var(--muted);text-wrap:pretty}

.section-head{display:flex;align-items:center;gap:14px;margin-bottom:8px}
h2{margin:0;font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:var(--ink)}
h3{margin:56px 0 4px;font-size:14px;line-height:20px;font-weight:500;color:var(--ink)}
.rule{flex:1;height:1px;background:var(--line)}
.lead{color:var(--muted);font-size:14px;line-height:22.4px;max-width:560px;text-wrap:pretty}
.lead code{font-size:12.5px;color:var(--body)}
.tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 8px}
.shown{color:var(--muted);font-size:13px;line-height:19.5px;font-variant-numeric:tabular-nums}

.segmented{display:inline-flex;gap:2px;padding:3px;border-radius:var(--radius-pill);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.segmented button{font:500 13px/19.5px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--muted);background:transparent;border:0;border-radius:var(--radius-pill);padding:5px 12px;cursor:pointer;transition:color 160ms var(--ease),background-color 160ms var(--ease);touch-action:manipulation}
.segmented button span{color:var(--muted);font-variant-numeric:tabular-nums;margin-left:2px}
.segmented button[aria-pressed=true]{color:var(--ink);background:var(--bg);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 6%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.search{display:flex;align-items:center;gap:8px;width:min(100%,280px);padding:0 14px;height:34px;border-radius:var(--radius-pill);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.search svg{flex:none;color:var(--muted)}
.search input{flex:1;min-width:0;border:0;background:transparent;font:400 14px/20px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--ink);outline:0}
.search:focus-within{box-shadow:inset 0 0 0 1px var(--ink)}
.search input::placeholder{color:var(--muted)}

.rows{border-top:1px solid var(--line)}
.rows>li{border-bottom:1px solid var(--line)}
.rows>li[hidden]{display:none}
.empty-state{padding:24px 0;color:var(--muted);font-size:14px}

.families{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:28px}
.family{display:flex;gap:16px;align-items:center;padding:16px;border-radius:var(--radius-lg);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 6%,transparent)}
.family-glyph{flex:none;font-size:40px;line-height:1;color:var(--ink);width:64px}
.family-meta{display:grid;gap:2px;min-width:0}
.family-meta>span{font-size:13px;line-height:19.5px;color:var(--body);overflow-wrap:anywhere}
.size{display:grid;grid-template-columns:96px minmax(0,1fr) 64px auto;gap:16px;align-items:center;padding:14px 0}
.size-glyph{color:var(--ink);line-height:1;white-space:nowrap}
.size-name{display:grid;gap:0;min-width:0}
.size-ratio{font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums;text-align:right}
.size-deps{display:flex;gap:8px;align-items:center;justify-content:flex-end;font-size:13px;color:var(--muted);white-space:nowrap}
.prim-groups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:40px}
.prim-title{font-size:14px;line-height:20px;color:var(--ink);font-weight:500;margin-bottom:8px}
.prim-title span{color:var(--muted);font-weight:400;margin-left:4px}
.prim-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 8px;padding:8px 0;border-top:1px solid var(--line)}
.prim-list code{font-size:12px;overflow-wrap:anywhere}
.prim-value{font:400 12px/18px var(--mono);color:var(--muted);text-align:right}
.prim-deps{grid-column:1/-1;font-size:12px;line-height:18px;color:var(--muted)}

.style{padding:28px 0}
.style-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-bottom:16px}
.style-name{display:grid;gap:2px;min-width:0}
.style-name>span{font-size:13px;line-height:19.5px;color:var(--muted)}
.style-tags{display:flex;gap:6px;flex:none}
.specimen-text{color:var(--ink);max-width:60ch;text-wrap:pretty;overflow-wrap:break-word}
.style-metrics{display:grid;gap:0;margin-top:14px}
.style-metrics>span{font:500 13px/19.5px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--body);font-variant-numeric:tabular-nums}
.style-metrics small{font-family:var(--mono);font-size:12px;line-height:18px;overflow-wrap:anywhere}

.status{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:var(--radius-pill);font-size:12px;line-height:18px;font-weight:500;white-space:nowrap;background:var(--badge-bg);color:var(--badge-fg)}
.finding{display:grid;gap:8px;padding:18px 0}
.finding-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.finding-name{display:grid;gap:2px;min-width:0}
.finding-name>span{font-size:13px;line-height:19.5px;color:var(--muted)}
.finding>p{font-size:14px;line-height:22.4px;color:var(--body);max-width:600px;text-wrap:pretty}
.fix{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;padding:10px 14px;border-radius:var(--radius);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 6%,transparent)}
.fix-label{font-size:13px;line-height:19.5px;color:var(--muted)}
.swap{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px}
.arrow{color:var(--muted);margin:0 2px}
.arrow svg{display:block}
.unverified{margin-top:24px;padding:16px 18px;border-radius:var(--radius-lg);box-shadow:inset 0 0 0 1px var(--line-strong)}
.unverified p{font-size:13px;line-height:20px;color:var(--muted)}
.unverified p+p{margin-top:6px}
.unverified strong{color:var(--ink);font-weight:500}

.usage{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr) 32px;gap:6px 20px;align-items:center;padding:16px 0}
.usage-name{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
.units{display:flex;flex-wrap:wrap;gap:3px}
.units i{width:10px;height:10px;border-radius:calc(var(--radius-sm)*.5);background:var(--usage-mark)}
.units em{font-style:normal;font-size:12px;color:var(--muted)}
.count{text-align:right;font-variant-numeric:tabular-nums;font-weight:500;color:var(--ink);font-size:15px}
.locations{grid-column:1/-1;font-family:var(--mono);font-size:12px;line-height:18px;color:var(--muted);overflow-wrap:anywhere}
.note{margin-top:16px;font-size:13px;line-height:19.5px;color:var(--muted);text-wrap:pretty}
.note code{font-size:12px;color:var(--body)}
.loose{display:grid;gap:10px;padding:18px 0}
.loose-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}
.loose-head small{font-family:var(--mono);font-size:12px}
.decls{display:grid;gap:6px}
.decls li{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;font-size:13px}
.decls code{font-size:12.5px;overflow-wrap:anywhere}
small.inline{display:inline;font-size:12px}
.loose-style{font-size:13px;line-height:20px;color:var(--muted)}
.loose-style code{font-size:12.5px;color:var(--body)}

.doc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:6px 20px;padding:18px 0}
.doc-name{display:grid;gap:2px;align-content:start}
.doc-name span{font-size:13px;line-height:19.5px;color:var(--muted)}
.doc p{font-size:14px;line-height:22.4px;color:var(--body)}
.issues{grid-column:2;display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.issues li{font-size:12px;line-height:18px;color:var(--info-fg);background:var(--info-bg);padding:2px 9px;border-radius:var(--radius-pill)}
.issues code{font-size:12px;color:inherit}
details{margin-top:20px;font-size:14px}
summary{cursor:pointer;color:var(--ink);font-weight:500;list-style:none;display:inline-flex;gap:6px;align-items:center}
summary::-webkit-details-marker{display:none}
summary>svg{flex:none;color:var(--muted)}
details[open]>summary>svg{transform:rotate(45deg)}
@media (prefers-reduced-motion:no-preference){summary>svg{transition:transform 160ms var(--ease)}}
details ul{margin-top:12px;display:grid;gap:8px}
details li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:20px;font-size:13px;line-height:19.5px;color:var(--muted)}
footer{margin-top:104px;padding-top:20px;border-top:1px solid var(--line);font-size:13px;line-height:19.5px;color:var(--muted)}

.dock{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:3;display:flex;gap:2px;padding:4px 6px;border-radius:var(--radius-pill);background:var(--dock-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 5%,transparent),0 2px 4px color-mix(in oklch,var(--color-gray-950) 2%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.dock a{font-size:13px;line-height:19.5px;font-weight:500;color:var(--muted);text-decoration:none;padding:6px 14px;border-radius:var(--radius-pill);white-space:nowrap;transition:color 160ms var(--ease),background-color 160ms var(--ease);-webkit-tap-highlight-color:transparent}
.dock a[aria-current]{color:var(--ink);background:var(--line)}
.fade{position:fixed;left:0;right:0;bottom:0;height:120px;pointer-events:none;z-index:2}
.fade i{position:absolute;inset:0}
.fade i:nth-child(1){backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);mask-image:linear-gradient(to top,#000 55%,transparent 100%)}
.fade i:nth-child(2){backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);mask-image:linear-gradient(to top,#000 40%,transparent 80%)}
.fade i:nth-child(3){backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);mask-image:linear-gradient(to top,#000 25%,transparent 60%)}
.fade i:nth-child(4){backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);mask-image:linear-gradient(to top,#000 10%,transparent 45%)}
.fade i:nth-child(5){backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);mask-image:linear-gradient(to top,#000 0%,transparent 26%)}
${modeCss}

@media (hover:hover) and (pointer:fine){
  .segmented button:hover{color:var(--ink)}
  .dock a:hover{color:var(--ink)}
}
@media (max-width:640px){
  main{padding:56px 20px 160px}
  section{margin-top:80px}
  .size{grid-template-columns:72px minmax(0,1fr) auto;gap:4px 12px}
  .size-deps{grid-column:2/-1;justify-content:flex-start}
  .size-glyph{grid-row:span 2}
  .prim-groups{grid-template-columns:1fr}
  .style-head,.finding-head{flex-direction:column;gap:8px}
  .usage{grid-template-columns:minmax(0,1fr) 32px}
  .units{grid-column:1/-1;grid-row:2}
  .doc,details li{grid-template-columns:1fr}
  .issues{grid-column:1}
  .dock{padding:4px}
  .dock a{padding:6px 8px}
  .tools{flex-direction:column;align-items:stretch}
  .segmented{align-self:flex-start;max-width:100%;overflow-x:auto}
  .search{width:100%}
}
@media (pointer:coarse){.search input{font-size:16px}}
${overviewStyles}
:target[id^="achado-"]{scroll-margin-top:32px}
</style>
</head>
<body data-mode="0">
<main>
  <div id="resumo">
  <header class="intro">
    <span class="mark" style="font-family:${e(familyCss(display?.values[first].family))}" aria-hidden="true">Aa</span>
    <div><h1>${e(r.title)}</h1><p class="subtitle">${"Typography"} · ${modes.map(title).join(' and ')} · ${plural(r.files.length, "consumer file", "consumer files")}</p></div>
    <p class="scope">${e(r.scope)}</p>
  </header>
  ${overview(r, styles, groups, gaps)}
  </div>

  <section id="escala" aria-labelledby="escala-title">
    ${head('escala', "Scale")}
    <p class="lead">${"Families, sizes, and other primitives with the number of styles depending on each. Specimens use fonts available in this browser; an uninstalled family appears using the fallback stack."}</p>
    ${families.length ? `<ul class="families">${familyRows}</ul>` : ''}
    ${r.scale.length ? `<h3>${"Sizes"}</h3><ul class="rows">${sizeRows}</ul>` : ''}
    <div class="prim-groups">${otherRows}</div>
  </section>

  <section id="estilos" aria-labelledby="estilos-title">
    ${head('estilos', "Styles")}
    <p class="lead">${"Each style rendered with its own values. Metrics display size, line height, weight, and letter spacing; beneath them are the source primitives."}</p>
    <div class="tools">${modeSwitch}<label class="search">${renderIcon('Search01')}<span class="sr-only">${"Search style"}</span><input type="search" data-search placeholder="${"Search style or role"}" autocomplete="off"></label></div>
    <ul class="rows" data-list="styles">${styleRows}</ul>
    <p class="empty-state" data-empty="styles" hidden>${"No styles match the search."}</p>
  </section>

  <section id="leitura" aria-labelledby="leitura-title">
    ${head('leitura', "Readability")}
    <p class="lead">${"Rules measured in tokens by mode. A failure is an objective rule; a warning is a context-dependent heuristic. The suggestion is the closest existing primitive that resolves the finding."}</p>
    ${groups.length ? `<div class="tools">${findingFilter}<span class="shown" data-shown="findings" aria-live="polite">${plural(groups.length, "finding", "findings")}</span></div>
    <ul class="rows" data-list="findings">${findingRows}</ul>
    <p class="empty-state" data-empty="findings" hidden>${"No findings match this filter."}</p>` : `<p class="empty-state">${"No findings in the measured rules."}</p>`}
    <div class="unverified"><p><strong>${"Not verified in this report."}</strong> ${"Line length (60 to 75 characters), 200% zoom, user-overridden text spacing (WCAG 1.4.12), wrapping and truncation with real content, and the actual loaded font."}</p><p>${"Text contrast is measured by the colors skill."}</p></div>
  </section>

  <section id="uso" aria-labelledby="uso-title">
    ${head('uso', "Usage")}
    <p class="lead">${"Each square is a CSS rule referencing the style through <code>var()</code> in the supplied files. This does not measure traffic, rendered components, or Figma instances."}</p>
    ${measured.length ? `<div class="tools">${usageFilter}<span class="shown" data-shown="usage" aria-live="polite">${plural(measured.length, "style", "styles")}</span></div>
    <ul class="rows" data-list="usage">${usageRows}</ul>
    <p class="empty-state" data-empty="usage" hidden>${"No unused styles in this scope."}</p>` : `<p class="empty-state">${"Usage not measured: no consumer files were supplied."}</p>`}
    ${direct.length ? `<p class="note">${plural(direct.length, "primitive used", "primitives used")} ${"directly in the consumer, bypassing a style:"} ${direct.map((x) => `${code(x.name)} ${"in"} ${x.locations.map(e).join(', ')}`).join('; ')}. ${"Confirm whether the architecture permits this."}</p>` : ''}
    ${unmeasured.length ? `<p class="note">${plural(unmeasured.length, "unmeasured token", "unmeasured tokens")}${": no public CSS name or no files in scope. These primitives reach components through styles."}</p>` : ''}
    <h3 id="soltos">${"Hardcoded values"}</h3>
    <p class="lead">${"Typography declarations without tokens, with the closest step for each value and the most similar style for the entire rule."}</p>
    ${r.hardcodes.length ? `<ul class="rows">${looseRows}</ul>` : `<p class="empty-state">${r.files.length ? "No hardcoded typography declarations in the supplied files." : "Not measured: no consumer files supplied."}</p>`}
  </section>

  <section id="documentacao" aria-labelledby="documentacao-title">
    ${head('documentacao', "Documentation")}
    <p class="lead">${"Missing fields and documented values that differ from the source."}</p>
    ${gaps.length ? `<ul class="rows">${docRows}</ul>` : `<p class="empty-state">${"No gaps in the verified fields."}</p>`}
    ${complete.length ? `<details><summary>${renderIcon('Add01', 14)}${plural(complete.length, "complete token", "complete tokens")}</summary><ul>${complete.map((x) => `<li>${code(x.name)}<span>${e(x.purpose)}</span></li>`).join('')}</ul></details>` : ''}
  </section>

  <footer>${"Source: supplied inventory and"} ${r.files.length ? r.files.map(e).join(', ') : "no consumer files"}. ${"Base of "}${r.base}${" px per rem."} ${"Results apply to this scope."}</footer>
</main>
<div class="fade" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
<nav class="dock" aria-label="${'Sections'}"><a href="#resumo" aria-current="location">${"Summary"}</a><a href="#escala">${"Scale"}</a><a href="#estilos">${"Styles"}</a><a href="#leitura">${"Readability"}</a><a href="#uso">${"Usage"}</a><a href="#documentacao">Docs</a></nav>
<script>
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const links=$$('.dock a');
for(const a of $$('.audit-tasks a[data-filter]'))a.addEventListener('click',()=>{
 const [group,value]=a.dataset.filter.split(':');
 document.querySelector('[data-target="'+group+'"] [data-value="'+value+'"]')?.click();
});
const io=new IntersectionObserver(entries=>{for(const en of entries){if(!en.isIntersecting)continue;for(const a of links){if(a.getAttribute('href')==='#'+en.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}},{rootMargin:'-40% 0px -55% 0px'});
for(const a of links){const s=document.querySelector(a.getAttribute('href'));if(s)io.observe(s);}
function update(name,unit){const rows=$$('[data-list="'+name+'"] > li'),n=rows.filter(r=>!r.hidden).length;const out=document.querySelector('[data-shown="'+name+'"]');if(out)out.textContent=n===rows.length?rows.length.toLocaleString('${lang}')+' '+unit[rows.length===1?0:1]:n.toLocaleString('${lang}')+' ${'of'} '+rows.length.toLocaleString('${lang}');const empty=document.querySelector('[data-empty="'+name+'"]');if(empty)empty.hidden=n>0;}
const search=document.querySelector('[data-search]');
if(search)search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();for(const r of $$('[data-list="styles"] > li'))r.hidden=!!q&&!r.dataset.search.includes(q);update('styles',['style','styles']);});
for(const g of $$('.segmented')){g.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;for(const x of g.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));const v=b.dataset.value,target=g.dataset.target;
 if(target==='mode'){document.body.dataset.mode=v;}
 else if(target==='findings'){for(const r of $$('[data-list="findings"] > li'))r.hidden=v!=='all'&&r.dataset.level!==v;update('findings',['finding','findings']);}
 else{const list=document.querySelector('[data-list="usage"]'),rows=$$(':scope > li',list);rows.sort((a,b)=>(v==='asc'?a.dataset.count-b.dataset.count:b.dataset.count-a.dataset.count)||a.dataset.name.localeCompare(b.dataset.name));for(const r of rows){const c=Number(r.dataset.count);r.hidden=v==='zero'?c!==0:v==='asc'?c===0:false;list.append(r);}update('usage',['style','styles']);}});}
${overviewScript}
</script>
</body>
</html>
`;
}
