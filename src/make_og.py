#!/usr/bin/env python3
"""SlyMancala share image (1200 x 630) for link previews: writes ../site/mancala/og-image.png.
The text, the name and the address come from the kit (kit/og.py) and game.json; this script draws the board: two
rows of six pits and two stores, the last seed of a sowing just landing in the store."""
import os, random, sys
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(H, 'kit'))
import og

card = og.Card(H)
card.text('MANCALA · KALAH · PRIVATE', 'Sow, count and capture', ['No account · no cookies', 'Nothing leaves your browser'], room=560)
d, S = card.d, card.S
SEEDS = [og.ORANGE, '#7FA8FF', '#5BD08A', '#E7E9EC']
rnd = random.Random(7)
top = [4, 4, 5, 5, 0, 6]          # North, seen from South, left to right
bot = [0, 5, 0, 1, 6, 0]          # South
stores = (3, 9)                   # North (left), South (right)
x0, y0, w, h = 668, 150, 500, 330
d.rounded_rectangle([x0 * S, y0 * S, (x0 + w) * S, (y0 + h) * S], radius=40 * S, fill='#2B2520', outline='#4A3F33', width=3 * S)
cw = (w - 30) / 8.4
num = og.font('spacemono700.woff2', 19 * S)


def seeds(cx, cy, n, rx, ry):
    for k in range(n):
        a, r = rnd.random() * 6.283, rnd.random() ** 0.5
        import math
        x, y = cx + math.cos(a) * r * rx, cy + math.sin(a) * r * ry
        c = SEEDS[k % 4]
        d.ellipse([(x - 7) * S, (y - 7) * S, (x + 7) * S, (y + 7) * S], fill=c)


for i in range(6):
    cx = x0 + 15 + cw * 1.2 + cw * (i + 0.5)
    for row, (cy, n) in enumerate(((y0 + 95, top[i]), (y0 + h - 95, bot[i]))):
        d.ellipse([(cx - cw / 2 + 3) * S, (cy - 58) * S, (cx + cw / 2 - 3) * S, (cy + 58) * S], fill='#1B1714')
        seeds(cx, cy + 8 * (1 if row else -1), n, cw / 2 - 16, 26)
        ty = cy - 52 if row == 0 else cy + 30
        t = str(n)
        d.text((cx * S - d.textlength(t, font=num) / 2, ty * S), t, font=num, fill='#A6AEB8')
for k, (sx, n) in enumerate(((x0 + 15, stores[0]), (x0 + w - 15 - cw * 1.2, stores[1]))):
    d.rounded_rectangle([(sx + 3) * S, (y0 + 24) * S, (sx + cw * 1.2 - 3) * S, (y0 + h - 24) * S], radius=26 * S, fill='#1B1714',
                        outline=og.ORANGE if k else None, width=3 * S)
    seeds(sx + cw * 0.6, y0 + h / 2, n, cw * 0.6 - 16, 100)
    t = str(n)
    big = og.font('spacemono700.woff2', 26 * S)
    d.text(((sx + cw * 0.6) * S - d.textlength(t, font=big) / 2, (y0 + h - 70) * S), t, font=big, fill=og.INK)
card.save()
