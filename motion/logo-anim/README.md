# Animation du logo « A sur V »

Vidéo verticale 1080 × 1920, 14 s, avec effets sonores (Remotion).

- `src/LogoReveal.tsx` : l'animation (moments clés dans `T`, en images à 30 i/s).
- `scripts/sfx.py` : fabrique les sons (`public/sfx/*.wav`) par synthèse, sans banque de sons.

```bash
npm i
python3 scripts/sfx.py            # sons
npx remotion studio               # aperçu
npx remotion render LogoReveal out/action-ou-verite-logo.mp4
```

Le rendu final est copié dans `design/action-ou-verite-logo.mp4`.
