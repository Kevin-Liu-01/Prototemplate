"""Glyphfield adapter for ui-capture: one call frames a capture at 16:9 on a shader ground.

Glyphfield owns the renderer and the frame. `frame(shot, ground, ...)` sends a
capture's PNG to the studio's `design.capture` action with a ground (a
material id, a three-color palette and numeric settings) and the frame
(padding, radius, shadow), then runs `design.export` and returns the PNG.
`capture.py` calls nothing else here.

The studio runs on glyphfield.com (GLYPHFIELD_URL overrides it) in its own
agent-browser session. The capture goes in as a base64 data URL and the
export comes back as chunked base64 through agent-browser eval, the transfer
the Glyphfield export skill gives for a script outside the page.

Contract: Glyphfield `src/lib/uiCapture.ts` and
www.glyphfield.com/docs/studio/design-lab/captures (design.capture,
Glyphfield e43bef2, 2026-11-09).

Requires: agent-browser on PATH, network access to GLYPHFIELD_URL.
Last real run: 2026-12-02, ui-capture session.
"""

from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import time
from pathlib import Path

GLYPHFIELD_URL = os.environ.get("GLYPHFIELD_URL", "https://www.glyphfield.com").rstrip("/")
SESSION = os.environ.get("UICAP_GLYPH_SESSION", "uicap-glyph")
CHUNK = 1_500_000
GROUND_KEYS = {"material", "palette", "settings"}


def _ab(*args: str, stdin: str | None = None, check: bool = True) -> str:
    env = {**os.environ, "AGENT_BROWSER_SESSION": SESSION}
    res = subprocess.run(["agent-browser", *args], input=stdin, capture_output=True, text=True, env=env)
    out = (res.stdout or "").strip()
    if check and res.returncode != 0:
        raise RuntimeError(f"agent-browser {' '.join(args[:2])} failed: {res.stderr.strip() or out}")
    return out


def _eval(js: str) -> str:
    """Run JS in the page and return the last line, unquoted once."""
    last = _ab("eval", "--stdin", stdin=js).splitlines()[-1]
    if last.startswith('"') and last.endswith('"'):
        last = json.loads(last)
    return last


def _boot() -> None:
    """Open the studio on the Design Lab, once per browser session."""
    try:
        if _eval("String(!!(window.glyphfield && window.__uicapReady))") == "true":
            return
    except RuntimeError:
        pass
    _ab("open", f"{GLYPHFIELD_URL}/studio")
    _ab("set", "viewport", "1600", "1000", "1", check=False)
    _ab("wait", "--load", "networkidle", check=False)
    # The docs name studio.selectTool('material'); glyphfield.com on 2026-12-02 had no selectTool,
    # so the Design Lab button opens the tool there, as graphics/glyph/gfboot.sh does.
    if _eval("String(typeof window.glyphfield?.studio?.selectTool)") == "function":
        _eval("(async () => { await window.glyphfield.studio.selectTool('material'); return 'ok'; })()")
    else:
        _ab("find", "role", "button", "click", "--name", "Design Lab", check=False)
    out = _eval(
        """(async () => { const s = window.glyphfield.studio; const tool = () => typeof s.activeTool === 'function' ? s.activeTool() : s.activeTool;
  for (let k = 0; k < 20; k++) { if (tool() === 'material') { window.__uicapReady = true; return 'ok'; } await new Promise(r => setTimeout(r, 500)); }
  return 'ERR the active tool is ' + tool(); })()"""
    )
    if out != "ok":
        raise RuntimeError(f"Glyphfield studio did not open the Design Lab: {out}")


def request(ground: dict, *, width: int, padding: float, radius: float, shadow: bool, name: str) -> dict:
    """The design.capture input without its image: the ground, then the frame."""
    unknown = set(ground) - GROUND_KEYS - {"why"}
    if unknown:
        raise ValueError(f"unknown ground fields: {', '.join(sorted(unknown))}")
    req = {"materialId": ground["material"], "palette": ground["palette"], "width": width,
           "padding": padding, "radius": radius, "shadow": shadow, "name": name}
    if ground.get("settings"):
        req["settings"] = ground["settings"]
    return req


def frame(shot_png: Path, ground: dict, *, width: int = 3840, padding: float = 0.1,
          radius: float = 20, shadow: bool = True, name: str = "UI capture") -> bytes:
    """Frame `shot_png` on `ground` at 16:9 and return the exported PNG bytes."""
    _boot()
    t = time.time()
    req = json.dumps(request(ground, width=width, padding=padding, radius=radius, shadow=shadow, name=name))
    image = "data:image/png;base64," + base64.b64encode(shot_png.read_bytes()).decode()
    meta = _eval(
        f"""(async () => {{ const studio = window.glyphfield.studio; const W = (ms) => new Promise(r => setTimeout(r, ms));
  const out = {{}};
  const input = {{ ...{req}, image: {json.dumps(image)} }}; let last = null;
  // The studio refuses a capture while another artboard operation runs; wait it out.
  for (let k = 0; k < 15 && !out.capture; k++) {{
    try {{ out.capture = await studio.invoke('design.capture', input); }}
    catch (e) {{ last = e.message; if (!/Wait for/.test(last)) break; await W(1000); }} }}
  if (!out.capture) return JSON.stringify({{ err: 'design.capture: ' + last }});
  // The ground renders live; give the shader time to draw before the export.
  await W(2500);
  let art = null; last = null; for (let k = 0; k < 4; k++) {{ try {{ art = await studio.invoke('design.export', {{ format: 'png', download: false }}); break; }} catch (e) {{ last = e.message; await W(1800); }} }}
  if (!art) return JSON.stringify({{ err: 'design.export: ' + last }});
  const buf = new Uint8Array(await art.blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  window.__uicapB64 = btoa(bin); out.w = art.width; out.h = art.height; out.len = window.__uicapB64.length;
  return JSON.stringify(out); }})()"""
    )
    info = json.loads(meta)
    if "err" in info:
        raise RuntimeError(f"Glyphfield {info['err']}")
    parts, off = [], 0
    while off < info["len"]:
        parts.append(_eval(f"window.__uicapB64.slice({off}, {off + CHUNK})"))
        off += CHUNK
    clean = re.sub(r"[^A-Za-z0-9+/=]", "", "".join(parts))
    if len(clean) != info["len"]:
        raise RuntimeError(f"Glyphfield transfer lost bytes: {len(clean)} of {info['len']}")
    print(f"  framed by Glyphfield in {time.time() - t:.1f}s ({info['w']}x{info['h']}, {ground['material']})")
    return base64.b64decode(clean + "=" * (-len(clean) % 4))


def close() -> None:
    _ab("close", check=False)
