// Relatório de fundação em HTML estático, na mesma linguagem dos relatórios de cores e tipografia.
import { renderOverview, overviewStyles, overviewScript } from './audit-overview.mjs';
import { reportTheme } from './report-theme.mjs';
import { iconLicense, renderIcon, iconKey } from './report-icons.mjs';
import { cubicPoints } from './foundation-math.mjs';
import { FOUNDATIONS } from './foundations.mjs';

const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const title = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const code = (v) => `<code>${e(v)}</code>`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const { num, plural, LEVEL, LAYER, MISSING, RULES } = {
    num: (n, d = 2) => n == null ? '—' : (+n.toFixed(d)).toLocaleString('en'),
    plural: (n, one, many) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`,
    LEVEL: { fail: ['fail', 'Fail'], warn: ['near', 'Warning'], pass: ['pass', 'Pass'] },
    LAYER: { primitive: 'Primitive', semantic: 'Semantic', component: 'Component' },
    MISSING: { purpose: 'purpose', example: 'example', source: 'source', avoid: 'when to avoid' },
    RULES: { 'scale-order': 'Reorder the scale', 'scale-duplicate': 'Remove duplicate steps', 'off-grid': 'Align steps to the base grid', 'semantic-raw': 'Reference primitives from roles' },
};
const worst = (levels) => (levels.includes('fail') ? 'fail' : levels.includes('warn') ? 'warn' : 'pass');
const firstSentence = (s) => { const i = s.indexOf('. '); return i > 0 ? s.slice(0, i + 1) : s; };

function mark(foundation) {
  const body = {
    spacing: '<span class="mk-space"><i></i><i></i><i></i></span>',
    radius: '<span class="mk-radius"></span>',
    border: '<span class="mk-border"></span>',
    shadow: '<span class="mk-shadow"></span>',
    grid: '<span class="mk-grid"><i></i><i></i><i></i><i></i></span>',
    icons: renderIcon('Search01', 26),
    motion: `<svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true"><path d="M3 27C14 27 13 3 27 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  }[foundation];
  return `<span class="mark" aria-hidden="true">${body}</span>`;
}

