// Relatório de cores em HTML estático. Linguagem visual: página clara, escala de 13 a 16 px,
// linhas quase invisíveis e um dock flutuante; os valores vêm de analyze() em color-report.mjs.
import { renderOverview, overviewStyles, overviewScript } from './audit-overview.mjs';
import { reportTheme } from './report-theme.mjs';
import { iconLicense, renderIcon } from './report-icons.mjs';

const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function render(r) {
const lang = 'en';
const ratio = (n) => n.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const minimum = (n) => n.toLocaleString(lang, { maximumFractionDigits: 2 });
const plural = (n, one, many) => `${n.toLocaleString(lang)} ${n === 1 ? one : many}`;
const title = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const code = (v) => `<code>${e(v)}</code>`;
const STATUS = {
  Falha: ['fail', 'Fail'],
  'Passa · margem <10%': ['near', "Narrow margin"],
  Passa: ['pass', 'Pass'],
  'Não verificado': ['unverified', 'Unverified'],
};
const LAYER = { primitive: "Primitive", semantic: "Semantic", component: "Component" };
const layer = (v) => LAYER[v] ?? v;
const MISSING = { purpose: "purpose", example: "example", source: "source", avoid: "when to avoid", surface: "surface" };

function sameHex(a, b) {
  const n = (h) => { let d = h.slice(1).toLowerCase(); if (d.length < 5) d = [...d].map((c) => c + c).join(''); return d.length === 6 ? d + 'ff' : d; };
  return n(a) === n(b);
}

function overview(r, gaps) {
  const failed = r.checks.filter((c) => c.status === 'Falha');
  const near = r.checks.filter((c) => c.status === 'Passa · margem <10%');
  const unknown = r.checks.filter((c) => c.status === 'Não verificado');
  const deprecated = r.inventory.filter((t) => t.deprecated && t.count > 0);
  const contrast = failed[0];
  const doc = gaps[0];
  return renderOverview({
    metrics: [
      { label: "Contrast by pair and mode", passed: r.checks.length - failed.length - unknown.length, total: r.checks.length - unknown.length },
      { label: "Documentation by token", passed: r.inventory.length - gaps.length, total: r.inventory.length },
    ],
    coverage: "Unverified pairs and usage data are excluded from the score.",
    notice: unknown.length ? plural(unknown.length, "contrast measurement without a result", "contrast measurements without a result") : !r.checks.length ? "No contrast pairs supplied" : '',
    tasks: [
      { tone: 'fail', count: failed.length, label: "Fix pairs below the minimum contrast", detail: contrast ? `${contrast.label} · ${title(contrast.mode)}: ${ratio(contrast.ratio)}:1 ${'of'} ${minimum(contrast.minimum)}:1${contrast.suggestion ? ` → ${contrast.suggestion.name ?? contrast.suggestion.color}` : ''}.` : '', href: '#contraste', filter: 'pairs:fail' },
      { tone: 'gap', count: gaps.length, label: "Update documentation", detail: doc ? `${doc.name}: ${doc.drift.length ? "published value differs from source" : `${"missing "}${MISSING[doc.missing[0]]}`}.` : '', href: '#documentacao' },
      { tone: 'warn', count: unknown.length, label: "Complete contrast measurements", detail: unknown.length ? `${unknown[0].label}: ${unknown[0].reason}` : '', href: '#contraste', filter: 'pairs:unverified' },
      { tone: 'warn', count: near.length, label: "Review pairs with a narrow margin", detail: near.length ? `${near[0].label} · ${title(near[0].mode)}: ${ratio(near[0].ratio)}:1. ${"The pair passes with less than a 10% margin."}` : '', href: '#contraste', filter: 'pairs:near' },
      { tone: 'warn', count: deprecated.length, label: "Migrate deprecated tokens still in use", detail: deprecated.length ? `${deprecated[0].name} · ${plural(deprecated[0].count, "reference", "references")} ${"in scope."}` : '', href: '#uso', filter: 'usage:desc' },
    ],
  });
}

function specimen(fg, bg, text = 'Ag') {
  return `<span class="specimen" style="--fg:${e(fg)};--bg:${e(bg)}" aria-hidden="true">${text}</span>`;
}


  const { inventory, modes, checks } = r;
  const byName = new Map(inventory.map((x) => [x.name, x]));
  const primitives = inventory.filter((x) => x.layer === 'primitive');
  const roles = inventory.filter((x) => x.layer !== 'primitive');
  const families = new Map();
  for (const x of primitives) { const f = x.family ?? "Primitives"; if (!families.has(f)) families.set(f, []); families.get(f).push(x); }
  const first = modes[0];

  const head = (id, name, aside = '') => `<div class="section-head"><h2 id="${id}-title">${name}</h2><span class="rule" aria-hidden="true"></span>${aside}</div>`;
  const segmented = (label, target, options) => `<div class="segmented" role="group" aria-label="${e(label)}" data-target="${target}">${options.map(([v, l], i) => `<button type="button" data-value="${v}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>`;


  const palette = [...families].map(([family, list]) => `<div class="family"><p class="family-name">${e(family)} <span>${list.length}</span></p><ol class="ramp">${list.map((x) => {
    const hex = x.values[first].hex;
    return `<li><span class="swatch" style="--c:${e(hex)}"></span><span class="step">${e(x.name.split('.').at(-1))}</span><code>${e(hex)}</code></li>`;
  }).join('')}</ol></div>`).join('');

  const roleRows = roles.map((x) => `<li class="role" data-search="${e([x.name, layer(x.layer), ...modes.flatMap((m) => [x.values[m].hex, ...x.values[m].path])].join(' ').toLowerCase())}"><div class="role-name">${code(x.name)}<span>${e(x.purpose ?? "No purpose recorded")}</span></div>${modes.map((m) => {
    const v = x.values[m];
    const surface = byName.get(x.surface);
    const tile = surface ? specimen(v.hex, surface.values[m].hex) : `<span class="specimen fill" style="--bg:${e(v.hex)}" aria-hidden="true"></span>`;
    return `<div class="role-mode"><span class="mode-label">${e(title(m))}</span>${tile}<span><code>${e(v.hex)}</code><small>${e(v.path.slice(1).join(' → ') || "direct value")}</small></span></div>`;
  }).join('')}</li>`).join('');

  const pairs = new Map();
  for (const c of checks) { if (!pairs.has(c.label)) pairs.set(c.label, []); pairs.get(c.label).push(c); }
  const counts = { fail: 0, near: 0, unverified: 0 };
  const pairRows = [...pairs].map(([label, list]) => {
    const statuses = [...new Set(list.map((c) => STATUS[c.status][0]))];
    for (const s of statuses) if (s in counts) counts[s]++;
    const base = list[0];
    const cells = list.map((c) => {
      const [key, text] = STATUS[c.status];
      const measure = c.ratio ? `${specimen(c.fgHex, c.bgHex, 'Aa')}<span class="ratio">${ratio(c.ratio)}<span>:1</span></span>` : `<span class="specimen empty" aria-hidden="true">?</span><span class="ratio">—</span>`;
      return `<div class="pair-mode"><span class="mode-label">${e(title(c.mode))}</span>${measure}<span class="status" data-status="${key}">${text}</span></div>`;
    }).join('');
    const fixes = list.filter((c) => c.suggestion || c.reason).map((c) => c.suggestion
      ? `<div class="fix"><span class="fix-label">${e(title(c.mode))}${" · closest passing value"}</span><span class="swap"><span class="swatch sm" style="--c:${e(c.fgHex)}"></span><code>${e(c.fgHex)}</code><span class="arrow">${renderIcon('ArrowRight02', 14)}</span><span class="swatch sm" style="--c:${e(c.suggestion.color)}"></span>${code(c.suggestion.name ?? c.suggestion.color)}</span><small>${c.suggestion.name ? `${e(c.suggestion.color)} · ` : ''}${ratio(c.suggestion.ratio)}:1 · ΔEOK ${c.suggestion.delta.toLocaleString(lang, { maximumFractionDigits: 3 })} · ${e(c.suggestion.kind === 'token elegível' ? 'eligible token' : 'lightness trajectory proposal')}</small></div>`
      : `<div class="fix"><span class="fix-label">${e(title(c.mode))}${" · unverified"}</span><small>${e(c.reason)}</small></div>`).join('');
    return `<li class="pair" data-statuses="${statuses.join(' ')}"><div class="pair-name"><strong>${e(label)}</strong><span>${code(base.fg)} ${"on"} ${code(base.bg)}</span><span>${"Minimum"} ${minimum(base.minimum)}:1</span></div>${cells}${fixes}</li>`;
  }).join('');
  const contrastFilter = segmented("Filter pairs", 'pairs', [['all', `${"All"} <span>${pairs.size}</span>`], ...[['fail', "Failures"], ['near', "Narrow margin"], ['unverified', "Unverified"]].filter(([k]) => counts[k]).map(([k, l]) => [k, `${l} <span>${counts[k]}</span>`])]);

  const measured = inventory.filter((x) => x.count !== null).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const unmeasured = inventory.filter((x) => x.count === null);
  const usageRows = measured.map((x) => `<li class="usage" data-count="${x.count}" data-name="${e(x.name)}"><div class="usage-name">${code(x.name)}${x.deprecated ? `<span class="tag" data-tone="warn">${"Deprecated"}</span>` : ''}</div><span class="units" aria-hidden="true">${'<i></i>'.repeat(Math.min(x.count, 48))}${x.count > 48 ? `<em>+${x.count - 48}</em>` : ''}</span><span class="count">${x.count}</span><p class="locations">${x.locations.length ? x.locations.map(e).join(' · ') : "No references in the supplied files"}</p></li>`).join('');
  const usageFilter = segmented("Sort usage", 'usage', [['desc', "Most used"], ['asc', "Least used"], ['zero', "Unused"]]);

  const gaps = inventory.filter((x) => x.missing.length || x.drift.length);
  const complete = inventory.filter((x) => !x.missing.length && !x.drift.length);
  const docRows = gaps.map((x) => `<li class="doc"><div class="doc-name">${code(x.name)}<span>${e(layer(x.layer))}</span></div><p>${e(x.purpose ?? "No purpose recorded")}</p><ul class="issues">${x.missing.map((k) => `<li>${"Missing"} ${MISSING[k] ?? k}</li>`).join('')}${x.drift.map((m) => `<li>${e(title(m))}: ${"documented"} <code>${e(x.documentedValues[m])}</code>, ${"actual"} <code>${e(x.values[m].hex)}</code></li>`).join('')}</ul></li>`).join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
${iconLicense}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(r.title)}${" · Colors"}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${reportTheme}
:root{--radius:.5rem;--radius-sm:calc(var(--radius)*.5);--radius-lg:calc(var(--radius)*1.5);--radius-pill:calc(var(--radius)*999);--ease:cubic-bezier(.23,1,.32,1);--mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;color-scheme:light}
*{box-sizing:border-box}html{background:var(--canvas);-webkit-text-size-adjust:100%}
@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
body{margin:0;color:var(--body);font:400 15px/26px Inter,ui-sans-serif,system-ui,sans-serif;text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","ss01"}
code{font:400 13px/19.5px var(--mono);color:var(--ink)}
small{display:block;color:var(--muted);font-size:13px;line-height:19.5px}
a{color:inherit}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px;border-radius:var(--radius-sm)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
main{max-width:720px;margin:0 auto;padding:100px 24px 180px}
section{margin-top:104px;scroll-margin-top:48px}
ol,ul{list-style:none;margin:0;padding:0}
p{margin:0}

.intro{display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px 14px;align-items:center}
.mark{display:flex;width:56px;height:56px;border-radius:var(--radius);overflow:hidden;box-shadow:0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.mark i{flex:1}
h1{margin:4px 0 0;font-size:15px;line-height:18px;font-weight:500;color:var(--ink)}
.subtitle{color:var(--muted);font-size:15px;line-height:18px}
.scope{grid-column:1/-1;max-width:600px;font-size:13px;line-height:1.5;color:var(--muted)}

.section-head{display:flex;align-items:center;gap:14px;margin-bottom:8px}
h2{margin:0;font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:var(--ink)}
.rule{flex:1;height:1px;background:var(--line)}
.lead{color:var(--muted);font-size:14px;line-height:22.4px;max-width:560px}
.tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 8px}
.shown{color:var(--muted);font-size:13px;line-height:19.5px}

.segmented{display:inline-flex;gap:2px;padding:3px;border-radius:var(--radius-pill);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.segmented button{font:500 13px/19.5px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--muted);background:transparent;border:0;border-radius:var(--radius-pill);padding:5px 12px;cursor:pointer;transition:color 160ms var(--ease),background-color 160ms var(--ease);touch-action:manipulation}
.segmented button span{color:var(--muted);font-variant-numeric:tabular-nums;margin-left:2px}
.segmented button[aria-pressed=true]{color:var(--ink);background:var(--bg);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 6%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.search{display:flex;align-items:center;gap:8px;width:min(100%,280px);padding:0 14px;height:34px;border-radius:var(--radius-pill);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.search svg{flex:none;color:var(--muted)}
.search input{flex:1;min-width:0;border:0;background:transparent;font:400 14px/20px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--ink);outline:0}
.search:focus-within{box-shadow:inset 0 0 0 1px var(--ink)}
.search input::placeholder{color:var(--muted)}

.family{margin-top:28px}
.family-name{font-size:14px;line-height:20px;color:var(--ink);font-weight:500;margin-bottom:12px}
.family-name span{color:var(--muted);font-weight:400;margin-left:4px}
.ramp{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:20px 8px}
.ramp li{display:grid;gap:2px;justify-items:start}
.swatch{display:block;width:36px;height:36px;border-radius:var(--radius-pill);background:var(--c);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 10%,transparent);margin-bottom:8px}
.swatch.sm{width:16px;height:16px;margin:0}
.step{font-size:13px;line-height:19.5px;color:var(--ink);font-weight:500}
.ramp code{font-size:12px;line-height:18px;color:var(--muted)}

.rows{border-top:1px solid var(--line)}
.rows>li{border-bottom:1px solid var(--line)}
.rows>li[hidden]{display:none}
.empty-state{padding:24px 0;color:var(--muted);font-size:14px}
.specimen{display:inline-grid;place-items:center;flex:none;width:44px;height:32px;border-radius:var(--radius-sm);background:var(--bg);color:var(--fg);font:500 14px/1 Inter,ui-sans-serif,system-ui,sans-serif;box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 10%,transparent)}
.specimen.fill{background:var(--bg)}
.specimen.empty{color:var(--muted);background:var(--surface)}
.mode-label{display:none}

