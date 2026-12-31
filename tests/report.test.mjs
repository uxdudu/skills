import assert from 'node:assert/strict';import test from 'node:test';import {readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import {analyze} from '../skills/ds-colors/scripts/color-report.mjs';
const dir=fileURLToPath(new URL('../skills/ds-colors/examples/color-report/',import.meta.url));const fixture=()=>JSON.parse(readFileSync(dir+'/inventory.json'));
test('nearest eligible is measured per mode, and existing but deprecated tokens retain usage',()=>{const r=analyze(fixture(),dir),x=r.checks[0];assert.equal(x.status,'Falha');assert.equal(x.suggestion.name,'gray.600');assert.ok(x.suggestion.ratio>=4.5);assert.equal(r.checks[1].suggestion,null);assert.equal(r.inventory.find(t=>t.deprecated).count,1);assert.deepEqual(r.inventory.find(t=>t.name==='text.muted').drift,['light']);});
test('missing scope is not zero and no eligible token yields a distinct proposal',()=>{const f=fixture();delete f.files;f.pairs[0].candidates=[];const r=analyze(f,dir);assert.ok(r.inventory.every(t=>t.count===null));assert.equal(r.checks[0].suggestion.name,null);assert.ok(r.checks[0].suggestion.ratio>=4.5);});
test('unresolved transparency cannot pass and alias cycles are rejected',()=>{let f=fixture();f.tokens['gray.0'].values['*']='#ffffff77';assert.equal(analyze(f,dir).checks[0].status,'Não verificado');f.tokens['gray.0'].values['*']='@surface.canvas';assert.throws(()=>analyze(f,dir),/Cycle/);});

test('a nota de cores exclui contraste sem medição e inclui a documentação',async()=>{
  const {render}=await import('../skills/ds-colors/scripts/report-view.mjs');
  const f=fixture();
  f.tokens['gray.0'].values['*']='#ffffff77';
  const html=render(analyze(f,dir));
  assert.match(html,/<strong>13 of 14<\/strong> checks passed/);
  assert.match(html,/2 contrast measurements without a result/);
  assert.match(html,/data-filter="pairs:unverified"/);
});

test('English report localizes presentation without altering source labels or results', async () => {
  const {render}=await import('../skills/ds-colors/scripts/report-view.mjs');
  const f=fixture(); f.title='Título fornecido'; f.tokens['text.muted'].purpose='Purpose from source';
  const r=analyze(f,dir), snapshot=JSON.stringify(r);
  const html=render(r);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Audit result/);
  assert.match(html, /4\.48<span>:1/);
  assert.match(html, /Título fornecido/);
  assert.equal(JSON.stringify(r),snapshot);
});
