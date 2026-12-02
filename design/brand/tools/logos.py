"""All logo combinations: 6 layouts × 5 colour schemes, as clean SVG (text outlined)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from outline import text

A_LEGS = "M26 118 L128 16 L230 118 H187.6 L128 58.4 L68.4 118Z"
A_BAR = "M102.4 84 H153.6 L171.6 102 H84.4Z"
V = "M26 138 L128 240 L230 138 H187.6 L128 197.6 L68.4 138Z"

SCHEMES = {
    # name: (A, V, text, ou, tagline)
    'couleur': ('#e05a2b', '#4757e8', '#1a1726', '#a8780f', '#1a1726'),
    'nuit':    ('#f26a3a', '#6b78f5', '#f4ecdd', '#e3b23c', '#e3b23c'),
    'noir':    ('#000000',) * 5,
    'blanc':   ('#ffffff',) * 5,
    'or':      ('#e3b23c',) * 5,
}
BG = {'couleur': '#ffffff', 'nuit': '#0f0e1a', 'noir': '#ffffff', 'blanc': '#0f0e1a', 'or': '#0f0e1a'}
TAGLINE = 'LE JEU DE SOIRÉE · À TABLE OU À DISTANCE'

def symbol(x, y, h, s):
    k = h / 256
    return (f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.5f})">'
            f'<path fill="{s[0]}" d="{A_LEGS}"/><path fill="{s[0]}" d="{A_BAR}"/><path fill="{s[1]}" d="{V}"/></g>')

def word(t, x, base, size, fill, kind='serif', weight=None, tracking=0.0):
    d, w, *_ = text(t, size, kind, weight, tracking)
    return f'<path fill="{fill}" transform="translate({x:.2f} {base:.2f})" d="{d}"/>', w

def wordline(x, base, size, s):
    """« Action ou Vérité » on one line, « ou » in italic gold. Returns (svg, width)."""
    sp = size * 0.26
    a, wa = word('Action', x, base, size, s[2])
    o, wo = word('ou', x + wa + sp, base, size, s[3], 'serif-italic')
    v, wv = word('Vérité', x + wa + sp + wo + sp, base, size, s[2])
    return a + o + v, wa + sp + wo + sp + wv

def svg(w, h, body, pad):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad:.1f} {-pad:.1f} {w + 2*pad:.1f} {h + 2*pad:.1f}" '
            f'width="{w + 2*pad:.0f}" height="{h + 2*pad:.0f}">{body}</svg>')

def layouts(s):
    out = {}
    out['symbole'] = svg(256, 256, symbol(0, 0, 256, s), 16)
    # Horizontal: symbol, then the name centred on it.
    H = 300; size = 150; gap = 70
    line, lw = wordline(0, 0, size, s)
    base = H / 2 + size * 0.34
    out['horizontal'] = svg(H + gap + lw, H, symbol(0, 0, H, s) + f'<g transform="translate({H + gap} {base})">{line}</g>', 28)
    # Stacked: symbol above the name.
    size = 120; line, lw = wordline(0, 0, size, s); W = max(lw, 300); SH = 300
    out['empile'] = svg(W, SH + 40 + size * 1.05,
                        symbol((W - SH) / 2, 0, SH, s) + f'<g transform="translate({(W - lw) / 2} {SH + 40 + size * 0.78})">{line}</g>', 28)
    # Three lines (as in the animation).
    size = 150; parts = []; y = 0
    sym = 300; widths = []
    for t, kind, sz, col in (('Action', 'serif', size, s[2]), ('ou', 'serif-italic', size * 0.6, s[3]), ('Vérité', 'serif', size, s[2])):
        widths.append(text(t, sz, kind)[1])
    W = max(max(widths), sym); y = sym + 60
    for (t, kind, sz, col), wdt in zip((('Action', 'serif', size, s[2]), ('ou', 'serif-italic', size * 0.6, s[3]), ('Vérité', 'serif', size, s[2])), widths):
        y += sz * 0.78
        p, _ = word(t, (W - wdt) / 2, y, sz, col, kind); parts.append(p); y += sz * 0.3
    out['trois-lignes'] = svg(W, y + 10, symbol((W - sym) / 2, 0, sym, s) + ''.join(parts), 28)
    # Signature: horizontal + tagline.
    H = 300; size = 150; gap = 70; line, lw = wordline(0, 0, size, s)
    tag, tw = word(TAGLINE, 0, 0, 40, s[4], 'sans', 800, 0.16)
    tag_scale = min(1, lw / tw)  # the tagline spans the name, never wider
    base = H / 2 + size * 0.1
    body = (symbol(0, 0, H, s) + f'<g transform="translate({H + gap} {base})">{line}</g>'
            f'<g transform="translate({H + gap + (lw - tw * tag_scale) / 2} {base + 82}) scale({tag_scale:.4f})">{tag}</g>')
    out['signature'] = svg(H + gap + lw, H, body, 28)
    # Name only.
    size = 150; line, lw = wordline(0, size * 0.8, size, s)
    out['nom-seul'] = svg(lw, size * 1.05, line, 16)
    return out

if __name__ == '__main__':
    root = os.path.join(os.path.dirname(__file__), '..', '01-logo')
    os.makedirs(root, exist_ok=True)
    n = 0
    for name, s in SCHEMES.items():
        for lay, content in layouts(s).items():
            open(os.path.join(root, f'{lay}-{name}.svg'), 'w').write(content); n += 1
    print(n, 'logo files')
