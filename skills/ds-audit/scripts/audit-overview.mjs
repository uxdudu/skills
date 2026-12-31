// Kept in both skills so each can be installed and run on its own.
import { renderIcon } from './report-icons.mjs';

const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
import { number, count } from './report-text.mjs';
const taskIcon = { fail: 'Alert02', gap: 'File01', warn: 'InformationCircle' };

// The clip follows the actual split. Pixel density comes from a repeated 4×4 Bayer matrix.
function strip(passed, pending) {
  const cut = passed / (passed + pending) * 480;
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dots = (direction) => Array.from({ length: 8 }, (_, y) =>
    Array.from({ length: 120 }, (_, x) => {
      const edge = direction > 0 ? x * 4 / 480 : 1 - x * 4 / 480;
      const threshold = 4 + Math.round(edge * 8 + y * .7);
      return (bayer[(y % 4) * 4 + x % 4] < threshold) === (direction > 0)
        ? `M${4 * x} ${4 * y}h3v3h-3z` : '';
    }).join('')).join('');
  const texture = (tone, direction) => `<path class="audit-${tone}-ink" clip-path="url(#audit-${tone})" d="${dots(direction)}"/>`;
  return `<svg class="audit-strip" viewBox="0 0 480 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="audit-pass"><rect width="${cut}" height="32"/></clipPath>
      <clipPath id="audit-pending"><rect x="${cut}" width="${480 - cut}" height="32"/></clipPath>
      <g id="audit-texture">${passed ? texture('pass', 1) : ''}${pending ? texture('pending', -1) : ''}</g>
    </defs>
    <rect class="audit-pass-base" width="${cut}" height="32"/>
    <rect class="audit-pending-base" x="${cut}" width="${480 - cut}" height="32"/>
    <use class="audit-grain" href="#audit-texture"/>
    <use class="audit-glint" href="#audit-texture"/>
  </svg>`;
}

// Este arquivo vem das skills de relatório e aqui aceita uma nota ponderada (score, de 0 a 100) no lugar da razão simples.
export function renderOverview({ metrics, tasks, coverage, notice, score: weighted = null, scale = '%', caption = null, legend }) {
  const labels = { fail: 'Fix', gap: 'Complete', warn: 'Review' };
  legend ??= ['passed', 'pending'];
  const passed = weighted ?? metrics.reduce((sum, metric) => sum + metric.passed, 0);
  const total = weighted == null ? metrics.reduce((sum, metric) => sum + metric.total, 0) : 100;
  const pending = total - passed;
  const score = weighted ?? (total ? Math.floor(passed * 1000 / total) / 10 : null);
  const queue = tasks.filter((task) => task.count > 0);
  return `<section class="audit-overview" aria-labelledby="audit-title">
    <div class="audit-score">
      <h2 id="audit-title">Audit result</h2>
      <div class="audit-scoreline"><p class="audit-value">${score === null ? '—' : `${number(score)}<span>${scale}</span>`}</p><p class="audit-caption">${caption ?? (total ? `<strong>${count(passed, total)}</strong> checks passed` : 'No checks available')}</p></div>
      ${total ? `${strip(passed, pending)}<ul class="audit-legend"><li><i class="audit-pass-key" aria-hidden="true"></i>${number(passed)} ${legend[0]}</li><li><i class="audit-pending-key" aria-hidden="true"></i>${number(pending)} ${legend[1]}</li></ul>` : ''}
      ${notice ? `<p class="audit-notice">${escape(notice)}</p>` : ''}
      <details class="audit-method"><summary>${renderIcon('Add01', 14)}What goes into the calculation</summary><dl>${metrics.map((metric) => `<div><dt>${escape(metric.label)}</dt><dd>${count(metric.passed, metric.total)}</dd></div>`).join('')}</dl><p>${weighted == null ? 'The percentage is shown to one decimal place without rounding up. ' : ''}${escape(coverage)}</p></details>
    </div>
    <div class="audit-queue"><h2>${queue.length ? 'What to correct' : 'No pending issues in the analyzed data'}</h2>
      ${queue.length ? `<ul class="audit-tasks" role="list">${queue.map(({ tone, count, label, detail, href, filter }) => `<li><a href="${escape(href)}"${filter ? ` data-filter="${escape(filter)}"` : ''}><span class="audit-icon" data-tone="${tone}" aria-hidden="true">${renderIcon(taskIcon[tone], 18)}</span><span class="audit-task-copy"><strong>${escape(label)}</strong><span>${escape(detail)}</span></span><span class="audit-task-end"><span class="audit-badge" data-tone="${tone}">${labels[tone]} <b>${number(count)}</b></span>${renderIcon('ArrowRight01')}</span></a></li>`).join('')}</ul>` : ''}
    </div>
  </section>`;
}

