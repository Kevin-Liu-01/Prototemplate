#!/usr/bin/env node
/* oxlint-disable no-console -- a report printed to stdout. */
/**
 * Holds every copy in this repository to its record in
 * scripts/lint/copies.json. The modes:
 *   - mirror: a copy pnpm sync:copies writes from another repository; the
 *     hash of its files must equal the recorded sha256, so a hand edit fails
 *     until the mirror is re-synced (or the entry becomes a port)
 *   - port: a hand port of a source path; the path must exist and name its
 *     source repository, path and port commit
 *   - source: this repository is the source; the path must exist
 *   - fork: the copies differ on purpose; the path must exist, nothing is
 *     compared
 * It also fails on an unlisted copy: two code files with the same bytes
 * under src/, scripts/, skills/, graphics/, deck/ or docs/ that no entry
 * covers. src/app/d is left out: the archived directions repeat their
 * sections by design and are not maintained.
 *
 * It reads no other repository; pnpm sync:copies reports what changed
 * upstream.
 *
 * Usage:
 *   node scripts/lint/copies.mjs [--root <dir>]   (pnpm lint:copies)
 *
 * Exit 0 when every entry holds and no unlisted copy exists, 1 otherwise,
 * 2 when copies.json is missing or malformed.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { option } from '../lib/args.mjs';
import { MANIFEST, MODES, entryHash, listFiles, readManifest, sha256 } from '../lib/copies.mjs';
import { helpIfAsked } from '../lib/help.mjs';
import { ROOT as REPO_ROOT } from '../lib/root.mjs';

helpIfAsked(import.meta.url);

const argv = process.argv.slice(2);
const ROOT = option(argv, '--root') ? resolve(option(argv, '--root')) : REPO_ROOT;
const SCAN = ['src', 'scripts', 'skills', 'graphics', 'deck', 'docs'];
const SKIP_DIRS = ['src/app/d/'];
const CODE = /\.(ts|tsx|mjs|js|py|css|sh)$/;
/* a few lines of boilerplate in two places is not a copy worth recording */
const MIN_BYTES = 200;

let manifest;
try {
  manifest = readManifest(ROOT);
} catch (error) {
  console.error(`lint:copies: ${MANIFEST}: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(2);
}
const entries = manifest.copies;

let failures = 0;
const fail = (line) => {
  failures += 1;
  console.log(`  FAIL ${line}`);
};

/** What is wrong with an entry's record, or undefined when it holds. */
function problem(entry) {
  if (!entry.path || !MODES.includes(entry.mode)) return `mode is one of ${MODES.join(', ')}, and a path is required`;
  if (!existsSync(join(ROOT, entry.path))) return `listed as ${entry.mode} but not on disk`;
  const { source } = entry;
  if (entry.mode === 'mirror' || entry.mode === 'port') {
    if (!source?.repo || !source.path) return `a ${entry.mode} names its source repo and path`;
    if (!manifest.repos?.[source.repo]) return `source repo "${source.repo}" is not in "repos"`;
    if (!source.commit) return `no source commit recorded; run pnpm sync:copies ${entry.mode === 'mirror' ? '--write --only' : '--ported'} ${entry.path}`;
  }
  if (entry.mode !== 'mirror') return undefined;
  const now = entryHash(ROOT, entry, entries);
  if (now === entry.sha256) return undefined;
  return `edited since it was synced (sha256 ${now.slice(0, 12)}, recorded ${String(entry.sha256).slice(0, 12)}); run pnpm sync:copies --write --only ${entry.path}, or make it a port`;
}

console.log(`Copies: ${entries.length} entries in ${MANIFEST}`);
for (const entry of entries) {
  const wrong = problem(entry);
  if (wrong) fail(`${entry.path ?? '(no path)'}: ${wrong}`);
  else console.log(`  ok   ${entry.path} (${entry.mode})`);
}

/* ---- unlisted copies ---- */

const covered = entries.flatMap((entry) => [entry.path, ...String(entry.from ?? '').split('; ').filter((p) => p && !p.includes(':'))]);
const isCovered = (rel) => covered.some((p) => rel === p || rel.startsWith(`${p}/`));
const byHash = new Map();
for (const dir of SCAN) {
  for (const rel of listFiles(join(ROOT, dir), ROOT)) {
    if (!CODE.test(rel) || SKIP_DIRS.some((skip) => rel.startsWith(skip))) continue;
    const abs = join(ROOT, rel);
    if (statSync(abs).size < MIN_BYTES) continue;
    const hash = sha256(readFileSync(abs));
    byHash.set(hash, [...(byHash.get(hash) ?? []), rel]);
  }
}
let unlisted = 0;
for (const group of byHash.values()) {
  if (group.length < 2 || group.every(isCovered)) continue;
  unlisted += 1;
  fail(`unlisted copy: ${group.join(', ')} hold the same bytes; import one from the other, or record it in ${MANIFEST}`);
}
if (unlisted === 0) console.log(`  ok   no unlisted copies under ${SCAN.join(', ')}`);

console.log(`\nlint:copies: ${failures === 0 ? 'pass' : `${failures} failure${failures === 1 ? '' : 's'}`}`);
process.exit(failures === 0 ? 0 : 1);
