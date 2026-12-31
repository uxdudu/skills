import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const run = (name, ...args) => spawnSync(process.execPath, [fileURLToPath(new URL(`../skills/ds-typography/scripts/${name}.mjs`, import.meta.url)), ...args], { encoding: 'utf8' });
const rules = (r) => JSON.parse(r.stdout).findings.map((f) => f.rule);

test('peso fino só reprova abaixo de 18 px e respeita as faces carregadas', () => {
  const small = run('readability', '--size', '14px', '--weight', '300', '--line-height', '1.5');
  assert.equal(small.status, 1);
  assert.ok(rules(small).includes('weight-small'));
  assert.equal(run('readability', '--size', '1.75rem', '--weight', '300', '--line-height', '1.2').status, 0);
  const missing = run('readability', '--size', '16px', '--weight', '500', '--line-height', '1.5', '--faces', '400,600');
  assert.ok(rules(missing).includes('face-missing'));
  assert.ok(rules(missing).includes('size-px'));
  assert.equal(missing.status, 1);
  assert.equal(run('readability', '--size', '16px', '--weight', '500', '--line-height', '1.5', '--faces', '100-900').status, 0);
});

test('entrelinha com unidade falha mesmo quando a razão é boa, e texto que quebra exige 1,4', () => {
  const px = run('readability', '--size', '16px', '--line-height', '24px');
  assert.equal(px.status, 1);
  assert.equal(JSON.parse(px.stdout).metrics.lhRatio, 1.5);
  assert.deepEqual(rules(run('readability', '--size', '1rem', '--line-height', '1.3', '--role', 'caption')), ['line-height-wrap']);
  assert.equal(run('readability', '--size', '1rem', '--line-height', '1.3', '--role', 'ui').status, 0);
});

test('espaçamento em px é convertido para em antes das heurísticas, que não reprovam', () => {
  const r = run('readability', '--size', '12px', '--line-height', '1.4', '--tracking', '0.24px', '--uppercase', '--role', 'label');
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).metrics.trackEm, 0.02);
  assert.deepEqual(rules(r), ['size-px', 'tracking-unit', 'tracking-caps']);
});

test('campo abaixo de 16 px reprova só na web e entrada inválida sai com 2', () => {
  assert.equal(run('readability', '--size', '14px', '--line-height', '1.4', '--role', 'input').status, 1);
  assert.equal(run('readability', '--size', '14px', '--line-height', '1.4', '--role', 'input', '--native').status, 0);
  assert.equal(run('readability', '--size', '1em', '--line-height', '1.5').status, 2);
  assert.equal(run('readability', '--size', '16px', '--weight', 'heavyish').status, 2);
});

test('escala aponta inversão e repetição e gera passos medidos a partir da base', () => {
  const bad = run('scale', 'inspect', '12', '16', '16', '14');
  assert.equal(bad.status, 1);
  assert.deepEqual(JSON.parse(bad.stdout).issues.map((i) => i.kind), ['duplicate', 'inversion']);
  assert.equal(run('scale', 'inspect', '0.75rem', '1rem', '1.25rem').status, 0);
  const gen = JSON.parse(run('scale', 'generate', '16', '1.25', '-1', '2').stdout).steps;
  assert.deepEqual(gen.map((s) => s.px), [12.8, 16, 20, 25]);
  assert.equal(gen[0].rem, 0.8125);
  assert.equal(run('scale', 'generate', '16', '1', '0', '2').status, 2);
});
