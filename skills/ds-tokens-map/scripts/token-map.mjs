// Gera um mapa navegável de tokens: primitivas → papéis → componentes → arquivos que usam.
// Uso: node token-map.mjs <fontes...> [--mode nome=arquivo] [--usage pasta] [--title texto] --out pasta
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadTokens, SourceError } from './token-source.mjs';
import { reportTheme } from './report-theme.mjs';
import { iconLicense, renderIcon } from './report-icons.mjs';

const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SKIP = /^(node_modules|\.git|dist|build|coverage|storybook-static|\.next|\.vercel|\.turbo)$/;
const SOURCE = /\.(css|scss|less|tsx?|jsx?|vue|svelte|html|mdx?)$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.test(name)) continue;
    const p = join(dir, name), s = statSync(p);
    if (s.isDirectory()) walk(p, out); else if (SOURCE.test(extname(p)) && s.size < 400_000) out.push(p);
  }
  return out;
}

// Arquivos que usam cada token por var(--css). Definições (--css: valor) não contam como uso.
export function scanUsage(tokens, dir) {
  const byCss = new Map([...tokens.values()].filter((t) => t.css).map((t) => [t.css, t.name]));
  const usage = new Map();
  for (const file of walk(dir)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) {
      const name = byCss.get(m[1]);
      if (!name) continue;
      const rel = relative(dir, file);
      const line = text.slice(0, m.index).split('\n').length;
      if (!usage.has(name)) usage.set(name, new Map());
      usage.get(name).set(rel, (usage.get(name).get(rel) ?? 0) + 1);
      void line;
    }
  }
  return usage;
}

export function buildGraph({ modes, tokens, issues }, usage = null) {
  const nodes = [...tokens.values()].map((t) => ({
    id: t.name, tier: t.tier, type: t.type, purpose: t.purpose, css: t.css, refs: t.refs,
    values: Object.fromEntries(modes.map((m) => [m, { text: t.values[m].text ?? null, path: t.values[m].path, broken: !!t.values[m].broken }])),
    uses: usage ? [...(usage.get(t.name) ?? new Map())].map(([file, count]) => ({ file, count })) : null,
  }));
  const referencedBy = new Map(nodes.map((n) => [n.id, []]));
  for (const n of nodes) for (const r of n.refs) referencedBy.get(r)?.push(n.id);
  for (const n of nodes) n.dependents = referencedBy.get(n.id);
  const unused = usage ? nodes.filter((n) => n.css && !n.uses.length && !n.dependents.length).map((n) => n.id) : null;
  return { modes, nodes, issues, unused };
}

const L = { tiers: ['Primitives','Roles','Components'], title: 'Token map', unused: 'Unused in scope', brokenRefs: 'broken references', more: ' and more', mode: 'mode', modes: 'modes', measured: ' · usage read from files', unmeasured: ' · usage not measured', displayMode: 'Displayed mode', search: 'Search tokens', usedIn: 'Used in', select: 'Select a token.', broken: 'broken', noUses: 'No files use this token or its dependents.', noValue: 'no value', usedBy: 'Used by' };

