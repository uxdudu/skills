// Lê o repositório e propõe a próxima versão, sem escrever nada.
// Uso: node release-plan.mjs [pasta-do-repo]   Saída: JSON no stdout; 2 quando não há package.json.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.argv[2] ?? process.cwd();
// Onde o repositório está hospedado, para escolher gh ou glab.
const hostOf = (url) => (/github\.com|^gh:/.test(url) ? 'github' : /gitlab/.test(url) ? 'gitlab' : url ? 'other' : null);
const git = (...args) => { try { return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : null);

const pkgText = read('package.json');
if (!pkgText) { console.error('package.json not found.'); process.exit(2); }
const pkg = JSON.parse(pkgText);
const current = pkg.version ?? '0.0.0';

// Última tag de versão alcançável a partir de HEAD.
const lastTag = git('describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*') || git('describe', '--tags', '--abbrev=0') || null;
const range = lastTag ? `${lastTag}..HEAD` : 'HEAD';
const commits = git('log', range, '--no-merges', '--format=%h%x09%s%x09%b%x1e').split('\x1e').map((c) => c.trim()).filter(Boolean).map((c) => { const [hash, subject, body = ''] = c.split('\t'); return { hash, subject, breaking: /BREAKING[ -]CHANGE|^[a-z]+(\(.+\))?!:/i.test(subject + '\n' + body) }; });
const merges = git('log', range, '--merges', '--format=%s').split('\n').filter(Boolean);
const files = git('diff', '--name-only', range).split('\n').filter(Boolean);
const dirty = git('status', '--porcelain').split('\n').filter(Boolean);

// Seção Unreleased do changelog (Keep a Changelog).
const changelogPath = ['CHANGELOG.md', 'changelog.md', 'docs/CHANGELOG.md'].find((p) => read(p) != null) ?? null;
const changelog = changelogPath ? read(changelogPath) : '';
const unreleasedMatch = changelog.match(/^##\s+\[?Unreleased\]?[^\n]*\n([\s\S]*?)(?=^##\s+\[?\d|(?![\s\S]))/im);
const unreleased = {};
if (unreleasedMatch) {
  let group = null;
  for (const line of unreleasedMatch[1].split('\n')) {
    const h = line.match(/^###\s+(.+)/); if (h) { group = h[1].trim(); unreleased[group] = []; continue; }
    const item = line.match(/^\s*-\s+(.+)/); if (item && group) unreleased[group].push(item[1]);
  }
}
const lastReleased = changelog.match(/^##\s+\[?(\d+\.\d+\.\d+[^\]\s]*)\]?/m)?.[1] ?? null;

// Sinais para o tipo de versão. A decisão final é de quem lê os achados.
const signals = [];
const unreleasedItems = Object.entries(unreleased).flatMap(([g, items]) => items.map((i) => [g, i]));
if (commits.some((c) => c.breaking) || unreleasedItems.some(([g, i]) => /^removed$/i.test(g) || /breaking|incompat|renomead|removid|renamed/i.test(i))) signals.push('major');
if (commits.some((c) => /^feat(\(.+\))?:/i.test(c.subject)) || (unreleased.Added ?? []).length || files.some((f) => /\/(components?|blocks?|templates?)\/.+\.(tsx|vue|svelte)$/.test(f) && !git('cat-file', '-e', `${lastTag}:${f}`))) signals.push('minor');
if (commits.length || unreleasedItems.length) signals.push('patch');
const kind = signals[0] ?? null;
const [maj, min, pat] = current.split(/[.-]/).map(Number);
// Em 0.x, mudança incompatível sobe o minor (SemVer §4: a API pública ainda não é estável).
const effective = kind === 'major' && maj === 0 ? 'minor' : kind;
const next = !effective ? null : effective === 'major' ? `${maj + 1}.0.0` : effective === 'minor' ? `${maj}.${min + 1}.0` : `${maj}.${min}.${pat + 1}`;
// Versão já preparada (package.json e seção datada no changelog) mas sem tag: publicar essa, sem subir de novo.
const tagged = Boolean(git('tag', '-l', `v${current}`)) || Boolean(git('tag', '-l', current));
const prepared = !tagged && lastTag !== null && lastReleased === current;
const suggested = prepared
  ? { kind: 'pending', version: current, tag: `v${current}`, note: `Version ${current} has already been prepared in package.json and ${changelogPath}, but has no tag yet. Check whether the changes made since preparation belong in this version before incrementing it again.` }
  : next && { kind: effective, version: next, tag: `v${next}` };

// Onde a versão e o changelog aparecem além do package.json.
const walk = (dir, out = []) => { for (const name of readdirSync(join(root, dir))) { if (/^(node_modules|\.git|dist|build|coverage|storybook-static|\.next|\.vercel)$/.test(name)) continue; const p = join(dir, name); const s = statSync(join(root, p)); if (s.isDirectory()) walk(p, out); else if (/\.(md|mdx|tsx?|jsx?|json)$/.test(name) && s.size < 400_000) out.push(p); } return out; };
const sources = walk('.');
const versionMentions = sources.filter((p) => p !== 'package.json' && !/lock/.test(p) && read(p).includes(current)).map((p) => relative('.', p));
const storybookChangelog = sources.filter((p) => /\.(stories\.(tsx?|jsx?|mdx)|mdx)$/.test(p) && /changelog/i.test(p + read(p))).map((p) => ({ file: p, readsMarkdown: /CHANGELOG\.md/.test(read(p)), readsPackageVersion: /package\.json/.test(read(p)) }));

const vercel = read('vercel.json') ? JSON.parse(read('vercel.json')) : null;
const linked = read('.vercel/project.json') ? JSON.parse(read('.vercel/project.json')) : null;
const scripts = pkg.scripts ?? {};
const checks = ['lint', 'typecheck', 'test', 'test:ci', 'build'].filter((s) => scripts[s]);
const manager = pkg.packageManager?.split('@')[0] ?? (existsSync(join(root, 'pnpm-lock.yaml')) ? 'pnpm' : existsSync(join(root, 'yarn.lock')) ? 'yarn' : 'npm');

console.log(JSON.stringify({
  current, lastTag, lastReleased, branch: git('rev-parse', '--abbrev-ref', 'HEAD'), remote: git('remote', 'get-url', 'origin') || null, host: hostOf(git('remote', 'get-url', 'origin')),
  dirty, commits: commits.length, commitList: commits.map((c) => `${c.hash} ${c.subject}${c.breaking ? ' [breaking]' : ''}`), merges, changedFiles: files.length,
  changelog: changelogPath, unreleased, signals, suggested,
  versionMentions, storybookChangelog, packageManager: manager, checks,
  vercel: vercel && { buildCommand: vercel.buildCommand ?? null, installCommand: vercel.installCommand ?? null, outputDirectory: vercel.outputDirectory ?? null }, vercelLinked: !!linked,
}, null, 2));
