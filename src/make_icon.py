#!/usr/bin/env python3
"""SlyMancala icon: writes icon-touch.png and icon-tab.png next to this script (the build inlines both in the page)
and icon-192.png, icon-512.png and icon-maskable-512.png in ../site/mancala/ (named by manifest.webmanifest).

The drawing, on a 12 x 12 grid. --variant picks one of the three proposals; A is the one chosen (18 December 2026):
  A  the board seen from above: two long stores at the ends, two rows of three pits, seeds in orange
  B  one pit with four seeds, and the last seed falling into the store
  C  the board standing up, as on a phone: two stores, a column of pits on each side

    python3 make_icon.py [--variant A|B|C]   write the icons
    python3 make_icon.py --sheet             also write ../docs/icon-sheet.png (all variants), to look at first"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import icon

GRIDS = {
    'A': ['............',
          '............',
          '.aa.......aa',
          '.aa.oo.oo.aa',
          '.aa.oo.oo.aa',
          '.aa.......aa',
          '.aa.......aa',
          '.aa.oo.oo.aa',
          '.aa.oo.oo.aa',
          '.aa.......aa',
          '............',
          '............'],
    'B': ['............',
          '.......o....',
          '............',
          '..aaaa..o...',
          '.a.oo.a.....',
          '.a.oo.a.aaa.',
          '.a....a.a.a.',
          '..aaaa..a.a.',
          '........aoa.',
          '........aoa.',
          '........aaa.',
          '............'],
    'C': ['............',
          '...aaaaaa...',
          '............',
          '...oo..aa...',
          '............',
          '...aa..oo...',
          '............',
          '...oo..aa...',
          '............',
          '...oooooo...',
          '............',
          '............'],
}
COLOURS = {'o': icon.ORANGE, 'a': icon.AMBER}
for g in GRIDS.values():
    for i, r in enumerate(g):
        g[i] = (r + '............')[:12]


def variant():
    a = sys.argv
    return a[a.index('--variant') + 1].upper() if '--variant' in a else 'A'


if __name__ == '__main__':
    v = variant()
    icon.write(H, GRIDS[v], COLOURS)
    if '--sheet' in sys.argv:
        docs = os.path.join(H, '..', 'docs')
        os.makedirs(docs, exist_ok=True)
        parts = []
        for k in GRIDS:
            out = os.path.join(docs, 'icon-%s.png' % k)
            icon.sheet(H, GRIDS[k], COLOURS, out)
            parts.append((k, Image.open(out)))
        w, h = parts[0][1].size
        im = Image.new('RGB', (w * len(parts) + 20 * (len(parts) - 1), h + 50), '#FFFFFF')
        d = ImageDraw.Draw(im)
        f = ImageFont.truetype(os.path.join(H, 'kit', 'fonts', 'spacemono700.woff2'), 26)
        for i, (k, p) in enumerate(parts):
            im.paste(p, (i * (w + 20), 50))
            d.text((i * (w + 20) + 20, 10), k, font=f, fill='#22282F')
            os.remove(os.path.join(docs, 'icon-%s.png' % k))
        im.save(os.path.join(docs, 'icon-sheet.png'), optimize=True)
        print('written docs/icon-sheet.png')
