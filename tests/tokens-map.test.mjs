import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadTokens } from '../skills/ds-tokens-map/scripts/token-source.mjs';
import { buildGraph, renderMap, scanUsage } from '../skills/ds-tokens-map/scripts/token-map.mjs';

function files() {
  const dir = mkdtempSync(join(tmpdir(), 'ds-map-'));
  const write = (name, json) => { writeFileSync(join(dir, name), JSON.stringify(json)); return join(dir, name); };
  const light = write('light.tokens.json', { color: { $type: 'color', gray: { 900: { $value: '#111827' }, 0: { $value: '#ffffff' } }, text: { $value: '{color.gray.900}', $description: '<script>alert(1)</script>' }, surface: { $value: '{color.gray.0}' }, button: { fg: { $value: '{color.text}' } } } });
  const dark = write('dark.tokens.json', { color: { $type: 'color', gray: { 900: { $value: '#111827' }, 0: { $value: '#ffffff' } }, text: { $value: '{color.gray.0}' }, surface: { $value: '{color.gray.900}' }, button: { fg: { $value: '{color.text}' } } } });
  return { dir, light, dark };
}

test('a camada vem da profundidade do alias e cada modo resolve seu próprio valor', () => {
  const { light, dark } = files();
  const { modes, tokens } = loadTokens([{ file: light, mode: 'claro' }, { file: dark, mode: 'escuro' }]);
  assert.deepEqual(modes, ['claro', 'escuro']);
  assert.deepEqual([...tokens.values()].map((t) => [t.name, t.tier]), [['color.gray.0', 0], ['color.gray.900', 0], ['color.text', 1], ['color.surface', 1], ['color.button.fg', 2]]);
  const fg = tokens.get('color.button.fg');
  assert.equal(fg.values.claro.text, '#111827');
  assert.equal(fg.values.escuro.text, '#ffffff');
  assert.deepEqual(fg.values.claro.path, ['color.button.fg', 'color.text', 'color.gray.900']);
});

test('referência quebrada vira achado e ciclo é rejeitado', () => {
  const { dir } = files();
  const bad = join(dir, 'bad.json');
  writeFileSync(bad, JSON.stringify({ a: { $type: 'color', x: { $value: '{a.nao-existe}' } } }));
  assert.deepEqual(loadTokens([{ file: bad, mode: 'm' }]).issues.map((i) => [i.token, i.target]), [['a.x', 'a.nao-existe']]);
  const loop = join(dir, 'loop.json');
  writeFileSync(loop, JSON.stringify({ a: { $type: 'color', x: { $value: '{a.y}' }, y: { $value: '{a.x}' } } }));
  assert.throws(() => loadTokens([{ file: loop, mode: 'm' }]), /Cycle/);
});

test('o uso conta var() por arquivo, ignora definições e o mapa escapa o conteúdo', () => {
  const { dir, light, dark } = files();
  mkdirSync(join(dir, 'src'));
  writeFileSync(join(dir, 'src/a.css'), ':root{--color-text:#000}\n.a{color:var(--color-text)}\n.b{color:var(--color-text)}\n');
  writeFileSync(join(dir, 'src/b.tsx'), 'const s = { c: "var(--color-surface)" };');
  const loaded = loadTokens([{ file: light, mode: 'claro' }, { file: dark, mode: 'escuro' }]);
  const usage = scanUsage(loaded.tokens, join(dir, 'src'));
  assert.deepEqual([...usage.get('color.text')], [['a.css', 2]]);
  assert.deepEqual([...usage.get('color.surface')], [['b.tsx', 1]]);
  const graph = buildGraph(loaded, usage);
  assert.deepEqual(graph.unused, ['color.button.fg']);
  const html = renderMap(graph, '<b>x</b>');
  assert.ok(!html.includes('<script>alert(1)'));
  assert.ok(html.includes('\\u003cscript>alert(1)') || html.includes('&lt;script&gt;alert(1)'));
  assert.equal(buildGraph(loaded, null).unused, null);
});

test('token map uses English and retains supplied labels', () => {
  const { dir, light, dark } = files();
  const graph = buildGraph(loadTokens([{file: light, mode: 'claro'}, {file: dark, mode: 'escuro'}]), new Map());
  const html = renderMap(graph, 'Meu mapa');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Primitives/);
  assert.match(html, /Search tokens/);
  assert.match(html, /Select a token\./);
  assert.match(html, /Meu mapa/);
  assert.match(html, />claro<\/button>/);
  const out = join(dir, 'out');
  const cli = fileURLToPath(new URL('../skills/ds-tokens-map/scripts/token-map.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [cli, light, dark, '--out', out]);
  assert.equal(result.status, 0, result.stderr.toString());
  assert.match(readFileSync(join(out,'index.html'), 'utf8'), /<html lang="en">/);
});