function curve(p) {
  const pts = cubicPoints(p).map(([x, y]) => `${(4 + x * 48).toFixed(2)} ${(36 - y * 32).toFixed(2)}`);
  return `<svg class="curve" width="56" height="40" viewBox="0 0 56 40" fill="none" aria-hidden="true"><path d="M4 36H52M4 4V36" stroke="var(--line-strong)"/><path d="M${pts.join('L')}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
}

function specimen(t, v, r) {
  const m = v.metric;
  switch (t.kind) {
    case 'space': return `<span class="sp-space${m > 88 ? ' over' : ''}"><i style="width:${clamp(Math.abs(m), 1, 88)}px"></i></span>`;
    case 'radius': return `<span class="sp-radius" style="border-radius:${clamp(m, 0, 999)}px"></span>`;
    case 'border-width': return `<span class="sp-border" style="border-width:${clamp(m, 0, 12)}px"></span>`;
    case 'border-style': return `<span class="sp-border" style="border-width:2px;border-style:${e(v.css)}"></span>`;
    case 'shadow': return `<span class="sp-shadow" style="box-shadow:${e(v.css)}"></span>`;
    case 'breakpoint': { const max = Math.max(...r.inventory.filter((x) => x.kind === 'breakpoint').map((x) => x.values[r.modes[0]].metric), 1); return `<span class="sp-ruler"><i style="left:${clamp((m / max) * 100, 0, 100)}%"></i></span>`; }
    case 'grid': { const g = v.data, w = Math.min(Math.max(g.minWidth, r.rules.minViewport), g.maxWidth ?? Infinity); return `<span class="sp-grid" style="--m:${(g.margin / w) * 100}%;--g:${(g.gutter / w) * 100}%">${'<i></i>'.repeat(g.columns)}</span>`; }
    case 'icon-size': return `<span class="sp-icon">${renderIcon('Search01', clamp(m, 8, 56))}</span>`;
    case 'icon-stroke': return `<span class="sp-icon">${renderIcon('Search01', 28, `stroke-width:${clamp(m, 0.25, 4)}`)}</span>`;
    case 'icon-target': return `<span class="sp-target" style="width:${clamp(m, 12, 64)}px;height:${clamp(m, 12, 64)}px">${renderIcon('Search01', 16)}</span>`;
    case 'icon': { const key = iconKey(v.data.name); return `<span class="sp-icon">${key ? renderIcon(key, 24) : '<span class="sp-missing">?</span>'}</span>`; }
    case 'duration': return `<span class="sp-duration" style="--d:${m}ms"><i style="width:${clamp(m / 10, 1, 100)}%"></i><b></b></span>`;
    case 'easing': return `<span class="sp-easing" style="--e:${e(v.css)}">${curve(v.data)}<b></b></span>`;
    default: return '';
  }
}

function overview(r, groups, gaps) {
  const config = FOUNDATIONS[r.foundation];
  const titles = { ...RULES, ...config.rules };
  const failedTokens = new Set(r.findings.filter((f) => f.level === 'fail' && f.token).map((f) => f.token));
  const consumerPassed = r.consumer.filter((c) => c.passed).length;
  const deprecated = r.inventory.filter((t) => t.deprecated && t.count > 0);
  const byRule = (level) => {
    const map = new Map();
    groups.forEach((g, i) => { if (g.level !== level) return; if (!map.has(g.rule)) map.set(g.rule, { first: g, index: i, count: 0 }); map.get(g.rule).count++; });
    return [...map].map(([rule, { first, index, count }]) => ({ tone: level === 'fail' ? 'fail' : 'warn', count, label: titles[rule] ?? rule, detail: `${first.token ?? 'Consumers'}${first.modes.length && first.modes[0] ? ` · ${first.modes.map(title).join(', ')}` : ''}: ${firstSentence(first.message)}`, href: `#achado-${index}`, filter: `findings:${level}` }));
  };
  const doc = gaps[0];
  return renderOverview({
    metrics: [
      { label: 'Tokens without failures', passed: r.inventory.length - failedTokens.size, total: r.inventory.length },
      { label: 'Documentation per token', passed: r.inventory.length - gaps.length, total: r.inventory.length },
      ...(r.consumer.length ? [{ label: 'Consumer checks', passed: consumerPassed, total: r.consumer.length }] : []),
    ],
    coverage: 'Warnings, hardcoded values, and usage data are excluded from the score and listed when they need review.',
    notice: '',
    tasks: [
      ...byRule('fail'),
      { tone: 'gap', count: gaps.length, label: 'Update documentation', detail: doc ? `${doc.name}: ${doc.drift.length ? 'the published value differs from the source' : `missing ${MISSING[doc.missing[0]]}`}.` : '', href: '#documentacao' },
      { tone: 'warn', count: r.hardcodes.length, label: 'Bind hardcoded values to tokens', detail: r.hardcodes.length ? `${r.hardcodes[0].selector} · ${r.hardcodes[0].at}` : '', href: '#soltos' },
      { tone: 'warn', count: deprecated.length, label: 'Migrate deprecated tokens in use', detail: deprecated.length ? `${deprecated[0].name} · ${plural(deprecated[0].count, 'reference', 'references')} in scope.` : '', href: '#uso', filter: 'usage:desc' },
      ...byRule('warn'),
    ],
  });
}