.roles-head,.role{display:grid;grid-template-columns:minmax(0,1.15fr) repeat(${modes.length},minmax(0,1fr));gap:20px;align-items:center}
.roles-head{padding:0 0 10px;color:var(--muted);font-size:13px;line-height:19.5px}
.role{padding:16px 0}
.role-name{display:grid;gap:2px;min-width:0}
.role-name span{font-size:13px;line-height:19.5px;color:var(--muted)}
.role-mode{display:flex;align-items:center;gap:12px;min-width:0}
.role-mode small{font-family:var(--mono);font-size:12px;line-height:18px;overflow-wrap:anywhere}

.pairs-head,.pair{display:grid;grid-template-columns:minmax(0,1.15fr) repeat(${modes.length},minmax(0,1fr));gap:20px;align-items:center}
.pairs-head{padding:0 0 10px;color:var(--muted);font-size:13px;line-height:19.5px}
.pair{padding:18px 0}
.pair-name{display:grid;gap:2px;min-width:0}
.pair-name strong{font-weight:500;color:var(--ink);font-size:14px;line-height:20px}
.pair-name span{font-size:13px;line-height:19.5px;color:var(--muted)}
.pair-name code{font-size:12.5px;color:var(--body)}
.pair-mode{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.ratio{font-size:15px;line-height:20px;font-weight:500;color:var(--ink);font-variant-numeric:tabular-nums;min-width:44px}
.ratio span{color:var(--muted);font-weight:400}
.status{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:var(--radius-pill);font-size:12px;line-height:18px;font-weight:500;white-space:nowrap;background:var(--badge-bg);color:var(--badge-fg)}
.status[data-status=unverified]{color:var(--muted);box-shadow:inset 0 0 0 1px var(--line-strong);background:repeating-linear-gradient(135deg,transparent 0 4px,color-mix(in oklch,var(--color-gray-950) 4%,transparent) 4px 5px)}
.fix{grid-column:1/-1;display:grid;gap:6px;padding:14px 16px;border-radius:var(--radius);background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 6%,transparent)}
.fix-label{font-size:13px;line-height:19.5px;color:var(--muted)}
.swap{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.arrow{color:var(--muted);margin:0 4px}
.arrow svg{display:block}

.usage{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr) 32px;gap:6px 20px;align-items:center;padding:16px 0}
.usage-name{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
.tag{font-size:12px;line-height:18px;font-weight:500;color:var(--badge-fg,var(--ink));background:var(--badge-bg);padding:1px 8px;border-radius:var(--radius-pill)}
.tag:not([data-tone]){box-shadow:inset 0 0 0 1px var(--line-strong)}
.units{display:flex;flex-wrap:wrap;gap:3px}
.units i{width:10px;height:10px;border-radius:calc(var(--radius-sm)*.5);background:var(--usage-mark)}
.units em{font-style:normal;font-size:12px;color:var(--muted)}
.count{text-align:right;font-variant-numeric:tabular-nums;font-weight:500;color:var(--ink);font-size:15px}
.locations{grid-column:1/-1;font-family:var(--mono);font-size:12px;line-height:18px;color:var(--muted);overflow-wrap:anywhere}
.note{margin-top:16px;font-size:13px;line-height:19.5px;color:var(--muted)}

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

@media (hover:hover) and (pointer:fine){
  .segmented button:hover{color:var(--ink)}
  .dock a:hover{color:var(--ink)}
}
@media (max-width:640px){
  main{padding:56px 20px 160px}
  section{margin-top:80px}
  .roles-head,.pairs-head{display:none}
  .role,.pair{grid-template-columns:repeat(${modes.length},minmax(0,1fr));gap:14px 16px}
  .role-name,.pair-name{grid-column:1/-1}
  .role-mode,.pair-mode{flex-direction:column;align-items:flex-start;gap:8px}
  .mode-label{display:block;font-size:12px;line-height:18px;color:var(--muted)}
  .usage{grid-template-columns:minmax(0,1fr) 32px}
  .units{grid-column:1/-1;grid-row:2}
  .doc,details li{grid-template-columns:1fr}
  .issues{grid-column:1}
  .dock a{padding:6px 10px}
  .tools{flex-direction:column;align-items:stretch}
  .segmented{align-self:flex-start;max-width:100%;overflow-x:auto}
  .search{width:100%}
}
@media (pointer:coarse){.search input{font-size:16px}}
${overviewStyles}
</style>
</head>
<body>
<main>
  <div id="resumo">
  <header class="intro">
    <span class="mark" aria-hidden="true">${primitives.map((x) => `<i style="background:${e(x.values[first].hex)}"></i>`).join('')}</span>
    <div><h1>${e(r.title)}</h1><p class="subtitle">${"Colors · "}${modes.map(title).join(' and ')} · ${plural(r.files.length, "consumer file", "consumer files")}</p></div>
    <p class="scope">${e(r.scope)}</p>
  </header>
  ${overview(r, gaps)}
  </div>

  <section id="tokens" aria-labelledby="tokens-title">
    ${head('tokens', 'Tokens')}
    <p class="lead">${"The source scale and each role’s resolved value in each mode."}</p>
    ${palette}
    <div class="tools"><label class="search">${renderIcon('Search01')}<span class="sr-only">${"Search role"}</span><input type="search" data-search placeholder="${"Search role or value"}" autocomplete="off"></label><span class="shown" data-shown="roles" aria-live="polite">${plural(roles.length, "role", "roles")}</span></div>
    <div class="roles-head" aria-hidden="true"><span>${"Role"}</span>${modes.map((m) => `<span>${e(title(m))}</span>`).join('')}</div>
    <ul class="rows" data-list="roles">${roleRows}</ul>
    <p class="empty-state" data-empty="roles" hidden>${"No roles match the search."}</p>
  </section>

  <section id="contraste" aria-labelledby="contraste-title">
    ${head('contraste', "Contrast")}
    <p class="lead">${"Ratio measured on the composited pair. When a pair fails, the suggestion keeps the surface and replaces the foreground with the closest passing option."}</p>
    <div class="tools">${contrastFilter}<span class="shown" data-shown="pairs" aria-live="polite">${plural(pairs.size, "pair", "pairs")}</span></div>
    <div class="pairs-head" aria-hidden="true"><span>${"Pair"}</span>${modes.map((m) => `<span>${e(title(m))}</span>`).join('')}</div>
    <ul class="rows" data-list="pairs">${pairRows}</ul>
    <p class="empty-state" data-empty="pairs" hidden>${"No pairs match this filter."}</p>
  </section>

  <section id="uso" aria-labelledby="uso-title">
    ${head('uso', "Usage")}
    <p class="lead">${"Each square is a <code>var()</code> reference in the supplied files. This does not measure traffic or Figma instances."}</p>
    ${measured.length ? `<div class="tools">${usageFilter}<span class="shown" data-shown="usage" aria-live="polite">${plural(measured.length, "role", "roles")}</span></div>
    <ul class="rows" data-list="usage">${usageRows}</ul>
    <p class="empty-state" data-empty="usage" hidden>${"No unused roles in this scope."}</p>` : `<p class="empty-state">${"Usage not measured: no consumer files were supplied."}</p>`}
    ${unmeasured.length ? `<p class="note">${plural(unmeasured.length, "unmeasured token", "unmeasured tokens")}${": no public CSS name or no files in scope. Primitives reach components through roles."}</p>` : ''}
  </section>

  <section id="documentacao" aria-labelledby="documentacao-title">
    ${head('documentacao', "Documentation")}
    <p class="lead">${"Missing fields and documented values that differ from the source."}</p>
    ${gaps.length ? `<ul class="rows">${docRows}</ul>` : `<p class="empty-state">${"No gaps in the verified fields."}</p>`}
    ${complete.length ? `<details><summary>${renderIcon('Add01', 14)}${plural(complete.length, "complete token", "complete tokens")}</summary><ul>${complete.map((x) => `<li>${code(x.name)}<span>${e(x.purpose)}</span></li>`).join('')}</ul></details>` : ''}
  </section>

  <footer>${"Source: supplied inventory and"} ${r.files.length ? r.files.map(e).join(', ') : "no consumer files"}. ${"Results apply to this scope."}</footer>
</main>
<div class="fade" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
<nav class="dock" aria-label="${'Sections'}"><a href="#resumo" aria-current="location">${"Summary"}</a><a href="#tokens">Tokens</a><a href="#contraste">${"Contrast"}</a><a href="#uso">${"Usage"}</a><a href="#documentacao">Docs</a></nav>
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
if(search)search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();for(const r of $$('[data-list="roles"] > li'))r.hidden=!!q&&!r.dataset.search.includes(q);update('roles',['role','roles']);});
for(const g of $$('.segmented')){g.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;for(const x of g.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));const v=b.dataset.value;
 if(g.dataset.target==='pairs'){for(const r of $$('[data-list="pairs"] > li'))r.hidden=v!=='all'&&!r.dataset.statuses.split(' ').includes(v);update('pairs',['pair','pairs']);}
 else{const list=document.querySelector('[data-list="usage"]'),rows=$$(':scope > li',list);rows.sort((a,b)=>(v==='asc'?a.dataset.count-b.dataset.count:b.dataset.count-a.dataset.count)||a.dataset.name.localeCompare(b.dataset.name));for(const r of rows){const c=Number(r.dataset.count);r.hidden=v==='zero'?c!==0:v==='asc'?c===0:false;list.append(r);}update('usage',['role','roles']);}});}
${overviewScript}
</script>
</body>
</html>
`;
}
