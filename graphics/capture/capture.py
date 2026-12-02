#!/usr/bin/env python3
"""ui-capture: a General Translation surface set at 16:9 on a Glyphfield ground.

One command captures a product surface (a URL or dev-server route, a
selector or a clip, light or dark) with agent-browser at 3 to 5x, then hands
the capture to Glyphfield's design.capture (glyphfield.py), which frames it
at 16:9 on a shader ground and exports a 3840 by 2160 still. Named grounds
and named images live in presets.json, the way capy keeps its per-image
shader presets in one file.

Usage (from the repository root):
  pnpm graphics:capture <image> [<image> ...]        named images from presets.json
  pnpm graphics:capture --all                        every named image
  pnpm graphics:capture --url /en-US --selector 'main section' --ground ink-grain --name hero
  pnpm graphics:capture --url https://... --clip 120,80,900,560 --theme light --ground paper-grain
  pnpm graphics:capture --list                       the grounds and images in presets.json
  pnpm graphics:capture --grounds [names]            each ground alone, and a contact sheet of them

Options:
  --base URL       base for relative urls (env UICAP_BASE, default http://localhost:3001,
                   the gt-cloud landing dev server)
  --padding P      the inset on every side, as a share of the height (0 to 0.3)
  --out DIR        output folder (default graphics/build/out/capture)

Writes <out>/<name>.png (3840 by 2160), <out>/<name>.webp (quality 95) and
<out>/<name>.shot.png (the raw capture). Exits 1 when a capture that must be
read is set below 1.2x (the gt-graphics crop rule) or a step fails.

Requires: agent-browser on PATH, Python 3 with Pillow, network access to
Glyphfield (glyphfield.py) and to the surface.
Last real run: 2026-12-02, ui-capture session.
"""

from __future__ import annotations

import argparse
import io
import json
import math
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageStat

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
PRESETS = HERE / "presets.json"
OUT = ROOT / "graphics" / "build" / "out" / "capture"
SESSION = os.environ.get("UICAP_SESSION", "uicap")

STAGE_W, STAGE_H = 1600, 900          # the toolchain's stage, in stage px
OUT_W, OUT_H = 3840, 2160             # the still: 2.4 output px per stage px
K = OUT_W / STAGE_W
READ_SCALE = 1.2                      # gt-graphics: crops the reader must read sit at 1.2x or more
DPR_MIN, DPR_MAX = 3, 5               # gt-graphics capture densities
MAX_PADDING = 0.3                     # Glyphfield UI_CAPTURE_LIMITS.maxPadding


# ---------------------------------------------------------------- presets

def load_presets() -> dict:
    return json.loads(PRESETS.read_text())


def resolve_image(presets: dict, spec: dict) -> dict:
    """Merge defaults, the image spec and its ground into one job."""
    job = {**presets.get("defaults", {}), **spec}
    grounds = presets.get("grounds", {})
    if job.get("ground") not in grounds:
        raise SystemExit(f"unknown ground {job.get('ground')!r}; presets.json has: {', '.join(grounds)}")
    job["groundSpec"] = grounds[job["ground"]]
    return job


# ---------------------------------------------------------------- layout

def layout(clip_w: float, clip_h: float, padding: float) -> dict:
    """Where Glyphfield sets a clip on the stage (uiCaptureBox in its uiCapture.ts).

    The capture fits inside an inset of `padding` times the height on every
    side, centered. Returns the scale (stage px per CSS px) and the box.
    """
    if not 0 <= padding <= MAX_PADDING:
        raise ValueError(f"padding must be from 0 to {MAX_PADDING}")
    inset = STAGE_H * padding
    s = min((STAGE_W - 2 * inset) / clip_w, (STAGE_H - 2 * inset) / clip_h)
    w, h = clip_w * s, clip_h * s
    return {"scale": s, "x": (STAGE_W - w) / 2, "y": (STAGE_H - h) / 2, "w": w, "h": h}


