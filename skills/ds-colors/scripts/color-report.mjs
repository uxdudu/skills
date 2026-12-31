import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parse,over,luminance,lab,fit} from './color-math.mjs';
import {render} from './report-view.mjs';
const opaque=rgb=>'#'+rgb.slice(0,3).map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
function ratio(f,b){const [lo,hi]=[luminance(f),luminance(b)].sort((a,b)=>a-b);return (hi+.05)/(lo+.05);}
export function analyze(input,base){
  const {tokens,modes,pairs=[]}=input; const entries=Object.entries(tokens);
  if(!modes?.length || !entries.length || !input.scope) throw Error('Supply scope, modes, and tokens.');
  function chain(key,mode,seen=[]){
    if(seen.includes(key))throw Error('Cycle: '+[...seen,key].join(' → '));
    const t=Object.hasOwn(tokens,key)?tokens[key]:null, v=t?.values?.[mode]??t?.values?.['*'];
    if(!v)throw Error(`No value: ${key} (${mode})`);
    if(v.startsWith('@'))return chain(v.slice(1),mode,[...seen,key]);
    parse(v);return {hex:v,path:[...seen,key]};
  }
  const occurrences=new Map(entries.map(([k])=>[k,[]])), css=new Map();
  for(const [k,t] of entries)if(t.css){if(css.has(t.css))throw Error('Duplicate CSS: '+t.css);css.set(t.css,k);}
  for(const file of new Set(input.files??[])){
    const source=readFileSync(resolve(base,file),'utf8').replace(/\/\*[\s\S]*?\*\//g,s=>s.replace(/[^\n]/g,' '));
    for(const match of source.matchAll(/\bvar\(\s*(--[\w-]+)/g)){
      const key=css.get(match[1]);if(!key)continue;
      const before=source.slice(0,match.index);occurrences.get(key).push(`${file}:${before.split('\n').length}:${match.index-before.lastIndexOf('\n')}`);
    }
  }
  const coverage=(input.files??[]).length>0;
  const inventory=entries.map(([name,t])=>{
    const missing=['purpose','example','source',...(t.layer==='primitive'?[]:['avoid','surface'])].filter(k=>!t[k]?.trim());
    const values=Object.fromEntries(modes.map(m=>[m,chain(name,m)]));
    const drift=modes.filter(m=>t.documentedValues?.[m] && parse(t.documentedValues[m]).some((v,i)=>v!==parse(values[m].hex)[i]));
    return {...t,name,values,missing,drift,locations:occurrences.get(name),count:coverage&&t.css?occurrences.get(name).length:null};
  });
  const checks=pairs.flatMap(p=>modes.map(mode=>{
    const fg=chain(p.fg,mode).hex,bg=chain(p.bg,mode).hex,baseColor=p.backdrop?parse(chain(p.backdrop,mode).hex):null;
    if(!Number.isFinite(p.minimum)||p.minimum<1||p.minimum>21)throw Error('Invalid minimum: '+p.label);
    if((baseColor&&baseColor[3]!==1)||(parse(bg)[3]<1&&!baseColor))return {...p,mode,status:'Não verificado',reason:'A known opaque backdrop is missing.'};
    const b=over(parse(bg),baseColor??[0,0,0]);const measure=color=>ratio(over(parse(color),b),b);
    const score=measure(fg);const status=score<p.minimum?'Falha':score<p.minimum*1.10?'Passa · margem <10%':'Passa';
    let suggestion=null;
    if(score<p.minimum){
      const original=lab(opaque(over(parse(fg),b)));
      function candidate(name,color,kind){const measured=measure(color);if(measured<p.minimum)return;
        const point=lab(opaque(over(parse(color),b)));const delta=Math.hypot(...original.map((x,i)=>x-point[i]));
        if(!suggestion||delta<suggestion.delta)suggestion={name,color,kind,ratio:measured,delta};}
      for(const key of p.candidates??[])candidate(key,chain(key,mode).hex,'token elegível');
      if(!suggestion){const [L,a,ch]=lab(opaque(parse(fg))), alpha=parse(fg)[3];
        for(let i=0;i<=1000;i++){const hex=fit(i/1000,a,ch)+(alpha===1?'':Math.round(alpha*255).toString(16).padStart(2,'0'));candidate(null,hex,'proposta na trajetória de luminosidade');}}
    }
    return {...p,mode,fgHex:fg,bgHex:opaque(b),ratio:score,status,suggestion};
  }));
  return {title:input.title??'System colors',scope:input.scope,files:input.files??[],modes,inventory,checks};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [src,out]=process.argv.slice(2);if(!src||!out)throw Error('Usage: node color-report.mjs inventory.json report.html');
 const input=JSON.parse(readFileSync(src)); const result=analyze(input,dirname(resolve(src)));
 writeFileSync(out,render(input.title == null ? { ...result, title: 'System colors' } : result));writeFileSync(out+'.json',JSON.stringify(result,null,2)+'\n');
}
