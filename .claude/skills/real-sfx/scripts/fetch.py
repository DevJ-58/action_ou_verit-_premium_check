"""Download Openverse audio by id → peak-normalised WAV + credits.json.
Usage: fetch.py OUT_DIR ID [ID …] [--names n1 n2 …]"""
import argparse, json, os, subprocess, tempfile, time
import numpy as np

p = argparse.ArgumentParser()
p.add_argument("out")
p.add_argument("ids", nargs="+")
p.add_argument("--names", nargs="*")
a = p.parse_args()
os.makedirs(a.out, exist_ok=True)
cred_path = os.path.join(a.out, "credits.json")
credits = json.load(open(cred_path)) if os.path.exists(cred_path) else []
for k, oid in enumerate(a.ids):
    cached = os.path.join(os.path.expanduser("~/.cache/real-sfx"), oid + ".json")
    meta = json.load(open(cached)) if os.path.exists(cached) else {}
    # Openverse throttles bursts of requests: wait and retry instead of failing.
    for attempt in range(0 if "url" in meta else 6):
        raw = subprocess.run(["curl", "-s", "-m", "30", f"https://api.openverse.org/v1/audio/{oid}/"],
                             capture_output=True, text=True).stdout
        try:
            meta = json.loads(raw)
        except json.JSONDecodeError:
            meta = {}
        if "url" in meta:
            break
        time.sleep(5 * (attempt + 1))
    if "url" not in meta:
        raise SystemExit(f"{oid}: Openverse gave no file ({str(meta)[:160]})")
    name = (a.names[k] if a.names and k < len(a.names) else meta["title"].split(".")[0]).replace(" ", "-").lower()
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "src")
        subprocess.run(["curl", "-s", "-L", "-m", "60", "-o", src, meta["url"]], check=True)
        raw = os.path.join(tmp, "raw.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-ac", "2", "-ar", "48000", "-f", "s16le", raw], check=True)
        x = np.fromfile(raw, np.int16).astype(float) / 32768
    x = x / max(1e-9, np.abs(x).max()) * 10 ** (-1 / 20)  # peak −1 dBFS
    out = os.path.join(a.out, name + ".wav")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", "48000", "-ac", "2", "-i", "-", out],
                   input=(x * 32767).astype(np.int16).tobytes(), check=True)
    credits = [c for c in credits if c["file"] != name + ".wav"] + [{
        "file": name + ".wav", "title": meta["title"], "creator": meta.get("creator"),
        "license": f"{meta['license'].upper()} {meta.get('license_version') or ''}".strip(),
        "source": meta.get("foreign_landing_url") or meta["url"], "openverse_id": oid}]
    print(f"{name}.wav  ← {meta['title']} by {meta.get('creator')} ({meta['license']})")
    # Saved after every file: a later failure never loses the credits already fetched.
    json.dump(credits, open(cred_path, "w"), ensure_ascii=False, indent=2)
