"""'Listen' to sounds by measuring them: timing table + spectrogram sheet. Usage: analyse.py DIR SHEET.png"""
import glob, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

def load(f):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", "22050", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(float) / 32768, 22050

files = sorted(glob.glob(os.path.join(sys.argv[1], "*.wav")) + glob.glob(os.path.join(sys.argv[1], "*.mp3")))
W, H = 900, 140
sheet = Image.new("RGB", (W + 230, H * max(1, len(files))), "white"); d = ImageDraw.Draw(sheet)
for k, f in enumerate(files):
    x, sr = load(f); hop = sr // 100
    env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, max(1, len(x) - hop), hop)])
    db = 20 * np.log10(env + 1e-6); top = db.max()
    onset, peak = np.argmax(db > top - 24) / 100, np.argmax(db) / 100
    end = (len(db) - np.argmax(db[::-1] > top - 30)) / 100
    noise_floor = np.percentile(db, 10)
    print(f"{os.path.basename(f):24} {len(x)/sr:5.2f}s  starts {onset:4.2f}s  peak {peak:4.2f}s  ends~{end:4.2f}s  "
          f"floor {noise_floor:6.1f} dB{'  ← noisy' if noise_floor > top - 25 else ''}")
    n = 512
    S = np.array([np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n)))[:200] for i in range(0, max(1, len(x) - n), n // 2)]).T
    S = np.log10(S + 1e-4); S = (S - S.min()) / (np.ptp(S) + 1e-9)
    sheet.paste(Image.fromarray((255 - S[::-1] * 255).astype(np.uint8)).resize((W, H - 16)).convert("RGB"), (230, k * H + 8))
    d.text((8, k * H + 10), os.path.basename(f), fill="black")
    d.text((8, k * H + 28), f"peak {peak:.2f}s  end {end:.2f}s", fill="black")
sheet.save(sys.argv[2]); print("sheet:", sys.argv[2])
