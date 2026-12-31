import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyze, parseFontShorthand } from '../skills/ds-typography/scripts/type-report.mjs';
import { render } from '../skills/ds-typography/scripts/report-view.mjs';
const dir = fileURLToPath(new URL('../skills/ds-typography/examples/type-report/', import.meta.url));
const fixture = () => JSON.parse(readFileSync(dir + 'inventory.json'));
const find = (r, style, rule) => r.findings.filter((f) => f.style === style && f.rule === rule);

test('a hierarquia é medida por modo e a sugestão fica abaixo do nível superior', () => {
  const order = find(analyze(fixture(), dir), 'text.heading.3', 'heading-order');
  assert.deepEqual(order.map((f) => f.mode), ['desktop']);
  assert.equal(order[0].suggestion.name, 'font.size.300');
});

test('o degrau sugerido respeita a regra e as faces carregadas da família', () => {
  const r = analyze(fixture(), dir);
  assert.equal(find(r, 'text.body-sm', 'weight-small')[0].suggestion.name, 'font.weight.regular');
  assert.equal(find(r, 'text.caption', 'line-height-wrap')[0].suggestion.name, 'font.line-height.normal');
  const f = fixture();
  f.tokens['font.family.sans'].faces = [300, 600];
  assert.equal(find(analyze(f, dir), 'text.body-sm', 'weight-small')[0].suggestion.name, 'font.weight.semibold');
});

test('uso conta regras por estilo, separa primitiva direta e encontra valores soltos com o degrau mais próximo', () => {
  const r = analyze(fixture(), dir);
  const byName = (n) => r.inventory.find((t) => t.name === n);
  assert.equal(byName('text.body-sm').count, 3);
  assert.equal(byName('text.label').count, 0);
  assert.equal(byName('font.size.200').direct, true);
  assert.equal(byName('text.lead-legacy').count, 1);
  const promo = r.hardcodes.find((h) => h.selector === '.promo__title');
  assert.equal(promo.suggestions.find((s) => s.field === 'fontSize').to, 'font.size.500');
  assert.equal(promo.style.name, 'text.heading.1');
  assert.deepEqual(byName('text.body').drift.map((d) => d.mode), ['mobile', 'desktop']);
});

test('sem arquivos o uso fica desconhecido, e alias quebrado ou ciclo é rejeitado', () => {
  const f = fixture();
  delete f.files;
  const r = analyze(f, dir);
  assert.ok(r.inventory.every((t) => t.count === null));
  assert.equal(r.hardcodes.length, 0);
  const broken = fixture();
  broken.tokens['text.body'].values['*'].fontSize = '@font.size.999';
  assert.throws(() => analyze(broken, dir), /No value/);
  const cycle = fixture();
  cycle.tokens['font.size.300'].values['*'] = '@text.body';
  cycle.tokens['text.body'].values['*'] = '@font.size.300';
  assert.throws(() => analyze(cycle, dir), /Cycle/);
});

test('atalho font é decomposto e o relatório escapa conteúdo do inventário', () => {
  assert.deepEqual(parseFontShorthand('italic 600 1.125rem/1.2 "Source Serif 4", serif'), { fontSize: '1.125rem', fontFamily: '"Source Serif 4", serif', fontWeight: '600', lineHeight: '1.2' });
  const f = fixture();
  f.tokens['text.body'].purpose = '<script>alert(1)</script>';
  const html = render(analyze(f, dir));
  assert.ok(!html.includes('<script>alert(1)'));
  assert.ok(html.includes('&lt;script&gt;alert(1)'));
});

test('a nota de tipografia conta cada estilo uma vez por modo, mesmo com mais de uma falha', () => {
  const html = render(analyze(fixture(), dir));
  assert.match(html, /Styles without failures by mode<\/dt><dd>11 of 20<\/dd>/);
  assert.match(html, /<strong>36 of 49<\/strong> checks passed/);
});

test('English typography report localizes findings and preserves source labels',()=>{
  const f=fixture(); f.title='Título fornecido';
  const r=analyze(f,dir), snapshot=JSON.stringify(r);
  const html=render(r);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Styles without failures by mode<\/dt><dd>11 of 20<\/dd>/);
  assert.match(html, /Weight 300 at 14 px/);
  assert.match(html,/Line height 1\.25 in wrapping text/);
  assert.match(html, /Título fornecido/);
  assert.match(html, /section id="estilos"/);
  assert.equal(JSON.stringify(r),snapshot);
});
