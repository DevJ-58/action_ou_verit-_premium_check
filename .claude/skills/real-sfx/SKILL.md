---
name: real-sfx
description: Real, licence-clean sound effects for videos and apps — search Openverse (CC0 / CC BY recordings, mostly Freesound), download with credits, peak-normalise, and "listen" by analysis (onsets, peaks, loudness, spectrogram sheet) since Claude cannot hear. Use whenever a video, animation (Remotion), app or game needs sound effects, a whoosh, impact, pop, ding, riser, chime, bottle spin, etc., or when the user mentions Openverse, real-sfx or sound effects.
---

# real-sfx — real sound effects from Openverse

Never synthesise placeholder sounds when real ones are wanted: find real recordings, keep their
licence and credits, align them on the frame by their measured attack, and check the final mix by
measurement (you cannot hear it — say so, and ask the user to listen).

## Network

Needs `api.openverse.org`, `cdn.freesound.org`, `freesound.org`, `upload.wikimedia.org`. They are
allowed in this repository's cloud environment. In another environment, a request blocked by the
proxy means: ask to add those hosts to the environment (environment tools), then retry.

## Workflow

Scripts live next to this file (`.claude/skills/real-sfx/scripts/`), Python 3 + numpy + ffmpeg.

1. **Search** (commercial-use licences only, short clips):
   `python3 scripts/search.py "bottle spin" --max-seconds 6`
   Prefer **CC0** (no credit needed). **CC BY** is fine but must be credited. Avoid NC/ND.
   Try several words per sound (e.g. `impact`, `boom`, `thud`); titles can mislead.
   Results are cached in `~/.cache/real-sfx/`, so fetching them needs no new request.
   Openverse throttles anonymous bursts (about 20 quick requests): space searches out; if
   throttled, the message says when it is available again — build the visuals meanwhile.
2. **Fetch** chosen results into a folder with a credits file:
   `python3 scripts/fetch.py <out-dir> <openverse-id> [<id> …] --names whoosh boom …`
   Writes `<out-dir>/<name>.wav` (48 kHz stereo, peak −1 dBFS) and `<out-dir>/credits.json`.
3. **Listen by analysis** — timing table + spectrogram sheet (look at the PNG):
   `python3 scripts/analyse.py <out-dir> <out-dir>/sheet.png`
   Use *starts/peak* to place each sound so its attack lands on its frame
   (Remotion: `<Sequence from={frame - Math.round(peakSec * fps)}>`). Reject clips whose
   spectrogram is uniformly grey (noise) or that are not what the title says (separate hits
   instead of a continuous spin, etc.).
4. **Mix check** on the rendered video:
   `python3 scripts/mixcheck.py video.mp4 --fps 30 --events hit=45 stop=116`
   Reports the peak (keep ≤ −0.5 dBFS) and the level at each event frame; writes an envelope PNG.
5. **Credits**: copy the CC BY lines from `credits.json` into the README / video description.
