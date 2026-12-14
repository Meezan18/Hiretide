"""Generate Hiretide brand assets: mark, app icon, wordmark lockups, favicon, PNGs.
The wordmark is converted to outlines (paths) so it looks identical everywhere,
even where the font isn't installed."""
import math, io, json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb
import cairosvg
import os

# Paths are relative to this file, so it works on any computer.
# Run from the project root:  python brand-src/make_brand.py
# Needs:  pip install fonttools brotli uharfbuzz cairosvg   (and `npm install` in client/)
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

FONT = os.path.join(ROOT, 'client/node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')
OUT = os.path.join(ROOT, 'client/public/brand')
SRC = os.path.join(ROOT, 'client/src/components')

INK = '#161A33'; ROUTE = '#3D4BD9'; ROUTE_LIGHT = '#7C88FF'; MARIGOLD = '#F0A202'; MARIGOLD_DARK = '#F5B42A'; PAPER = '#F4F6FA'

# ---------- the mark: an "O" drawn as a route, arriving at a marigold stop ----------
def arc_path(cx, cy, r, a0, a1):
    p = lambda a: (cx + r*math.cos(math.radians(a)), cy + r*math.sin(math.radians(a)))
    x0, y0 = p(a0); x1, y1 = p(a1)
    large = 1 if (a1 - a0) % 360 > 180 else 0
    return f'M{x0:.2f} {y0:.2f}A{r} {r} 0 {large} 1 {x1:.2f} {y1:.2f}'

# The Hiretide mark: two waves (the tide). The top wave rises to a
# marigold sun on the horizon: the offer you're heading towards.
WAVES = [
    # (path, stroke width, opacity)
    ("M9 40 C14 32 19 32 23.5 38 C28 44 33 44 37 37 C40.5 31 42.5 25 46 22", 7.0, 1.0),
    ("M9 53 C14 47 19 47 23.5 51 C28 55 33 55 37 50 C40 46 44 44 54 44", 5.0, 0.45),
]
DX, DY, DOT_R = 51.5, 16.5, 6.4

def mark_group(wave, sun):
    out = ''
    for d, w, o in WAVES:
        op = '' if o == 1 else f' stroke-opacity="{o}"'
        out += (f'<path d="{d}" fill="none" stroke="{wave}" stroke-width="{w}"{op} '
                f'stroke-linecap="round" stroke-linejoin="round"/>')
    return out + f'<circle cx="{DX}" cy="{DY}" r="{DOT_R}" fill="{sun}"/>'

def svg(w, h, body, title='Hiretide'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n'

# ---------- wordmark outlines ----------
f = TTFont(FONT)
instantiateVariableFont(f, {'wght': 720}, inplace=True)
buf = io.BytesIO(); f.flavor = None; f.save(buf); data = buf.getvalue()
hbface = hb.Face(data); hbfont = hb.Font(hbface)
text = 'Hiretide'
b = hb.Buffer(); b.add_str(text); b.guess_segment_properties()
hb.shape(hbfont, b, {'kern': True, 'liga': False})
glyphset = f.getGlyphSet(); order = f.getGlyphOrder()
TRACK = -18  # font units (em = 1000): slightly tight, like the headings
pen = SVGPathPen(glyphset)
x = 0
for info, pos in zip(b.glyph_infos, b.glyph_positions):
    name = order[info.codepoint]
    tp = TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, 0))  # flip y for SVG
    glyphset[name].draw(tp)
    x += pos.x_advance + TRACK
word_w = x - TRACK
word_d = pen.getCommands()
CAP = f['OS/2'].sCapHeight  # 660
DESC = 30  # small allowance below baseline (no descenders in the word)

# Lockup: mark height ~ 1.55 x cap height, vertically centred on the caps
# Crop to the visible artwork (x 9..55.6, y 9..55) so the symbol and the
# letters line up optically; the octagon is ~1.42x the capital height.
CROP_X, CROP_Y, CROP = 5.0, 9.5, 53.0
MARK_H = CAP * 1.55
scale_mark = MARK_H / CROP
GAP = CAP * 0.32
LOCK_W = MARK_H + GAP + word_w
LOCK_H = MARK_H
base_y = (LOCK_H + CAP) / 2  # baseline so caps are centred on the mark

def lockup(ring, dot, text_fill):
    body = (f'<g transform="scale({scale_mark:.4f}) translate({-CROP_X} {-CROP_Y})">{mark_group(ring, dot)}</g>'
            f'<path transform="translate({MARK_H + GAP:.1f} {base_y:.1f})" d="{word_d}" fill="{text_fill}"/>')
    return svg(round(LOCK_W), round(LOCK_H), body)

files = {
    'hiretide-mark.svg': svg(64, 64, mark_group(ROUTE, MARIGOLD)),
    'hiretide-mark-on-dark.svg': svg(64, 64, mark_group(ROUTE_LIGHT, MARIGOLD_DARK)),
    'hiretide-app-icon.svg': svg(64, 64, f'<rect width="64" height="64" rx="15" fill="{INK}"/>{mark_group(ROUTE_LIGHT, MARIGOLD_DARK)}'),
    'hiretide-logo.svg': lockup(ROUTE, MARIGOLD, INK),
    'hiretide-logo-on-dark.svg': lockup(ROUTE_LIGHT, MARIGOLD_DARK, '#F4F5FC'),
    'hiretide-logo-mono.svg': lockup(INK, INK, INK),
    'hiretide-wordmark.svg': svg(round(word_w), CAP + DESC, f'<path transform="translate(0 {CAP})" d="{word_d}" fill="{INK}"/>'),
}
for name, content in files.items():
    open(f'{OUT}/{name}', 'w').write(content)

# favicon at the site root too
open(os.path.join(ROOT, 'client/public/favicon.svg'), 'w').write(files['hiretide-app-icon.svg'])

# PNG exports
for size, name in [(512, 'icon-512.png'), (192, 'icon-192.png'), (180, 'apple-touch-icon.png'), (32, 'favicon-32.png')]:
    cairosvg.svg2png(bytestring=files['hiretide-app-icon.svg'].encode(), write_to=f'{OUT}/{name}', output_width=size, output_height=size)
cairosvg.svg2png(bytestring=files['hiretide-logo.svg'].encode(), write_to=f'{OUT}/hiretide-logo.png', output_width=1200)
cairosvg.svg2png(bytestring=files['hiretide-logo-on-dark.svg'].encode(), write_to=f'{OUT}/hiretide-logo-on-dark.png', output_width=1200)

# Path data for the React Logo component (so the app uses the exact same artwork)
js = f"""// brandArt.js - GENERATED by brand-src/make_brand.py. Don't edit by hand:
// change the script and run it again, so the logo files and the app stay identical.
export const MARK = {json.dumps({'waves': [{'d': d, 'width': w, 'opacity': o} for d, w, o in WAVES], 'dot': {'cx': DX, 'cy': DY, 'r': DOT_R}, 'crop': [CROP_X, CROP_Y, CROP]})};
export const WORDMARK = {json.dumps({'d': word_d, 'width': round(word_w), 'cap': CAP})};
export const LOCKUP = {json.dumps({'width': round(LOCK_W), 'height': round(LOCK_H), 'markScale': round(scale_mark, 4), 'crop': [CROP_X, CROP_Y], 'textX': round(MARK_H + GAP, 1), 'baseline': round(base_y, 1)})};
"""
open(f'{SRC}/brandArt.js', 'w').write(js)
print('lockup', round(LOCK_W), 'x', round(LOCK_H), '| wordmark path chars', len(word_d))