export function render(r) {
  const config = FOUNDATIONS[r.foundation];
  const titles = { ...RULES, ...config.rules };
  const { inventory: t, modes } = r;
  const groups = [];
  for (const f of r.findings) {
    const key = `${f.token}|${f.rule}|${f.message}`;
    const g = groups.find((x) => x.key === key);
    if (g) g.modes.push(f.mode); else groups.push({ key, ...f, modes: [f.mode] });
  }
  const statusOf = new Map(t.map((x) => [x.name, worst(groups.filter((g) => g.token === x.name).map((g) => g.level))]));
  const gaps = t.filter((x) => x.missing.length || x.drift.length);
  const complete = t.filter((x) => !x.missing.length && !x.drift.length);
  const perMode = (fn) => modes.map((m, i) => `<span class="pm" data-m="${i}">${fn(m)}</span>`).join('');
  const head = (id, name) => `<div class="section-head"><h2 id="${id}-title">${name}</h2><span class="rule" aria-hidden="true"></span></div>`;
  const segmented = (label, target, options) => `<div class="segmented" role="group" aria-label="${e(label)}" data-target="${target}">${options.map(([v, l], i) => `<button type="button" data-value="${v}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>`;
  const pill = (level) => `<span class="status" data-status="${LEVEL[level][0]}">${LEVEL[level][1]}</span>`;

  const kindGroups = Object.entries(config.kinds).map(([kind, label]) => [kind, label, t.filter((x) => x.kind === kind)]).filter(([, , list]) => list.length);
  const tokenRow = (x) => `<li class="token${x.kind === 'grid' ? ' wide' : ''}" data-search="${e([x.name, x.purpose ?? '', LAYER[x.layer] ?? x.layer, ...modes.map((m) => x.values[m].value)].join(' ').toLowerCase())}">
      <span class="spec">${perMode((m) => specimen(x, x.values[m], r))}</span>
      <span class="token-name">${code(x.name)}<span>${e(LAYER[x.layer] ?? x.layer)}${x.purpose ? ` · ${e(x.purpose)}` : ''}</span></span>
      <span class="token-value">${perMode((m) => `${code(x.values[m].value)}<small>${[x.values[m].detail, x.values[m].path.length > 1 ? x.values[m].path.slice(1).join(' → ') : ''].filter(Boolean).map(e).join(' · ')}</small>`)}</span>
      <span class="token-tags">${x.deprecated ? `<span class="tag" data-tone="warn">Deprecated</span>` : ''}${pill(statusOf.get(x.name))}</span>
    </li>`;
  const tokenGroups = kindGroups.map(([kind, label, list]) => `<h3>${e(label)} <span>${num(list.length)}</span></h3><ul class="rows" data-list="tokens">${list.map(tokenRow).join('')}</ul>`).join('');

  const nested = (r.nested ?? []).length ? `<h3>Nested radii <span>${num(new Set(r.nested.map((p) => p.label)).size)}</span></h3><p class="lead">The inner radius follows the outer curve when it equals the outer radius minus the padding between surfaces.</p><ul class="rows">${[...new Set(r.nested.map((p) => p.label))].map((label) => `<li class="nested">${perMode((m) => { const p = r.nested.find((x) => x.label === label && x.mode === m); return `<span class="nest-demo" style="border-radius:${clamp(p.outerPx, 0, 48)}px;padding:${clamp(p.padding, 2, 24)}px"><i style="border-radius:${clamp(p.innerPx, 0, 48)}px"></i></span><span class="nest-copy"><strong>${e(label)}</strong><small>${code(p.outer)} ${num(p.outerPx)} px · padding ${num(p.padding)} px · ${code(p.inner)} ${num(p.innerPx)} px · expected ${num(p.expected)} px</small></span>${pill(p.status)}`; })}</li>`).join('')}</ul>` : '';

  const counts = { fail: groups.filter((g) => g.level === 'fail').length, warn: groups.filter((g) => g.level === 'warn').length };
  const findingRows = groups.map((g, i) => `<li id="achado-${i}" class="finding" data-level="${g.level}"><div class="finding-head"><span class="finding-name">${g.token ? code(g.token) : `<strong>Consumers</strong>`}<span>${e(titles[g.rule] ?? g.rule)}${g.modes[0] ? ` · ${g.modes.length === modes.length ? 'all modes' : e(g.modes.map(title).join(', '))}` : ''}${g.at ? ` · ${e(g.at)}` : ''}</span></span>${pill(g.level)}</div><p>${e(g.message)}</p>${g.suggestion ? `<div class="fix"><span class="fix-label">${g.suggestion.name ? 'Closest qualifying token' : 'Suggested value'}</span><span class="swap">${g.suggestion.name ? code(g.suggestion.name) : ''}<span>${e(g.suggestion.value)}</span></span></div>` : ''}</li>`).join('');
  const passedConsumer = r.consumer.filter((c) => c.passed);

  const measured = t.filter((x) => x.count !== null).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const unmeasured = t.filter((x) => x.count === null);
  const usageRows = measured.map((x) => `<li class="usage" data-count="${x.count}" data-name="${e(x.name)}"><div class="usage-name">${code(x.name)}${x.deprecated ? `<span class="tag" data-tone="warn">Deprecated</span>` : ''}</div><span class="units" aria-hidden="true">${'<i></i>'.repeat(Math.min(x.count, 48))}${x.count > 48 ? `<em>+${num(x.count - 48)}</em>` : ''}</span><span class="count">${num(x.count)}</span><p class="locations">${x.locations.length ? x.locations.map(e).join(' · ') : 'No references in supplied files'}</p></li>`).join('');
  const semanticKinds = new Set(t.filter((x) => x.layer !== 'primitive').map((x) => x.kind));
  const direct = t.filter((x) => x.layer === 'primitive' && x.count > 0 && semanticKinds.has(x.kind));
  const looseRows = r.hardcodes.map((h) => `<li class="loose"><div class="loose-head">${code(h.selector)}<small>${e(h.at)}</small></div><ul class="decls">${h.declarations.map((d) => `<li>${code(`${d.prop}: ${d.value}`)}${d.parts.map((p) => `<span class="arrow">${renderIcon('ArrowRight02', 14)}</span>${p.suggestion ? `${code(p.suggestion.name)}<small class="inline">${p.suggestion.delta === 0 ? 'same value' : `${e(p.suggestion.value)} for ${e(p.raw)}`}</small>` : `<small class="inline">no equivalent token for ${e(p.raw)}</small>`}`).join('')}</li>`).join('')}</ul></li>`).join('');
  const docRows = gaps.map((x) => `<li class="doc"><div class="doc-name">${code(x.name)}<span>${e(LAYER[x.layer] ?? x.layer)}</span></div><p>${e(x.purpose ?? 'No purpose recorded')}</p><ul class="issues">${x.missing.map((k) => `<li>Missing ${MISSING[k] ?? k}</li>`).join('')}${x.drift.map((d) => `<li>${e(title(d.mode))}: documented <code>${e(d.documented)}</code>, actual <code>${e(d.actual)}</code></li>`).join('')}</ul></li>`).join('');
  const modeCss = modes.map((_, i) => `body[data-mode="${i}"] [data-m]:not([data-m="${i}"]){display:none}`).join('\n');
  const modeSwitch = modes.length > 1 ? segmented('Displayed mode', 'mode', modes.map((m, i) => [i, e(title(m))])) : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${iconLicense}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(r.title)} · ${e(r.label)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${reportTheme}
:root{--radius:.5rem;--radius-sm:calc(var(--radius)*.5);--radius-lg:calc(var(--radius)*1.5);--radius-pill:calc(var(--radius)*999);--ease:cubic-bezier(.23,1,.32,1);--mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;color-scheme:light}
*{box-sizing:border-box}html{background:var(--canvas);-webkit-text-size-adjust:100%}
@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
body{margin:0;color:var(--body);font:400 15px/26px Inter,ui-sans-serif,system-ui,sans-serif;text-rendering:optimizeLegibility;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}
code{font:400 13px/19.5px var(--mono);color:var(--ink);overflow-wrap:anywhere}
small{display:block;color:var(--muted);font-size:13px;line-height:19.5px}
a{color:inherit}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px;border-radius:var(--radius-sm)}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
main{max-width:720px;margin:0 auto;padding:100px 24px 180px}
section{margin-top:104px;scroll-margin-top:48px}
ol,ul{list-style:none;margin:0;padding:0}
p{margin:0}
.tag{display:inline-flex;align-items:center;font-size:12px;line-height:18px;font-weight:500;color:var(--badge-fg,var(--ink));background:var(--badge-bg);padding:1px 8px;border-radius:var(--radius-pill);white-space:nowrap}

