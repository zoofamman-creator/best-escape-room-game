#!/usr/bin/env python3
"""Lays the screenshots out the way the judge sees them: the cover inside 768x480, the others small in a row beneath."""
import sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
shots = sorted(p for p in (root / "screenshots").iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png"))
sheet = Image.new("RGB", (768, 650), (0, 0, 0))
cover = Image.open(shots[0]).convert("RGB")
cover.thumbnail((768, 480))
sheet.paste(cover, ((768 - cover.width) // 2, 0))
for i, path in enumerate(shots[1:]):
    small = Image.open(path).convert("RGB")
    small.thumbnail((256, 160))
    sheet.paste(small, (i * 256, 485))
out = sys.argv[1] if len(sys.argv) > 1 else str(root / "contact-sheet.jpg")
sheet.save(out, quality=85)
print(out)
