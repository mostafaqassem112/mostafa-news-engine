#!/usr/bin/env python3
"""Turn our section artwork into WebP so every page loads a small image."""
from PIL import Image
import glob, os

for f in glob.glob("/tmp/gen/site/assets/sections/*.png"):
    im = Image.open(f).convert("RGB")
    im.save(f[:-4] + ".webp", "WEBP", quality=86, method=6)
    os.remove(f)
print("sections -> webp")