.intro{display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px 14px;align-items:center}
.mark{display:grid;place-items:center;width:56px;height:56px;border-radius:var(--radius);background:var(--surface);color:var(--ink)}
.mk-space{display:grid;gap:4px;justify-items:start}.mk-space i{height:4px;border-radius:1px;background:var(--usage-mark)}.mk-space i:nth-child(1){width:8px}.mk-space i:nth-child(2){width:16px}.mk-space i:nth-child(3){width:28px}
.mk-radius{width:26px;height:26px;border:1.5px solid var(--ink);border-right:0;border-bottom:0;border-top-left-radius:14px;transform:translate(3px,3px)}
.mk-border{width:28px;height:22px;border:3px solid var(--ink);border-radius:4px}
.mk-shadow{width:28px;height:22px;border-radius:5px;background:var(--canvas);box-shadow:0 1px 2px rgb(0 0 0 / .08),0 6px 14px -4px rgb(0 0 0 / .22)}
.mk-grid{display:flex;gap:3px}.mk-grid i{width:5px;height:26px;border-radius:1px;background:var(--usage-mark);opacity:.75}
h1{margin:4px 0 0;font-size:15px;line-height:18px;font-weight:500;color:var(--ink)}
.subtitle{color:var(--muted);font-size:15px;line-height:18px}
.scope{grid-column:1/-1;max-width:600px;font-size:13px;line-height:1.5;color:var(--muted);text-wrap:pretty}

