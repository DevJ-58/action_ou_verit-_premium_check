"""Brand image bank: identity sheets, icons, social posts and mock-ups (HTML → PNG jobs)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from logos import SCHEMES, layouts, A_LEGS, A_BAR, V, TAGLINE

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
L = {name: layouts(s) for name, s in SCHEMES.items()}
INK, NIGHT, IVORY, GOLD, GOLD_D, ORANGE, BLUE = '#1a1726', '#0f0e1a', '#f4ecdd', '#e3b23c', '#a8780f', '#e05a2b', '#4757e8'
THEMES = {  # app themes: background, A, V, text, gold
    'nuit': ('#0f0e1a', '#f26a3a', '#6b78f5', '#f4ecdd', '#e3b23c'),
    'ivoire': ('#f4ecdd', '#c2441a', '#3141c9', '#1a1726', '#7e5b0c'),
    'terre': ('#3a1e14', '#f26a3a', '#8b95ff', '#f7e9d7', '#e3b23c'),
    'kente': ('#0e2219', '#f26a3a', '#6b78f5', '#f6efd9', '#f2b632'),
    'indigo': ('#101734', '#f26a3a', '#8b95ff', '#eef0fb', '#e9b44c'),
}
jobs = []

def job(rel, w, h, html, css=''):
    jobs.append({'out': os.path.join(ROOT, rel), 'w': w, 'h': h, 'html': html, 'css': css})

def mark(size, a=ORANGE, v=BLUE, extra=''):
    return (f'<svg viewBox="0 0 256 256" width="{size}" height="{size}" {extra}>'
            f'<path fill="{a}" d="{A_LEGS}"/><path fill="{a}" d="{A_BAR}"/><path fill="{v}" d="{V}"/></svg>')

def logo(layout, scheme, width):
    return L[scheme][layout].replace('<svg ', f'<svg style="width:{width}px;height:auto;display:block" ', 1)

def wax(color_a=ORANGE, color_v=BLUE, gold=GOLD, cell=80, op=1.0):
    """Wax pattern tile: small A/V diamonds and gold dots, as a CSS background."""
    s = cell
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s*2}" height="{s*2}" viewBox="0 0 {s*2} {s*2}" opacity="{op}">'
           f'<g transform="translate({s*0.18} {s*0.18}) scale({s*0.64/256})"><path fill="{color_a}" d="{A_LEGS}"/><path fill="{color_a}" d="{A_BAR}"/><path fill="{color_v}" d="{V}"/></g>'
           f'<g transform="translate({s*1.18} {s*1.18}) scale({s*0.64/256})"><path fill="{color_a}" d="{A_LEGS}"/><path fill="{color_a}" d="{A_BAR}"/><path fill="{color_v}" d="{V}"/></g>'
           f'<path fill="{gold}" d="M{s*1.5} {s*0.38} l{s*0.12} {s*0.12} l-{s*0.12} {s*0.12} l-{s*0.12} -{s*0.12}Z"/>'
           f'<path fill="{gold}" d="M{s*0.5} {s*1.38} l{s*0.12} {s*0.12} l-{s*0.12} {s*0.12} l-{s*0.12} -{s*0.12}Z"/></svg>')
    return svg

def kente(height=60, width=1200):
    blocks = [GOLD, BLUE, ORANGE, GOLD, BLUE, GOLD, ORANGE, BLUE]; w = 46; out = []
    for i in range(width // w + 1):
        x = i * w; c = blocks[i % len(blocks)]
        out.append(f'<rect x="{x}" y="0" width="{w}" height="{height}" fill="{c}"/>'
                   f'<rect x="{x+12}" y="{height*0.2}" width="22" height="{height*0.14}" fill="{NIGHT}"/>'
                   f'<rect x="{x+12}" y="{height*0.66}" width="22" height="{height*0.14}" fill="{NIGHT}"/>')
    return f'<svg width="{width}" height="{height}" style="display:block">{"".join(out)}</svg>'

import urllib.parse
def bg_svg(svg):
    # Single quotes: this goes inside style="…" attributes.
    return "url('data:image/svg+xml," + urllib.parse.quote(svg, safe='') + "')"

BASE = 'body{font-family:PJS,sans-serif;color:%s}' % INK
H1 = 'font-family:DMS;font-size:64px;margin:0 0 8px'
LABEL = 'font-weight:800;font-size:15px;letter-spacing:.16em;text-transform:uppercase'

# ---------- 02 identité ----------
pal = [('Orange Action', ORANGE, 'Le A · Action · énergie'), ('Bleu Vérité', BLUE, 'Le V · Vérité · confiance'),
       ('Or', GOLD, '« ou » · accents · fête'), ('Or profond', GOLD_D, 'Or sur fond clair (texte)'),
       ('Nuit', NIGHT, 'Fond principal de l’app'), ('Ivoire', IVORY, 'Fond clair · textes sur nuit'), ('Encre', INK, 'Textes sur fond clair')]
def rgb(h): return ', '.join(str(int(h[i:i+2], 16)) for i in (1, 3, 5))
cards = ''.join(f'<div style="display:flex;flex-direction:column;border-radius:22px;overflow:hidden;box-shadow:0 1px 0 #0001,0 0 0 1px #0001">'
                f'<div style="height:220px;background:{c}"></div><div style="padding:18px 20px;background:#fff">'
                f'<div style="font-weight:800;font-size:22px">{n}</div><div style="font-family:monospace;font-size:17px;margin-top:6px">{c.upper()}</div>'
                f'<div style="font-family:monospace;font-size:15px;color:#666">RGB {rgb(c)}</div><div style="font-size:15px;color:#555;margin-top:8px">{d}</div></div></div>'
                for n, c, d in pal)
job('02-identite/palette.png', 1600, 900, f'<div style="padding:70px;background:#faf7f0;height:100%"><h1 style="{H1}">Couleurs</h1>'
    f'<p style="font-size:20px;color:#555;margin:0 0 36px">Orange pour l’Action, bleu pour la Vérité, or pour le « ou » qui les relie.</p>'
    f'<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:18px">{cards}</div></div>', BASE)

themes_html = ''.join(
    f'<div style="background:{t[0]};border-radius:24px;padding:28px;display:flex;flex-direction:column;align-items:center;gap:16px">'
    f'{mark(150, t[1], t[2])}<div style="font-family:DMS;font-size:34px;color:{t[3]}">Action <i style="color:{t[4]}">ou</i> Vérité</div>'
    f'<div style="{LABEL};color:{t[4]}">Thème {n}</div></div>' for n, t in THEMES.items())
job('02-identite/themes.png', 1600, 700, f'<div style="padding:60px;background:#faf7f0;height:100%"><h1 style="{H1}">Le logo dans les 5 thèmes de l’app</h1>'
    f'<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:18px;margin-top:30px">{themes_html}</div></div>', BASE)

job('02-identite/typographie.png', 1600, 900, f'''<div style="padding:70px;background:#fff;height:100%;display:grid;grid-template-columns:1fr 1fr;gap:60px">
<div><div style="{LABEL};color:{GOLD_D}">Titres · nom</div><div style="font-family:DMS;font-size:150px;line-height:1">Aa</div>
<div style="font-family:DMS;font-size:46px;margin-top:10px">DM Serif Display</div><div style="font-family:DMS;font-size:34px;color:#555;font-style:italic">Action <span style="color:{GOLD_D}">ou</span> Vérité</div>
<p style="font-size:19px;color:#555;line-height:1.5">Serif à fort contraste : le côté soirée, l’élégance. Utilisée pour le nom, les titres et les cartes de défi. L’italique dorée est réservée au « ou ».</p></div>
<div><div style="{LABEL};color:{GOLD_D}">Textes · interface</div><div style="font-size:150px;line-height:1;font-weight:800">Aa</div>
<div style="font-size:46px;font-weight:800;margin-top:10px">Plus Jakarta Sans</div><div style="font-size:30px;font-weight:600;color:#555">Tourner la bouteille · 18+</div>
<p style="font-size:19px;color:#555;line-height:1.5">Sans-serif ronde et lisible : boutons, textes, étiquettes en capitales espacées (EXTRA-GRAS, +16 % d’espacement).</p>
<div style="display:flex;gap:18px;margin-top:20px;font-size:28px"><span style="font-weight:400">Regular</span><span style="font-weight:600">SemiBold</span><span style="font-weight:800">ExtraBold</span></div></div></div>''', BASE)

pattern_bg = bg_svg(wax(cell=90))
job('02-identite/motif-wax-clair.png', 1600, 1000, f'<div style="height:100%;background:#fff {pattern_bg}"></div>')
job('02-identite/motif-wax-nuit.png', 1600, 1000, f'<div style="height:100%;background:{NIGHT} {bg_svg(wax("#f26a3a", "#6b78f5", GOLD, 90))}"></div>')
job('02-identite/motif-wax-ton-sur-ton.png', 1600, 1000, f'<div style="height:100%;background:{NIGHT} {bg_svg(wax("#2a2742", "#24223a", "#2f2b4a", 70))}"></div>')
open(os.path.join(ROOT, '02-identite', 'motif-wax-tuile.svg'), 'w').write(wax(cell=90)) if os.path.isdir(os.path.join(ROOT, '02-identite')) else None
job('02-identite/bande-kente.png', 1600, 120, f'<div style="background:{NIGHT};height:100%;display:grid;place-items:center">{kente(80, 1600)}</div>')

# construction grid
grid = ''.join(f'<line x1="{i*16}" y1="0" x2="{i*16}" y2="256" stroke="#4757e833" stroke-width=".5"/><line x1="0" y1="{i*16}" x2="256" y2="{i*16}" stroke="#4757e833" stroke-width=".5"/>' for i in range(17))
job('02-identite/construction.png', 1600, 1000, f'''<div style="padding:60px;background:#fff;height:100%;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center">
<svg viewBox="-20 -20 296 296" width="760" height="760">{grid}
<path d="M128 16 L230 128 L128 240 L26 128Z" fill="none" stroke="{GOLD}" stroke-width="1" stroke-dasharray="4 3"/>
<path fill="{ORANGE}" fill-opacity=".9" d="{A_LEGS}"/><path fill="{ORANGE}" fill-opacity=".9" d="{A_BAR}"/><path fill="{BLUE}" fill-opacity=".9" d="{V}"/>
<line x1="0" y1="128" x2="256" y2="128" stroke="#e05a2b" stroke-width=".6" stroke-dasharray="2 2"/>
<line x1="128" y1="0" x2="128" y2="256" stroke="#e05a2b" stroke-width=".6" stroke-dasharray="2 2"/>
<text x="232" y="125" font-size="7" fill="#555" font-family="PJS">axe</text><text x="132" y="12" font-size="7" fill="#555" font-family="PJS">pointe +2 % (dépassement optique)</text></svg>
<div><h1 style="{H1}">Construction</h1><p style="font-size:21px;line-height:1.6;color:#444">Le logo tient dans un losange sur une grille de 256.<br>
• <b>Le A</b> (orange) et <b>le V</b> (bleu) sont deux chevrons de même épaisseur, à 45°.<br>
• Un <b>espace de 20</b> les sépare : l’axe où la bouteille tourne.<br>
• La barre du A laisse un petit triangle ouvert, lisible jusqu’à 16 px.<br>
• Les pointes dépassent légèrement le losange pour paraître aussi grandes que les côtés.<br>
• Ensemble, A + V forment le <b>losange du wax</b>.</p></div></div>''', BASE)

# clear space + minimum size
job('02-identite/zone-de-protection.png', 1600, 900, f'''<div style="padding:60px;background:#fff;height:100%;display:grid;grid-template-columns:1.1fr 1fr;gap:50px;align-items:center">
<div style="position:relative;width:700px;height:700px;background:repeating-linear-gradient(45deg,#e05a2b14 0 10px,transparent 10px 20px);border:2px dashed {ORANGE}55;display:grid;place-items:center">
<div style="background:#fff;padding:0">{mark(440)}</div>
<div style="position:absolute;top:8px;left:50%;translate:-50% 0;{LABEL};color:{ORANGE}">x = hauteur du chevron A</div></div>
<div><h1 style="{H1}">Protection &amp; tailles</h1><p style="font-size:21px;line-height:1.6;color:#444">Autour du logo, laisser au moins la hauteur d’un chevron (x) libre de tout texte ou image.</p>
<div style="display:flex;align-items:flex-end;gap:36px;margin-top:30px">
<div style="text-align:center">{mark(64)}<div style="font-size:15px;color:#666">64 px</div></div>
<div style="text-align:center">{mark(32)}<div style="font-size:15px;color:#666">32 px</div></div>
<div style="text-align:center">{mark(16)}<div style="font-size:15px;color:#666">16 px · minimum</div></div></div>
<p style="font-size:19px;color:#555;margin-top:30px">Logo horizontal : 120 px de large minimum à l’écran, 30 mm à l’impression.</p></div></div>''', BASE)

# misuse
def bad(inner, label):
    return (f'<div style="border-radius:20px;background:#f6f3ec;padding:24px;display:flex;flex-direction:column;align-items:center;gap:14px">'
            f'<div style="height:190px;display:grid;place-items:center">{inner}</div>'
            f'<div style="font-weight:800;font-size:18px;color:#b3261e">✕ {label}</div></div>')
misuse = ''.join([
    bad(mark(170, extra='style="transform:scaleX(1.5)"'), 'Ne pas déformer'),
    bad(mark(170, BLUE, ORANGE), 'Ne pas inverser les couleurs'),
    bad(mark(170, extra='style="transform:rotate(180deg)"'), 'Ne pas retourner'),
    bad(mark(170, '#3aa57a', '#d0368a'), 'Pas d’autres couleurs'),
    bad(f'<div style="filter:drop-shadow(10px 10px 6px #0008)">{mark(170)}</div>', 'Pas d’ombre ni d’effet'),
    bad(f'<div style="background:{BLUE};padding:20px">{mark(150)}</div>', 'Pas sur un fond qui le noie'),
])
job('02-identite/interdits.png', 1600, 1000, f'<div style="padding:60px;background:#fff;height:100%"><h1 style="{H1}">À éviter</h1>'
    f'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:30px">{misuse}</div></div>', BASE)

# ---------- 03 icônes ----------
for n, t in THEMES.items():
    job(f'03-icones/icone-app-{n}.png', 1024, 1024, f'<div style="height:100%;background:{t[0]};display:grid;place-items:center">{mark(700, t[1], t[2])}</div>')
job('03-icones/icone-app-blanc.png', 1024, 1024, f'<div style="height:100%;background:#fff;display:grid;place-items:center">{mark(700)}</div>')
job('03-icones/icone-app-wax.png', 1024, 1024, f'<div style="height:100%;background:{NIGHT} {bg_svg(wax("#2a2742", "#24223a", "#2f2b4a", 70))};display:grid;place-items:center">'
    f'<div style="width:740px;height:740px;background:{NIGHT};border-radius:50%;display:grid;place-items:center;box-shadow:0 0 0 12px {GOLD}">{mark(500, "#f26a3a", "#6b78f5")}</div></div>')
job('03-icones/photo-de-profil.png', 1080, 1080, f'<div style="height:100%;background:#fff;display:grid;place-items:center">'
    f'<div style="width:1000px;height:1000px;border-radius:50%;background:{NIGHT};display:grid;place-items:center;box-shadow:inset 0 0 0 18px {GOLD}">{mark(560, "#f26a3a", "#6b78f5")}</div></div>')

# ---------- 04 réseaux sociaux ----------
def post(rel, w, h, inner, bg):
    job(rel, w, h, f'<div style="position:relative;width:{w}px;height:{h}px;overflow:hidden;{bg}">{inner}</div>', BASE)
post('04-reseaux/post-logo-nuit.png', 1080, 1080,
     f'<div style="position:absolute;inset:0;display:grid;place-items:center">{logo("trois-lignes", "nuit", 560)}</div>'
     f'<div style="position:absolute;bottom:0;left:0">{kente(56, 1080)}</div>', f'background:{NIGHT}')
post('04-reseaux/post-logo-blanc.png', 1080, 1080,
     f'<div style="position:absolute;inset:0;display:grid;place-items:center">{logo("trois-lignes", "couleur", 560)}</div>', 'background:#fff')
for kind, color, q, sub in (('action', ORANGE, 'Action !', 'Relève le défi que tes amis ont écrit pour toi.'),
                            ('verite', BLUE, 'Vérité ?', 'Réponds… les autres jugeront si tu dis vrai.')):
    post(f'04-reseaux/post-{kind}.png', 1080, 1080,
         f'<div style="position:absolute;top:90px;left:90px">{mark(120, "#fff", "#fff")}</div>'
         f'<div style="position:absolute;left:90px;right:90px;top:330px;font-family:DMS;font-size:190px;line-height:1;color:#fff">{q}</div>'
         f'<div style="position:absolute;left:90px;right:120px;top:580px;font-size:46px;line-height:1.3;color:#fffd;font-weight:600">{sub}</div>'
         f'<div style="position:absolute;left:90px;bottom:90px;{LABEL};font-size:24px;color:#fff">Action ou Vérité · le jeu de soirée</div>',
         f'background:{color} {bg_svg(wax("#ffffff22", "#ffffff16", "#ffffff22", 90))}')
post('04-reseaux/post-invitation.png', 1080, 1080,
     f'<div style="position:absolute;inset:70px;border-radius:40px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;text-align:center">'
     f'{mark(200)}<div style="font-family:DMS;font-size:92px;line-height:1.05">Ce soir,<br>on joue&nbsp;!</div>'
     f'<div style="font-size:38px;color:#555;font-weight:600;max-width:760px">Rejoins mon salon avec le code</div>'
     f'<div style="font-family:monospace;font-size:96px;letter-spacing:.2em;color:{GOLD_D};font-weight:700">AB3KQ7</div></div>',
     f'background:{NIGHT} {bg_svg(wax("#f26a3a", "#6b78f5", GOLD, 90))}')
def story(rel, scheme, bg, tag_color, sub_color, btn_bg, btn_fg, band):
    inner = (f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:46px;padding-bottom:120px">'
             f'{logo("trois-lignes", scheme, 600)}'
             f'<div style="text-align:center"><div style="color:{tag_color};{LABEL};font-size:34px">Le jeu de soirée</div>'
             f'<div style="color:{sub_color};font-size:36px;font-weight:600;margin-top:12px">à table ou à distance</div></div>'
             f'<div style="margin-top:40px;background:{btn_bg};color:{btn_fg};border-radius:999px;padding:30px 70px;font-weight:800;font-size:38px;letter-spacing:.06em">JOUER MAINTENANT</div></div>'
             + (f'<div style="position:absolute;bottom:0;left:0">{kente(60, 1080)}</div>' if band else ''))
    post(rel, 1080, 1920, inner, f'background:{bg}')
story('04-reseaux/story-nuit.png', 'nuit', NIGHT, GOLD, IVORY, GOLD, NIGHT, True)
story('04-reseaux/story-blanc.png', 'couleur', '#fff', GOLD_D, '#555', ORANGE, '#fff', False)
post('04-reseaux/couverture-facebook.png', 1640, 624,
     f'<div style="position:absolute;left:120px;top:50%;translate:0 -50%">{logo("signature", "nuit", 980)}</div>'
     f'<div style="position:absolute;right:-60px;top:-60px;width:560px;height:760px;background:{bg_svg(wax("#f26a3a", "#6b78f5", GOLD, 90))};mask:linear-gradient(90deg,transparent,#000 60%)"></div>',
     f'background:{NIGHT}')
post('04-reseaux/banniere-youtube.png', 2560, 1440,
     f'<div style="position:absolute;inset:0;display:grid;place-items:center">{logo("signature", "couleur", 1500)}</div>'
     f'<div style="position:absolute;bottom:0;left:0">{kente(70, 2560)}</div>', f'background:#fff {bg_svg(wax("#e05a2b14", "#4757e814", "#c9971f18", 110))}')

# ---------- 05 mises en situation ----------
job('05-situations/ecran-demarrage.png', 1200, 1600, f'''<div style="height:100%;background:#e9e4da;display:grid;place-items:center">
<div style="width:560px;height:1180px;border-radius:80px;background:#111;padding:22px;box-shadow:0 40px 80px #0004">
<div style="width:100%;height:100%;border-radius:60px;background:{NIGHT};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;position:relative;overflow:hidden">
{mark(220, "#f26a3a", "#6b78f5")}<div style="font-family:DMS;font-size:60px;color:{IVORY};text-align:center;line-height:1">Action<br><i style="color:{GOLD};font-size:44px">ou</i><br>Vérité</div>
<div style="position:absolute;bottom:0;left:0">{kente(40, 560)}</div></div></div></div>''')
job('05-situations/carte-de-defi.png', 1400, 1000, f'''<div style="height:100%;background:{NIGHT} {bg_svg(wax("#2a2742", "#24223a", "#2f2b4a", 70))};display:flex;align-items:center;justify-content:center;gap:60px">
<div style="width:520px;height:740px;border-radius:40px;background:#fffcf5;padding:30px;rotate:-6deg;box-shadow:0 30px 60px #0007">
<div style="height:100%;border:3px solid {GOLD};border-radius:26px;padding:34px;display:flex;flex-direction:column">
<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-family:DMS;font-size:64px;color:{ORANGE}">A</span><span style="{LABEL};color:{INK}">Juste pour rire</span></div>
<div style="font-family:DMS;font-size:88px;color:{ORANGE};margin-top:40px">Action</div>
<div style="font-size:40px;line-height:1.25;color:{INK};margin-top:20px">Imite un flamant rose pendant dix secondes.</div>
<div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center">{mark(64)}<span style="color:#666;font-size:22px">Posé par Kofi</span></div></div></div>
<div style="width:520px;height:740px;border-radius:40px;background:{BLUE};padding:30px;rotate:5deg;box-shadow:0 30px 60px #0007">
<div style="height:100%;border:3px solid #ffffff66;border-radius:26px;display:grid;place-items:center;background:{bg_svg(wax("#ffffff26", "#ffffff18", "#ffffff26", 80))}">{mark(260, "#fff", "#fff")}</div></div></div>''')
job('05-situations/affiche-soiree.png', 1200, 1700, f'''<div style="height:100%;background:#d8d2c6;display:grid;place-items:center">
<div style="width:880px;height:1240px;background:{NIGHT};box-shadow:0 30px 70px #0005;position:relative;overflow:hidden">
<div style="position:absolute;inset:0;background:{bg_svg(wax("#f26a3a", "#6b78f5", GOLD, 80))};opacity:.18"></div>
<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:50px;padding-bottom:80px">{logo("trois-lignes", "nuit", 470)}
<div style="text-align:center;font-family:DMS;font-size:62px;color:{IVORY}">Soirée jeux · samedi 21 h</div>
<div style="text-align:center;{LABEL};font-size:22px;color:{GOLD};max-width:700px;line-height:1.6">Télécharge l’app · crée ton salon · invite tes amis</div></div>
<div style="position:absolute;bottom:0;left:0">{kente(60, 880)}</div></div></div>''', BASE)
job('05-situations/autocollants.png', 1400, 1000, f'''<div style="height:100%;background:#e9e4da;position:relative">
<div style="position:absolute;left:120px;top:110px;width:380px;height:380px;border-radius:50%;background:{NIGHT};display:grid;place-items:center;box-shadow:0 0 0 14px #fff,0 18px 30px #0003;rotate:-8deg">{mark(230, "#f26a3a", "#6b78f5")}</div>
<div style="position:absolute;left:600px;top:90px;padding:40px 50px;border-radius:40px;background:#fff;box-shadow:0 18px 30px #0003;rotate:4deg">{logo("horizontal", "couleur", 620)}</div>
<div style="position:absolute;left:620px;top:420px;width:300px;height:300px;background:{ORANGE};border-radius:60px;display:grid;place-items:center;box-shadow:0 0 0 12px #fff,0 18px 30px #0003;rotate:10deg;font-family:DMS;font-size:76px;color:#fff">Action&nbsp;!</div>
<div style="position:absolute;left:1000px;top:470px;width:300px;height:300px;background:{BLUE};border-radius:60px;display:grid;place-items:center;box-shadow:0 0 0 12px #fff,0 18px 30px #0003;rotate:-7deg;font-family:DMS;font-size:76px;color:#fff">Vérité&nbsp;?</div>
<div style="position:absolute;left:170px;top:600px;padding:26px 40px;background:{GOLD};border-radius:999px;box-shadow:0 0 0 10px #fff,0 18px 30px #0003;rotate:-3deg;font-weight:800;font-size:44px;color:{NIGHT};letter-spacing:.08em">18+ · ON JOUE ?</div></div>''', BASE)
job('05-situations/t-shirt.png', 1400, 1200, f'''<div style="height:100%;background:#ece6db;display:grid;place-items:center">
<svg viewBox="0 0 600 560" width="900" height="840"><path d="M190 30 L120 50 L30 140 L95 210 L140 170 L140 530 L460 530 L460 170 L505 210 L570 140 L480 50 L410 30 Q300 110 190 30Z" fill="{NIGHT}"/>
<path d="M190 30 Q300 110 410 30" fill="none" stroke="#2a2742" stroke-width="10"/>
<g transform="translate(225 170) scale(0.58)"><path fill="#f26a3a" d="{A_LEGS}"/><path fill="#f26a3a" d="{A_BAR}"/><path fill="#6b78f5" d="{V}"/></g>
<text x="300" y="360" text-anchor="middle" font-family="DMS" font-size="40" fill="{IVORY}">Action <tspan font-style="italic" fill="{GOLD}">ou</tspan> Vérité</text></svg></div>''')
job('05-situations/gobelet.png', 1200, 1200, f'''<div style="height:100%;background:#efe9de;display:grid;place-items:center">
<svg viewBox="0 0 400 420" width="760" height="800"><ellipse cx="200" cy="395" rx="120" ry="14" fill="#0002"/>
<path d="M90 60 L310 60 L285 385 Q200 400 115 385Z" fill="#fff" stroke="#0001"/><rect x="80" y="40" width="240" height="26" rx="8" fill="{ORANGE}"/>
<g transform="translate(140 130) scale(0.47)"><path fill="{ORANGE}" d="{A_LEGS}"/><path fill="{ORANGE}" d="{A_BAR}"/><path fill="{BLUE}" d="{V}"/></g>
<text x="200" y="300" text-anchor="middle" font-family="DMS" font-size="28" fill="{INK}">Action <tspan font-style="italic" fill="{GOLD_D}">ou</tspan> Vérité</text>
<path d="M104 340 L296 340" stroke="{GOLD}" stroke-width="10" stroke-dasharray="14 8"/></svg></div>''')

os.makedirs(os.path.join(ROOT, '02-identite'), exist_ok=True)
open(os.path.join(ROOT, '02-identite', 'motif-wax-tuile.svg'), 'w').write(wax(cell=90))
json.dump(jobs, open(os.path.join(os.path.dirname(__file__), 'jobs.json'), 'w'))
print(len(jobs), 'images to render')
