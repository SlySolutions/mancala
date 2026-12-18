/* SlyMancala's own check, run in the page by kit/check.py. Ends in 'ok'; an error is the reason it failed. */
const D = SlyMancalaDebug, $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const need = (ok, why) => { if (!ok) throw new Error(why); };
const until = async (fn, why, n) => { for (let i = 0; i < (n || 200); i++) { if (fn()) return; await sleep(50); } throw new Error('waited in vain: ' + why); };
const pit = c => document.querySelector('.pit[data-c="' + c + '"]');
D.S.speed = 'off'; D.S.coach = false;

/* Against the computer at level 3: pit 3 (four seeds) ends in the store, so it is your turn again */
$('#segOpp button[data-v="cpu"]').click(); $('#segFirst button[data-v="me"]').click();
document.querySelector('.lv[data-lv="3"]').click(); $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
need(D.hist.last() === 0 && D.E.legal().length === 6, 'new game');
pit(2).click();
await until(() => !D.busy, 'the sowing');
need(D.E.at(6) === 1 && D.E.side() === 0 && D.hist.last() === 1, 'pit 3 gives another turn');
need(/Nog een beurt|Another turn/.test($('#statusText').textContent), 'the status says another turn');

/* A hint at the fullest step marks one pit and says why */
$('#rngHint').value = 3; $('#rngHint').dispatchEvent(new Event('input'));
$('#bHint2').click();
await until(() => document.querySelectorAll('.pit.hbest').length === 1, 'the hint');
need(/kuiltje|pit/.test($('#hintOut').textContent), 'the hint names a pit');
$('#bHint2').click(); await sleep(100);
need(D.hints.used === 1, 'a hint for one position is counted once');

/* Your next sowing passes the turn; the computer answers from a Worker */
pit(5).click();
await until(() => D.E.side() === 0 && !D.busy && D.hist.last() >= 3, 'the answer of the computer');
need($('#term').textContent.indexOf('· worker') > 0, 'the engine did not run in a Worker');
$('#bUndo').click(); need(D.hist.cur === 1 && !$('#bRedo').disabled, 'take back skips the computer');
$('#bRedo').click(); need(D.hist.cur === D.hist.last(), 'forward');

/* The share link brings the game back */
const url = D.shareUrl(), sh = url.split('#')[1];
need(/^m=36\d*&o=c3a&v=4$/.test(sh), 'share link: ' + sh);

/* The swap rule: after the first turn the second player may switch sides, then the board turns */
location.hash = '#m=1&o=h&v=4p';
await until(() => D.G.opp === 'human' && D.G.pie && D.hist.last() === 1 && location.hash === '', 'the game from the link');
need(D.E.legal().indexOf(6) >= 0 && !$('#bSwap').hidden, 'swap offered after the first turn');
$('#bSwap').click(); await until(() => !D.busy, 'the swap');
need(D.E.owner(0) === 1 && D.E.side() === 1 && D.E.legal().indexOf(6) < 0, 'after the swap the first player moves the other row');

/* Four games for two, played to the end through the page with random moves (test/games.py plays many more) */
$('#segOpp button[data-v="human"]').click();
for (let g = 0; g < 4; g++) {
  D.S.seeds = 3 + g; D.S.empty = g % 2 === 0; D.S.pie = g === 1;
  $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
  for (let k = 0; k < 400 && !D.G.over; k++) {
    const L = D.E.legal(), m = L[Math.random() * L.length | 0];
    if (m === 6) $('#bSwap').click(); else pit(D.E.side() * 7 + m).click();
    await until(() => !D.busy, 'sowing');
    let sum = 0; for (let c = 0; c < 14; c++) sum += D.E.at(c);
    need(sum === 12 * D.G.seeds, 'seeds lost: ' + D.shareUrl());
  }
  need(D.G.over && D.G.over.a + D.G.over.b === 12 * D.G.seeds && $('#status').classList.contains('end'), 'the end of game ' + g);
}

/* The rules counted again in the page: the same numbers as the second program (test/rules.py) */
$('#segOpp button[data-v="human"]').click(); D.S.seeds = 4; D.S.empty = false; D.S.pie = false; $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
const pf = D.perft();
need(/^perft 7: 114430 \(0 ended\)/.test(pf[6]), 'perft: ' + pf[6]);

/* The coach: the worst move of the start position, then take it back */
D.S.coach = true; $('#segOpp button[data-v="cpu"]').click(); $('#segFirst button[data-v="me"]').click();
document.querySelector('.lv[data-lv="1"]').click(); $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
await until(() => D.pre && D.pre.lines && D.pre.cur === 0, 'the engine looks at your moves');
const worst = D.pre.lines[D.pre.lines.length - 1].move;
pit(worst).click();
await until(() => document.querySelector('.coach'), 'the coach');
need(/kuiltje|pit/.test(document.querySelector('.coach').textContent), 'the coach names a better pit');
document.querySelector('.coach .btn.primary').click();
need(D.hist.last() === 0 && !document.querySelector('.coach'), 'take back from the coach');

/* A whole game against level 1 with three seeds, then the analysis */
D.S.coach = false; D.S.seeds = 3; $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
for (let k = 0; k < 200 && !D.G.over; k++) {
  await until(() => D.G.over || (!D.busy && D.E.owner(D.E.side()) === D.G.human), 'your turn', 400);
  if (D.G.over) break;
  const L = D.E.legal().filter(x => x < 6); pit(D.E.side() * 7 + L[0]).click();
}
need(D.G.over && !$('#bAnalyse').hidden, 'the game against the computer ended');
$('#bAnalyse').click();
await until(() => /procent|percent/.test($('#anOut').textContent), 'the analysis', 600);

/* The computer against itself */
$('#segOpp button[data-v="demo"]').click(); $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
await until(() => D.hist.last() >= 3, 'the computer plays itself', 400);
$('#segOpp button[data-v="cpu"]').click(); D.S.seeds = 4;

$('#segOpp button[data-v="cpu"]').click(); $('#bStart').click(); if (D.hist.last()) $('#bStart').click();
return 'ok';