.section-head{display:flex;align-items:center;gap:14px;margin-bottom:8px}
h2{margin:0;font-size:16px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:var(--ink)}
h3{margin:48px 0 8px;font-size:14px;line-height:20px;font-weight:500;color:var(--ink)}
h3 span{color:var(--muted);font-weight:400;margin-left:4px}
.rule{flex:1;height:1px;background:var(--line)}
.lead{color:var(--muted);font-size:14px;line-height:22.4px;max-width:560px;text-wrap:pretty}
.lead code{font-size:12.5px;color:var(--body)}
h3+.lead{margin-bottom:12px}
.tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 8px}
.shown{color:var(--muted);font-size:13px;line-height:19.5px;font-variant-numeric:tabular-nums}
.segmented{display:inline-flex;gap:2px;padding:3px;border-radius:var(--radius-pill);background:var(--surface)}
.segmented button{font:500 13px/19.5px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--muted);background:transparent;border:0;border-radius:var(--radius-pill);padding:5px 12px;cursor:pointer;transition:color 160ms var(--ease),background-color 160ms var(--ease);touch-action:manipulation}
.segmented button span{color:var(--muted);font-variant-numeric:tabular-nums;margin-left:2px}
.segmented button[aria-pressed=true]{color:var(--ink);background:var(--canvas);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 6%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.search{display:flex;align-items:center;gap:8px;width:min(100%,280px);padding:0 14px;height:34px;border-radius:var(--radius-pill);background:var(--surface)}
.search svg{flex:none;color:var(--muted)}
.search input{flex:1;min-width:0;border:0;background:transparent;font:400 14px/20px Inter,ui-sans-serif,system-ui,sans-serif;color:var(--ink);outline:0}
.search:focus-within{box-shadow:inset 0 0 0 1px var(--ink)}
.search input::placeholder{color:var(--muted)}
.rows{border-top:1px solid var(--line)}
.rows>li{border-bottom:1px solid var(--line)}
.rows>li[hidden]{display:none}
.empty-state{padding:24px 0;color:var(--muted);font-size:14px}
.pm{display:contents}

.token{display:grid;grid-template-columns:96px minmax(0,1fr) minmax(0,.95fr) 148px;gap:16px;align-items:center;padding:14px 0}
.token.wide{grid-template-columns:minmax(0,1fr) minmax(0,.95fr) 148px}
.token.wide .spec{grid-column:1/-1;grid-row:2}
.spec{display:flex;align-items:center;min-height:40px}
.token-name,.token-value{display:grid;gap:2px;min-width:0}
.token-name>span{font-size:13px;line-height:19.5px;color:var(--muted);text-wrap:pretty}
.token-value small{font-size:12px;line-height:18px}
.token-value code{font-size:12.5px}
.token-tags{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap}
.sp-space{display:flex;align-items:center;width:88px;height:24px}
.sp-space i{height:16px;border-radius:2px;background:color-mix(in oklch,var(--usage-mark) 22%,transparent);box-shadow:inset 1px 0 0 var(--usage-mark),inset -1px 0 0 var(--usage-mark)}
.sp-space.over i{mask-image:linear-gradient(90deg,#000 80%,transparent)}
.sp-radius{width:64px;height:44px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--line-strong)}
.sp-border{width:64px;height:40px;border:0 solid var(--ink);border-radius:6px;background:var(--canvas)}
.sp-shadow{width:64px;height:40px;border-radius:8px;background:var(--canvas)}
.token:has(.sp-shadow) .spec{padding-left:6px}
.sp-ruler{position:relative;width:88px;height:24px;border-bottom:1px solid var(--line-strong)}
.sp-ruler i{position:absolute;bottom:-4px;width:2px;height:20px;margin-left:-1px;border-radius:1px;background:var(--usage-mark)}
.sp-grid{display:flex;gap:var(--g);width:100%;height:40px;padding:0 var(--m);border-radius:6px;background:repeating-linear-gradient(135deg,var(--surface) 0 4px,var(--canvas) 4px 7px);box-shadow:inset 0 0 0 1px var(--line)}
.sp-grid i{flex:1;background:color-mix(in oklch,var(--usage-mark) 22%,var(--canvas));box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--usage-mark) 45%,transparent)}
.sp-icon{display:grid;place-items:center;min-width:44px;min-height:44px;color:var(--ink)}
.sp-target{display:grid;place-items:center;color:var(--ink);border-radius:6px;outline:1px dashed var(--usage-mark);outline-offset:-1px;background:color-mix(in oklch,var(--usage-mark) 8%,transparent)}
.sp-missing{display:grid;place-items:center;width:24px;height:24px;border-radius:5px;font-size:12px;color:var(--muted);box-shadow:inset 0 0 0 1px var(--line-strong)}
.sp-duration{position:relative;display:block;width:88px;height:24px}
.sp-duration i{position:absolute;left:0;top:10px;height:4px;border-radius:2px;background:var(--usage-mark)}
.sp-duration::before{content:"";position:absolute;inset:11px 0 auto;height:2px;background:var(--line)}
.sp-duration b,.sp-easing b{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--ink)}
.sp-duration b{left:0;top:8px}
.sp-easing{position:relative;display:block;width:56px;height:40px;color:var(--ink)}
.sp-easing b{left:0;bottom:0}
.nested{display:grid;grid-template-columns:96px minmax(0,1fr) 148px;gap:16px;align-items:center;padding:14px 0}
.nest-demo{display:grid;width:80px;height:56px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--line-strong)}
.nest-demo i{background:var(--canvas);box-shadow:inset 0 0 0 1px var(--line-strong)}
.nest-copy{display:grid;gap:2px;min-width:0}
.nest-copy strong{font-weight:500;color:var(--ink);font-size:14px}
.nest-copy code{font-size:12px}
.nested .status{justify-self:end}

