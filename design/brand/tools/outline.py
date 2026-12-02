"""Text → SVG outlines from the app's fonts (no live text in brand files)."""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib import instancer

NM = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'node_modules')
FONTS = {
    'serif': f'{NM}/@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2',
    'serif-italic': f'{NM}/@fontsource/dm-serif-display/files/dm-serif-display-latin-400-italic.woff2',
    'sans': f'{NM}/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2',
}
_cache = {}

def font(name, weight=None):
    key = (name, weight)
    if key not in _cache:
        f = TTFont(FONTS[name])
        if weight and 'fvar' in f:
            f = instancer.instantiateVariableFont(f, {'wght': weight})
        _cache[key] = f
    return _cache[key]

def text(s, size, name='serif', weight=None, tracking=0.0):
    """Returns (path_d, width, ascent, descent) at `size` px, baseline at y=0."""
    f = font(name, weight)
    upm = f['head'].unitsPerEm; scale = size / upm
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); hmtx = f['hmtx']
    x = 0.0; parts = []
    for ch in s:
        g = cmap.get(ord(ch))
        if g is None: continue
        pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (scale, 0, 0, -scale, x, 0)))
        parts.append(pen.getCommands())
        x += hmtx[g][0] * scale + tracking * size
    if tracking: x -= tracking * size
    hhea = f['hhea']
    return ' '.join(parts), x, hhea.ascent * scale, -hhea.descent * scale
