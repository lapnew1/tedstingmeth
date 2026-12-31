#!/usr/bin/env python3
"""Build the MethStreams brand assets (logo + favicons) from brand/my-choice.png.

Source design: 1254 x 1254 PNG, blue/cyan "M" circle on a black background.
The circle is cropped to a tight, centered square (with a small margin) and
re-rendered at every required size. Requires Pillow (`pip install pillow`);
the generated files are committed, so the normal site build does not need Python.

Usage:
    python scripts/make-brand-assets.py
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "brand" / "my-choice.png"
PUBLIC = ROOT / "public"

# Circle bounding box in the 1254x1254 source: x 79..1159, y 67..1128
# Centre (619, 598), outer diameter ~1080. Crop a 1120px square around it.
CROP_BOX = (59, 38, 1179, 1158)  # left, top, right, bottom (side = 1120)
LOGO_BG = (0, 0, 0)


def render(master: Image.Image, size: int) -> Image.Image:
    """Downscale the square master to *size* with high-quality Lanczos resampling."""
    return master.resize((size, size), Image.Resampling.LANCZOS)


def save_png(img: Image.Image, rel: str) -> None:
    dest = PUBLIC / rel
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, format="PNG", optimize=True)
    print(f"  {rel:36} {dest.stat().st_size:>7} bytes  ({img.width}x{img.height})")


def save_webp(img: Image.Image, rel: str, quality: int = 88) -> None:
    dest = PUBLIC / rel
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, format="WEBP", quality=quality, method=6)
    print(f"  {rel:36} {dest.stat().st_size:>7} bytes  ({img.width}x{img.height}, webp q{quality})")


def main() -> int:
    if not SRC.exists():
        print(f"missing source image: {SRC}", file=sys.stderr)
        return 1
    src = Image.open(SRC).convert("RGB")
    if src.size != (1254, 1254):
        print(f"note: unexpected source size {src.size}; cropping {CROP_BOX} anyway")

    master = src.crop(CROP_BOX)
    if master.width != master.height:
        side = min(master.size)
        master = master.crop((0, 0, side, side))

    brand_dir = ROOT / "brand"
    brand_dir.mkdir(parents=True, exist_ok=True)
    master_path = brand_dir / "methstreams-logo-master.png"
    master.save(master_path, format="PNG", optimize=True)
    print(f"  brand/methstreams-logo-master.png  {master_path.stat().st_size} bytes (1120x1120)")

    print("Logo PNGs:")
    save_png(render(master, 512), "img/meth.png")       # home og:image + Organization logo
    save_png(render(master, 256), "img/logo.png")       # full-size brand mark
    save_webp(render(master, 96), "img/logo.webp", 88)  # lightweight header brand mark (28px @3x)
    save_png(render(master, 192), "img/icon.png")       # legacy icon path

    print("Favicons / app icons:")
    save_png(render(master, 16), "favicon-16x16.png")
    save_png(render(master, 32), "favicon-32x32.png")
    save_png(render(master, 180), "apple-touch-icon.png")
    save_png(render(master, 192), "android-chrome-192x192.png")
    save_png(render(master, 512), "android-chrome-512x512.png")

    # Multi-resolution favicon.ico (16, 32, 48, 64). Build from a 256px image so
    # Pillow has enough detail to downsample each embedded layer cleanly.
    ico_base = render(master, 256)
    ico_path = PUBLIC / "favicon.ico"
    ico_base.save(ico_path, format="ICO", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    print(f"  {'favicon.ico':36} {ico_path.stat().st_size:>7} bytes  (16, 32, 48, 64)")

    # Verify the ICO layers.
    with Image.open(ico_path) as ico:
        print("  favicon.ico sizes:", sorted(ico.info.get("sizes", [])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
