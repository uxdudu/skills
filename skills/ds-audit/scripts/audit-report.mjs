// Junta os achados de uma ou mais fontes (código, Figma) numa nota de 0 a 100 e nos locais a corrigir.
// Usage: node audit-report.mjs --findings code.json [figma.json ...] [--weights tokens=40,componentes=40] [--truth "texto"] [--title "texto"] --out pasta
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderOverview, overviewStyles, overviewScript } from './audit-overview.mjs';
import { reportTheme } from './report-theme.mjs';
import { iconLicense, renderIcon } from './report-icons.mjs';

import { number, count, category, categoryIds, severity, rule as ruleLabel, band } from './report-text.mjs';
const DEFAULT_WEIGHT = { tokens: 40, componentes: 40, variantes: 10, figma: 10 };
const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function score(sources, weights = {}) {
  const checks = {}, findings = [];
  for (const src of sources) {
    for (const [cat, c] of Object.entries(src.checks ?? {})) { checks[cat] ??= { checked: 0, passed: 0 }; checks[cat].checked += c.checked; checks[cat].passed += c.passed; }
    for (const f of src.findings ?? []) findings.push(f);
  }
  const w = { ...DEFAULT_WEIGHT, ...weights };
  const categories = Object.entries(checks).filter(([, c]) => c.checked > 0).map(([id, c]) => ({ id, label: category(id), weight: w[id] ?? 10, ...c, score: (c.passed * 100) / c.checked }));
  const sum = categories.reduce((t, c) => t + c.weight, 0);
  const overall = categories.length ? Math.floor(categories.reduce((t, c) => t + c.score * c.weight, 0) / sum) : null;
  for (const c of categories) c.share = sum ? Math.round((c.weight / sum) * 100) : 0;
  return { overall, categories, findings, unmeasured: categoryIds.filter((id) => !categories.some((c) => c.id === id)) };
}

export function markdown(result, title) {
  const lines = [`# ${title ?? 'Design system adherence audit'}`, '', `**Score: ${result.overall ?? 'not measured'}${result.overall == null ? '' : ' / 100'}**`, '', '| Category | Score | Compliant items | Weight |', '| --- | ---: | ---: | ---: |'];
  for (const c of result.categories) lines.push(`| ${category(c.id)} | ${Math.floor(c.score)} | ${count(c.passed, c.checked)} | ${c.share}% |`);
  if (result.unmeasured.length) lines.push('', `Not measured: ${result.unmeasured.map((id) => category(id)).join(', ')}.`);
  lines.push('', `## What to correct`, '', '| Priority | Location | Found | Use instead | Reason |', '| --- | --- | --- | --- | --- |');
  const order = { high: 0, medium: 1, low: 2 };
  for (const f of [...result.findings].sort((a, b) => order[a.severity] - order[b.severity] || a.file.localeCompare(b.file) || a.line - b.line))
    lines.push(`| ${severity(f.severity)} | \`${f.file}${f.line ? ':' + f.line : ''}\` | \`${f.found}\` | ${f.expected ? '`' + f.expected + '`' : '—'} | ${f.message} |`);
  return lines.join('\n') + '\n';
}

