# Banque d'images — Action ou Vérité

Logo « A sur V » : le **A d'Action** (orange) posé sur le **V de Vérité** (bleu) forme un
**losange wax**. Le « *ou* » doré les relie. Aperçu de tout : `00-apercu.png`.

## 01-logo — 6 compositions × 5 couleurs (SVG vectoriel + PNG transparent 1600 px)

| Composition | Usage |
|---|---|
| `symbole` | Icône, avatar, favicon, tampon, petits espaces |
| `horizontal` | En-têtes, sites, signatures mail, bannières |
| `empile` | Supports carrés, affiches, emballages |
| `trois-lignes` | Écrans de démarrage, posts, stories, affiches verticales |
| `signature` | Horizontal + « LE JEU DE SOIRÉE · À TABLE OU À DISTANCE » |
| `nom-seul` | Quand le symbole est déjà présent ailleurs |

| Couleurs | Sur |
|---|---|
| `couleur` | fonds blancs / clairs |
| `nuit` | fond nuit `#0F0E1A` et fonds sombres |
| `noir` | impression 1 couleur, gravure, tampon |
| `blanc` | photos sombres, fonds de couleur |
| `or` | dorure, éditions spéciales, fonds sombres |

Le texte des logos est en tracés vectoriels : ils s'affichent sans la police installée.

## 02-identite

Couleurs, typographie, logo dans les 5 thèmes de l'app, construction, zone de protection et tailles
minimales, usages à éviter, motif wax (clair, nuit, ton sur ton, tuile SVG répétable), bande kente.

| Couleur | HEX | Rôle |
|---|---|---|
| Orange Action | `#E05A2B` | Le A |
| Bleu Vérité | `#4757E8` | Le V |
| Or | `#E3B23C` | « ou », accents (sur fond sombre) |
| Or profond | `#A8780F` | « ou » sur fond clair |
| Nuit | `#0F0E1A` | Fond principal |
| Ivoire | `#F4ECDD` | Fond clair, texte sur nuit |
| Encre | `#1A1726` | Texte sur fond clair |

Polices : **DM Serif Display** (nom, titres ; italique dorée réservée au « ou ») et
**Plus Jakarta Sans** (textes, boutons, capitales espacées). Licence SIL OFL : usage commercial libre.

## 03-icones — 1024 px
Icône d'app par thème (nuit, ivoire, terre, kente, indigo, blanc), version wax, photo de profil ronde.

## 04-reseaux
Posts 1080 × 1080 (logo nuit / blanc, « Action ! », « Vérité ? », invitation avec code de salon),
stories 1080 × 1920 (nuit / blanc), couverture Facebook 1640 × 624, bannière YouTube 2560 × 1440.

## 05-situations
Écran de démarrage, carte de défi (recto/verso), affiche de soirée, autocollants, t-shirt, gobelet.

## Refaire ou ajouter des images

```bash
python3 tools/logos.py                       # 01-logo/*.svg
NODE_PATH=../../node_modules node tools/render.cjs svg 1600 01-logo/*.svg
python3 tools/bank.py                        # écrit tools/jobs.json
NODE_PATH=../../node_modules node tools/render.cjs html tools/jobs.json
```
(nécessite `pip install fonttools brotli`.)