export function renderMap(graph, title) {
  const TIERS = L.tiers, fmt = (n) => n.toLocaleString('en');
  title ??= L.title;
  const data = JSON.stringify(graph).replace(/</g, '\\u003c');
  const nodes = graph.nodes;
  const tiers = TIERS.map((label, i) => ({ label, nodes: nodes.filter((n) => n.tier === i) })).filter((t) => t.nodes.length);
  const hasUse = graph.nodes.some((n) => n.uses);
  const cols = tiers.map((t) => `<section class="col" data-tier="${TIERS.indexOf(t.label)}"><h2>${t.label} <span>${fmt(t.nodes.length)}</span></h2><ul>${t.nodes.map((n) => `<li><button type="button" class="node" data-id="${e(n.id)}"><span class="sw" aria-hidden="true"></span><span class="nm"><code>${e(n.id)}</code>${n.purpose ? `<small>${e(n.purpose)}</small>` : ''}</span><span class="vl"></span>${n.uses && !n.uses.length && !n.dependents.length && n.css ? `<i class="dot" title="${L.unused}"></i>` : ''}</button></li>`).join('')}</ul></section>`).join('');
  const broken = graph.issues.length ? `<p class="issues">${renderIcon('Alert02', 16)}${fmt(graph.issues.length)} ${L.brokenRefs}: ${graph.issues.slice(0, 3).map((i) => `<code>${e(i.token)}</code> → <code>${e(i.target)}</code>`).join(', ')}${graph.issues.length > 3 ? L.more : ''}.</p>` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${iconLicense}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${reportTheme}
:root{--radius:.5rem;--ease:cubic-bezier(.23,1,.32,1);--mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;color-scheme:light}
*{box-sizing:border-box}html{background:var(--canvas)}
body{margin:0;color:var(--body);font:400 14px/22px Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
code{font:400 12.5px/18px var(--mono);color:var(--ink);overflow-wrap:anywhere}
h1{margin:0;font-size:15px;line-height:18px;font-weight:500;color:var(--ink)}
header{position:sticky;top:0;z-index:5;background:color-mix(in oklch,var(--canvas) 88%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);padding:20px 28px 14px;display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)}
.sub{color:var(--muted);font-size:13px}
.tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.segmented{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:var(--surface)}
.segmented button{font:500 13px/19px Inter,sans-serif;color:var(--muted);background:transparent;border:0;border-radius:999px;padding:5px 12px;cursor:pointer;transition:color 160ms var(--ease),background-color 160ms var(--ease)}
.segmented button[aria-pressed=true]{color:var(--ink);background:var(--canvas);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 6%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent)}
.search{display:flex;align-items:center;gap:8px;width:240px;padding:0 14px;height:34px;border-radius:999px;background:var(--surface)}
.search svg{color:var(--muted);flex:none}.search input{flex:1;min-width:0;border:0;background:transparent;font:400 14px/20px Inter,sans-serif;color:var(--ink);outline:0}
.search:focus-within{box-shadow:inset 0 0 0 1px var(--ink)}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px;border-radius:6px}
.issues{display:flex;gap:8px;align-items:center;margin:0;padding:10px 28px;background:var(--fail-bg);color:var(--fail-fg);font-size:13px}
.map{position:relative;display:grid;grid-template-columns:repeat(${tiers.length + (hasUse ? 1 : 0)},minmax(240px,1fr));gap:56px;padding:28px 28px 160px;overflow-x:auto}
.col h2{margin:0 0 12px;font-size:13px;line-height:19px;font-weight:600;color:var(--ink)}.col h2 span{color:var(--muted);font-weight:400;margin-left:4px}
.col ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.node{all:unset;box-sizing:border-box;display:grid;grid-template-columns:20px minmax(0,1fr) auto auto;gap:10px;align-items:center;width:100%;padding:8px 10px;border-radius:8px;cursor:pointer;transition:background-color 160ms var(--ease),opacity 160ms var(--ease)}
.node:focus-visible{outline:2px solid var(--ink)}
.node .nm{display:grid;min-width:0}.node small{color:var(--muted);font-size:12px;line-height:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.node .vl{font:400 12px/18px var(--mono);color:var(--muted);max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sw{width:18px;height:18px;border-radius:5px;background:var(--surface);box-shadow:inset 0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 14%,transparent)}
.dot{width:7px;height:7px;border-radius:50%;background:var(--warn-fg)}
.node.on{background:var(--surface)}.node.sel{background:var(--info-bg)}
.map.dim .node:not(.on):not(.sel){opacity:.35}
.use{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;padding:8px 10px;border-radius:8px;font-size:12.5px}
.use.on{background:var(--surface)}.use b{font-weight:500;color:var(--muted);font-variant-numeric:tabular-nums}
svg.links{position:absolute;inset:0;pointer-events:none;overflow:visible}
svg.links path{fill:none;stroke:var(--usage-mark);stroke-width:1.5;opacity:.7}
.empty{color:var(--muted);padding:8px 10px}
.panel{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:6;max-width:min(720px,calc(100vw - 32px));padding:12px 16px;border-radius:14px;background:var(--dock-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 1px 2px color-mix(in oklch,var(--color-gray-950) 5%,transparent),0 0 0 .5px color-mix(in oklch,var(--color-gray-950) 8%,transparent);font-size:13px;line-height:20px}
.panel[hidden]{display:none}.panel .chain{display:flex;flex-wrap:wrap;gap:6px;align-items:center;color:var(--muted)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
@media (max-width:640px){header{padding:14px 16px}.map{padding:20px 16px 180px;gap:32px}.search{width:100%}}
</style>
</head>
<body>
<header><div><h1>${e(title)}</h1><p class="sub">${fmt(nodes.length)} tokens · ${fmt(graph.modes.length)} ${graph.modes.length === 1 ? L.mode : L.modes}${hasUse ? L.measured : L.unmeasured}</p></div>
<div class="tools">${graph.modes.length > 1 ? `<div class="segmented" role="group" aria-label="${L.displayMode}">${graph.modes.map((m, i) => `<button type="button" data-mode="${e(m)}" aria-pressed="${i === 0}">${e(m)}</button>`).join('')}</div>` : ''}<label class="search">${renderIcon('Search01')}<span class="sr-only" style="position:absolute;clip-path:inset(50%)">${L.search}</span><input type="search" id="q" placeholder="${L.search}" autocomplete="off"></label></div></header>
${broken}
<main class="map" id="map">${cols}${hasUse ? `<section class="col" data-tier="use"><h2>${L.usedIn} <span></span></h2><ul id="uses"><li class="empty">${L.select}</li></ul></section>` : ''}<svg class="links" id="links" aria-hidden="true"></svg></main>
<div class="panel" id="panel" hidden></div>
<script>
const G=${data};const L=${JSON.stringify(L)};const fmt=n=>n.toLocaleString('en');const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const by=new Map(G.nodes.map(n=>[n.id,n]));let mode=G.modes[0],sel=null;
const COLOR=/^(#[0-9a-f]{3,8}|(rgb|hsl|oklch|oklab|lch|lab|color)\\()/i;
function paint(){for(const b of $$('.node')){const n=by.get(b.dataset.id),v=n.values[mode],t=v.text??'';const sw=$('.sw',b);sw.style.background=COLOR.test(t)?t:'';$('.vl',b).textContent=v.broken?L.broken:t;}}
function chain(id){const up=new Set(),down=new Set();(function u(x){for(const r of by.get(x).refs)if(!up.has(r)){up.add(r);u(r)}})(id);(function d(x){for(const r of by.get(x).dependents)if(!down.has(r)){down.add(r);d(r)}})(id);return{up,down}}
function select(id){sel=id;const {up,down}=chain(id),n=by.get(id);const on=new Set([...up,...down,id]);
 for(const b of $$('.node')){b.classList.toggle('sel',b.dataset.id===id);b.classList.toggle('on',on.has(b.dataset.id)&&b.dataset.id!==id)}
 $('#map').classList.add('dim');
 const uses=$('#uses');if(uses){const files=new Map();for(const x of on){for(const u of by.get(x).uses??[])files.set(u.file,(files.get(u.file)??0)+u.count)}
  uses.innerHTML=files.size?[...files].sort((a,b)=>b[1]-a[1]).map(([f,c])=>'<li class="use on"><code>'+esc(f)+'</code><b>'+fmt(c)+'</b></li>').join(''):'<li class="empty">'+esc(L.noUses)+'</li>';}
 const v=n.values[mode];$('#panel').hidden=false;$('#panel').innerHTML='<div class="chain"><strong>'+esc(id)+'</strong>'+(v.path.length>1?' → '+v.path.slice(1).map(p=>'<code>'+esc(p)+'</code>').join(' → '):'')+' · <code>'+esc(v.text??L.noValue)+'</code></div>'+(n.dependents.length?'<div class="chain">'+esc(L.usedBy)+' '+n.dependents.map(d=>'<code>'+esc(d)+'</code>').join(', ')+'</div>':'');
 draw(id,up,down)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function draw(id,up,down){const svg=$('#links'),map=$('#map'),box=map.getBoundingClientRect();svg.setAttribute('width',map.scrollWidth);svg.setAttribute('height',map.scrollHeight);let d='';
 const pos=x=>{const el=$('.node[data-id="'+CSS.escape(x)+'"]');if(!el)return null;const r=el.getBoundingClientRect();return{l:r.left-box.left+map.scrollLeft,r:r.right-box.left+map.scrollLeft,y:r.top-box.top+r.height/2+map.scrollTop}};
 const link=(a,b)=>{const A=pos(a),B=pos(b);if(!A||!B)return;const [from,to]=A.l<B.l?[A,B]:[B,A];const dx=(to.l-from.r)/2;d+='M'+from.r+' '+from.y+'C'+(from.r+dx)+' '+from.y+' '+(to.l-dx)+' '+to.y+' '+to.l+' '+to.y};
 for(const x of [id,...up,...down])for(const r of by.get(x).refs)if(x===id||up.has(x)||down.has(x)||up.has(r))link(x,r);
 svg.innerHTML='<path d="'+d+'"/>'}
function clear(){sel=null;$$('.node').forEach(b=>b.classList.remove('on','sel'));$('#map').classList.remove('dim');$('#panel').hidden=true;$('#links').innerHTML='';const u=$('#uses');if(u)u.innerHTML='<li class="empty">'+esc(L.select)+'</li>'}
$('#map').addEventListener('click',ev=>{const b=ev.target.closest('.node');if(b){b.dataset.id===sel?clear():select(b.dataset.id)}else if(!ev.target.closest('.use'))clear()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')clear();if(ev.key==='/'&&document.activeElement!==$('#q')){ev.preventDefault();$('#q').focus()}});
$('#q').addEventListener('input',ev=>{const q=ev.target.value.trim().toLowerCase();for(const b of $$('.node'))b.parentElement.hidden=!!q&&!b.dataset.id.toLowerCase().includes(q)&&!(by.get(b.dataset.id).purpose??'').toLowerCase().includes(q)});
for(const g of $$('[data-mode]'))g.addEventListener('click',()=>{mode=g.dataset.mode;$$('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===g)));paint();if(sel)select(sel)});
addEventListener('resize',()=>sel&&select(sel));paint();
</script>
</body>
</html>
`;
}

function args() {
  const a = process.argv.slice(2), opts = { files: [], modes: [] };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--out') opts.out = a[++i];
    else if (a[i] === '--usage') opts.usage = a[++i];
    else if (a[i] === '--title') opts.title = a[++i];
    else if (a[i] === '--mode') { const [mode, file] = a[++i].split('='); opts.modes.push({ mode, file }); }
    else if (!a[i].startsWith('--')) opts.files.push({ file: a[i] });
    else throw new SourceError(`Unknown option: ${a[i]}`);
  }
  return opts;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const opts = args();
    const sources = [...opts.files, ...opts.modes];
    if (!sources.length || !opts.out) throw new SourceError('Usage: node token-map.mjs <inventory.json | tokens.json>... [--mode light=a.json --mode dark=b.json] [--usage folder] [--title text] --out folder');
    const loaded = loadTokens(sources);
    const usage = opts.usage ? scanUsage(loaded.tokens, resolve(opts.usage)) : null;
    const graph = buildGraph(loaded, usage);
    mkdirSync(opts.out, { recursive: true });
    writeFileSync(join(opts.out, 'index.html'), renderMap(graph, opts.title));
    writeFileSync(join(opts.out, 'token-graph.json'), JSON.stringify(graph, null, 2) + '\n');
    console.log(JSON.stringify({ tokens: graph.nodes.length, modes: graph.modes, brokenReferences: graph.issues, unused: graph.unused }, null, 2));
  } catch (error) {
    if (!(error instanceof SourceError)) throw error;
    console.error(error.message);
    process.exit(2);
  }
}
