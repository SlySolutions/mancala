#!/usr/bin/env python3
"""A second, independent program for the rules of Kalah, written apart from src/engine.js and in another way: the
board is two lists and two scores, seen from the player to move, and a sowing walks a ring of positions.
Used by test/run.py to compare counts of move sequences and the outcome of small boards with the engine."""
import sys
from functools import lru_cache

sys.setrecursionlimit(100000)


def start(pits, seeds):
    return (tuple([seeds] * pits), tuple([seeds] * pits), 0, 0)      # my row, your row, my store, your store


def moves(pos):
    return [i for i, c in enumerate(pos[0]) if c]


def sow(pos, m, empty):
    """Gives (new position seen from whoever moves next, same player again, game over)."""
    mine, yours, sm, sy = list(pos[0]), list(pos[1]), pos[2], pos[3]
    p = len(mine)
    ring = [('m', i) for i in range(p)] + [('s', 0)] + [('y', i) for i in range(p)]      # my pits, my store, your pits
    k, mine[m] = mine[m], 0
    at = m
    while k:
        at = (at + 1) % len(ring)
        where, i = ring[at]
        if where == 'm':
            mine[i] += 1
        elif where == 'y':
            yours[i] += 1
        else:
            sm += 1
        k -= 1
    where, i = ring[at]
    again = where == 's'
    if where == 'm' and mine[i] == 1:
        j = p - 1 - i                                   # the pit across
        if yours[j] or empty:
            sm += yours[j] + 1
            yours[j] = 0
            mine[i] = 0
    if sum(mine) == 0 or sum(yours) == 0:
        sm += sum(mine)
        sy += sum(yours)
        return ((tuple([0] * p), tuple([0] * p), sm, sy), True, True)
    if again:
        return ((tuple(mine), tuple(yours), sm, sy), True, False)
    return ((tuple(yours), tuple(mine), sy, sm), False, False)


def perft(pits, seeds, depth, empty=False):
    ended = 0

    def go(pos, k):
        nonlocal ended
        if k == 0:
            return 1
        c = 0
        for m in moves(pos):
            nxt, again, over = sow(pos, m, empty)
            if over:
                ended += 1
            else:
                c += go(nxt, k - 1)
        return c
    return go(start(pits, seeds), depth), ended


def solve(pits, seeds, empty=False):
    """The margin for the player who begins, with best play from both, and the margin of every first move."""
    @lru_cache(maxsize=None)
    def val(mine, yours):                               # the best the mover can still add to (own store - other store)
        best = None
        for m in [i for i, c in enumerate(mine) if c]:
            nxt, again, over = sow((mine, yours, 0, 0), m, empty)
            if over:
                v = nxt[2] - nxt[3]
            elif again:
                v = nxt[2] - nxt[3] + val(nxt[0], nxt[1])
            else:
                v = nxt[3] - nxt[2] - val(nxt[0], nxt[1])
            if best is None or v > best:
                best = v
        return best
    pos = start(pits, seeds)
    first = {}
    for m in moves(pos):
        nxt, again, over = sow(pos, m, empty)
        first[m] = nxt[2] - nxt[3] if over else nxt[2] - nxt[3] + val(nxt[0], nxt[1]) if again else nxt[3] - nxt[2] - val(nxt[0], nxt[1])
    return max(first.values()), first, val.cache_info().currsize


if __name__ == '__main__':
    print(perft(6, 4, 6), solve(3, 3))
