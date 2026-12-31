import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { analyze } from '../skills/ds-foundations/scripts/foundation-report.mjs';
import { render } from '../skills/ds-foundations/scripts/report-view.mjs';
import { parseShadow, progressAtHalf } from '../skills/ds-foundations/scripts/foundation-math.mjs';

const dir = (name) => fileURLToPath(new URL(`../skills/ds-foundations/examples/${name}/`, import.meta.url));
const load = (name) => JSON.parse(readFileSync(dir(name) + 'inventory.json'));
const run = (name, input = load(name)) => analyze(input, dir(name));
const rules = (r, token) => r.findings.filter((f) => f.token === token).map((f) => f.rule);

test('raio interno segue o externo menos o respiro e inversão reprova', () => {
  const r = run('radius');
  const media = r.nested.find((p) => p.label === 'Cover inside the card');
  assert.equal(media.expected, 4);
  assert.equal(media.status, 'warn');
  assert.equal(r.nested.find((p) => p.label === 'Field inside the dialog').status, 'pass');
  const inverted = r.findings.find((f) => f.rule === 'nested-inverted');
  assert.equal(inverted.token, 'radius.card');
  assert.equal(inverted.suggestion.name, 'radius.sm');
  assert.ok(rules(r, 'radius.3xl').includes('scale-duplicate'));
  assert.ok(!rules(r, 'radius.full').includes('off-grid'));
});

test('foco e contorno de campo reprovam pelo valor resolvido, e o aviso de traço fino fica na primitiva', () => {
  const r = run('border');
  assert.deepEqual(rules(r, 'border.width.focus'), ['focus-width']);
  assert.equal(r.findings.find((f) => f.rule === 'focus-width').suggestion.name, 'border.width.strong');
  assert.deepEqual(rules(r, 'border.width.control'), ['control-width']);
  assert.deepEqual(rules(r, 'border.width.hairline'), ['hairline']);
  assert.deepEqual(rules(r, 'border.width.divider'), []);
  const input = load('border');
  input.rules = { focusMin: 1 };
  assert.deepEqual(rules(run('border', input), 'border.width.focus'), []);
});

test('elevação cresce com o nível em cada modo e a sombra igual no escuro só avisa em papéis', () => {
  const r = run('shadow');
  assert.deepEqual(r.findings.filter((f) => f.rule === 'elevation-order').map((f) => [f.token, f.mode]), [['elevation.dialog', 'light'], ['elevation.dialog', 'dark']]);
  assert.ok(!rules(r, 'shadow.sm').includes('shadow-dark'));
  assert.ok(!rules(r, 'elevation.raised').includes('shadow-dark'));
  assert.ok(rules(r, 'elevation.dropdown').includes('shadow-dark'));
  assert.deepEqual(parseShadow('inset 0 1px 0 rgb(255 255 255 / .1), 0 4px 8px -2px #0003').map((l) => [l.inset, l.y, l.blur, l.spread]), [[true, 1, 0, 0], [false, 4, 8, -2]]);
});

test('grid mede a coluna na largura mínima e media queries contam como uso do breakpoint', () => {
  const r = run('grid');
  assert.ok(rules(r, 'grid.table-mobile').includes('grid-overflow'));
  assert.equal(r.findings.find((f) => f.token === 'grid.tablet' && f.rule === 'grid-breakpoint').suggestion.name, 'breakpoint.sm');
  const md = r.inventory.find((t) => t.name === 'breakpoint.md');
  assert.equal(md.count, 2);
  assert.deepEqual(r.hardcodes.map((h) => h.declarations[0].value), ['1100px', '59.9375em']);
});

