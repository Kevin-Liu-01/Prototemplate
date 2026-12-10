#!/usr/bin/env node
/* oxlint-disable no-console -- a report printed to stdout. */
// Syncs the copies scripts/lint/copies.json records from the repositories
// they come from: gt-cloud (the live site, its posts, images and code), the
// content repository and the legal repository. Without --write it reports,
// entry by entry, what differs from each source's branch tip:
//   - mirror: files changed, added or removed upstream since the copy, which
//     --write copies (applying the entry's transform), deletes and records
//     with the source commit and the new hash lint:copies checks
//   - port: the upstream commits that touch the source since the commit the
//     port was made from; a port is redone by hand, then --ported records it
//   - source: where the copy another repository keeps of this one differs
// After a write it reruns the generators that read the mirror it wrote
// (build:blog for the posts, authors and releases, build:kb-films for the
// videos); commit, then run node scripts/build/updated.mjs and commit its
// dates.
//
// Usage:
//   node scripts/sync/copies.mjs [--only <path>] [--no-fetch] [--check]
//   node scripts/sync/copies.mjs --write [--only <path>]
//   node scripts/sync/copies.mjs --ported <path>
//   pnpm sync:copies --write --only content/blog
//
//   --only      the entries at or under this path
//   --no-fetch  read the refs the local clones already have
//   --check     exit 1 when a mirror is behind its source
//
// Requires: git; a clone of each repository in copies.json's "repos" (its
// env variable, else its path, else a blob-less clone this script makes
// under ~/.cache/prototemplate-sync); python3 with Pillow for a resize.
// Last real run: 2026-12-10, sync-system session (every mirror written).
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';

import { option } from '../lib/args.mjs';
import { claimedBy, entryHash, matchesAny, ownedFiles, readManifest, writeManifest } from '../lib/copies.mjs';
import { helpIfAsked } from '../lib/help.mjs';
import { ROOT as REPO_ROOT } from '../lib/root.mjs';

helpIfAsked(import.meta.url);

const argv = process.argv.slice(2);
const ROOT = option(argv, '--root') ?? REPO_ROOT;
const WRITE = argv.includes('--write');
const CHECK = argv.includes('--check');
const FETCH = !argv.includes('--no-fetch');
const ONLY = option(argv, '--only')?.replace(/\/+$/, '');
const PORTED = option(argv, '--ported')?.replace(/\/+$/, '');
const CACHE = join(homedir(), '.cache', 'prototemplate-sync');
/* the generators that read a mirror, rerun after a write to it */
const DERIVED = [
  { script: 'scripts/build/blog.mjs', inputs: ['content/blog', 'content/authors', 'content/production/devlog'] },
  { script: 'scripts/build/kb-films.mjs', inputs: ['public/static/videos'] },
];

const manifest = readManifest(ROOT);
const entries = manifest.copies;

function git(dir, args, buffer = false) {
  return execFileSync('git', ['-C', dir, ...args], { encoding: buffer ? 'buffer' : 'utf8', maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'pipe'] });
}

const gitBlobId = (data) => createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');

const expand = (path) => path.replace(/^~(?=\/|$)/, homedir());

/** A local clone of `name`: its env variable, its path, or a blob-less clone made once under the cache. */
const clones = new Map();
function clone(name) {
  if (clones.has(name)) return clones.get(name);
  const repo = manifest.repos?.[name];
  if (!repo) throw new Error(`copies.json names the repository "${name}" but "repos" has no such entry`);
  const fromEnv = repo.env ? process.env[repo.env] : undefined;
  let dir = [fromEnv, repo.path].filter(Boolean).map(expand).find((p) => existsSync(p));
  if (!dir) {
    dir = join(CACHE, `${name}.git`);
    if (!existsSync(dir)) {
      if (!FETCH) throw new Error(`no clone of ${name}: set ${repo.env} or run without --no-fetch`);
      mkdirSync(CACHE, { recursive: true });
      execFileSync('git', ['clone', '--quiet', '--bare', '--filter=blob:none', repo.url, dir], { stdio: 'inherit' });
    }
  }
  clones.set(name, dir);
  return dir;
}

/** The commit at the tip of `ref` in `name`, fetched first unless --no-fetch. */
const tips = new Map();
function tip(name, ref) {
  const key = `${name} ${ref}`;
  if (tips.has(key)) return tips.get(key);
  const dir = clone(name);
  const remote = `refs/remotes/origin/${ref}`;
  if (FETCH) git(dir, ['fetch', '--quiet', 'origin', `+refs/heads/${ref}:${remote}`]);
  const commit = git(dir, ['rev-parse', `${remote}^{commit}`]).trim();
  tips.set(key, commit);
  return commit;
}

