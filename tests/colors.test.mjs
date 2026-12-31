import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const invoke=(name,...args)=>spawnSync(process.execPath,[fileURLToPath(new URL(`../skills/ds-colors/scripts/${name}.mjs`,import.meta.url)),...args],{encoding:'utf8'});
test('extremos e fronteira AA sem arredondar',()=>{
  assert.equal(JSON.parse(invoke('contrast','#000','#fff','21').stdout).ratio,21);
  assert.equal(invoke('contrast','#767676','#fff','4.5').status,0);
  assert.equal(invoke('contrast','#777','#fff','4.5').status,1);
});
test('alpha é composto antes de medir e exige fundo conhecido',()=>{
  assert.equal(invoke('contrast','#fff','#0008','3').status,2);
  assert.equal(invoke('contrast','#fff','#0008','3','#fff8').status,2);
  const a=JSON.parse(invoke('contrast','#0008','#fff','4.5').stdout);
  const b=JSON.parse(invoke('contrast','#777','#fff','4.5').stdout);
  assert.ok(Math.abs(a.ratio-b.ratio)<1e-10);
});
test('rampa preserva a marca e mede os valores serializados',()=>{
  const colors=JSON.parse(invoke('ramp','generate','#ff0000','.96','.8','.2').stdout);
  assert.equal(colors.length,4); assert.ok(colors.every((v,i)=>!i || v.L<colors[i-1].L));
  assert.ok(Math.abs(colors.find(v=>v.hex==='#ff0000').L-.627955)<1e-5);
  assert.deepEqual(JSON.parse(invoke('ramp','inspect',...colors.map(x=>x.hex)).stdout),colors);
});
test('inspeção expõe inversões e recusa espaços de cor não suportados',()=>{
  assert.ok(JSON.parse(invoke('ramp','inspect','#222222','#eeeeee').stdout)[1].deltaL>0);
  assert.equal(invoke('ramp','inspect','red','#eeeeee').status,2);
  assert.equal(invoke('ramp','generate','#ff0000','NaN').status,2);
});
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('auditoria identifica alias quebrado, ciclo e destino incompatível sem propor exclusões',()=>{
 const dir=mkdtempSync(join(tmpdir(),'ds-audit-'));try{
 const file=join(dir,'test.json'),token=value=>({$type:'color',$value:value});
 writeFileSync(file,JSON.stringify({a:token('{b}'),b:token('{a}'),c:token('{absent}'),d:token('{size}'),size:{$type:'number',$value:2},brand:token({colorSpace:'srgb',components:[1,0,0]}),action:token('{brand}')}));
 const run=invoke('audit-tokens',file), data=JSON.parse(run.stdout);assert.equal(run.status,1);assert.deepEqual(data.issues.map(i=>i.path).sort(),['a','b','c','d']);assert.deepEqual(data.sameValue,[['brand','action']]);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
