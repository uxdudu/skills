import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../skills/', import.meta.url));
const dirs = readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory());
const explicit = new Set(['ds-audit', 'ds-sync', 'ds-tokens-map', 'ds-release', 'ds-migrate']);
test('explicit-only workflows declare Claude and Codex invocation policies', () => {
  for (const { name } of dirs) {
    const file = readFileSync(resolve(root, name, 'SKILL.md'), 'utf8');
    const header = file.match(/^---\n([\s\S]+?)\n---/)[1];
    const openai = resolve(root, name, 'agents/openai.yaml');
    assert.equal(/^disable-model-invocation:\s*true\s*$/m.test(header), explicit.has(name), name);
    assert.equal(existsSync(openai) && /allow_implicit_invocation:\s*false/.test(readFileSync(openai, 'utf8')), explicit.has(name), name);
  }
});
test('router references every design system specialist without duplicating names', () => {
  const router = readFileSync(resolve(root, 'ds', 'SKILL.md'), 'utf8');
  const names = [...router.matchAll(/\| `(ds-[a-z-]+)` \|/g)].map(m => m[1]).sort();
  assert.deepEqual(names, dirs.map(d => d.name).filter(name => name.startsWith('ds-')).sort());
});
test('standalone core reuse and full build references are packaged', () => {
  assert.ok(existsSync(resolve(root, 'ds-components/references/composition.md')));
  assert.ok(existsSync(resolve(root, 'ds/references/build-workflow.md')));
});

test('migration is an independent, opt-in adoption workflow with a packaged record', () => {
  const file = readFileSync(resolve(root, 'ds-migrate/SKILL.md'), 'utf8');
  assert.match(file, /\*\*Plan\*\* \(default\)/);
  assert.match(file, /Do not edit application code/);
  assert.match(file, /only when the user requests implementation/);
  assert.ok(existsSync(resolve(root, 'ds-migrate/references/migration-record.md')));
  const workflow = readFileSync(resolve(root, 'ds/references/build-workflow.md'), 'utf8');
  assert.match(workflow, /Optional adoption \| ds-migrate/);
});
