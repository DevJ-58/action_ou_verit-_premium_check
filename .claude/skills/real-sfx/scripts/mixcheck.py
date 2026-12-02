"""Check a rendered mix: peak, level at event frames, envelope PNG.
Usage: mixcheck.py VIDEO --fps 30 --events name=frame …"""
import argparse, subprocess
import numpy as np
from PIL import Image, ImageDraw

p = argparse.ArgumentParser(); p.add_argument("video"); p.add_argument("--fps", type=float, default=30)
p.add_argument("--events", nargs="*", default=[]); p.add_argument("--png", default="mix-envelope.png")
a = p.parse_args()
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", a.video, "-vn", "-ac", "1", "-ar", "22050", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(float) / 32768
if not len(x): raise SystemExit("no audio track")
pk = np.abs(x).max(); print(f"duration {len(x)/22050:.2f}s  peak {20*np.log10(pk+1e-9):.1f} dBFS{'  ← clipping risk' if pk > 0.95 else ''}")
hop = int(22050 / a.fps); db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0, len(x)-hop, hop)]) + 1e-6)
ev = dict(e.split("=") for e in a.events)
for k, fr in ev.items():
    fr = int(fr); w = db[max(0, fr-3):fr+4]; print(f"{k:12} frame {fr:4}: {db[fr]:6.1f} dB  (max {w.max():6.1f} at {fr-3+int(w.argmax())})")
W, H = 1400, 220; img = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(img)
for i, v in enumerate(db):
    X = int(i / len(db) * W); d.line([(X, H-12), (X, H-12-int(max(0, v+50)/50*(H-30)))], fill="#4757e8", width=2)
for j, (k, fr) in enumerate(ev.items()):
    X = int(int(fr) / len(db) * W); d.line([(X, 0), (X, H-12)], fill="#e05a2b"); d.text((X+2, 2+(j % 3)*12), k, fill="black")
img.save(a.png); print("envelope:", a.png)
