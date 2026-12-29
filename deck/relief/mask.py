# A carved object's tone grid with its outline in blue, and the details the Scripts slide shows.
#   uv run --with numpy --with pillow --with scipy python deck/relief/mask.py
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing, binary_fill_holes, binary_opening, gaussian_filter, label

TONE = Path(__file__).resolve().parent.parent / 'shots/tone'
LIT = TONE.parent / 'lit'


def grid(name):
    return np.asarray(Image.open(TONE / f'mood-{name}.jpg').convert('L'))


def carved(name):
    tone = grid(name)
    near = binary_closing(np.pad(tone > 26, 60), np.ones((3, 3)), iterations=26)[60:-60, 60:-60]
    parts, n = label(binary_opening(binary_fill_holes(near), np.ones((3, 3)), iterations=6))
    body = parts == 1 + np.argmax([(parts == k).sum() for k in range(1, n + 1)])
    body = (gaussian_filter(body.astype(np.float32), 7) - 0.5) * 6 + 0.35
    return Image.fromarray(np.stack([tone, tone, (body.clip(0, 1) * 255).astype(np.uint8)], -1), 'RGB')


tablet = carved('tablet')
tablet.save(LIT / 'carved-tablet.webp', quality=95, method=6)
tablet.crop((60, 160, 850, 720)).crop((300, 0, 750, 354)).resize((640, 504), Image.LANCZOS).save(LIT / 'detail-tablet.webp', quality=95)
for name, box in {'papyrus': (330, 0, 1250, 724), 'scroll': (60, 40, 830, 646), 'hangul': (60, 120, 800, 703), 'kana': (1050, 60, 1600, 493), 'tibetan': (300, 60, 850, 493)}.items():
    Image.open(TONE / f'mood-{name}.jpg').convert('L').crop(box).resize((640, 504), Image.LANCZOS).save(LIT / f'detail-{name}.jpg', quality=92)

pictures = []
for path in sorted(p for p in LIT.iterdir() if p.name != 'manifest.json'):
    width, height = Image.open(path).size
    pictures.append({'file': path.name, 'from': path.stem.split('-')[1], 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'width': width, 'height': height})
(LIT / 'manifest.json').write_text(json.dumps({'pictures': pictures}, indent=2) + '\n')