.status{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:var(--radius-pill);font-size:12px;line-height:18px;font-weight:500;white-space:nowrap;background:var(--badge-bg);color:var(--badge-fg)}
.finding{display:grid;gap:8px;padding:18px 0;scroll-margin-top:32px}
.finding-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.finding-name{display:grid;gap:2px;min-width:0}
.finding-name strong{font-weight:500;color:var(--ink);font-size:14px}
.finding-name>span{font-size:13px;line-height:19.5px;color:var(--muted)}
.finding>p{font-size:14px;line-height:22.4px;color:var(--body);max-width:600px;text-wrap:pretty}
.fix{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;padding:10px 14px;border-radius:var(--radius);background:var(--surface)}
.fix-label{font-size:13px;line-height:19.5px;color:var(--muted)}
.swap{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px}
.arrow{display:inline-flex;color:var(--muted);margin:0 2px;align-self:center}
.unverified{margin-top:24px;padding:16px 18px;border-radius:var(--radius-lg);box-shadow:inset 0 0 0 1px var(--line)}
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
.decls code{font-size:12.5px}
small.inline{display:inline;font-size:12px}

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
details ul{margin-top:12px;display:grid;gap:8px}
details li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:20px;font-size:13px;line-height:19.5px;color:var(--muted)}
footer{margin-top:104px;padding-top:20px;border-top:1px solid var(--line);font-size:13px;line-height:19.5px;color:var(--muted)}

