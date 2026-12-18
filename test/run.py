#!/usr/bin/env python3
"""Checks the engine against the second program (test/rules.py): counts of move sequences from the start and the
outcome of small boards solved to the end. The engine runs in Chrome without a window (there is no other JavaScript
on this computer and none is needed).

    python3 test/run.py            the quick check
    python3 test/run.py --deep     more depth and larger boards"""
import json, os, subprocess, sys, tempfile, time
H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
import rules

DEEP = '--deep' in sys.argv
PERFT = [(6, 4, 7, False), (6, 4, 7, True), (6, 3, 7, False), (6, 6, 6, False), (4, 4, 9, False), (3, 2, 12, True)]
if DEEP:
    PERFT += [(6, 4, 9, False), (6, 5, 8, True)]          # larger boards solved to the end take hours in Python: not here
SOLVE = [(p, s, e) for p in (1, 2, 3) for s in (1, 2, 3, 4, 5, 6) for e in (False, True)] + [(4, s, e) for s in (1, 2, 3) for e in (False, True)]


def chrome(js, timeout=900):
    """Runs a script next to the engine in a page and gives what it wrote to the page."""
    eng = open(os.path.join(H, '..', 'src', 'engine.js'), encoding='utf-8').read()
    with tempfile.TemporaryDirectory() as d:
        page = os.path.join(d, 't.html')
        open(page, 'w', encoding='utf-8').write('<!doctype html><meta charset="utf-8"><pre id="o"></pre><script>' + eng + '\n' + js + '</script>')
        exe = next(x for x in ('google-chrome', 'chromium', 'chromium-browser') if subprocess.run(['which', x], capture_output=True).returncode == 0)
        out = subprocess.run([exe, '--headless=new', '--no-sandbox', '--disable-gpu', '--user-data-dir=' + os.path.join(d, 'p'), '--dump-dom', 'file://' + page],
                             capture_output=True, text=True, timeout=timeout).stdout
    a = out.index('<pre id="o">') + 12
    return out[a:out.index('</pre>', a)]


def main():
    bad = 0
    js = ('const E=SlyMancalaEngine(),R={perft:[],solve:[]};'
          'for(const [p,s,d,e] of ' + json.dumps(PERFT) + '){E.setup({pits:p,seeds:s,empty:e});const r=E.perft(d);R.perft.push([r.leaves,r.ended]);}'
          'for(const [p,s,e] of ' + json.dumps(SOLVE) + '){E.setup({pits:p,seeds:s,empty:e});const r=E.solve();const f={};for(const l of r.lines)f[l.move]=l.margin;R.solve.push([r.margin,f,r.nodes]);}'
          'E.setup({seeds:4});R.pub=[E.think({depth:11}).lines.map(l=>l.move+1)];E.set([2]);R.pub.push(E.think({depth:11}).lines.map(l=>l.move+1));'
          'document.getElementById("o").textContent=JSON.stringify(R);')
    t0 = time.time()
    R = json.loads(chrome(js))
    print('engine in Chrome: %.1f s' % (time.time() - t0))
    for (p, s, d, e), got in zip(PERFT, R['perft']):
        want = list(rules.perft(p, s, d, e))
        ok = want == got
        bad += not ok
        print('%s  sequences Kalah(%d,%d)%s depth %d: %d positions, %d games ended%s' % ('ok ' if ok else 'BAD', p, s, ' empty capture' if e else '', d, got[0], got[1], '' if ok else '  second program: %s' % want))
    for (p, s, e), got in zip(SOLVE, R['solve']):
        m, first, size = rules.solve(p, s, e)
        ok = m == got[0] and {str(k): v for k, v in first.items()} == got[1]
        bad += not ok
        res = 'draw' if m == 0 else ('first player wins by %d' % m if m > 0 else 'second player wins by %d' % -m)
        print('%s  solved Kalah(%d,%d)%s: %s%s' % ('ok ' if ok else 'BAD', p, s, ' empty capture' if e else '', res, '' if ok else '  engine: %s  second program: %s %s' % (got[:2], m, first)))
    # The published solution of Kalah(6,4) (Wikipedia, "Kalah", table by Mark Rawlings): first moves from best to worst
    # 3 (then 6: win by 8), 6 (win by 4), 4 (loss by 2), 5 (loss by 8), 2 (loss by 10), 1 (loss by 14); after 3 the
    # second sowing 6 (win by 8), 5 (4), 4 (2), 2 (draw), 1 (loss by 6). The engine at depth 11 should order them alike.
    for got, want, what in zip(R['pub'], ([3, 6, 4, 5, 2, 1], [6, 5, 4, 2, 1]), ('first move', 'second sowing after pit 3')):
        ok = got == want
        bad += not ok
        print('%s  Kalah(6,4) %s, best to worst: %s, as the published solution%s' % ('ok ' if ok else 'BAD', what, ' '.join(map(str, got)), '' if ok else ' (%s)' % ' '.join(map(str, want))))
    print('all good' if not bad else '%d differences' % bad)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