/** The commit a source reads: its branch tip, or the commit its parent repository pins as a submodule. */
function sourceCommit(source) {
  if (!source.pinnedBy) return tip(source.repo, source.ref ?? 'main');
  const parent = tip(source.pinnedBy.repo, source.pinnedBy.ref ?? 'main');
  const line = git(clone(source.pinnedBy.repo), ['ls-tree', parent, '--', source.pinnedBy.path]).trim();
  const commit = line.split(/\s+/)[2];
  if (!commit) throw new Error(`${source.pinnedBy.repo} pins no submodule at ${source.pinnedBy.path}`);
  const dir = clone(source.repo);
  if (FETCH && spawnSync('git', ['-C', dir, 'cat-file', '-e', `${commit}^{commit}`]).status !== 0) git(dir, ['fetch', '--quiet', 'origin', commit]);
  return commit;
}

/** The blobs under `path` at `commit`, keyed by their path relative to it ('' when `path` is a file). */
function sourceBlobs(dir, commit, path) {
  const out = new Map();
  for (const line of git(dir, ['ls-tree', '-r', '-z', '--full-tree', commit, '--', path]).split('\0')) {
    const match = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(line);
    if (!match) continue;
    out.set(match[2] === path ? '' : match[2].slice(path.length + 1), match[1]);
  }
  if (out.size === 0) throw new Error(`${path} is not in ${commit.slice(0, 10)}`);
  return out;
}

/** An author record cut to the frontmatter keys the entry names, in that order, with no body. */
function pickFrontmatter(buffer, keys) {
  const lines = buffer.toString('utf8').split(/\r?\n/);
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  const fields = lines.slice(1, end);
  const kept = keys.flatMap((key) => fields.filter((line) => line.startsWith(`${key}:`)));
  return Buffer.from(`---\n${kept.join('\n')}\n---\n`);
}

const RESIZE = `import io, sys
from PIL import Image
size = int(sys.argv[1])
im = Image.open(io.BytesIO(sys.stdin.buffer.read()))
fmt = im.format
im.thumbnail((size, size), Image.LANCZOS)
out = io.BytesIO()
im.save(out, fmt, optimize=True, **({'quality': 90} if fmt == 'JPEG' else {}))
sys.stdout.buffer.write(out.getvalue())`;

/** An image scaled to fit a square of `size` px, in its own format and color mode, through Pillow. */
function resize(buffer, size) {
  const result = spawnSync('python3', ['-c', RESIZE, String(size)], { input: buffer, maxBuffer: 1 << 28 });
  if (result.status !== 0) throw new Error(`resize: ${result.stderr.toString()}`);
  return result.stdout;
}

/** The bytes a mirror keeps for one source file, after the entry's transform. */
function transformed(entry, rel, buffer) {
  const t = entry.transform;
  if (t?.frontmatter && /\.mdx?$/.test(rel)) return pickFrontmatter(buffer, t.frontmatter);
  if (t?.resize && /\.(png|jpe?g|webp)$/i.test(rel)) return resize(buffer, t.resize);
  return buffer;
}

const short = (commit) => (commit ? commit.slice(0, 10) : 'none');
const list = (label, items) => (items.length ? `    ${label}: ${items.slice(0, 8).join(', ')}${items.length > 8 ? `, and ${items.length - 8} more` : ''}` : null);

let behind = 0;
const wrote = [];

function syncMirror(entry) {
  const { source } = entry;
  const dir = clone(source.repo);
  const commit = sourceCommit(source);
  const blobs = sourceBlobs(dir, commit, source.path);
  const isFile = blobs.has('');
  const claimed = claimedBy(entry, entries).map((path) => relative(entry.path, path));
  const wanted = [...blobs.keys()].filter((rel) => isFile || (!matchesAny(rel, source.exclude) && !claimed.some((c) => rel === c || rel.startsWith(`${c}/`))));
  const local = new Set(ownedFiles(ROOT, entry, entries));
  const at = (rel) => (rel === '' ? join(ROOT, entry.path) : join(ROOT, entry.path, rel));
  const changed = [];
  const added = [];
  const bytes = new Map();
  const read = (rel) => transformed(entry, rel, git(dir, ['cat-file', 'blob', blobs.get(rel)], true));
  for (const rel of wanted) {
    if (!local.has(rel)) {
      added.push(rel);
      continue;
    }
    const here = readFileSync(at(rel));
    /* an untransformed copy is current when its git blob id matches, which needs no read of the source */
    if (!entry.transform && gitBlobId(here) === blobs.get(rel)) continue;
    const next = read(rel);
    if (here.equals(next)) continue;
    changed.push(rel);
    bytes.set(rel, next);
  }
  for (const rel of added) bytes.set(rel, read(rel));
  const removed = [...local].filter((rel) => !wanted.includes(rel) && !matchesAny(rel, entry.keep));
  const where = `${source.repo}@${short(commit)}:${source.path}`;
  if (changed.length + added.length + removed.length === 0) {
    if (entry.source.commit !== commit && WRITE) {
      entry.source.commit = commit;
      entry.sha256 = entryHash(ROOT, entry, entries);
    }
    console.log(`  current  ${entry.path} (${where})`);
    return;
  }
  behind += 1;
  console.log(`  ${WRITE ? 'synced ' : 'behind '}  ${entry.path} from ${where}: ${changed.length} changed, ${added.length} added, ${removed.length} removed`);
  if (!isFile) for (const line of [list('changed', changed), list('added', added), list('removed', removed)]) if (line) console.log(line);
  if (!WRITE) return;
  for (const rel of [...changed, ...added]) {
    mkdirSync(dirname(at(rel)), { recursive: true });
    writeFileSync(at(rel), bytes.get(rel));
  }
  for (const rel of removed) unlinkSync(at(rel));
  entry.source.commit = commit;
  entry.sha256 = entryHash(ROOT, entry, entries);
  wrote.push(entry.path);
}

