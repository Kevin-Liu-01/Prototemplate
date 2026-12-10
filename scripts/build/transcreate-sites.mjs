#!/usr/bin/env node
/**
 * Writes the two standalone Transcreate sites, openai-transcreate.vercel.app and anthropic-transcreate.vercel.app,
 * from the same list the /transcreate/openai and /transcreate/anthropic pages read (src/app/transcreate/videos.ts).
 * Each site is one static page in .sites/<route>-transcreate/ with the lab's web copies and posters from
 * public/media/transcreate and the Katagami Text latin font. The folder is ignored by git; deploy it with
 * `vercel deploy --prod` from inside it.
 *
 *   node scripts/build/transcreate-sites.mjs            write both sites
 *   node scripts/build/transcreate-sites.mjs openai     write one
 */
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { LABS, labTranslations, MEDIA } from '../../src/app/transcreate/videos.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC = join(ROOT, 'public');
const FONT = join(PUBLIC, 'fonts', 'katagami', 'KatagamiText-latin.woff2');

/** Escapes text for HTML. */
function esc(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/** The languages a lab's translations use, in first-use order. */
function languages(lab) {
  return [...new Set(labTranslations(lab).map((t) => t.language))];
}

/** A list in prose: `a`, `a and b`, `a, b and c`. */
function prose(items) {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

function page(lab) {
  const rows = labTranslations(lab);
  const title = `${lab.owner} in ${prose(languages(lab))}`;
  const items = rows
    .map(
      (t, i) => `
    <article class="row" id="${t.slug}">
      <header>
        <b>${String(i + 1).padStart(2, '0')}</b>
        <h2>${esc(t.video.name)}</h2>
        <p>English to ${t.language}, ${t.video.seconds} s</p>
        <div class="seg" role="group" aria-label="Layout of ${esc(t.video.name)} in ${t.language}">
          <button type="button" aria-pressed="true" data-file="${t.slug}-stacked" data-ratio="1280 / 1440">Stacked</button>
          <button type="button" aria-pressed="false" data-file="${t.slug}" data-ratio="1280 / 720">${t.language}</button>
        </div>
      </header>
      <figure style="--ratio: 1280 / 1440">
        <video controls playsinline preload="none" poster="media/${t.slug}-stacked.jpg" src="media/${t.slug}-stacked.mp4" aria-label="${esc(t.video.name)}, English on top and ${t.language} below"></video>
      </figure>
    </article>`
    )
    .join('');
  const credits = lab.videos
    .map((v) => `<li><a href="${esc(v.source.url)}" rel="noreferrer" target="_blank">${esc(v.source.title)}</a></li>`)
    .join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}, Transcreate</title>
<style>
@font-face { font-family: 'Katagami Text'; src: url(katagami-text-latin.woff2) format('woff2'); font-weight: 100 900; font-display: swap; }
:root { color-scheme: dark; --bg: #0b0b0c; --fg: #ededed; --dim: #8b8b90; --line: #232326; --on: #ffffff; }
* { box-sizing: border-box; margin: 0; }
body { background: var(--bg); color: var(--fg); font: 15px/1.5 'Katagami Text', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
main { max-width: 1120px; margin: 0 auto; padding: 72px 24px 96px; }
h1 { font-size: clamp(32px, 5vw, 56px); font-weight: 600; letter-spacing: -0.02em; line-height: 1.05; }
.lead { color: var(--dim); max-width: 56ch; margin-top: 16px; font-size: 17px; }
.row { border-top: 1px solid var(--line); padding: 32px 0 48px; margin-top: 48px; }
.row header { display: grid; grid-template-columns: 40px 1fr auto; align-items: baseline; gap: 4px 12px; margin-bottom: 20px; }
.row b { color: var(--dim); font-weight: 500; font-variant-numeric: tabular-nums; grid-row: span 2; }
.row h2 { font-size: 22px; font-weight: 600; letter-spacing: -0.01em; }
.row p { color: var(--dim); grid-column: 2; }
.seg { grid-column: 3; grid-row: 1 / span 2; align-self: center; display: flex; border: 1px solid var(--line); border-radius: 8px; padding: 2px; }
.seg button { font: inherit; font-size: 13px; color: var(--dim); background: none; border: 0; border-radius: 6px; padding: 6px 12px; cursor: pointer; }
.seg button[aria-pressed='true'] { background: #1d1d20; color: var(--on); }
figure { aspect-ratio: var(--ratio); width: min(100%, calc(86vh * (var(--ratio)))); margin: 0 auto; background: #000; border-radius: 10px; overflow: hidden; }
video { display: block; width: 100%; height: 100%; object-fit: contain; }
footer { border-top: 1px solid var(--line); margin-top: 48px; padding-top: 24px; color: var(--dim); }
footer ul { list-style: none; padding: 0; margin: 8px 0 16px; }
footer a { color: var(--fg); text-decoration-color: var(--line); text-underline-offset: 3px; }
@media (max-width: 640px) { .row header { grid-template-columns: 32px 1fr; } .seg { grid-column: 1 / -1; grid-row: auto; justify-self: start; margin-top: 8px; } }
</style>
</head>
<body>
<main>
  <h1>${esc(title)}</h1>
  <p class="lead">Transcreate replaced the on-screen text of each ${esc(lab.owner)} launch video with its translation, and the new text follows every cut, animation and effect of the original. Each video starts with the English original above its translation.</p>
${items}
  <footer>
    <p>The original videos belong to ${esc(lab.owner)}:</p>
    <ul>${credits}</ul>
    <p>Kevin Liu designed and built Transcreate at General Translation.</p>
  </footer>
</main>
<script>
for (const row of document.querySelectorAll('.row')) {
  const video = row.querySelector('video');
  const figure = row.querySelector('figure');
  for (const button of row.querySelectorAll('.seg button')) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const playing = !video.paused && !video.ended;
      const at = video.currentTime;
      for (const b of row.querySelectorAll('.seg button')) b.setAttribute('aria-pressed', String(b === button));
      figure.style.setProperty('--ratio', button.dataset.ratio);
      video.poster = 'media/' + button.dataset.file + '.jpg';
      video.src = 'media/' + button.dataset.file + '.mp4';
      video.addEventListener('loadedmetadata', () => { video.currentTime = at; if (playing) video.play(); }, { once: true });
    });
  }
}
</script>
</body>
</html>
`;
}

const only = process.argv[2];
for (const lab of LABS) {
  if (only && lab.route !== only) continue;
  const out = join(ROOT, '.sites', `${lab.route}-transcreate`);
  /* keep the folder's .vercel link and replace everything else */
  for (const name of ['index.html', 'media', 'katagami-text-latin.woff2']) rmSync(join(out, name), { recursive: true, force: true });
  mkdirSync(join(out, 'media'), { recursive: true });
  for (const t of labTranslations(lab)) {
    for (const file of [t.slug, `${t.slug}-stacked`]) {
      for (const ext of ['mp4', 'jpg']) {
        const from = join(PUBLIC, MEDIA, `${file}.${ext}`);
        if (!existsSync(from)) throw new Error(`transcreate-sites: missing ${from}`);
        copyFileSync(from, join(out, 'media', `${file}.${ext}`));
      }
    }
  }
  copyFileSync(FONT, join(out, 'katagami-text-latin.woff2'));
  writeFileSync(join(out, 'index.html'), page(lab));
  console.log(`transcreate-sites: wrote ${out} (${labTranslations(lab).length} translations)`);
}
