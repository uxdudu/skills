import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compareSnapshots } from '../skills/ds-sync/scripts/compare.mjs';

const read = (name) => JSON.parse(readFileSync(new URL('../skills/ds-sync/examples/' + name + '.json', import.meta.url), 'utf8'));
const snapshots = () => [read('design'), read('code')];
const options = () => ({ mapping: read('mapping'), asOf: '2026-01-15T00:00:00Z', componentsSource: 'design', tokensSource: 'code' });

test('mapped identities, mode mappings and alias targets match; changed defaults drift', () => {
  const [d,c] = snapshots();
  const r = compareSnapshots(d,c,options());
  assert.equal(r.status,'drift');
  assert.deepEqual(r.counts.components,{matched:1,drift:1,unmatched:0,unknown:0});
  assert.equal(r.counts.tokens.matched,2);
  const button = r.entries.components.find((e)=>e.designId==='design:button');
  assert.equal(button.codeId,'pkg:Button');
  assert.deepEqual(button.differences,[{field:'properties.size.default',design:'small',code:'large'}]);
  assert.equal(button.proposedAction,'review-code-update');
  c.components[0].properties.size.default='small';
  assert.equal(compareSnapshots(d,c,options()).status,'matched');
});

test('variant sets, token type and alias identity drift even when display names agree', () => {
  const [d,c] = snapshots();
  c.components[0].properties.size.values.push('medium');
  c.tokens[1].type='string';
  c.tokens[1].modes.light={value:'#123456'};
  const r=compareSnapshots(d,c,options());
  assert.ok(r.entries.components.find((e)=>e.codeId==='pkg:Button').differences.some((f)=>f.field==='properties.size.values'));
  const token=r.entries.tokens.find((e)=>e.codeId==='pkg:accent');
  assert.deepEqual(token.differences.map((f)=>f.field),['type','modes.day']);
  assert.equal(token.proposedAction,'review-design-update');
});

test('missing mapping does not infer identity from display names; complete vs incomplete inventory determines unknown', () => {
  const [d,c]=snapshots();
  const o=options();delete o.mapping;
  const r=compareSnapshots(d,c,o);
  assert.equal(r.status,'unmatched');
  assert.equal(r.counts.components.unmatched,4);
  c.source.complete.components=false;
  const p=compareSnapshots(d,c,o);
  assert.ok(p.entries.components.find((e)=>e.designId==='design:button').unknown.some((f)=>f.field==='identity'));
  assert.ok(p.comparison.gaps.some((f)=>f.field==='code.components'));
});

test('stale or missing capture and incompatible scope are unknown, not confirmed differences', () => {
  const [d,c]=snapshots(), o=options();
  d.source.capturedAt='2025-01-01T00:00:00Z';
  let r=compareSnapshots(d,c,o);
  assert.equal(r.status,'unknown');
  assert.equal(r.counts.components.drift,0);
  assert.equal(r.counts.components.unknown,2);
  assert.equal(r.comparison.sources.design.revision,'d1');
  assert.ok(r.comparison.gaps.some((e)=>e.field==='source.design'));
  d.source.capturedAt=undefined;
  assert.equal(compareSnapshots(d,c,o).status,'unknown');
  d.source.capturedAt='2026-01-10T00:00:00Z';
  c.source.scope='Different library';
  assert.ok(compareSnapshots(d,c,o).comparison.gaps.some((e)=>e.field==='source.scope'));
});

test('missing defaults and unresolved token aliases are unknown, while null is a known default', () => {
  const [d,c]=snapshots(), o=options();
  delete c.components[0].properties.size.default;
  c.tokens[1].modes.light.alias='pkg:missing';
  let r=compareSnapshots(d,c,o);
  assert.equal(r.status,'unknown');
  assert.equal(r.entries.components.find((e)=>e.codeId==='pkg:Button').unknown[0].field,'properties.size.default');
  assert.equal(r.entries.tokens.find((e)=>e.codeId==='pkg:accent').unknown[0].field,'modes.day');
  c.components[0].properties.size.default=null;
  r=compareSnapshots(d,c,o);
  assert.ok(r.entries.components.find((e)=>e.codeId==='pkg:Button').differences.some((e)=>e.code===null));
});

test('incomplete empty inventory is unknown globally; undecided authority blocks update direction', () => {
  const [d,c]=snapshots(), o=options();
  o.componentsSource='undecided';
  assert.equal(compareSnapshots(d,c,o).entries.components.find((e)=>e.codeId==='pkg:Button').proposedAction,'decide-authority');
  d.components=[];c.components=[];d.tokens=[];c.tokens=[]; d.source.complete.tokens=false; delete o.mapping;
  const r=compareSnapshots(d,c,o);
  assert.equal(r.status,'unknown');
  assert.deepEqual(r.comparison.gaps,[{field:'design.tokens',reason:'Inventory is incomplete.'}]);
});

test('mapping collisions and invalid source metadata fail instead of choosing arbitrary identities', () => {
  const [d,c]=snapshots(), o=options();
  o.mapping.components['design:badge']='pkg:Button';
  assert.throws(()=>compareSnapshots(d,c,o),/one-to-one/);
  delete d.source.revision;
  assert.throws(()=>compareSnapshots(d,c,options()),/revision/);
});

test('CLI emits stable metadata and results without writing on drift', () => {
  const root=new URL('../skills/ds-sync/', import.meta.url);
  const args=['scripts/compare.mjs','--design','examples/design.json','--code','examples/code.json','--mapping','examples/mapping.json','--components-source','design','--tokens-source','code','--as-of','2026-01-15T00:00:00Z'];
  const r=JSON.parse(execFileSync(process.execPath,args,{cwd:fileURLToPath(root),encoding:'utf8'}));
  assert.deepEqual(r,compareSnapshots(...snapshots(),options()));
  assert.equal(r.comparison.asOf,'2026-01-15T00:00:00.000Z');
  assert.deepEqual(r.comparison.authority,{components:'design',tokens:'code'});
});

test('alias chains with cycles or missing target modes stay unknown rather than matched', () => {
  const [d,c]=snapshots(), o=options();
  c.tokens[0].modes.light={alias:'pkg:accent'};
  let r=compareSnapshots(d,c,o);
  assert.equal(r.entries.tokens.find((e)=>e.codeId==='pkg:accent').status,'unknown');
  c.tokens[0].modes.light={value:'#123456'};
  delete c.tokens[0].modes.dark;
  r=compareSnapshots(d,c,o);
  assert.equal(r.entries.tokens.find((e)=>e.codeId==='pkg:accent').status,'unknown');
  assert.ok(r.entries.tokens.find((e)=>e.codeId==='pkg:accent').unknown.some((e)=>e.field==='modes.night'));
});
