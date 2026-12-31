import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/ds-release/scripts/release-plan.mjs', import.meta.url));
const plan = (dir) => JSON.parse(execFileSync(process.execPath, [script, dir], { encoding: 'utf8' }));
function repo(version, changelog) {
  const dir = mkdtempSync(join(tmpdir(), 'ds-release-'));
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { stdio: 'ignore' });
  git('init', '-q'); git('config', 'user.email', 't@t'); git('config', 'user.name', 't'); git('config', 'commit.gpgsign', 'false');
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'ds', version, scripts: { typecheck: 'tsc', build: 'vite build' } }));
  writeFileSync(join(dir, 'CHANGELOG.md'), changelog);
  git('add', '.'); git('commit', '-qm', 'init'); git('tag', `v${version}`);
  return { dir, git };
}

test('correção sobe patch e mudança incompatível sobe major, ou minor em 0.x', () => {
  const a = repo('1.2.3', '# Changelog\n\n## [Unreleased]\n### Fixed\n- Corrige foco.\n\n## [1.2.3] - 2026-01-01\n');
  a.git('commit', '-q', '--allow-empty', '-m', 'fix: foco');
  assert.deepEqual(plan(a.dir).suggested, { kind: 'patch', version: '1.2.4', tag: 'v1.2.4' });
  a.git('commit', '-q', '--allow-empty', '-m', 'feat!: remove prop size');
  assert.equal(plan(a.dir).suggested.version, '2.0.0');
  const b = repo('0.4.1', '# Changelog\n\n## [0.4.1] - 2026-01-01\n');
  b.git('commit', '-q', '--allow-empty', '-m', 'feat!: renomeia token');
  assert.deepEqual(plan(b.dir).suggested, { kind: 'minor', version: '0.5.0', tag: 'v0.5.0' });
});

test('versão preparada sem tag é publicada como está, e o Storybook que lê o Markdown é detectado', () => {
  const r = repo('0.2.1', '# Changelog\n\n## [0.2.1] - 2026-01-01\n');
  writeFileSync(join(r.dir, 'package.json'), JSON.stringify({ name: 'ds', version: '0.3.0' }));
  writeFileSync(join(r.dir, 'CHANGELOG.md'), '# Changelog\n\n## [0.3.0] - 2026-02-01\n### Added\n- `Tabs`.\n\n## [0.2.1] - 2026-01-01\n');
  mkdirSync(join(r.dir, 'src'));
  writeFileSync(join(r.dir, 'src/Changelog.stories.tsx'), "import md from '../CHANGELOG.md?raw';\nimport pkg from '../package.json';\n");
  r.git('add', '.'); r.git('commit', '-qm', 'prepare 0.3.0');
  const p = plan(r.dir);
  assert.equal(p.suggested.kind, 'pending');
  assert.equal(p.suggested.version, '0.3.0');
  assert.deepEqual(p.storybookChangelog, [{ file: 'src/Changelog.stories.tsx', readsMarkdown: true, readsPackageVersion: true }]);
  assert.deepEqual(p.checks, []);
});

test('o host do repositório decide entre gh e glab', () => {
  const r = repo('1.0.0', '# Changelog\n\n## [1.0.0] - 2026-01-01\n');
  assert.equal(plan(r.dir).host, null);
  r.git('remote', 'add', 'origin', 'git@gitlab.com:time/ds.git');
  assert.equal(plan(r.dir).host, 'gitlab');
  r.git('remote', 'set-url', 'origin', 'git@github.com:time/ds.git');
  assert.equal(plan(r.dir).host, 'github');
});


test('release plan uses English human-readable notes without changing machine fields or user input', () => {
  const r = repo('0.2.1', '# Changelog\n\n## [0.2.1] - 2026-01-01\n');
  writeFileSync(join(r.dir, 'package.json'), JSON.stringify({ name: 'ds', version: '0.3.0' }));
  writeFileSync(join(r.dir, 'CHANGELOG.md'), '# Changelog\n\n## [Unreleased]\n### Added\n- Componente original.\n\n## [0.3.0] - 2026-02-01\n### Added\n- Componente anterior.\n\n## [0.2.1] - 2026-01-01\n');
  r.git('add', '.'); r.git('commit', '-qm', 'prepare 0.3.0');
  const p = plan(r.dir);
  assert.match(p.suggested.note, /Version 0.3.0 has already been prepared/);
  assert.equal(p.suggested.kind, 'pending');
  assert.equal(p.suggested.version, '0.3.0');
  assert.deepEqual(p.unreleased.Added, ['Componente original.']);
});