def capture_dpr(scale: float) -> int:
    """The device pixel ratio that lands one capture pixel on one output pixel."""
    return max(DPR_MIN, min(DPR_MAX, math.ceil(scale * K - 1e-9)))


# ---------------------------------------------------------------- capture

def ab(*args: str, stdin: str | None = None, check: bool = True) -> str:
    env = {**os.environ, "AGENT_BROWSER_SESSION": SESSION}
    res = subprocess.run(["agent-browser", *args], input=stdin, capture_output=True, text=True, env=env)
    if check and res.returncode != 0:
        raise RuntimeError(f"agent-browser {' '.join(args[:2])}: {res.stderr.strip() or res.stdout.strip()}")
    return (res.stdout or "").strip()


def ab_eval(js: str):
    last = ab("eval", "--stdin", stdin=js).splitlines()[-1]
    val = json.loads(last)
    return json.loads(val) if isinstance(val, str) and val[:1] in "{[" else val


MEASURE_JS = r"""
(() => {
  const SEL = %(sel)s, CLIP = %(clip)s, HIDE = %(hide)s, HIDE_FIXED = %(hideFixed)s;
  const gone = (n) => n.style.setProperty('opacity', '0', 'important');
  for (const h of HIDE) document.querySelectorAll(h).forEach(gone);
  const el = SEL ? document.querySelector(SEL) : null;
  if (SEL && !el) return JSON.stringify({ err: 'no element matches ' + SEL });
  // Chrome that floats over the page (nav bars, cookie banners, toasts) stays out of the still.
  if (HIDE_FIXED) for (const n of document.body.querySelectorAll('*')) {
    const pos = getComputedStyle(n).position;
    if ((pos === 'fixed' || pos === 'sticky') && !(el && (n.contains(el) || el.contains(n)))) gone(n);
  }
  let rect;
  if (SEL) {
    el.scrollIntoView({ block: el.getBoundingClientRect().height < innerHeight ? 'center' : 'start', inline: 'nearest' });
    const r = el.getBoundingClientRect();
    rect = { x: r.left, y: r.top, w: r.width, h: r.height };
  } else if (CLIP) {
    window.scrollTo(0, CLIP.scrollY || 0);
    rect = { x: CLIP.x, y: CLIP.y - (CLIP.scrollY || 0), w: CLIP.w, h: CLIP.h };
  } else {
    rect = { x: 0, y: 0, w: innerWidth, h: innerHeight };
  }
  let min = Infinity, sample = '';
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const t = n.textContent.trim(); if (!t) continue;
    const p = n.parentElement; const cs = getComputedStyle(p);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    const range = document.createRange(); range.selectNodeContents(n); const b = range.getBoundingClientRect();
    if (b.width < 1 || b.right <= rect.x || b.left >= rect.x + rect.w || b.bottom <= rect.y || b.top >= rect.y + rect.h) continue;
    const fs = parseFloat(cs.fontSize); if (fs < min) { min = fs; sample = t.slice(0, 40); }
  }
  return JSON.stringify({ rect, vw: innerWidth, vh: innerHeight, minFont: isFinite(min) ? min : null, sample });
})()
"""


def open_surface(job: dict, base: str, dpr: int) -> None:
    url = job["url"]
    if url.startswith("/"):
        url = base.rstrip("/") + url
    vw, vh = job.get("viewport", [1440, 900])
    ab("set", "viewport", str(vw), str(vh), str(dpr))
    # Reduced motion shows a page's designed still, so a demo is never caught mid-animation (gt-motion).
    ab("set", "media", job.get("theme", "dark"), *(["reduced-motion"] if job.get("reducedMotion", True) else []))
    ab("open", url)
    ab("wait", "--load", "networkidle", check=False)
    if job.get("eval"):
        ab_eval(f"(async () => {{ {job['eval']} ; return 'ok'; }})()")
    ab("wait", str(job.get("settle", 1500)), check=False)
    ab("mouse", "move", str(vw - 2), str(vh - 2), check=False)


