# Animation du logo « A sur V »

Vidéo verticale 1080 × 1920, fond blanc, 12 s, avec effets sonores (Remotion).

- `src/LogoReveal.tsx` : l'animation (moments clés dans `T`, en images à 30 i/s).
- `public/sfx/` : les sons, de vrais enregistrements trouvés sur Openverse, ramenés au même niveau.

```bash
npm i
npx remotion studio               # aperçu
npx remotion render LogoReveal out/action-ou-verite-logo.mp4
```

Le rendu final est copié dans `design/action-ou-verite-logo.mp4`.

## Crédits sonores

- `riser.wav` — « Energy Riser » par **magnuswaker** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/522/522095_11537497-hq.mp3
- `whoosh-a.wav` — « Swosh swoosh whoosh air sound » par **qubodup** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/60/60026_71257-hq.mp3
- `whoosh-v.wav` — « Swipe Whoosh » par **qubodup** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/60/60007_71257-hq.mp3
- `boom.wav` — « BOOM - 1 » par **zgump** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/86/86330_377011-hq.mp3
- `bottle-spin.wav` — « spinning bottle.wav » par **jchiledred** (CC BY 4.0), via Openverse / Freesound : https://cdn.freesound.org/previews/445/445854_8292588-hq.mp3
- `ding.wav` — « Ding 1 » par **greenvwbeetle** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/241/241288_3624044-hq.mp3
- `pop.wav` — « Pop 01.wav » par **MATRIXXX_** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/506/506546_6142149-hq.mp3
- `twinkle.wav` — « Crystal Twinkle » par **LaurenPonder** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/639/639429_5685306-hq.mp3
- `swoosh-soft.wav` — « Swoosh 15 Windy » par **qubodup** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/60/60002_71257-hq.mp3
- `swoosh-bright.wav` — « Space Swoosh - brighter » par **GameAudio** (CC0), via Openverse / Freesound : https://cdn.freesound.org/previews/220/220191_4100837-hq.mp3

Les sons CC0 sont libres de tout usage. **Le son de bouteille (CC BY 4.0) demande de citer son auteur** :
« spinning bottle » par jchiledred (freesound.org), licence CC BY 4.0 — par exemple dans la description de la vidéo.