.dock{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:3;display:flex;gap:2px;padding:4px 6px;border-radius:var(--radius-pill);background:var(--dock-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 5%,transparent),0 2px 4px color-mix(in oklch,var(--color-gray-950) 2%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.dock a{font-size:13px;line-height:19.5px;font-weight:500;color:var(--muted);text-decoration:none;padding:6px 14px;border-radius:var(--radius-pill);white-space:nowrap;transition:color 160ms var(--ease),background-color 160ms var(--ease);-webkit-tap-highlight-color:transparent}
.dock a[aria-current]{color:var(--ink);background:var(--line)}
.fade{position:fixed;left:0;right:0;bottom:0;height:120px;pointer-events:none;z-index:2}
.fade i{position:absolute;inset:0}
.fade i:nth-child(1){backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);mask-image:linear-gradient(to top,#000 55%,transparent 100%)}
.fade i:nth-child(2){backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);mask-image:linear-gradient(to top,#000 30%,transparent 70%)}
.fade i:nth-child(3){backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);mask-image:linear-gradient(to top,#000 0%,transparent 30%)}
${modeCss}

@media (prefers-reduced-motion:no-preference){
  summary>svg{transition:transform 160ms var(--ease)}
  .sp-duration b{transition:transform var(--d) cubic-bezier(.2,.8,.2,1)}
  .sp-easing b{transition:transform 900ms var(--e)}
}
@media (hover:hover) and (pointer:fine){
  .segmented button:hover,.dock a:hover{color:var(--ink)}
  .token:hover .sp-duration b{transform:translateX(80px)}
  .token:hover .sp-easing b{transform:translate(48px,-32px)}
}
@media (max-width:640px){
  main{padding:56px 20px 160px}
  section{margin-top:80px}
  .token{grid-template-columns:72px minmax(0,1fr);gap:8px 14px}
  .token .spec{grid-row:span 2}
  .token-value{grid-column:2}
  .token-tags{grid-column:2;justify-content:flex-start}
  .token.wide{grid-template-columns:minmax(0,1fr)}
  .token.wide .spec{grid-row:auto;grid-column:1}
  .token.wide .token-value,.token.wide .token-tags{grid-column:1}
  .sp-space,.sp-duration,.sp-ruler{width:64px}
  .nested{grid-template-columns:1fr;gap:8px}
  .finding-head{flex-direction:column;gap:8px}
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
</style>
</head>
<body data-mode="0">
<main>
  <div id="resumo">
  <header class="intro">
    ${mark(r.foundation)}
    <div><h1>${e(r.title)}</h1><p class="subtitle">${e(r.label)} · ${modes.map(title).map(e).join(' and ')} · ${plural(r.files.length, 'consumer file', 'consumer files')}</p></div>
    <p class="scope">${e(r.scope)}</p>
  </header>
  ${overview(r, groups, gaps)}
  </div>

  <section id="tokens" aria-labelledby="tokens-title">
    ${head('tokens', 'Tokens')}
    <p class="lead">${e(config.leads.tokens)}</p>
    <div class="tools">${modeSwitch}<label class="search">${renderIcon('Search01')}<span class="sr-only">Search token</span><input type="search" data-search placeholder="Search token or value" autocomplete="off"></label><span class="shown" data-shown="tokens" aria-live="polite">${plural(t.length, 'token', 'tokens')}</span></div>
    ${tokenGroups}
    <p class="empty-state" data-empty="tokens" hidden>No tokens match the search.</p>
    ${nested}
  </section>

  <section id="achados" aria-labelledby="achados-title">
    ${head('achados', 'Findings')}
    <p class="lead">Rules measured on tokens and consumers, by mode. Failures reflect objective or contractual rules; warnings reflect context-dependent heuristics. Suggestions identify the closest existing token that resolves the finding.</p>
    ${groups.length ? `<div class="tools">${segmented('Filter findings', 'findings', [['all', `All <span>${num(groups.length)}</span>`], ...[['fail', 'Failures'], ['warn', 'Warnings']].filter(([k]) => counts[k]).map(([k, l]) => [k, `${l} <span>${num(counts[k])}</span>`])])}<span class="shown" data-shown="findings" aria-live="polite">${plural(groups.length,'finding','findings')}</span></div>
    <ul class="rows" data-list="findings">${findingRows}</ul>
    <p class="empty-state" data-empty="findings" hidden>No findings in this filter.</p>` : '<p class="empty-state">No findings in the measured rules.</p>'}
    <div class="unverified">${passedConsumer.map((c) => `<p><strong>Consumer checks passed.</strong> ${e(c.message)}</p>`).join('')}<p><strong>Not verified in this report.</strong> ${e(config.unverified)}</p></div>
  </section>

  <section id="uso" aria-labelledby="uso-title">
    ${head('uso', 'Usage')}
    <p class="lead">${r.foundation === 'icons' ? 'Each square is a reference: the icon name in the supplied files or a CSS rule using the token through <code>var()</code>.' : 'Each square is a CSS rule referencing the token through <code>var()</code> in the supplied files.'} This does not measure traffic, rendered components, or Figma instances.</p>
    ${measured.length ? `<div class="tools">${segmented('Sort usage', 'usage', [['desc', 'Most used'], ['asc', 'Least used'], ['zero', 'Unused']])}<span class="shown" data-shown="usage" aria-live="polite">${plural(measured.length, 'token', 'tokens')}</span></div>
    <ul class="rows" data-list="usage">${usageRows}</ul>
    <p class="empty-state" data-empty="usage" hidden>No unused tokens in this scope.</p>` : '<p class="empty-state">Usage not measured: no consumer files supplied.</p>'}
    ${direct.length ? `<p class="note">${plural(direct.length, 'primitive used', 'primitives used')} directly in a consumer where a semantic role already exists: ${direct.map((x) => code(x.name)).join(', ')}. Check whether the architecture permits this.</p>` : ''}
    ${unmeasured.length ? `<p class="note">${plural(unmeasured.length, 'unmeasured token', 'unmeasured tokens')}: no public name or no files in scope.</p>` : ''}
    <h3 id="soltos">Hardcoded values</h3>
    <p class="lead">Declarations with literal values where a token could be used, paired with the closest existing token.</p>
    ${r.hardcodes.length ? `<ul class="rows">${looseRows}</ul>` : `<p class="empty-state">${r.files.length ? 'No hardcoded values in the supplied files.' : 'Not measured: no consumer files supplied.'}</p>`}
  </section>

  <section id="documentacao" aria-labelledby="documentacao-title">
    ${head('documentacao', 'Documentation')}
    <p class="lead">Missing fields and documented values that differ from the source.</p>
    ${gaps.length ? `<ul class="rows">${docRows}</ul>` : '<p class="empty-state">No gaps in the checked fields.</p>'}
    ${complete.length ? `<details><summary>${renderIcon('Add01', 14)}${plural(complete.length,'complete token','complete tokens')}</summary><ul>${complete.map((x) => `<li>${code(x.name)}<span>${e(x.purpose)}</span></li>`).join('')}</ul></details>` : ''}
  </section>

  <footer>Source: supplied inventory and ${r.files.length ? r.files.map(e).join(', ') : 'no consumer files'}.${r.baseUnit ? ` Base grid: ${num(r.baseUnit)} px.` : ''} Results apply to this scope.</footer>
</main>
<div class="fade" aria-hidden="true"><i></i><i></i><i></i></div>
<nav class="dock" aria-label="Sections"><a href="#resumo" aria-current="location">Summary</a><a href="#tokens">Tokens</a><a href="#achados">Findings</a><a href="#uso">Usage</a><a href="#documentacao">Docs</a></nav>
<script>
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const links=$$('.dock a');
for(const a of $$('.audit-tasks a[data-filter]'))a.addEventListener('click',()=>{const [group,value]=a.dataset.filter.split(':');document.querySelector('[data-target="'+group+'"] [data-value="'+value+'"]')?.click();});
const io=new IntersectionObserver(entries=>{for(const en of entries){if(!en.isIntersecting)continue;for(const a of links){if(a.getAttribute('href')==='#'+en.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}},{rootMargin:'-40% 0px -55% 0px'});
for(const a of links){const s=document.querySelector(a.getAttribute('href'));if(s)io.observe(s);}
function update(name,unit){const rows=$$('[data-list="'+name+'"] > li'),n=rows.filter(r=>!r.hidden).length;const out=document.querySelector('[data-shown="'+name+'"]');if(out)out.textContent=n===rows.length?rows.length.toLocaleString('en')+' '+unit[rows.length===1?0:1]:n.toLocaleString('en')+${JSON.stringify(' of ')}+rows.length.toLocaleString('en');const empty=document.querySelector('[data-empty="'+name+'"]');if(empty)empty.hidden=n>0;}
const search=document.querySelector('[data-search]');
if(search)search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();for(const r of $$('[data-list="tokens"] > li'))r.hidden=!!q&&!r.dataset.search.includes(q);for(const list of $$('[data-list="tokens"]')){const h=list.previousElementSibling;if(h&&h.tagName==='H3')h.hidden=[...list.children].every(r=>r.hidden);}update('tokens',['token','tokens']);});
for(const g of $$('.segmented')){g.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;for(const x of g.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));const v=b.dataset.value,target=g.dataset.target;
 if(target==='mode'){document.body.dataset.mode=v;}
 else if(target==='findings'){for(const r of $$('[data-list="findings"] > li'))r.hidden=v!=='all'&&r.dataset.level!==v;update('findings',${JSON.stringify(['finding','findings'])});}
 else{const list=document.querySelector('[data-list="usage"]'),rows=$$(':scope > li',list);rows.sort((a,b)=>(v==='asc'?a.dataset.count-b.dataset.count:b.dataset.count-a.dataset.count)||a.dataset.name.localeCompare(b.dataset.name));for(const r of rows){const c=Number(r.dataset.count);r.hidden=v==='zero'?c!==0:v==='asc'?c===0:false;list.append(r);}update('usage',['token','tokens']);}});}
${overviewScript}
</script>
</body>
</html>
`;
}