def measure(job: dict) -> dict:
    clip = job.get("clip")
    if isinstance(clip, list):
        clip = dict(zip(["x", "y", "w", "h"], clip))
    js = MEASURE_JS % {"sel": json.dumps(job.get("selector")), "clip": json.dumps(clip),
                       "hide": json.dumps(job.get("hide", ["nextjs-portal"])),
                       "hideFixed": json.dumps(job.get("hideFixed", True))}
    m = ab_eval(js)
    if "err" in m:
        raise RuntimeError(m["err"])
    r = m["rect"]
    if r["y"] < -1 or r["y"] + r["h"] > m["vh"] + 1 or r["x"] < -1 or r["x"] + r["w"] > m["vw"] + 1:
        raise RuntimeError(f"the region {r} leaves the {m['vw']}x{m['vh']} viewport; raise viewport height or use a clip")
    return m


def shoot(job: dict, base: str, out_shot: Path) -> dict:
    """Capture the region at the density its place on the stage needs."""
    open_surface(job, base, DPR_MIN)
    m = measure(job)
    dpr = capture_dpr(layout(m["rect"]["w"], m["rect"]["h"], job["padding"])["scale"])
    if dpr != DPR_MIN:
        open_surface(job, base, dpr)
        m = measure(job)
    r = m["rect"]
    full = out_shot.with_suffix(".viewport.png")
    ab("screenshot", str(full))
    img = Image.open(full).convert("RGB")
    k = img.width / m["vw"]
    box = (max(0, round(r["x"] * k)), max(0, round(r["y"] * k)),
           min(img.width, round((r["x"] + r["w"]) * k)), min(img.height, round((r["y"] + r["h"]) * k)))
    img.crop(box).save(out_shot)
    full.unlink(missing_ok=True)
    return {**m, "dpr": dpr, "layout": layout(r["w"], r["h"], job["padding"])}


# ---------------------------------------------------------------- frame

def framed(shot: Path, job: dict, name: str) -> Image.Image:
    """Glyphfield frames the capture; check the still it returns."""
    sys.path.insert(0, str(HERE))
    import glyphfield
    data = glyphfield.frame(shot, job["groundSpec"], width=OUT_W, padding=job["padding"],
                            radius=round(job.get("radius", 8) * K), shadow=job.get("shadow", True), name=name)
    still = Image.open(io.BytesIO(data)).convert("RGB")
    if still.size != (OUT_W, OUT_H):
        raise RuntimeError(f"Glyphfield returned {still.size[0]}x{still.size[1]}, not {OUT_W}x{OUT_H}")
    # A shader that failed to draw leaves one flat color; a ground always varies.
    band = still.crop((0, 0, OUT_W, max(8, round(OUT_H * job["padding"] * 0.8))))
    if max(ImageStat.Stat(band).stddev) < 0.5:
        raise RuntimeError("the ground came back flat; the shader did not draw")
    return still


def run_image(name: str, job: dict, base: str, out: Path) -> bool:
    out.mkdir(parents=True, exist_ok=True)
    info = shoot(job, base, out / f"{name}.shot.png")
    lay = info["layout"]
    still = framed(out / f"{name}.shot.png", job, name)
    still.save(out / f"{name}.png", optimize=True)
    still.save(out / f"{name}.webp", quality=95, method=6)
    native = info["dpr"] / (lay["scale"] * K)
    smallest = f"{info['minFont'] * lay['scale']:.1f}px ({info['sample']!r})" if info["minFont"] else "none"
    print(f"{name}: {info['rect']['w']:.0f}x{info['rect']['h']:.0f} css at {info['dpr']}x, set at {lay['scale']:.2f}x, "
          f"smallest text on the stage {smallest}, ground {job['ground']}")
    ok = True
    if native < 0.98:
        print(f"  note: the capture is enlarged {1 / native:.2f}x past its pixels; use a narrower region")
    if job.get("read", True) and lay["scale"] < READ_SCALE:
        print(f"  FAIL {name}: set at {lay['scale']:.2f}x, under the {READ_SCALE}x floor for a capture the reader must read. "
              "Cut a narrower region, or set \"read\": false for a surface shown whole.")
        ok = False
    print(f"  wrote {(out / f'{name}.png').relative_to(ROOT)} and .webp")
    return ok


