#!/usr/bin/env python3
"""The long test of SlyMancala, apart from src/kit/check.py (which gives a game's own check one minute):
  1. many games played to the end through the page itself, with random moves, every rule switch and seed count, and
     after every sowing: no seed lost, the board in the page equal to the second program (test/rules.py) that replays
     the same moves, and the game back from its share link;
  2. the levels against each other (engine only): every level should beat the one below it most of the time.

    python3 test/games.py              60 games, and 16 games per pair of levels
    python3 test/games.py 300 20       more"""
import base64, functools, http.server, json, os, sys, threading
H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(H, '..', 'src')
sys.path.insert(0, os.path.join(SRC, 'kit')); sys.path.insert(0, H)
import check, slykit, rules

GAMES = int(sys.argv[1]) if len(sys.argv) > 1 else 60
MATCH = int(sys.argv[2]) if len(sys.argv) > 2 else 16

c = slykit.config(SRC)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(check.Quiet, directory=os.path.dirname(c['site_dir'])))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/%s/' % (srv.server_address[1], c['slug'])
ch = check.Chrome()
tg = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
s = ch.call('Target.attachToTarget', {'targetId': tg, 'flatten': True})['sessionId']
ch.call('Page.enable', session=s); ch.call('Runtime.enable', session=s)


def js(e, timeout=1800):
    r = ch.call('Runtime.evaluate', {'expression': e, 'awaitPromise': True, 'returnByValue': True}, session=s, timeout=timeout)
    if 'exceptionDetails' in r:
        raise RuntimeError(str(r['exceptionDetails'])[:600])
    return r['result'].get('value')


PLAY = '''(async () => {
  const D = SlyMancalaDebug, $ = q => document.querySelector(q), sleep = ms => new Promise(r => setTimeout(r, ms));
  D.S.speed = 'off'; D.S.coach = false; $('#segOpp button[data-v="human"]').click();
  const out = [];
  for (let g = 0; g < %d; g++) {
    D.S.seeds = 3 + g %% 4; D.S.empty = g %% 3 === 1; D.S.pie = g %% 5 === 2;
    $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
    const boards = [];
    for (let k = 0; k < 500 && !D.G.over; k++) {
      const L = D.E.legal(), m = L.indexOf(6) >= 0 && Math.random() < 0.5 ? 6 : L[Math.random() * L.length | 0];
      if (m === 6) $('#bSwap').click(); else document.querySelector('.pit[data-c="' + (D.E.side() * 7 + m) + '"]').click();
      for (let i = 0; i < 100 && D.busy; i++) await sleep(5);
      const b = []; for (let c = 0; c < 14; c++) b.push(D.E.at(c)); boards.push(b);
    }
    const link = D.shareUrl(), moves = D.hist.items.slice(1).map(x => x.m), over = D.G.over;
    location.hash = link.split('#')[1]; await sleep(60);
    const back = D.hist.items.slice(1).map(x => x.m).join(',') === moves.join(',') && D.G.over && D.G.over.a === over.a;
    out.push({ seeds: D.G.seeds, empty: D.G.empty, pie: D.G.pie, moves, boards, over, back });
  }
  return out;
})()'''

MATCHES = '''(() => {
  /* the levels of the page, with a fixed depth instead of a time for the two strongest, so the test does not depend on
     the speed of this computer */
  const LV = SlyMancalaDebug.LEVEL.map((x, i) => x && Object.assign({}, x, { time: 0 }, i === 6 ? { depth: 12 } : {}));
  const X = SlyMancalaEngine(), res = [];
  for (let lo = 1; lo <= 5; lo++) {
    const hi = lo + 1; let w = 0, d = 0, l = 0;
    let open = [];
    for (let g = 0; g < %d; g++) {
      /* a random opening of three sowings, played twice: once with each level on each side */
      const hs = g %% 2;
      if (!hs) { X.setup({ seeds: 4 }); open = []; for (let k = 0; k < 3 && !X.over(); k++) { const L = X.legal(), m = L[Math.random() * L.length | 0]; open.push(m); X.play(m); } }
      X.setup({ seeds: 4 }); X.set(open);
      let n = 0;
      while (!X.over() && n++ < 400) { const r = X.think(X.side() === hs ? LV[hi] : LV[lo]); X.play(r.move); }
      const a = X.at(6), b = X.at(13), me = hs ? b : a, you = hs ? a : b;
      if (me > you) w++; else if (me === you) d++; else l++;
    }
    res.push([lo, hi, w, d, l]);
  }
  return res;
})()'''


def replay(game):
    """The boards after every sowing, by the second program, in the cells of the engine (South 0-5, store 6, North 7-12, store 13)."""
    p = 6
    pos, side, swapped, out, first, pie_ok = rules.start(p, game['seeds']), 0, False, [], True, False
    for m in game['moves']:
        if m == p:                                       # the swap: the board stays, the other player now moves North... row 1
            pie_ok = False
            out.append(out[-1])
            continue
        nxt, again, over = rules.sow(pos, m, game['empty'])
        if over:
            mine, yours, sm, sy = nxt
            cells = [0] * 14
            cells[6 if side == 0 else 13] = sm
            cells[13 if side == 0 else 6] = sy
            out.append(cells)
            break
        if again:
            mine, yours, sm, sy = nxt
        else:
            yours, mine, sy, sm = nxt
        cells = (list(mine) + [sm] + list(yours) + [sy]) if side == 0 else (list(yours) + [sy] + list(mine) + [sm])
        out.append(cells)
        if not again:
            side = 1 - side
        pos = nxt
    return out


try:
    ch.call('Page.navigate', {'url': url}, session=s); ch.wait('Page.loadEventFired'); ch.pump(0.6)
    games = js(PLAY % GAMES)
    bad = 0
    for i, g in enumerate(games):
        want = replay(g)
        ok = g['boards'] == want and g['back'] and sum(g['boards'][-1]) == 12 * g['seeds'] and g['over'] and g['over']['a'] + g['over']['b'] == 12 * g['seeds']
        if not ok:
            bad += 1
            print('BAD game %d (%d seeds%s%s): %s' % (i, g['seeds'], ', empty capture' if g['empty'] else '', ', swap rule' if g['pie'] else '', ','.join(map(str, g['moves']))))
    n = sum(len(g['moves']) for g in games)
    print('%s  %d games through the page, %d sowings, %d swaps: every board equal to the second program, every game back from its link'
          % ('ok ' if not bad else 'BAD', len(games), n, sum(g['moves'].count(6) for g in games)))
    for lo, hi, w, d, l in js(MATCHES % MATCH):
        print('%s  level %d against level %d, from random openings: %d won, %d drawn, %d lost' % ('ok ' if w >= l else 'BAD', hi, lo, w, d, l))
        bad += w < l
    print('all good' if not bad else '%d problems' % bad)
finally:
    ch.close(); srv.shutdown()
sys.exit(1 if bad else 0)
