"""Offline tests for ui-capture: layout, density, presets and the design.capture request.

Run: python3 -m unittest discover -s graphics/capture -p 'test_*.py'
(pnpm test:capture). Needs Pillow only; no browser and no network.
"""

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import capture  # noqa: E402
import glyphfield  # noqa: E402

# design.capture's accepted fields and numeric settings (Glyphfield src/lib/uiCapture.ts).
REQUEST_KEYS = {"image", "materialId", "name", "padding", "palette", "preset", "radius", "settings", "shadow", "width"}
SETTING_KEYS = {"amplitude", "brightness", "centerX", "centerY", "density", "detail", "frequency", "grain",
                "rotationX", "rotationY", "rotationZ", "speed", "strength"}
IMAGE_KEYS = {"url", "selector", "clip", "theme", "ground", "padding", "radius", "shadow", "settle", "read",
              "hide", "hideFixed", "reducedMotion", "viewport", "eval"}
HEX = re.compile(r"^#[0-9a-fA-F]{6}$")


class Layout(unittest.TestCase):
    def test_capture_fits_inside_the_inset(self):
        lay = capture.layout(528, 341, 0.14)
        inset = 900 * 0.14
        self.assertAlmostEqual(lay["scale"], min((1600 - 2 * inset) / 528, (900 - 2 * inset) / 341))
        self.assertAlmostEqual(lay["x"] * 2 + lay["w"], 1600)
        self.assertAlmostEqual(lay["y"] * 2 + lay["h"], 900)

    def test_padding_is_bounded_like_glyphfield(self):
        with self.assertRaises(ValueError):
            capture.layout(100, 100, 0.31)

    def test_density_stays_between_3_and_5(self):
        self.assertEqual(capture.capture_dpr(0.5), 3)
        self.assertEqual(capture.capture_dpr(1.6), 4)
        self.assertEqual(capture.capture_dpr(3.0), 5)


class Presets(unittest.TestCase):
    def setUp(self):
        self.p = capture.load_presets()

    def test_every_image_resolves_to_a_ground(self):
        for name, spec in self.p["images"].items():
            job = capture.resolve_image(self.p, spec)
            self.assertIn("groundSpec", job, name)
            self.assertLessEqual(set(spec), IMAGE_KEYS, name)
            self.assertLessEqual(job["padding"], capture.MAX_PADDING, name)

    def test_grounds_are_valid_design_capture_grounds(self):
        for name, g in self.p["grounds"].items():
            self.assertTrue(g.get("why"), name)
            self.assertTrue(g.get("material"), name)
            self.assertEqual(len(g["palette"]), 3, name)
            self.assertTrue(all(HEX.match(c) for c in g["palette"]), name)
            self.assertLessEqual(set(g.get("settings", {})), SETTING_KEYS, name)

    def test_request_holds_only_fields_design_capture_accepts(self):
        for name, g in self.p["grounds"].items():
            req = glyphfield.request(g, width=3840, padding=0.1, radius=19, shadow=True, name=name)
            self.assertLessEqual(set(req) | {"image"}, REQUEST_KEYS, name)
            self.assertEqual(req["width"] % 16, 0)

    def test_request_refuses_unknown_ground_fields(self):
        with self.assertRaises(ValueError):
            glyphfield.request({"material": "paper-warp", "palette": ["#070707"] * 3, "effect": {}},
                               width=3840, padding=0.1, radius=19, shadow=True, name="x")


if __name__ == "__main__":
    unittest.main()