def ground_alone(name: str, ground: dict, out: Path) -> Path:
    """A ground with a transparent capture on it, for the contact sheet."""
    blank = out / "grounds" / "_blank.png"
    blank.parent.mkdir(parents=True, exist_ok=True)
    Image.new("RGBA", (160, 90), (0, 0, 0, 0)).save(blank)
    sys.path.insert(0, str(HERE))
    import glyphfield
    data = glyphfield.frame(blank, ground, width=1920, padding=MAX_PADDING, radius=0, shadow=False, name=name)
    dest = out / "grounds" / f"{name}.png"
    dest.write_bytes(data)
    return dest


def sheet(paths: list[Path], dest: Path) -> None:
    cols, tw, th, pad = 3, 640, 360, 16
    rows = math.ceil(len(paths) / cols)
    s = Image.new("RGB", (cols * (tw + pad) + pad, rows * (th + pad) + pad), (7, 7, 7))
    for i, p in enumerate(paths):
        im = Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS)
        s.paste(im, (pad + (i % cols) * (tw + pad), pad + (i // cols) * (th + pad)))
    s.save(dest)
    print(f"sheet {dest.relative_to(ROOT)}")


def main() -> int:
    ap = argparse.ArgumentParser(description="Set a General Translation surface at 16:9 on a Glyphfield ground.")
    ap.add_argument("images", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--grounds", nargs="*")
    ap.add_argument("--url"); ap.add_argument("--selector"); ap.add_argument("--clip")
    ap.add_argument("--theme", choices=["dark", "light"]); ap.add_argument("--ground"); ap.add_argument("--name")
    ap.add_argument("--padding", type=float)
    ap.add_argument("--base", default=os.environ.get("UICAP_BASE", "http://localhost:3001"))
    ap.add_argument("--out", type=Path, default=OUT)
    a = ap.parse_args()
    presets = load_presets()

    if a.list:
        for g, spec in presets["grounds"].items():
            print(f"ground {g:14} {spec.get('why', '')}")
        for n, spec in presets["images"].items():
            print(f"image  {n:24} {spec.get('url')} on {spec.get('ground', presets['defaults']['ground'])}")
        return 0

    if a.grounds is not None:
        names = a.grounds or list(presets["grounds"])
        paths = [ground_alone(g, presets["grounds"][g], a.out) for g in names]
        sheet(paths, a.out / "_grounds-sheet.png")
        return 0

    jobs: list[tuple[str, dict]] = []
    if a.url:
        spec = {"url": a.url, "selector": a.selector}
        if a.clip:
            spec["clip"] = [float(v) for v in a.clip.split(",")]
        jobs.append((a.name or "capture", spec))
    names = list(presets["images"]) if a.all else a.images
    for n in names:
        if n not in presets["images"]:
            raise SystemExit(f"unknown image {n!r}; run --list")
        jobs.append((n, dict(presets["images"][n])))
    if not jobs:
        ap.print_help()
        return 2

    ok = True
    for name, spec in jobs:
        for key, val in (("theme", a.theme), ("ground", a.ground), ("padding", a.padding)):
            if val is not None:
                spec[key] = val
        try:
            ok = run_image(name, resolve_image(presets, spec), a.base, a.out) and ok
        except (RuntimeError, ValueError) as e:
            print(f"FAIL {name}: {e}")
            ok = False
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