function reportPort(entry) {
  const { source } = entry;
  const commit = tip(source.repo, source.ref ?? 'main');
  if (PORTED && entry.path === PORTED) {
    entry.source.commit = commit;
    console.log(`  ported   ${entry.path}: recorded ${source.repo}@${short(commit)}`);
    return;
  }
  if (!source.commit) {
    console.log(`  port     ${entry.path}: no port commit recorded; after porting ${source.repo}:${source.path}, run --ported ${entry.path}`);
    return;
  }
  const since = git(clone(source.repo), ['log', '--format=%h %s', `${source.commit}..${commit}`, '--', source.path]).trim();
  if (!since) return console.log(`  current  ${entry.path} (port of ${source.repo}@${short(source.commit)}:${source.path})`);
  const commits = since.split('\n');
  console.log(`  upstream ${entry.path}: ${commits.length} commit(s) touch ${source.repo}:${source.path} since the port at ${short(source.commit)}; port them by hand, then --ported ${entry.path}`);
  for (const line of commits.slice(0, 5)) console.log(`    ${line}`);
}

function reportSource(entry) {
  for (const copy of entry.copies ?? []) {
    const [repo, path] = copy.split(':');
    if (!manifest.repos?.[repo] || !path) continue;
    const commit = tip(repo, 'main');
    const there = git(clone(repo), ['ls-tree', '-r', '--full-tree', commit, '--', path]).trim();
    if (!there) {
      console.log(`  source   ${entry.path}: ${copy} is not on ${repo} main`);
      continue;
    }
    const blobs = new Map(there.split('\n').map((line) => [line.split('\t')[1].slice(path.length + 1), line.split(/\s+/)[2]]));
    const differ = ownedFiles(ROOT, entry, entries).filter((rel) => gitBlobId(readFileSync(rel === '' ? join(ROOT, entry.path) : join(ROOT, entry.path, rel))) !== blobs.get(rel));
    console.log(differ.length ? `  source   ${entry.path}: ${copy} differs in ${differ.length} file(s); copy this repository's version there` : `  current  ${entry.path} (source of ${copy})`);
  }
}

const inScope = (entry) => !ONLY || entry.path === ONLY || entry.path.startsWith(`${ONLY}/`) || ONLY.startsWith(`${entry.path}/`);

console.log(`sync:copies: ${entries.length} entries in scripts/lint/copies.json${WRITE ? ', writing' : ''}`);
let failed = 0;
/* nested entries first, so a folder mirror hashes after the entries inside it have written their files */
const order = [...entries].sort((a, b) => b.path.split('/').length - a.path.split('/').length);
for (const entry of order.filter(inScope)) {
  try {
    if (entry.mode === 'mirror') syncMirror(entry);
    else if (entry.mode === 'port' && entry.source) reportPort(entry);
    else if (entry.mode === 'source') reportSource(entry);
  } catch (error) {
    failed += 1;
    console.log(`  error    ${entry.path}: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`);
  }
}
if (WRITE || PORTED) writeManifest(ROOT, manifest);
for (const { script, inputs } of DERIVED) {
  if (!wrote.some((path) => inputs.some((input) => path === input || path.startsWith(`${input}/`)))) continue;
  execFileSync(process.execPath, [join(ROOT, script)], { stdio: 'inherit', cwd: ROOT });
}
if (wrote.length) console.log(`\nWrote ${wrote.length} mirror(s). Commit, then run node scripts/build/updated.mjs and commit its dates.`);
console.log(`\nsync:copies: ${behind} mirror(s) ${WRITE ? 'synced' : 'behind'}${failed ? `, ${failed} error(s)` : ''}`);
process.exit(failed || (CHECK && behind && !WRITE) ? 1 : 0);