test('ícones: alvo abaixo de 24 px reprova, ícone sozinho sem rótulo reprova e o nome conta uso em JSX', () => {
  const r = run('icons');
  assert.equal(r.findings.find((f) => f.rule === 'target-min').suggestion.name, 'icon.target.default');
  assert.deepEqual(rules(r, 'icon.delete'), ['icon-label']);
  assert.deepEqual(rules(r, 'icon.close'), []);
  assert.ok(rules(r, 'icon.trash').includes('icon-duplicate'));
  assert.equal(r.inventory.find((t) => t.name === 'icon.search').count, 2);
  assert.equal(r.inventory.find((t) => t.name === 'icon.home').count, 0);
  const tsx = r.hardcodes.filter((h) => h.selector === '<Icon>').map((h) => h.declarations[0].parts[0].suggestion.name);
  assert.deepEqual(tsx, ['icon.size.md', 'icon.size.sm', 'icon.size.sm', 'icon.stroke.bold']);
});

test('movimento: curva inválida, entrada lenta, saída longa e ausência de menos movimento', () => {
  const r = run('motion');
  assert.ok(rules(r, 'motion.easing.overshoot').includes('easing-invalid'));
  assert.ok(rules(r, 'motion.easing.enter').includes('easing-enter'));
  assert.ok(rules(r, 'motion.duration.dialog.exit').includes('exit-longer'));
  assert.deepEqual(rules(r, 'motion.duration.skeleton'), ['semantic-raw']);
  assert.equal(r.consumer[0].passed, false);
  assert.ok(progressAtHalf([0, 0, 0.58, 1]) > 0.55 && progressAtHalf([0.42, 0, 1, 1]) < 0.45);
});

test('sem arquivos o uso fica desconhecido; alias quebrado, ciclo e tipo de outra fundação são rejeitados', () => {
  const input = load('spacing');
  delete input.files;
  const r = run('spacing', input);
  assert.ok(r.inventory.every((t) => t.count === null));
  assert.equal(r.hardcodes.length, 0);
  const broken = load('spacing');
  broken.tokens['space.inset.md'].values = { '*': '@space.99' };
  assert.throws(() => run('spacing', broken), /Missing value/);
  const cycle = load('spacing');
  cycle.tokens['space.1'].values = { '*': '@space.inset.sm' };
  cycle.tokens['space.inset.sm'].values = { '*': '@space.1' };
  assert.throws(() => run('spacing', cycle), /Cycle/);
  const wrong = load('spacing');
  wrong.tokens['space.1'].type = 'shadow';
  assert.throws(() => run('spacing', wrong), /does not belong/);
});

test('a nota soma tokens sem falha, documentação e verificações nos consumidores, e o relatório escapa o inventário', () => {
  const html = render(run('motion'));
  assert.match(html, /Tokens without failures<\/dt><dd>18 of 21<\/dd>/);
  assert.match(html, /Consumer checks<\/dt><dd>0 of 1<\/dd>/);
  const input = load('spacing');
  input.tokens['space.1'].purpose = '<script>alert(1)</script>';
  const safe = render(run('spacing', input));
  assert.ok(!safe.includes('<script>alert(1)'));
  assert.ok(safe.includes('&lt;script&gt;alert(1)'));
});

test('foundation reports use English without changing supplied text or numeric findings', () => {
  for (const name of ['spacing', 'radius', 'border', 'shadow', 'grid', 'icons', 'motion']) {
    const input = load(name);
    input.title = 'Meu título personalizado';
    const result = analyze(input, dir(name));
    assert.equal(result.title, input.title);
    assert.match(render(result), /<html lang="en">/);
    assert.match(render(result), /Audit results/);
    assert.match(render(result), /Meu título personalizado/);
  }
  const result = run('border');
  assert.match(result.findings.find(f=>f.rule==='hairline').message, /0\.5 px/);
  const out = join(mkdtempSync(join(tmpdir(),'ds-foundation-report-')), 'report.html');
  const cli = fileURLToPath(new URL('../skills/ds-foundations/scripts/foundation-report.mjs', import.meta.url));
  const generated = spawnSync(process.execPath, [cli, dir('motion')+'inventory.json', out]);
  assert.equal(generated.status, 0, generated.stderr.toString());
  assert.match(readFileSync(out, 'utf8'), /<html lang="en">/);
});
