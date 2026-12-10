// The record of every copy this repository keeps, scripts/lint/copies.json,
// and the hashing lint:copies and sync:copies share. A mirror's hash covers
// the files it owns: every file under its path except those a nested entry
// claims, each as `path NUL sha256 LF` in path order.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export const MANIFEST = 'scripts/lint/copies.json';
export const MODES = ['mirror', 'port', 'fork', 'source'];
const SKIP = new Set(['node_modules', '.next', '.git', '.DS_Store']);

export function readManifest(root) {
  const manifest = JSON.parse(readFileSync(join(root, MANIFEST), 'utf8'));
  if (!Array.isArray(manifest.copies)) throw new Error('no "copies" array');
  return manifest;
}

/** Writes the manifest two-space indented, with arrays of plain strings kept on one line as they are written by hand. */
export function writeManifest(root, manifest) {
  const text = JSON.stringify(manifest, null, 2).replace(/\[\n\s+("[^"\n]*"(?:,\n\s+"[^"\n]*")*)\n\s+\]/g, (_, items) => `[${items.replace(/,\n\s+/g, ', ')}]`);
  writeFileSync(join(root, MANIFEST), `${text}\n`);
}

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/** Every file under `abs` (itself when it is a file), as paths relative to `base`, sorted. */
export function listFiles(abs, base = abs) {
  if (!existsSync(abs)) return [];
  if (!statSync(abs).isDirectory()) return [relative(base, abs)];
  return readdirSync(abs)
    .filter((name) => !SKIP.has(name))
    .flatMap((name) => listFiles(join(abs, name), base))
    .sort();
}

/** The paths of the other entries that sit inside `entry`'s path. */
export function claimedBy(entry, entries) {
  return entries.filter((other) => other !== entry && other.path.startsWith(`${entry.path}/`)).map((other) => other.path);
}

/** The files `entry` owns, relative to its path ('' for a file entry): everything under it but the nested entries' paths. */
export function ownedFiles(root, entry, entries) {
  const abs = join(root, entry.path);
  if (!existsSync(abs)) return [];
  if (!statSync(abs).isDirectory()) return [''];
  const claimed = claimedBy(entry, entries).map((path) => relative(entry.path, path));
  return listFiles(abs).filter((rel) => !claimed.some((c) => rel === c || rel.startsWith(`${c}/`)));
}

/** The hash a mirror records: a file's own sha256, or the hash of a folder's owned files. */
export function entryHash(root, entry, entries) {
  const abs = join(root, entry.path);
  if (existsSync(abs) && !statSync(abs).isDirectory()) return sha256(readFileSync(abs));
  const lines = ownedFiles(root, entry, entries).map((rel) => `${rel}\0${sha256(readFileSync(join(abs, rel)))}\n`);
  return sha256(lines.join(''));
}

/** A glob of `*` (within a segment) and `**` (across segments) as a RegExp over a relative path. */
export function globToRegExp(glob) {
  const body = glob
    .split('**')
    .map((part) => part.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*'))
    .join('.*');
  return new RegExp(`^${body}$`);
}

export const matchesAny = (rel, globs = []) => globs.some((glob) => globToRegExp(glob).test(rel));
