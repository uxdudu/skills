import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scan } from '../skills/ds-audit/scripts/scan-code.mjs';
import { score, markdown, render } from '../skills/ds-audit/scripts/audit-report.mjs';

const dir = fileURLToPath(new URL('../skills/ds-audit/examples/product/', import.meta.url));
const run = (extra = {}) => scan({ tokenSources: [{ file: dir + 'tokens.json' }], src: dir + 'src', components: ['Button', 'Card', 'Input'], dsPath: dir + 'src/ds', pkg: '@acme/ds', ...extra });

test('o leitor conta itens aderentes e acha o valor igual a um token, o valor próximo e o HTML cru', () => {
  const r = run();
  assert.deepEqual(r.checks, { tokens: { checked: 23, passed: 6 }, componentes: { checked: 7, passed: 3 } });
  const at = (file, line, found) => r.findings.find((f) => f.file === file && f.line === line && f.found.includes(found));
  const exact = at('checkout.css', 4, '#4b5563');
  assert.equal(exact.expected, 'color.text.muted');
  assert.equal(exact.suggestion.exact, true);
  assert.equal(exact.severity, 'high');
  const near = at('checkout.css', 8, '10px');
  assert.equal(near.expected, 'space.2');
  assert.equal(near.suggestion.exact, false);
  assert.equal(near.severity, 'medium');
  assert.equal(r.findings.filter((f) => f.rule === 'html-cru').map((f) => f.expected).join(), 'Input,Button');
  assert.equal(r.findings.find((f) => f.rule === 'recriado').found, 'Card local');
});

test('arquivos do próprio DS e definições de variável não entram na medição', () => {
  const r = run();
  assert.ok(r.findings.every((f) => !f.file.startsWith('ds/')));
  const withoutExclusion = run({ dsPath: null });
  assert.ok(withoutExclusion.checks.componentes.checked > r.checks.componentes.checked);
});

test('a nota pondera as categorias medidas e deixa de fora as sem itens', () => {
  const r = score([run()]);
  assert.deepEqual(r.categories.map((c) => [c.id, Math.floor(c.score), c.share]), [['tokens', 26, 50], ['componentes', 42, 50]]);
  assert.equal(r.overall, 34);
  assert.deepEqual(r.unmeasured, ['variantes', 'figma']);
  const figma = { checks: { figma: { checked: 10, passed: 10 } }, findings: [] };
  const withFigma = score([run(), figma], { tokens: 50, componentes: 30, figma: 20 });
  assert.equal(withFigma.overall, Math.floor((26.08 * 50 + 42.85 * 30 + 100 * 20) / 100));
  assert.equal(score([{ checks: {}, findings: [] }]).overall, null);
});

test('a tabela em Markdown ordena por prioridade e o relatório escapa o conteúdo', () => {
  const result = score([run()]);
  const md = markdown(result);
  assert.match(md, /\*\*Score: 34 \/ 100\*\*/);
  assert.match(md, /\| Tokens \| 26 \| 6 of 23 \| 50% \|/);
  assert.ok(md.indexOf('| High |') < md.indexOf('| Medium |'));
  result.findings[0].found = '<script>alert(1)</script>';
  const html = render(result, { title: '<b>x</b>' });
  assert.ok(!html.includes('<script>alert(1)'));
  assert.ok(html.includes('&lt;script&gt;alert(1)'));
});



test('audit reports use English formatting and preserve external findings', () => {
  const finding = { category: 'figma', rule: 'sem-variavel', severity: 'high', file: 'Resumo', line: null, found: 'Cor personalizada', expected: 'color.brand', message: 'Texto fornecido pelo usuário' };
  const external = { checks: { figma: { checked: 1234, passed: 1233 } }, findings: [finding] };
  const result = score([run(), external]);
  const html = render(result, { title: 'Título fornecido', truth: 'Fonte fornecida', scope: 'Escopo fornecido' });
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Audit result/);
  assert.match(html, /1,233 of 1,234/);
  assert.match(html, /Value matches token color\.text\.muted/);
  assert.match(html, /Texto fornecido pelo usuário/);
  assert.match(html, /Título fornecido/);
  assert.match(html, /Fonte fornecida/);
  assert.match(html, /Escopo fornecido/);
  assert.deepEqual(result.findings.find((f) => f.category === 'figma'), finding);
  assert.match(markdown(result), /Card from @acme\/ds/);
  assert.match(markdown(result), /Texto fornecido pelo usuário/);
});

test('audit CLI generates English reports and keeps machine-readable IDs and score', () => {
  const base = mkdtempSync(join(tmpdir(), 'ds-audit-'));
  const script = fileURLToPath(new URL('../skills/ds-audit/scripts/audit-report.mjs', import.meta.url));
  const input = join(base, 'findings.json');
  writeFileSync(input, JSON.stringify(run()));
  const output = join(base, 'output');
  const stdout = execFileSync(process.execPath, [script, '--findings', input, '--out', output], { encoding: 'utf8' });
  assert.match(stdout, /Score: 34/);
  assert.match(readFileSync(join(output, 'report.html'), 'utf8'), /<html lang="en">/);
  assert.match(readFileSync(join(output, 'report.md'), 'utf8'), /Score: 34/);
  const result = JSON.parse(readFileSync(join(output, 'result.json'), 'utf8'));
  assert.equal(result.overall, 34);
  assert.deepEqual(result.categories.map((c) => c.id), ['tokens', 'componentes']);
});

test('audit scanner CLI generates English messages', () => {
  const script = fileURLToPath(new URL('../skills/ds-audit/scripts/scan-code.mjs', import.meta.url));
  const args = [script, '--tokens', dir + 'tokens.json', '--src', dir + 'src', '--ds-path', dir + 'src/ds', '--components', 'Button,Card,Input', '--package', '@acme/ds'];
  const output = JSON.parse(execFileSync(process.execPath, args, { encoding: 'utf8' }));
  assert.match(output.findings.find((f) => f.rule === 'html-cru').message, /HTML element/);
  assert.deepEqual(output.checks, { tokens: { checked: 23, passed: 6 }, componentes: { checked: 7, passed: 3 } });
});