export const overviewStyles = `
.audit-overview{margin:30px 0 0;display:grid;gap:30px}
.audit-score,.audit-tasks{background:var(--surface);border-radius:var(--radius-lg)}
.audit-score{padding:24px}
.audit-score h2,.audit-queue h2{margin:0;font-size:15px;line-height:1.4;font-weight:600;color:var(--ink)}
.audit-scoreline{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 15px;margin:10px 0 16px}
.audit-value{color:var(--ink);font-size:clamp(44px,7vw,64px);font-weight:500;line-height:1;letter-spacing:-.075em;font-variant-numeric:tabular-nums}
.audit-value span{font-size:.54em;letter-spacing:-.06em;margin-left:.09em}
.audit-caption{font-size:14px;line-height:1.5;color:var(--muted)}
.audit-caption strong{font-weight:600;color:var(--ink)}
.audit-strip{display:block;width:100%;height:48px;border-radius:var(--radius-sm);shape-rendering:crispEdges}
.audit-pass-base{fill:var(--audit-pass-base)}.audit-pass-ink{fill:var(--audit-pass-ink)}
.audit-pending-base{fill:var(--audit-pending-base)}.audit-pending-ink{fill:var(--audit-pending-ink)}
.audit-glint{opacity:0;pointer-events:none;filter:brightness(.54);mask-image:linear-gradient(90deg,transparent calc(var(--audit-light,50%) - 56px),#000 var(--audit-light,50%),transparent calc(var(--audit-light,50%) + 56px))}
.audit-legend{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 0;color:var(--body);font-size:13px;line-height:1.5;font-variant-numeric:tabular-nums}
.audit-legend li{display:flex;gap:7px;align-items:center}
.audit-legend i{flex:none;width:8px;height:8px;border-radius:1px}
.audit-pass-key{background:var(--audit-pass-ink)}.audit-pending-key{background:var(--audit-pending-ink)}
.audit-notice{margin-top:8px;color:var(--muted);font-size:13px;line-height:1.5}
.audit-method{margin:15px 0 0;padding:11px 0 0;border:0;border-top:1px solid var(--line);color:var(--muted);font-size:13px;line-height:1.5}
.audit-method summary{color:var(--muted)}
.audit-method dl{display:grid;gap:4px;margin:10px 0 6px}
.audit-method dl div{display:flex;justify-content:space-between;gap:12px}
.audit-method dd{margin:0;white-space:nowrap;font-variant-numeric:tabular-nums}
.audit-queue h2{margin-bottom:12px}
.audit-tasks{overflow:hidden}
.audit-tasks>li+li{border-top:1px solid var(--line)}
.audit-tasks a{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:12px;align-items:center;padding:14px 18px;text-decoration:none;transition:background-color 160ms var(--ease)}
.audit-tasks a:focus-visible{outline-offset:-2px}
.audit-tasks li:first-child a{border-start-start-radius:var(--radius-lg);border-start-end-radius:var(--radius-lg)}
.audit-tasks li:last-child a{border-end-start-radius:var(--radius-lg);border-end-end-radius:var(--radius-lg)}
.audit-icon{display:grid;place-items:center;color:var(--badge-fg,var(--muted))}
.audit-task-copy{display:grid;gap:2px;overflow-wrap:anywhere;font-size:13px;line-height:1.45;color:var(--muted)}
.audit-task-copy strong{font-size:14px;font-weight:600;color:var(--ink)}
.audit-task-end{display:flex;align-items:center;gap:14px;color:var(--muted)}
.audit-badge{display:flex;gap:5px;align-items:center;padding:2px 8px;border-radius:var(--radius-pill);background:var(--badge-bg);color:var(--badge-fg);font-size:12px;line-height:1.5;white-space:nowrap}
.audit-badge b{font-weight:600;font-variant-numeric:tabular-nums}
@media (hover:hover) and (pointer:fine){.audit-tasks a:hover{background:var(--line)}}
@media (prefers-reduced-motion:no-preference){
  .audit-grain{animation:audit-reveal 540ms var(--ease) backwards}
  @keyframes audit-reveal{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
}
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
  .audit-glint{transition:opacity 180ms var(--ease)}
  .audit-strip:hover .audit-glint{opacity:.5}
}
@media (max-width:480px){
  .audit-overview{gap:24px}.audit-score{padding:16px}.audit-strip{height:36px}
  .audit-tasks a{padding:12px;gap:4px 8px;grid-template-columns:18px minmax(0,1fr) 16px}
  .audit-icon{align-self:start}.audit-task-end{display:contents}.audit-task-end>svg{grid-column:3;grid-row:1}
  .audit-badge{grid-column:2;grid-row:2;justify-self:start}
}
@media (prefers-reduced-motion:reduce){
  .audit-tasks a{transition:none}
  .audit-grain{animation:audit-appear 150ms var(--ease) backwards}
  @keyframes audit-appear{from{opacity:.72}to{opacity:1}}
}
`;

export const overviewScript = `
const strip = document.querySelector('.audit-strip');
const movingHover = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
strip?.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !movingHover.matches) return;
  strip.style.setProperty('--audit-light', (event.clientX - strip.getBoundingClientRect().left) + 'px');
});
`;
