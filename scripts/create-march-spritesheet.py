"""
Create a spritesheet from individual walking frame PNGs.
Grid layout (7 cols x 5 rows) to stay within WebGL max texture size (4096).
Each frame is resized to a uniform cell size with the robot centered.
"""
import os
import glob
from PIL import Image

SRC_DIR = os.path.join("temp-images", "walking", "Screen Recording 2026-03-15 173119")
OUT_PATH = os.path.join("public", "assets", "scenes", "conclusion", "robot-march-sheet.png")

CELL_W = 534
CELL_H = 702
COLS = 7

frames = sorted(glob.glob(os.path.join(SRC_DIR, "walking_*.png")))
print(f"Found {len(frames)} frames")
if not frames:
    raise SystemExit("No frames found")

rows = -(-len(frames) // COLS)  # ceil division
sheet_w = COLS * CELL_W
sheet_h = rows * CELL_H
print(f"Grid: {COLS}x{rows}, Sheet: {sheet_w}x{sheet_h}")

sheet = Image.new("RGBA", (sheet_w, sheet_h), (0, 0, 0, 0))

for i, path in enumerate(frames):
    img = Image.open(path).convert("RGBA")
    orig_w, orig_h = img.size

    scale = min(CELL_W / orig_w, CELL_H / orig_h)
    new_w = int(orig_w * scale)
    new_h = int(orig_h * scale)
    img = img.resize((new_w, new_h), Image.LANCZOS)

    col = i % COLS
    row = i // COLS
    x = col * CELL_W + (CELL_W - new_w) // 2
    y = row * CELL_H + (CELL_H - new_h)  # anchor at bottom

    sheet.paste(img, (x, y), img)
    print(f"  Frame {i}: {os.path.basename(path)} ({orig_w}x{orig_h}) -> ({new_w}x{new_h}) @ ({x},{y})")

sheet.save(OUT_PATH, "PNG", optimize=True)
size_kb = os.path.getsize(OUT_PATH) / 1024
print(f"\nSaved: {OUT_PATH} ({size_kb:.0f} KB)")
print(f"Frame size: {CELL_W}x{CELL_H}, Total frames: {len(frames)}")
