// Draws each scene as a black on white mask at 3200 by 1800 into deck/tmp/relief, for bake.py.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { chromePath } from '../../scripts/lib/site-pages.mjs';
import { SIGNS, WALL } from './scenes.mjs';

const out = new URL('../tmp/relief/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const resolve = (f) => [f, `${f}.ttf`, `${f}.otf`].find((p) => existsSync(p) && /\.\w+$/.test(p));
const faces = new Map();
const face = (file) => {
  const path = resolve(file);
  if (!path) return null;
  if (!faces.has(path)) faces.set(path, `f${faces.size}`);
  return faces.get(path);
};
const sign = (s) => {
  const family = s.file ? face(s.file) : s.family;
  return `<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:${s.weight ?? 400} ${s.size * 0.72}px/1.3 '${family}';white-space:nowrap;${s.stroke ? `-webkit-text-stroke:${s.stroke}px #000;` : ''}">${s.text}</div>`;
};
const cols = 12, rows = 3;
const wallFace = (w) => face(w.file) ?? w.family;
const wall = WALL.slice(0, cols * rows).map((w, i) => {
  const cw = 1486 / cols, chh = 184, c = i % cols, r = Math.floor(i / cols);
  return `<div class="w" style="left:${57 + c * cw}px;top:${57 + r * chh}px;width:${cw}px;height:${chh}px;font-family:'${wallFace(w)}'"><span>${w.ch}</span></div>`;
}).join('');
const pages = [...SIGNS.map((s) => [s.id, sign(s)]), ['wall', wall]].filter(([id]) => !only.length || only.includes(id));
const css = [...faces].map(([p, n]) => `@font-face{font-family:'${n}';font-weight:100 900;src:url(data:font/x;base64,${readFileSync(p).toString('base64')})}`).join('');
const browser = await chromium.launch({ executablePath: chromePath() });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
for (const [id, body] of pages) {
  await page.setContent(`<style>${css}body{margin:0;background:#fff;color:#000;overflow:hidden}.w{position:absolute;display:grid;place-items:center}.w span{font-size:100px;line-height:1;-webkit-text-stroke:3px #000;display:block}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  if (id === 'wall') await page.evaluate(() => {
    // every letter fills the same optical box, whatever its font's em
    const c = document.createElement('canvas').getContext('2d');
    for (const s of document.querySelectorAll('.w span')) {
      c.font = `100px ${getComputedStyle(s).fontFamily}`;
      const m = c.measureText(s.textContent), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const k = Math.min(92 / w, 118 / h, 2.6);
      s.style.position = 'absolute'; s.style.left = '50%'; s.style.top = '50%'; s.style.whiteSpace = 'nowrap'; s.style.webkitTextStrokeWidth = `${4 / k}px`;
      const r = document.createRange(); r.selectNodeContents(s);
      s.style.lineHeight = '0'; s.style.transformOrigin = '0 0';
      const dx = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, base = document.createElement('i');
      base.style.cssText = 'display:inline-block;width:0;height:0'; s.append(base);
      const y0 = base.getBoundingClientRect().bottom - s.getBoundingClientRect().top; base.remove();
      s.style.transform = `translate(${-dx * k}px, ${-(y0 - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2) * k}px) scale(${k})`;
    }
  });
  await page.waitForTimeout(150);
  writeFileSync(`${out}${id}.png`, await page.screenshot({ type: 'png' }));
  console.log('drew', id);
}
await browser.close();
