#!/usr/bin/env python3
"""Pictures for the design proposal: the page in the middle of a game, with a hint, at 375 pixels (standing and lying
board) in light, dark and nerd, and one wide. Writes docs/shots/play-*.png and docs/design.png.
    python3 test/shots.py"""
import base64, functools, http.server, os, sys, threading, time
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(H, '..', 'src')
sys.path.insert(0, os.path.join(SRC, 'kit'))
import check, slykit

c = slykit.config(SRC)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(check.Quiet, directory=os.path.dirname(c['site_dir'])))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/%s/' % (srv.server_address[1], c['slug'])
out = os.path.join(H, '..', 'docs', 'shots')
os.makedirs(out, exist_ok=True)
ch = check.Chrome()
tg = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
s = ch.call('Target.attachToTarget', {'targetId': tg, 'flatten': True})['sessionId']
ch.call('Page.enable', session=s); ch.call('Runtime.enable', session=s)


def js(e):
    r = ch.call('Runtime.evaluate', {'expression': e, 'awaitPromise': True, 'returnByValue': True}, session=s, timeout=60)
    if 'exceptionDetails' in r:
        raise RuntimeError(str(r['exceptionDetails'])[:500])
    return r['result'].get('value')


GAME = '''(async () => {
  const D = SlyMancalaDebug; D.S.speed = 'off'; D.S.lay = '%s'; D.S.lang = '%s';
  document.querySelector('[data-lang-set="%s"]').click();
  D.newGame({ opp: 'cpu', level: 4, human: 0, seeds: 4, moves: [2, 5, 5, 3, 1, 0, 4, 2, 5] });
  for (let i = 0; i < 100 && (D.busy || D.E.owner(D.E.side()) !== 0); i++) await new Promise(r => setTimeout(r, 50));
  await new Promise(r => setTimeout(r, 200));
  const R = document.getElementById('rngHint'); R.value = 3; R.dispatchEvent(new Event('input'));
  document.getElementById('bHint2').click();
  for (let i = 0; i < 80 && !document.querySelector('.pit.hbest'); i++) await new Promise(r => setTimeout(r, 50));
  return [D.hist.last(), D.E.side(), document.getElementById('hintOut').textContent];
})()'''


def shot(name, theme, lay, lang='nl', w=375, h=812, mobile=True, scroll=0, at='.play'):
    ch.call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 2 if mobile else 1, 'mobile': mobile}, session=s)
    ch.call('Page.navigate', {'url': url}, session=s); ch.wait('Page.loadEventFired'); ch.pump(0.5)
    js("localStorage.setItem('bb_theme', JSON.stringify('%s'))" % theme)
    ch.call('Page.reload', session=s); ch.wait('Page.loadEventFired'); ch.pump(0.5)
    print(name, js(GAME % (lay, lang, lang)))
    js('document.querySelectorAll(".toast").forEach(e => e.hidden = true)')
    js('window.scrollTo(0, %s)' % ('0' if at is None else 'document.querySelector("%s").getBoundingClientRect().top + scrollY - %d' % (at, scroll)))
    ch.pump(0.4)
    p = os.path.join(out, name)
    open(p, 'wb').write(base64.b64decode(ch.call('Page.captureScreenshot', {'format': 'png'}, session=s)['data']))
    return p


try:
    shots = [('Licht · staand', shot('play-light-vt.png', 'light', 'vt', scroll=60)),
             ('Donker · staand', shot('play-dark-vt.png', 'dark', 'vt', scroll=60)),
             ('Nerd · staand', shot('play-nerd-vt.png', 'nerd', 'vt', scroll=60)),
             ('Licht · liggend', shot('play-light-hz.png', 'light', 'hz', scroll=60)),
             ('Licht · hint', shot('play-light-hint.png', 'light', 'vt', scroll=330, at='#cardHint')),
             ('Nerd · zoekboom', shot('play-nerd-tree.png', 'nerd', 'vt', scroll=20, at='#tree'))]
    wide = shot('play-dark-wide.png', 'dark', 'auto', w=1280, h=800, mobile=False, at=None)
finally:
    ch.close(); srv.shutdown()

# One sheet: the four phones next to each other, the wide page under them
ph = [Image.open(p).convert('RGB') for _, p in shots]
pw, phh = ph[0].size
pad, top = 40, 90
wd = Image.open(wide).convert('RGB')
W = pad + len(ph) * (pw + pad)
wd = wd.resize((W - 2 * pad, int(wd.size[1] * (W - 2 * pad) / wd.size[0])), Image.LANCZOS)
im = Image.new('RGB', (W, top + phh + top + wd.size[1] + pad), '#E9EBEF')
d = ImageDraw.Draw(im)
f = ImageFont.truetype(os.path.join(SRC, 'kit', 'fonts', 'manrope.woff2'), 40); f.set_variation_by_axes([800])
for i, ((lab, _), p) in enumerate(zip(shots, ph)):
    x = pad + i * (pw + pad)
    d.text((x, 25), lab + ' · 375 px', font=f, fill='#22282F')
    im.paste(p, (x, top))
d.text((pad, top + phh + 25), 'Donker · breed scherm (1280 px)', font=f, fill='#22282F')
im.paste(wd, (pad, top + phh + top))
im = im.resize((im.size[0] // 2, im.size[1] // 2), Image.LANCZOS)
im.save(os.path.join(H, '..', 'docs', 'design.png'), optimize=True)
print('written docs/design.png', im.size)
