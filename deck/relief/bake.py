# Turns each mask in deck/tmp/relief into a relief map in deck/shots/relief: red and green hold the
# surface normal's x and y, blue the depth. The cut is a V, as a chisel leaves it, so the two walls of a
# stroke take the light from opposite sides and meet in a ridge.
#   uv run --with numpy --with pillow --with scipy python deck/relief/bake.py [id ...]
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

HERE = Path(__file__).resolve().parent.parent
SRC, OUT = HERE / 'tmp/relief', HERE / 'shots/relief'
OUT.mkdir(parents=True, exist_ok=True)
SLOPE = 0.95
CAP = {'wall': 22}


BOXES = json.loads(subprocess.check_output(['node', '-e', "import('./deck/relief/scenes.mjs').then(m=>console.log(JSON.stringify(Object.fromEntries(m.SIGNS.map(s=>[s.id,s.box])))))"], cwd=HERE.parent))


def fitted(mask, box):
    ys, xs = np.nonzero(mask)
    crop = Image.fromarray((mask[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1] * 255).astype(np.uint8))
    x0, y0, x1, y1 = (v * 2 for v in box)
    k = min((x1 - x0) / crop.width, (y1 - y0) / crop.height)
    crop = crop.resize((round(crop.width * k), round(crop.height * k)), Image.LANCZOS)
    sheet = Image.new('L', (3200, 1800))
    sheet.paste(crop, ((x0 + x1 - crop.width) // 2, (y0 + y1 - crop.height) // 2))
    return np.asarray(sheet) > 127


def stone(shape, seed=7):
    rng = np.random.default_rng(seed)
    out = np.zeros(shape, np.float32)
    for sigma, amp in ((2.0, 0.10), (9.0, 0.55), (60.0, 3.2)):
        n = gaussian_filter(rng.standard_normal(shape).astype(np.float32), sigma)
        out += n / n.std() * amp
    return out


for path in sorted(SRC.glob('*.png')):
    if len(sys.argv) > 1 and path.stem not in sys.argv[1:]:
        continue
    ink = np.asarray(Image.open(path).convert('L'), np.float32) < 128
    if path.stem in BOXES:
        ink = fitted(ink, BOXES[path.stem])
    deep = np.minimum(distance_transform_edt(ink), CAP.get(path.stem, 90) * 2.0)
    cut = SLOPE * gaussian_filter(deep.astype(np.float32), 1.6)
    height = stone(ink.shape) - cut
    gy, gx = np.gradient(height)
    norm = np.sqrt(gx**2 + gy**2 + 1)
    # the depth holds the cut alone, so the ground stays empty paper or ink
    depth = np.clip(cut / max(1.0, float(np.percentile(cut[ink], 99.8))), 0, 1)
    rgb = np.stack([-gx / norm * 0.5 + 0.5, -gy / norm * 0.5 + 0.5, depth], -1)
    img = Image.fromarray((rgb * 255 + 0.5).clip(0, 255).astype(np.uint8), 'RGB').resize((1600, 900), Image.LANCZOS)
    img.save(OUT / f'{path.stem}.webp', quality=92, method=6)
    print(path.stem, round((OUT / f'{path.stem}.webp').stat().st_size / 1024), 'KB')
