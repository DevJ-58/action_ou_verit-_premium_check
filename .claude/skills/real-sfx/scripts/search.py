"""Search Openverse audio for commercially usable recordings. Usage: search.py "query" [--max-seconds 8]"""
import argparse, json, os, subprocess, urllib.parse

CACHE = os.path.expanduser("~/.cache/real-sfx")

p = argparse.ArgumentParser()
p.add_argument("query")
p.add_argument("--max-seconds", type=float, default=8)
p.add_argument("--count", type=int, default=20)
a = p.parse_args()
url = "https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode(
    {"q": a.query, "license_type": "commercial", "page_size": a.count})
raw = subprocess.run(["curl", "-s", "-m", "30", url], capture_output=True, text=True).stdout
try:
    data = json.loads(raw)
except json.JSONDecodeError:
    raise SystemExit("Openverse did not answer (network blocked? see SKILL.md › Network)")
if "detail" in data:
    raise SystemExit(f"Openverse: {data['detail']}")
os.makedirs(CACHE, exist_ok=True)
for r in data.get("results", []):
    # Kept so fetch.py needs no second request (Openverse throttles anonymous bursts).
    json.dump(r, open(os.path.join(CACHE, r["id"] + ".json"), "w"))
    dur = (r.get("duration") or 0) / 1000
    if dur and dur > a.max_seconds:
        continue
    print(f"{r['id']} | {r['license']:5} | {dur:4.1f}s | {r['title'][:40]:40} | {r.get('creator','')[:18]} | {r.get('source')}")