export function render(result, { title, truth = '', scope = '' } = {}) {
  const n = number;
  title ??= 'Design system adherence';
  const groups = new Map();
  for (const f of result.findings) { const k = f.rule; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(f); }
  const tasks = [...groups].map(([rule, list]) => ({ tone: list.some((f) => f.severity === 'high') ? 'fail' : 'warn', count: list.length, label: ruleLabel(rule), detail: `${list[0].file}${list[0].line ? ':' + list[0].line : ''} · ${list[0].found}${list[0].expected ? ' → ' + list[0].expected : ''}`, href: `#local-${rule}` }))
    .sort((a, b) => (a.tone === 'fail' ? 0 : 1) - (b.tone === 'fail' ? 0 : 1) || b.count - a.count);
  const [bandLabel, bandKey] = result.overall == null ? ['Not measured', 'near'] : band(result.overall);
  const overview = renderOverview({
    metrics: result.categories.map((c) => ({ label: `${category(c.id)} · weight ${c.share}%`, passed: c.passed, total: c.checked })), tasks, score: result.overall, scale: '/100', coverage: 'The score is the weighted average of the measured categories. Categories with no checked items are excluded and do not count as zero.',
    caption: `<strong>${bandLabel}</strong> · ${result.categories.map((c) => `${e(category(c.id))} ${Math.floor(c.score)}`).join(' · ') || 'nothing measured'}`, legend: ['compliant points', 'points to recover'], notice: result.unmeasured.length ? `Not measured: ${result.unmeasured.map((id) => category(id)).join(', ')}.` : '',
  });
  const rows = [...groups].map(([rule, list]) => `<section class="grp" id="local-${e(rule)}"><h3>${e(ruleLabel(rule))} <span>${n(list.length)}</span></h3><ul class="rows">${list.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line).map((f) => `<li class="loc"><div class="where"><code>${e(f.file)}${f.line ? ':' + f.line : ''}</code><span class="sev" data-s="${e(f.severity)}">${e(severity(f.severity))}</span></div><p><code>${e(f.found)}</code>${f.expected ? `<span class="arrow">${renderIcon('ArrowRight02', 14)}</span><code>${e(f.expected)}</code>${f.suggestion?.value ? `<small class="inline">${e(f.suggestion.value)}${f.suggestion.exact === false ? ' · close match, confirm' : ''}</small>` : ''}` : ''}</p><small>${e(f.message)}</small></li>`).join('')}</ul></section>`).join('');
  const cats = result.categories.map((c) => { const [l, k] = band(c.score); return `<li class="cat"><div class="cat-name"><strong>${e(category(c.id))}</strong><small>${count(c.passed, c.checked)} compliant items · weight ${c.share}%</small></div><div class="bar" aria-hidden="true"><i style="width:${Math.floor(c.score)}%" data-k="${k}"></i></div><span class="cat-score">${Math.floor(c.score)}</span><span class="status" data-status="${k}">${l}</span></li>`; }).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
${iconLicense}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${reportTheme}
:root{--radius:.5rem;--radius-lg:calc(var(--radius)*1.5);--radius-pill:999px;--ease:cubic-bezier(.23,1,.32,1);--mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;color-scheme:light}
*{box-sizing:border-box}html{background:var(--canvas)}
body{margin:0;color:var(--body);font:400 15px/26px Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
code{font:400 12.5px/19px var(--mono);color:var(--ink);overflow-wrap:anywhere}small{display:block;color:var(--muted);font-size:13px;line-height:19.5px}
main{max-width:720px;margin:0 auto;padding:100px 24px 180px}section{margin-top:104px;scroll-margin-top:48px}ul{list-style:none;margin:0;padding:0}p{margin:0}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px;border-radius:4px}
h1{margin:4px 0 0;font-size:15px;line-height:18px;font-weight:500;color:var(--ink)}.subtitle{color:var(--muted);font-size:15px;line-height:18px}
.intro{display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px 14px;align-items:center}.mark{display:grid;place-items:center;width:56px;height:56px;border-radius:var(--radius);background:var(--surface);color:var(--ink)}
.scope{grid-column:1/-1;max-width:600px;font-size:13px;line-height:1.5;color:var(--muted)}
.section-head{display:flex;align-items:center;gap:14px;margin-bottom:8px}h2{margin:0;font-size:16px;line-height:24px;font-weight:600;color:var(--ink)}.rule{flex:1;height:1px;background:var(--line)}
.lead{color:var(--muted);font-size:14px;line-height:22.4px;max-width:560px}
.rows{border-top:1px solid var(--line)}.rows>li{border-bottom:1px solid var(--line)}
.cat{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 40px auto;gap:16px;align-items:center;padding:16px 0}.cat-name{display:grid}.cat-name strong{font-weight:500;color:var(--ink)}
.bar{height:8px;border-radius:4px;background:var(--surface);overflow:hidden}.bar i{display:block;height:100%;border-radius:4px;background:var(--audit-pass-ink)}.bar i[data-k=near]{background:var(--audit-pending-ink)}.bar i[data-k=fail]{background:var(--fail-fg)}
.cat-score{font-size:20px;font-weight:500;color:var(--ink);font-variant-numeric:tabular-nums;text-align:right}
.status{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;font-size:12px;line-height:18px;font-weight:500;background:var(--badge-bg);color:var(--badge-fg)}
.grp{margin-top:40px}h3{margin:0 0 8px;font-size:14px;line-height:20px;font-weight:500;color:var(--ink)}h3 span{color:var(--muted);font-weight:400;margin-left:4px}
.loc{display:grid;gap:4px;padding:14px 0}.where{display:flex;justify-content:space-between;gap:12px;align-items:center}
.sev{font-size:12px;line-height:18px;font-weight:500;padding:1px 8px;border-radius:999px;background:var(--warn-bg);color:var(--warn-fg)}.sev[data-s=high]{background:var(--fail-bg);color:var(--fail-fg)}
.loc p{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}.arrow{display:inline-flex;color:var(--muted)}small.inline{display:inline;font-size:12px}
.truth{margin-top:24px;padding:16px 18px;border-radius:var(--radius-lg);box-shadow:inset 0 0 0 1px var(--line);font-size:13px;line-height:20px;color:var(--muted)}.truth strong{color:var(--ink);font-weight:500}.truth p+p{margin-top:6px}
footer{margin-top:104px;padding-top:20px;border-top:1px solid var(--line);font-size:13px;line-height:19.5px;color:var(--muted)}
.dock{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:3;display:flex;gap:2px;padding:4px 6px;border-radius:999px;background:var(--dock-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 5%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.dock a{font-size:13px;line-height:19.5px;font-weight:500;color:var(--muted);text-decoration:none;padding:6px 14px;border-radius:999px;white-space:nowrap}.dock a[aria-current]{color:var(--ink);background:var(--line)}
@media (max-width:640px){main{padding:56px 20px 160px}section{margin-top:80px}.cat{grid-template-columns:minmax(0,1fr) 40px;gap:8px 12px}.bar{grid-column:1/-1;grid-row:2}.cat .status{grid-column:1;justify-self:start}.dock a{padding:6px 8px}}
${overviewStyles}
</style></head>
<body>
<main>
<div id="resumo"><header class="intro"><span class="mark" aria-hidden="true">${renderIcon('Tick02', 26)}</span><div><h1>${e(title)}</h1><p class="subtitle">Adherence audit · ${n(result.categories.length)} ${result.categories.length === 1 ? 'category' : 'categories'} · ${n(result.findings.length)} ${result.findings.length === 1 ? 'finding' : 'findings'}</p></div>${scope ? `<p class="scope">${e(scope)}</p>` : ''}</header>
${overview}</div>
<section id="categorias" aria-labelledby="categorias-title"><div class="section-head"><h2 id="categorias-title">Categories</h2><span class="rule" aria-hidden="true"></span></div><p class="lead">Each category represents the proportion of checked items that follow the design system. The overall score weights each category according to its share.</p><ul class="rows">${cats || `<li class="cat">Nothing was measured.</li>`}</ul></section>
<section id="locais" aria-labelledby="locais-title"><div class="section-head"><h2 id="locais-title">Where to correct</h2><span class="rule" aria-hidden="true"></span></div><p class="lead">Each location shows what was found and what should be there. A “close match” means no token has the same value: confirm whether the design is correct or a token is missing.</p>${rows || `<p class="lead" style="margin-top:24px">No deviations found in the checked items.</p>`}</section>
<section id="verdade" aria-labelledby="verdade-title"><div class="section-head"><h2 id="verdade-title">Source of truth</h2><span class="rule" aria-hidden="true"></span></div><div class="truth"><p><strong>Compared with.</strong> ${e(truth || 'Not provided. Declare the source of truth before using the score to make decisions.')}</p><p><strong>Not verified.</strong> Rendered behavior, runtime-generated content, third-party components, Figma instances outside the inspected file, and props that the code scanner cannot infer.</p></div></section>
<footer>The score applies to the inspected scope. Items outside it count as neither compliant nor noncompliant.</footer>
</main>
<nav class="dock" aria-label="Sections"><a href="#resumo" aria-current="location">Summary</a><a href="#categorias">Categories</a><a href="#locais">Locations</a><a href="#verdade">Source</a></nav>
<script>
const links=[...document.querySelectorAll('.dock a')];
const io=new IntersectionObserver(es=>{for(const x of es){if(!x.isIntersecting)continue;for(const a of links)a.getAttribute('href')==='#'+x.target.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')}},{rootMargin:'-40% 0px -55% 0px'});
for(const a of links){const s=document.querySelector(a.getAttribute('href'));if(s)io.observe(s)}
${overviewScript}
</script></body></html>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = process.argv.slice(2), o = { findings: [] };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--findings') { while (a[i + 1] && !a[i + 1].startsWith('--')) o.findings.push(a[++i]); }
    else if (a[i] === '--weights') o.weights = Object.fromEntries(a[++i].split(',').map((p) => { const [k, v] = p.split('='); return [k, Number(v)]; }));
    else if (['--truth', '--title', '--scope', '--out'].includes(a[i])) o[a[i].slice(2)] = a[++i];
    else { console.error(`Unknown option: ${a[i]}`); process.exit(2); }
  }
  if (!o.findings.length || !o.out) { console.error('Usage: node audit-report.mjs --findings code.json [figma.json ...] [--weights tokens=40,componentes=40] [--truth text] [--title text] [--scope text] --out directory'); process.exit(2); }
  const sources = o.findings.map((f) => JSON.parse(readFileSync(f, 'utf8')));
  const result = score(sources, o.weights);
  mkdirSync(o.out, { recursive: true });
  writeFileSync(join(o.out, 'report.html'), render(result, o));
  writeFileSync(join(o.out, 'report.md'), markdown(result, o.title));
  writeFileSync(join(o.out, 'result.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(markdown(result, o.title).split('\n## What to correct')[0]);
}
