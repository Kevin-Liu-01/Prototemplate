/**
 * Tests for scripts/sync/copies.mjs: node --test scripts/sync/copies.test.mjs
 * (pnpm test:copies). Each case builds an upstream repository and a clone of
 * it, then runs the sync with --root on a temporary checkout that mirrors a
 * folder of the upstream and ports one of its files.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SYNC = join(HERE, 'copies.mjs');
const LINT = join(HERE, '../lint/copies.mjs');
const DIRS = [];

after(() => {
  for (const dir of DIRS) rmSync(dir, { recursive: true, force: true });
});

const git = (dir, ...args) => execFileSync('git', ['-C', dir, '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], { encoding: 'utf8' }).trim();

function write(dir, files) {
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
}

function commit(upstream, files, message) {
  write(upstream, files);
  git(upstream, 'add', '-A');
  git(upstream, 'commit', '--quiet', '-m', message);
  return git(upstream, 'rev-parse', 'HEAD');
}

/** An upstream with pub/{a,b,skip}.md, a clone of it, and a checkout whose content/ mirrors pub/ and whose port.md ports pub/a.md. */
function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'sync-copies-'));
  DIRS.push(dir);
  const upstream = join(dir, 'upstream');
  mkdirSync(upstream);
  git(upstream, 'init', '--quiet', '-b', 'main');
  const first = commit(upstream, { 'pub/a.md': 'a1\n', 'pub/b.md': 'b1\n', 'pub/skip.md': 'skip\n' }, 'first');
  const clone = join(dir, 'clone');
  execFileSync('git', ['clone', '--quiet', upstream, clone]);
  const root = join(dir, 'root');
  write(root, { 'content/a.md': 'stale\n', 'content/gone.md': 'gone\n', 'content/local.md': 'kept\n', 'port.md': 'a1, ported\n' });
  const manifest = {
    repos: { up: { url: upstream, path: clone } },
    copies: [
      { path: 'content', mode: 'mirror', source: { repo: 'up', path: 'pub', exclude: ['skip.md'] }, keep: ['local.md'] },
      { path: 'port.md', mode: 'port', source: { repo: 'up', path: 'pub/a.md', commit: first } },
    ],
  };
  write(root, { 'scripts/lint/copies.json': JSON.stringify(manifest) });
  return { upstream, root };
}

const sync = (root, ...args) => spawnSync(process.execPath, [SYNC, '--root', root, ...args], { encoding: 'utf8' });
const lint = (root) => spawnSync(process.execPath, [LINT, '--root', root], { encoding: 'utf8' });
const manifest = (root) => JSON.parse(readFileSync(join(root, 'scripts/lint/copies.json'), 'utf8'));

describe('sync:copies', () => {
  it('reports a mirror behind its source without writing', () => {
    const { root } = setup();
    const result = sync(root, '--check');
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stdout, /behind +content from up@\w+:pub: 1 changed, 1 added, 1 removed/);
    assert.equal(readFileSync(join(root, 'content/a.md'), 'utf8'), 'stale\n');
  });

  it('writes a mirror: copies, deletes, keeps, excludes and records', () => {
    const { upstream, root } = setup();
    const result = sync(root, '--write');
    assert.equal(result.status, 0, result.stdout);
    assert.equal(readFileSync(join(root, 'content/a.md'), 'utf8'), 'a1\n');
    assert.equal(readFileSync(join(root, 'content/b.md'), 'utf8'), 'b1\n');
    assert.equal(existsSync(join(root, 'content/gone.md')), false);
    assert.equal(existsSync(join(root, 'content/skip.md')), false);
    assert.equal(readFileSync(join(root, 'content/local.md'), 'utf8'), 'kept\n');
    const entry = manifest(root).copies[0];
    assert.equal(entry.source.commit, git(upstream, 'rev-parse', 'HEAD'));
    assert.match(entry.sha256, /^[0-9a-f]{64}$/);
    assert.equal(lint(root).status, 0, lint(root).stdout);
    assert.equal(sync(root, '--check').status, 0);
  });

  it('lists the upstream commits a port has not taken, and records a new port', () => {
    const { upstream, root } = setup();
    sync(root, '--write');
    const second = commit(upstream, { 'pub/a.md': 'a2\n' }, 'change a');
    const report = sync(root, '--only', 'port.md');
    assert.match(report.stdout, /upstream port\.md: 1 commit\(s\) touch up:pub\/a\.md/);
    assert.match(report.stdout, /change a/);
    sync(root, '--ported', 'port.md');
    assert.equal(manifest(root).copies[1].source.commit, second);
    assert.match(sync(root, '--only', 'port.md').stdout, /current +port\.md/);
  });

  it('fails lint:copies after a hand edit to a mirror', () => {
    const { root } = setup();
    sync(root, '--write');
    writeFileSync(join(root, 'content/b.md'), 'edited\n');
    const result = lint(root);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /content: edited since it was synced/);
  });
});
