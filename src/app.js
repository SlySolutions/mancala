/* SlyMancala user interface: Kalah (kalaha) against the computer. A Sly Solutions project (https://slysolutions.nl).
   No network requests, ever. This file holds what belongs to this game: its texts, its board, the sowing seed by seed,
   the hints that say why, the coach and the analysis after the game.
   Language, storage, theme, message, share link, sound, Worker, hints and take-back come from the kit (SlyKit). */
(function () {
'use strict';
const K = SlyKit, $ = K.$, $$ = K.$$;
const E = SlyMancalaEngine();
const P = 6;                                           // pits per side

/* ---------- Texts ---------- */
const T = {
nl: {
  title: 'SlyMancala: kalaha tegen de computer, zonder dat er iets je browser verlaat',
  eyebrow: 'Mancala · kalaha · privé · in je browser', h1: 'Zaaien, tellen en slaan tegen de computer',
  intro: 'Mancala in de vorm die in Nederland kalaha heet. Zes niveaus, hints die uitleggen waarom een zet goed is, een coach die je waarschuwt bij een blunder, en een analyse na afloop. Alles rekent in je eigen browser: geen account, geen cookies, niets wordt verstuurd.',
  boardLbl: 'Mancalabord', myPit: 'Jouw kuiltje {k}: {n} stenen', oppPit: 'Kuiltje {k} van de tegenstander: {n} stenen', myStore: 'Jouw grote kuil: {n} stenen', oppStore: 'Grote kuil van de tegenstander: {n} stenen',
  undo: 'Terug', redo: 'Vooruit', hintBtn: 'Hint', again: 'Opnieuw',
  newTitle: 'Nieuw spel', first: 'Wie begint', firstMe: 'Jij', firstCpu: 'Computer',
  opp: 'Tegenstander', oppCpu: 'Computer', oppHuman: '2 spelers', oppDemo: 'Kijken',
  lv: [null, 'Zaaier', 'Teller', 'Rover', 'Planner', 'Meester', 'Orakel'],
  lvDesc: [null, 'Zaait bijna zomaar wat. Goed om de regels te leren.', 'Pakt een extra beurt of een slag als die voor het oprapen ligt, maar kijkt niet verder.', 'Rekent een paar zetten vooruit en laat af en toe iets liggen.', 'Rekent ver vooruit en maakt nog maar zelden een fout.', 'Speelt sterk: elke steen telt.', 'Rekent zo diep als het kan en speelt het eindspel foutloos. Wie begint kan in theorie winnen; in de praktijk is dit heel lastig.'],
  seedsLbl: 'Stenen per kuiltje', oEmpty: 'Ook slaan als het kuiltje ertegenover leeg is', oPie: 'Wisselregel: na de eerste beurt mag de ander van kant wisselen',
  varNote: 'Wie begint heeft een groot voordeel. De wisselregel maakt het eerlijk: begin je, speel dan een zet die niet té goed is.',
  newGame: 'Start nieuw spel', newSure: 'Zeker? Dit spel stopt', sure: 'Zeker?',
  hintTitle: 'Hint', hintHow: 'Hoeveel wil je prijsgeven?', hd1: 'Kansen', hd2: 'Het idee', hd3: 'Het kuiltje',
  hintGo: 'Geef hint', hintHide: 'Verberg', hintBusy: 'Even rekenen', hintNone: 'Geen hint mogelijk in deze stand.', hintUsed: '{n} gebruikt',
  hintIdle: 'Schuif naar rechts voor meer. De hint blijft staan tot je zet.',
  hAgain: 'Er is een zet die je een extra beurt geeft.', hCapNow: 'Je kunt stenen slaan.', hDanger: 'Let op: de tegenstander dreigt {n} stenen te slaan.', hQuiet: 'Geen directe slag of extra beurt: denk aan wat de ander daarna kan.',
  hWin: 'Met goed spel win je dit.', hDraw: 'Met goed spel wordt dit gelijk.', hLose: 'Je staat achter; de beste zet beperkt de schade.',
  why: { again: 'deze zet eindigt in je grote kuil: je krijgt een extra beurt', cap: 'deze zet slaat {n} stenen', save: 'deze zet haalt {n} stenen weg uit gevaar', end: 'deze zet beëindigt het spel terwijl je voorstaat', swap: 'wisselen: de stand van de ander is beter dan die van jou', calm: 'deze zet houdt je stenen veilig en geeft de ander weinig kansen', after: 'daarna kun je nog een keer' },
  hIdea: 'Het idee: {w}.', hPit: 'Speel kuiltje {k}.', hSwap: 'Wissel van kant.', hVal: 'Verwachting met goed spel: {v}.',
  vWin: 'je wint, ongeveer {n} stenen voor', vLose: 'je verliest, ongeveer {n} stenen achter', vDraw: 'gelijk', vAbout: 'ongeveer {n} stenen voor', vAboutB: 'ongeveer {n} stenen achter', vEven: 'ongeveer gelijk',
  coachWarn: 'Deze zet kost je ongeveer {n} stenen.', coachLose: 'Deze zet geeft de winst weg.', coachBetter: 'Beter was kuiltje {k}: {w}.', coachBack: 'Neem terug', coachGo: 'Speel door',
  rulesTitle: 'Zo speel je', rules: [
    'Het bord heeft twee rijen van zes kuiltjes en twee grote kuilen. Jouw rij is de rij aan jouw kant, jouw grote kuil ligt {where}.',
    'In elk kuiltje liggen bij het begin {s} stenen.',
    'Kies een kuiltje aan jouw kant. Je pakt alle stenen en zaait ze tegen de klok in, één per kuil. Je eigen grote kuil doet mee, die van de tegenstander sla je over.',
    'Valt de laatste steen in je eigen grote kuil? Dan ben je nog een keer aan de beurt.',
    'Valt de laatste steen in een leeg kuiltje aan jouw kant en liggen er stenen tegenover? Dan sla je: die stenen en je laatste steen gaan naar je grote kuil.',
    'Is één rij helemaal leeg, dan is het spel uit. Wat nog in de andere rij ligt gaat naar de grote kuil van wie aan die kant zit.',
    'Wie de meeste stenen heeft wint. Gelijkspel kan.'],
  ruleEmpty: 'Variant aan: je slaat ook als het kuiltje tegenover leeg is (dan gaat alleen je laatste steen naar je grote kuil).',
  rulePie: 'Variant aan: na de eerste beurt mag de tweede speler van kant wisselen in plaats van te zaaien.',
  whereR: 'rechts', whereB: 'onderaan',
  optTitle: 'Opties', oSpeed: 'Zaaien laten zien', spSlow: 'Rustig', spNormal: 'Gewoon', spFast: 'Vlug', spOff: 'Uit',
  rmNote: 'Je apparaat vraagt om minder beweging; daarom staat zaaien laten zien standaard uit.',
  oLay: 'Bord', layAuto: 'Vanzelf', layHz: 'Liggend', layVt: 'Staand',
  oCoach: 'Coach bij een blunder', oSound: 'Geluid',
  keys: 'Toetsen: <kbd>1</kbd> tot <kbd>6</kbd> zaai uit dat kuiltje · <kbd>←</kbd> terug · <kbd>→</kbd> vooruit · <kbd>H</kbd> hint.',
  you: 'Jij', cpu: 'Computer', player1: 'Speler 1', player2: 'Speler 2',
  toMoveYou: 'Jij bent aan zet', toMoveP: '{p} is aan zet', againYou: 'Nog een beurt voor jou', againCpu: 'De computer is nog een keer', thinking: 'De computer denkt', sowing: 'Zaaien',
  viewing: 'Je kijkt terug: zet {n} van {m}', swapBtn: 'Wissel van kant', swapped: 'Er is gewisseld: {p} speelt nu de andere kant',
  won: 'Je hebt gewonnen', lost: 'De computer wint', drawn: 'Gelijkspel', wonP: '{p} wint', score: '{a} tegen {b}',
  anTitle: 'Analyse', anGo: 'Analyseer mijn spel', anBusy: 'Bekijk zet {a} van {b}', anSum: 'Van je {n} zetten was {g} de beste of bijna ({p} procent).', anWorst: 'Grootste misser: zet {i}, kuiltje {k}, kostte ongeveer {c} stenen.', anBetter: 'Beter was kuiltje {k}: {w}.', anNone: 'Geen echte missers. Netjes gespeeld.',
  statTitle: 'Jouw score', statW: 'gewonnen', statD: 'gelijk', statL: 'verloren', statReset: 'Wis score',
  shareTitle: 'Delen', copyLink: 'Kopieer link naar deze stand', linkCopied: 'Link gekopieerd. Open hem waar je maar wilt.',
  loaded: 'Spel geladen uit de link', resumed: 'Je vorige spel staat klaar',
},
en: {
  title: 'SlyMancala: Kalah against the computer, and nothing leaves your browser',
  eyebrow: 'Mancala · Kalah · private · in your browser', h1: 'Sow, count and capture against the computer',
  intro: 'Mancala in its best known form, Kalah. Six levels, hints that explain why a move is good, a coach that warns you about a blunder, and an analysis afterwards. Everything is worked out in your own browser: no account, no cookies, nothing is sent.',
  boardLbl: 'Mancala board', myPit: 'Your pit {k}: {n} seeds', oppPit: 'Opponent pit {k}: {n} seeds', myStore: 'Your store: {n} seeds', oppStore: 'Opponent store: {n} seeds',
  undo: 'Back', redo: 'Forward', hintBtn: 'Hint', again: 'Again',
  newTitle: 'New game', first: 'Who starts', firstMe: 'You', firstCpu: 'Computer',
  opp: 'Opponent', oppCpu: 'Computer', oppHuman: '2 players', oppDemo: 'Watch',
  lv: [null, 'Sower', 'Counter', 'Raider', 'Planner', 'Master', 'Oracle'],
  lvDesc: [null, 'Sows almost anywhere. Good for learning the rules.', 'Takes an extra turn or a capture when it is right there, but looks no further.', 'Looks a few moves ahead and now and then lets something go.', 'Looks far ahead and rarely makes a mistake.', 'Plays strongly: every seed counts.', 'Searches as deep as it can and plays the endgame without fault. Whoever starts can win in theory; in practice this is very hard.'],
  seedsLbl: 'Seeds per pit', oEmpty: 'Also capture when the pit opposite is empty', oPie: 'Swap rule: after the first turn the other player may switch sides',
  varNote: 'Whoever starts has a big advantage. The swap rule makes it fair: if you start, play a move that is not too good.',
  newGame: 'Start new game', newSure: 'Sure? This game ends', sure: 'Sure?',
  hintTitle: 'Hint', hintHow: 'How much do you want to be told?', hd1: 'Chances', hd2: 'The idea', hd3: 'The pit',
  hintGo: 'Give hint', hintHide: 'Hide', hintBusy: 'Working it out', hintNone: 'No hint possible in this position.', hintUsed: '{n} used',
  hintIdle: 'Slide to the right for more. The hint stays until you move.',
  hAgain: 'There is a move that gives you an extra turn.', hCapNow: 'You can capture seeds.', hDanger: 'Watch out: the opponent threatens to capture {n} seeds.', hQuiet: 'No capture or extra turn right now: think about what the other side can do next.',
  hWin: 'With good play you win this.', hDraw: 'With good play this is a draw.', hLose: 'You are behind; the best move limits the damage.',
  why: { again: 'this move ends in your store: you get an extra turn', cap: 'this move captures {n} seeds', save: 'this move takes {n} seeds out of danger', end: 'this move ends the game while you are ahead', swap: 'swap: the other side\'s position is better than yours', calm: 'this move keeps your seeds safe and gives the other side few chances', after: 'and then you can go again' },
  hIdea: 'The idea: {w}.', hPit: 'Play pit {k}.', hSwap: 'Switch sides.', hVal: 'Expected with good play: {v}.',
  vWin: 'you win, about {n} seeds ahead', vLose: 'you lose, about {n} seeds behind', vDraw: 'a draw', vAbout: 'about {n} seeds ahead', vAboutB: 'about {n} seeds behind', vEven: 'about even',
  coachWarn: 'This move costs you about {n} seeds.', coachLose: 'This move gives the win away.', coachBetter: 'Better was pit {k}: {w}.', coachBack: 'Take back', coachGo: 'Play on',
  rulesTitle: 'How to play', rules: [
    'The board has two rows of six pits and two stores. Your row is the row on your side; your store is {where}.',
    'Every pit starts with {s} seeds.',
    'Pick a pit on your side. You take all its seeds and sow them against the clock, one per pit. Your own store counts, the opponent\'s store is skipped.',
    'Does the last seed land in your own store? Then you move again.',
    'Does the last seed land in an empty pit on your side with seeds opposite? Then you capture: those seeds and your last seed go to your store.',
    'When one row is empty the game ends. Whatever is left in the other row goes to the store of whoever sits on that side.',
    'Most seeds wins. A draw is possible.'],
  ruleEmpty: 'Variant on: you also capture when the pit opposite is empty (then only your last seed goes to your store).',
  rulePie: 'Variant on: after the first turn the second player may switch sides instead of sowing.',
  whereR: 'on the right', whereB: 'at the bottom',
  optTitle: 'Options', oSpeed: 'Show the sowing', spSlow: 'Calm', spNormal: 'Normal', spFast: 'Quick', spOff: 'Off',
  rmNote: 'Your device asks for less motion, so showing the sowing is off by default.',
  oLay: 'Board', layAuto: 'Auto', layHz: 'Lying', layVt: 'Standing',
  oCoach: 'Coach on a blunder', oSound: 'Sound',
  keys: 'Keys: <kbd>1</kbd> to <kbd>6</kbd> sow from that pit · <kbd>←</kbd> back · <kbd>→</kbd> forward · <kbd>H</kbd> hint.',
  you: 'You', cpu: 'Computer', player1: 'Player 1', player2: 'Player 2',
  toMoveYou: 'Your move', toMoveP: '{p} to move', againYou: 'Another turn for you', againCpu: 'The computer goes again', thinking: 'The computer is thinking', sowing: 'Sowing',
  viewing: 'Looking back: move {n} of {m}', swapBtn: 'Switch sides', swapped: 'Sides switched: {p} now plays the other side',
  won: 'You won', lost: 'The computer wins', drawn: 'A draw', wonP: '{p} wins', score: '{a} to {b}',
  anTitle: 'Analysis', anGo: 'Analyse my game', anBusy: 'Looking at move {a} of {b}', anSum: 'Of your {n} moves, {g} were the best or nearly ({p} percent).', anWorst: 'Biggest miss: move {i}, pit {k}, cost about {c} seeds.', anBetter: 'Better was pit {k}: {w}.', anNone: 'No real misses. Well played.',
  statTitle: 'Your score', statW: 'won', statD: 'drawn', statL: 'lost', statReset: 'Clear score',
  shareTitle: 'Share', copyLink: 'Copy link to this position', linkCopied: 'Link copied. Open it anywhere you like.',
  loaded: 'Game loaded from the link', resumed: 'Your previous game is ready',
},
};
/* depth, time (ms), noise (hundredths of a seed added at random to every move), rand (chance of a blind move) */
const LEVEL = [null, { depth: 1, noise: 500, rand: 0.3 }, { depth: 2, noise: 100, rand: 0.06 }, { depth: 4, noise: 140, rand: 0.03 },
  { depth: 6, noise: 80 }, { depth: 9, time: 800, best: true }, { depth: 99, time: 2000, best: true }];
const SPEED = { slow: 320, normal: 170, fast: 75, off: 0 };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Settings and the kit parts ---------- */
const st = K.store('slymancala_v1', { opp: 'cpu', level: 3, first: 'me', seeds: 4, empty: false, pie: false, speed: RM ? 'off' : 'normal', lay: 'auto', coach: true, sound: false, hd: 1, stats: {} });
const S = st.S;
if (!(S.level >= 1 && S.level <= 6)) S.level = 3;
if (['cpu', 'human', 'demo'].indexOf(S.opp) < 0) S.opp = 'cpu';
if (S.first !== 'cpu') S.first = 'me';
if (!(S.seeds >= 3 && S.seeds <= 6)) S.seeds = 4;
if (!(S.speed in SPEED)) S.speed = 'normal';
if (['auto', 'hz', 'vt'].indexOf(S.lay) < 0) S.lay = 'auto';
if (!(S.hd >= 1 && S.hd <= 3)) S.hd = 1;
if (!S.stats || Array.isArray(S.stats)) S.stats = {};
const t = K.i18n(T, () => S.lang);
const sfx = K.sound({ on: () => S.sound, sounds: {
  seed: { normal: [[520, 0, 0.035, 'sine', 0.05]], nerd: [[880, 0, 0.02]] },
  store: { normal: [[330, 0, 0.06, 'triangle', 0.09], [494, 0.05, 0.08, 'triangle', 0.08]], nerd: [[659, 0, 0.04], [988, 0.04, 0.05]] },
} });
const log = K.log('#term');
const eng = K.worker({
  make: SlyMancalaEngine,
  run: function (E, q) { E.setup(q.rules); E.set(q.moves); return E.think(q.o); },
  onFallback: () => log('worker blocked, using main thread'),
});

/* ---------- Game ----------
   Persons: 0 is the player who began, 1 the other. Rows: 0 sows first; after a swap the persons change rows.
   G.human is the person you are (cpu game); in a game for two the bottom row belongs to person 0. */
let G = null, hist = null, busy = false, thinking = false, seq = 0, ready = false, anim = null, pre = null, coachEl = null;
function rules() { return { pits: P, seeds: G.seeds, empty: G.empty, pie: G.pie }; }
function moves(n) { return hist.items.slice(1, (n == null ? hist.cur : n) + 1).map(x => x.m); }
function load(n) { E.setup(rules()); E.set(moves(n)); }
function toMove() { return E.over() ? -1 : E.owner(E.side()); }               // the person to move
function isCpu(p) { return G.opp === 'demo' || (G.opp === 'cpu' && p !== G.human); }
function bottomPerson() { return G.opp === 'cpu' ? G.human : 0; }
function myRow() { return E.owner(0) === bottomPerson() ? 0 : 1; }
function humanTurn(i) { const x = hist.items[i]; return x.to >= 0 && !isCpu(x.to); }
function live() { return !E.over(); }
function canMove() { return live() && !busy && !thinking && !coachEl && toMove() >= 0 && !isCpu(toMove()); }
function stop() { seq++; eng.cancel(); thinking = false; busy = false; anim = null; closeCoach(); }
function stores() { return [E.at(P), E.at(2 * P + 1)]; }
function personStore(p) { const s = stores(); return s[E.owner(0) === p ? 0 : 1]; }

function newGame(o) {
  o = o || {};
  stop();
  G = { opp: o.opp || S.opp, human: o.human != null ? o.human : S.first === 'me' ? 0 : 1, level: o.level || S.level, seeds: o.seeds || S.seeds,
    empty: o.empty != null ? o.empty : S.empty, pie: o.pie != null ? o.pie : S.pie, over: null, counted: !!o.counted, an: null };
  if (G.opp !== 'cpu') G.human = 0;
  E.setup(rules());
  hist = K.history({ to: 0, again: false });
  for (const m of o.moves || []) { if (E.legal().indexOf(m) < 0) break; const r = E.look(m); E.play(m); hist.push({ m, to: toMove(), again: r.again, by: hist.at().to }); }
  if (o.cur != null) hist.go(o.cur);
  load(); judge();
  hints.reset(o.hints, o.seen);
  buildBoard(); renderRules(); render(); save(); next();
}
function judge() {
  load(hist.last());
  if (E.over()) { const a = personStore(0), b = personStore(1); G.over = { r: a > b ? 0 : b > a ? 1 : 'd', a, b }; } else G.over = null;
  load();
}
function pack() { return { opp: G.opp, human: G.human, level: G.level, seeds: G.seeds, empty: G.empty, pie: G.pie, moves: moves(hist.last()), cur: hist.cur, counted: G.counted, hints: hints.used, seen: hints.seen }; }
function save() { if (ready) st.save(pack()); }

/* One sowing: played at once in the engine, then shown seed by seed */
function play(m) {
  if (!live() || busy || E.legal().indexOf(m) < 0) return;
  const by = toMove(), before = Array.from({ length: 2 * P + 2 }, (_, i) => E.at(i)), r = E.look(m), my = ++seq;
  const human = !isCpu(by);
  let warn = null;
  if (human && S.coach && G.opp === 'cpu' && pre && pre.cur === hist.cur && pre.lines) warn = coachCheck(m, pre.lines);
  hints.clear(); pre = null;
  E.play(m); hist.items.length = hist.cur + 1; hist.push({ m, to: toMove(), again: r.again, by });
  G.an = null; judge();
  log((by === 0 ? 'p1' : 'p2') + ' ' + (m === P ? 'swap' : 'pit ' + (m + 1)) + (r.again ? ' · again' : '') + (r.cap ? ' · takes ' + r.cap : '') + (G.over ? ' · end ' + G.over.a + '-' + G.over.b : ''));
  if (m === P) K.toast(t('swapped', { p: G.opp === 'cpu' ? (human ? t('you') : t('cpu')) : name(by) }));
  sow(before, r.steps, my).then(() => {
    if (my !== seq) return;
    busy = false; anim = null;
    if (m === P) buildBoard();
    if (G.over) { finish(); sfx(G.opp === 'cpu' && G.over.r === G.human ? 'win' : 'end'); }
    render(); save();
    if (warn && !G.over) showCoach(warn); else next();
  });
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
async function sow(before, steps, my) {
  const dt = SPEED[S.speed];
  busy = true; render();
  if (!dt) { if (steps.some(x => x.t === 'cap')) sfx('cap'); else sfx('move'); return; }
  const arr = before.slice(); anim = { arr, hi: {} };
  for (const x of steps) {
    if (my !== seq) return;
    anim.hi = {};
    if (x.t === 'take') { arr[x.i] = 0; anim.hi[x.i] = 'from'; sfx('move'); }
    else if (x.t === 'drop') { arr[x.i]++; anim.hi[x.i] = 'drop'; sfx(x.i === P || x.i === 2 * P + 1 ? 'store' : 'seed'); }
    else if (x.t === 'cap') { await sleep(dt); anim.hi[x.i] = 'take'; anim.hi[x.opp] = 'take'; paint(); await sleep(dt * 1.6); arr[x.to] += arr[x.i] + arr[x.opp]; arr[x.i] = 0; arr[x.opp] = 0; anim.hi = { [x.to]: 'drop' }; sfx('cap'); }
    else if (x.t === 'sweep') { await sleep(dt); for (const f of x.from) { arr[f] = 0; anim.hi[f] = 'take'; } arr[x.to] += x.n; anim.hi[x.to] = 'drop'; }
    else if (x.t === 'swap') { await sleep(dt); }
    paint();
    await sleep(x.t === 'take' ? dt * 0.8 : dt);
  }
}
function finish() {
  if (G.opp !== 'cpu' || G.counted) return;
  G.counted = true;
  const k = G.level + (G.empty ? 'e' : '') + (G.pie ? 'p' : ''), a = Array.isArray(S.stats[k]) ? S.stats[k] : [0, 0, 0];
  a[G.over.r === 'd' ? 1 : G.over.r === G.human ? 0 : 2]++; S.stats[k] = a;
}
function next() {
  if (!live() || !hist.atEnd()) return;
  if (isCpu(toMove())) cpuTurn(); else bgEval();
}
function cpuTurn() {
  const my = ++seq, t0 = performance.now(), L = LEVEL[G.level];
  thinking = true; renderStatus(); paint();
  eng.ask({ rules: rules(), moves: moves(), o: L }, r => {
    if (my !== seq || !r) return;
    drawTree(r);
    log('level ' + G.level + ' · depth ' + r.depth + ' · nodes ' + r.nodes + ' · ' + r.ms + ' ms · ' + r.lines.map(x => (x.move === P ? 'swap' : x.move + 1) + ':' + fmt(x.score)).join(' ') + (eng.inPage() ? ' · in page' : ' · worker'));
    setTimeout(() => { if (my !== seq) return; thinking = false; play(r.move); }, Math.max(0, (G.opp === 'demo' ? 700 : 380) - (performance.now() - t0)));
  });
}
/* ---------- Nerd: what the engine thought of every move, and the rules counted again in the page ---------- */
function drawTree(r) {
  if (!K.theme.isNerd()) return;
  const lines = r.lines, top = Math.max.apply(null, lines.map(l => Math.abs(strip(l.score)))) || 1;
  $('#tree').innerHTML = '<div class="tl">depth ' + r.depth + ' · ' + r.nodes + ' nodes · ' + r.ms + ' ms' + (r.lines.length > 1 && LEVEL[G.level].best ? ' · bounds after the first' : '') + '</div>' +
    lines.map((l, i) => '<div class="tr' + (l.move === r.move ? ' pick' : '') + '"><b>' + (l.move === P ? 'swap' : 'pit ' + (l.move + 1)) + '</b><span class="tb"><i style="width:' + Math.round(48 * Math.abs(strip(l.score)) / top) + '%;' + (strip(l.score) < 0 ? 'right:50%' : 'left:50%') + '"></i></span><span>' + fmt(l.score) + '</span></div>').join('');
}
function perft() {
  const X = SlyMancalaEngine(), out = [];
  X.setup(rules());
  for (let d = 1; d <= 7; d++) { const t0 = performance.now(), r = X.perft(d); out.push('perft ' + d + ': ' + r.leaves + ' (' + r.ended + ' ended) ' + Math.round(performance.now() - t0) + ' ms'); }
  out.forEach(log);
  return out;
}

/* While you think: the value of every move here, for the coach (and a quick hint) */
function bgEval() {
  if (G.opp !== 'cpu' || !S.coach) return;
  const my = seq, cur = hist.cur;
  eng.ask({ rules: rules(), moves: moves(), o: { depth: 14, time: 700 } }, r => { if (my === seq && r) pre = { cur, lines: r.lines }; });
}
function go(i) { stop(); hints.clear(); pre = null; if (typeof i === 'function') i(); else hist.go(i); load(); buildBoard(); render(); save(); next(); }
const undo = () => go(() => hist.back(humanTurn)), redo = () => go(() => hist.forward(humanTurn));

/* ---------- Values and reasons ---------- */
function strip(v) { return v > E.WIN / 2 ? v - E.WIN : v < -E.WIN / 2 ? v + E.WIN : v; }
function fmt(v) { const s = strip(v) / 100; return (v > E.WIN / 2 ? 'W' : v < -E.WIN / 2 ? 'L' : '') + (s > 0 ? '+' : '') + s.toFixed(1); }
function valText(v) {
  const s = Math.round(strip(v) / 100);
  if (v > E.WIN / 2) return t('vWin', { n: Math.max(1, s) }); if (v < -E.WIN / 2) return t('vLose', { n: Math.max(1, -s) });
  return s >= 1 ? t('vAbout', { n: s }) : s <= -1 ? t('vAboutB', { n: -s }) : t('vEven');
}
/* Why a move is good, in words: what it does at once, and what it saves */
function reasons(m) {
  if (m === P) return [t('why').swap];
  const W = t('why'), r = E.look(m), out = [], row = E.side(), other = 1 - row;
  const now = E.threat(Array.from({ length: 2 * P + 2 }, (_, i) => E.at(i)), other).n;
  if (r.again) out.push(W.again);
  if (r.cap) out.push(W.cap.replace('{n}', r.cap));
  if (r.over) { const me = r.after[row * (P + 1) + P], you = r.after[other * (P + 1) + P]; if (me > you) out.push(W.end); }
  if (!r.over && !r.again) { const then = E.threat(r.after, other).n; if (now - then >= 2) out.push(W.save.replace('{n}', now - then)); }
  if (!out.length) out.push(W.calm);
  return out;
}

/* ---------- Coach: compare your move with the best before the computer answers ---------- */
function coachCheck(m, lines) {
  const best = lines[0], mine = lines.find(l => l.move === m);
  if (!mine || best.move === m) return null;
  const gaveWin = best.score > E.WIN / 2 && mine.score <= E.WIN / 2;
  const loss = Math.round((strip(best.score) - strip(mine.score)) / 100);
  if (!gaveWin && loss < 3) return null;
  return { gaveWin, loss, best: best.move, why: reasons(best.move)[0] };
}
function closeCoach() { if (coachEl) { coachEl.remove(); coachEl = null; } }
function showCoach(w) {
  coachEl = document.createElement('div'); coachEl.className = 'coach';
  coachEl.innerHTML = '<p>' + (w.gaveWin ? t('coachLose') : t('coachWarn', { n: '<b>' + w.loss + '</b>' })) + ' ' + t('coachBetter', { k: '<b>' + (w.best + 1) + '</b>', w: w.why }) + '</p><div class="row"><button type="button" class="btn primary">' + t('coachBack') + '</button><button type="button" class="btn">' + t('coachGo') + '</button></div>';
  const bs = coachEl.querySelectorAll('button');
  bs[0].onclick = () => { const i = hist.cur - 1; closeCoach(); go(() => { hist.go(i); hist.items.length = i + 1; }); };
  bs[1].onclick = () => { closeCoach(); renderStatus(); paint(); next(); };
  $('.boardwrap').appendChild(coachEl); bs[0].focus();
  sfx('cap'); renderStatus(); paint();
}

/* ---------- Hints: the kit keeps the state and the slider, the game says what every step tells ---------- */
function hintOk() { return canMove(); }
const hints = K.hints({
  range: '#rngHint', ticks: '#hintTicks',
  solve: done => eng.ask({ rules: rules(), moves: moves(), o: { depth: 99, time: 900 } }, r => done(r)),
  onLevel: n => { S.hd = n; save(); },
  onCount: () => save(),
  draw: h => {
    $('#hintUsed').textContent = h.used ? t('hintUsed', { n: h.used }) : '';
    $('#bHintOff').disabled = !h.data && !h.busy;
    const ln = s => '<div class="ln"><i></i><span>' + s + '</span></div>';
    let html = '';
    if (h.busy) html = t('hintBusy') + '<span class="think"></span>';
    else if (!h.data) html = '<p class="hint">' + t('hintIdle') + '</p>';
    else {
      const d = h.data, lv = h.level(), row = E.side(), mv = E.legal().filter(x => x < P);
      const agains = mv.some(x => E.look(x).again), caps = mv.some(x => E.look(x).cap);
      const danger = E.threat(Array.from({ length: 2 * P + 2 }, (_, i) => E.at(i)), 1 - row);
      html = ln((agains ? t('hAgain') + ' ' : '') + (caps ? t('hCapNow') + ' ' : '') + (danger.n >= 3 ? t('hDanger', { n: danger.n }) : '') + (!agains && !caps && danger.n < 3 ? t('hQuiet') : ''));
      if (lv >= 2) html += ln(t('hIdea', { w: reasons(d.move).join('; ') }));
      if (lv >= 3) html += ln((d.move === P ? t('hSwap') : t('hPit', { k: '<b>' + (d.move + 1) + '</b>' })) + ' ' + t('hVal', { v: valText(d.score) }));
    }
    $('#hintOut').innerHTML = html;
    if (ready) paint();
  },
});
function askHint() { if (!hintOk()) { K.toast(t('hintNone')); return; } hints.ask('p' + moves().join('.')); }

/* ---------- Board ---------- */
const board = $('#board');
let cellEl = [], layNow = '';
function layout() { return S.lay !== 'auto' ? S.lay : ($('.play').clientWidth || innerWidth) < 520 ? 'vt' : 'hz'; }
function buildBoard() {
  const lay = layout(), R = myRow(), Q = 1 - R;
  layNow = lay; board.className = 'board ' + lay; $('#stage').classList.toggle('vt', lay === 'vt');
  board.innerHTML = ''; cellEl = [];
  const mk = (cell, kind, top, pos) => {
    const el = document.createElement(kind === 'pit' ? 'button' : 'div');
    if (kind === 'pit') el.type = 'button';
    el.className = kind + (top ? ' top' : ' mine'); el.dataset.c = cell;
    el.innerHTML = '<span class="n num"></span><span class="seeds"></span>' + (kind === 'pit' ? '<span class="lbl">' + ((cell % (P + 1)) + 1) + '</span>' : '');
    el.style.gridArea = pos; board.appendChild(el); cellEl[cell] = el; el._n = -1;
  };
  for (let k = 0; k < P; k++) {
    const mine = R * (P + 1) + k, across = 2 * P - mine;
    if (lay === 'hz') { mk(mine, 'pit', false, '2 / ' + (k + 2)); mk(across, 'pit', true, '1 / ' + (k + 2)); }
    else { mk(mine, 'pit', false, (k + 2) + ' / 1'); mk(across, 'pit', true, (k + 2) + ' / 2'); }
  }
  if (lay === 'hz') { mk(R * (P + 1) + P, 'store', false, '1 / ' + (P + 2) + ' / 3 / ' + (P + 3)); mk(Q * (P + 1) + P, 'store', true, '1 / 1 / 3 / 2'); }
  else { mk(R * (P + 1) + P, 'store', false, (P + 2) + ' / 1 / ' + (P + 3) + ' / 3'); mk(Q * (P + 1) + P, 'store', true, '1 / 1 / 2 / 3'); }
}
board.addEventListener('click', e => { const b = e.target.closest('.pit'); if (!b || !canMove()) return; const c = +b.dataset.c, row = E.side(); if (Math.floor(c / (P + 1)) !== row) return; play(c % (P + 1)); });
function paint() {
  const R = myRow(), ok = canMove(), legal = ok ? E.legal() : [], row = E.side(), d = hints.data, lv = hints.level();
  const last = hist.cur > 0 && !anim ? hist.at() : null, from = last && last.m < P ? lastFrom() : -1;
  for (let c = 0; c < 2 * P + 2; c++) {
    const el = cellEl[c]; if (!el) continue;
    const v = anim ? anim.arr[c] : E.at(c), store = c % (P + 1) === P, mine = Math.floor(c / (P + 1)) === R;
    if (el._n !== v) {
      el._n = v; el.firstChild.textContent = v;
      el.children[1].innerHTML = '<i></i>'.repeat(Math.min(v, store ? 40 : 18));
      el.classList.toggle('zero', !v);
    }
    const k = (c % (P + 1)) + 1;
    el.setAttribute('aria-label', store ? t(mine ? 'myStore' : 'oppStore', { n: v }) : t(mine ? 'myPit' : 'oppPit', { k, n: v }));
    if (!store) {
      const can = ok && Math.floor(c / (P + 1)) === row && legal.indexOf(c % (P + 1)) >= 0;
      el.classList.toggle('can', can); el.disabled = !can;
      el.classList.toggle('hbest', !!d && lv >= 3 && d.move < P && c === row * (P + 1) + d.move);
    }
    const hi = anim && anim.hi[c];
    el.classList.toggle('from', hi === 'from' || c === from);
    el.classList.toggle('take', hi === 'take');
    if (hi === 'drop') { el.classList.remove('drop'); void el.offsetWidth; el.classList.add('drop'); }
    el.classList.toggle('win', !anim && !!G.over && hist.atEnd() && store && G.over.r !== 'd' && E.owner(Math.floor(c / (P + 1))) === G.over.r);
  }
}
function lastFrom() { const x = hist.at(); load(hist.cur - 1); const row = E.side(); load(); return row * (P + 1) + x.m; }
function name(p) { return G.opp === 'cpu' ? (p === G.human ? t('you') : t('cpu')) : t(p === 0 ? 'player1' : 'player2'); }
function resultText() {
  if (G.over.r === 'd') return t('drawn');
  if (G.opp !== 'cpu') return t('wonP', { p: name(G.over.r) });
  return t(G.over.r === G.human ? 'won' : 'lost');
}
function renderStatus() {
  const end = hist.atEnd() && !!G.over, el = $('#status'), p = toMove(), x = hist.at();
  el.classList.toggle('end', end);
  let s, sub = '';
  if (busy && !end) s = t('sowing') + '<span class="think"></span>';
  else if (end) { s = resultText(); sub = t('score', { a: personStore(bottomPerson()), b: personStore(1 - bottomPerson()) }); }
  else if (thinking) s = (x.again && x.by === p ? t('againCpu') : t('thinking')) + '<span class="think"></span>';
  else if (G.opp === 'cpu') s = x.again && x.by === p ? t('againYou') : t('toMoveYou');
  else s = t('toMoveP', { p: name(p) });
  if (!hist.atEnd()) sub = t('viewing', { n: hist.cur, m: hist.last() });
  $('#statusText').innerHTML = s; $('#statusSub').textContent = sub;
  $('#bSwap').hidden = !(canMove() && E.legal().indexOf(P) >= 0);
  $('#bUndo').disabled = !hist.canBack(); $('#bRedo').disabled = !hist.canForward(); $('#bHint').disabled = $('#bHint2').disabled = !hintOk();
  $('#bAnalyse').hidden = !(G.over && G.opp === 'cpu');
}
function renderBars() {
  const bot = bottomPerson();
  [['#barBot', bot], ['#barTop', 1 - bot]].forEach(([id, p]) => {
    $(id + ' .mk').className = 'mk' + (p === bot ? ' me' : '');
    $(id + ' .who').innerHTML = G.opp === 'cpu' && p !== G.human ? t('cpu') + ' <small>· ' + t('lv')[G.level] + '</small>' : G.opp === 'demo' ? t('cpu') + ' <small>· ' + t('lv')[G.level] + '</small>' : name(p);
    $(id + ' .cap').textContent = (anim ? '' : personStore(p));
  });
}
function renderStats() {
  const k = S.level + (S.empty ? 'e' : '') + (S.pie ? 'p' : ''), a = Array.isArray(S.stats[k]) ? S.stats[k] : [0, 0, 0];
  $('#statLv').textContent = t('lv')[S.level];
  $('#stat').innerHTML = ['statW', 'statD', 'statL'].map((x, i) => '<div><b>' + a[i] + '</b><span>' + t(x) + '</span></div>').join('');
}
function renderRules() {
  const r = t('rules').map(x => x.replace('{where}', t(layNow === 'vt' ? 'whereB' : 'whereR')).replace('{s}', G ? G.seeds : S.seeds));
  if (G && G.empty) r.push(t('ruleEmpty')); if (G && G.pie) r.push(t('rulePie'));
  $('#rules').innerHTML = r.map(x => '<li>' + x + '</li>').join('');
}
function renderAnalysis() {
  const out = $('#anOut');
  if (!G.an) { out.innerHTML = ''; return; }
  const a = G.an;
  let h = '<p>' + t('anSum', { n: a.n, g: a.good, p: a.n ? Math.round(100 * a.good / a.n) : 100 }) + '</p>';
  h += a.worst ? '<p><a href="#" data-i="' + a.worst.i + '">' + t('anWorst', { i: a.worst.i, k: a.worst.k, c: a.worst.c }) + '</a> ' + t('anBetter', { k: a.worst.b, w: a.worst.w }) + '</p>' : '<p>' + t('anNone') + '</p>';
  out.innerHTML = h;
}
function render() { if (layNow !== layout()) { buildBoard(); renderRules(); } paint(); renderBars(); renderStatus(); renderStats(); renderAnalysis(); }

/* ---------- Analysis after the game: every move of yours against the best in that position ---------- */
function analyse() {
  if (!G.over || G.opp !== 'cpu') return;
  const my = ++seq, idx = [];
  for (let i = 0; i < hist.last(); i++) if (hist.items[i].to === G.human) idx.push(i);
  const res = []; let j = 0;
  const step = () => {
    if (my !== seq) return;
    if (j >= idx.length) return done();
    $('#anOut').textContent = t('anBusy', { a: j + 1, b: idx.length });
    const i = idx[j];
    eng.ask({ rules: rules(), moves: moves(i), o: { depth: 12, time: 250 } }, r => {
      if (my !== seq) return;
      const m = hist.items[i + 1].m, best = r.lines[0], mine = r.lines.find(l => l.move === m) || best;
      res.push({ i, m, best: best.move, loss: best.score > E.WIN / 2 && mine.score <= E.WIN / 2 ? 99 : Math.max(0, Math.round((strip(best.score) - strip(mine.score)) / 100)) });
      j++; step();
    });
  };
  const done = () => {
    const worst = res.filter(x => x.loss >= 2).sort((a, b) => b.loss - a.loss)[0];
    let w = null;
    if (worst) { load(worst.i); w = { i: worst.i + 1, k: worst.m + 1, c: worst.loss === 99 ? '?' : worst.loss, b: worst.best + 1, w: reasons(worst.best)[0] }; load(); }
    G.an = { n: res.length, good: res.filter(x => x.loss <= 1).length, worst: w };
    renderAnalysis();
  };
  step();
}

/* ---------- Settings card ---------- */
const segFirst = K.seg('#segFirst', v => { S.first = v; renderSettings(); save(); });
const segOpp = K.seg('#segOpp', v => { S.opp = v; renderSettings(); save(); });
const segSpeed = K.seg('#segSpeed', v => { S.speed = v; renderSettings(); save(); });
const segLay = K.seg('#segLay', v => { S.lay = v; renderSettings(); render(); save(); });
const stSeeds = K.stepper('#stSeeds', { min: 3, max: 6, get: () => S.seeds, set: v => { S.seeds = v; save(); } });
function pips(i) { return '<span class="pips">' + '<i></i>'.repeat(i) + '</span>'; }
function renderSettings() {
  segFirst.draw(S.first); segOpp.draw(S.opp); segSpeed.draw(S.speed); segLay.draw(S.lay); stSeeds.draw();
  $('#levels').innerHTML = [1, 2, 3, 4, 5, 6].map(i => '<button type="button" class="lv" data-lv="' + i + '" aria-pressed="' + (i === S.level) + '">' + pips(i) + '<span>' + t('lv')[i] + '</span></button>').join('');
  $('#lvName').textContent = t('lv')[S.level]; $('#lvDesc').textContent = t('lvDesc')[S.level];
  $('#firstWrap').hidden = S.opp !== 'cpu';
  $('#oEmpty').checked = S.empty; $('#oPie').checked = S.pie; $('#oCoach').checked = S.coach; $('#oSound').checked = S.sound;
  $('#rmNote').hidden = !RM;
}
function applyLang() { t.apply(); renderSettings(); if (ready) { hints.draw(); renderRules(); render(); } }

/* ---------- Sharing: the whole game in the part of the link after # ---------- */
function shareUrl() {
  return K.share.url({
    m: moves().map(x => x + 1).join(''),
    o: G.opp === 'cpu' ? 'c' + G.level + (G.human === 0 ? 'a' : 'b') : G.opp === 'demo' ? 'd' + G.level : 'h',
    v: G.seeds + (G.empty ? 'e' : '') + (G.pie ? 'p' : ''),
  });
}
function fromShare(p) {
  if (!p || !p.has('m')) return null;
  const m = p.get('m') || '', o = p.get('o') || 'c3a', v = p.get('v') || '4';
  if (!/^[1-7]{0,400}$/.test(m) || !/^[3-6]e?p?$/.test(v)) return null;
  return { opp: o[0] === 'h' ? 'human' : o[0] === 'd' ? 'demo' : 'cpu', level: +o[1] >= 1 && +o[1] <= 6 ? +o[1] : 3, human: o[2] === 'b' ? 1 : 0,
    seeds: +v[0], empty: v.indexOf('e') > 0, pie: v.indexOf('p') > 0, moves: m.split('').map(c => +c - 1) };
}
function openShared(g) { S.opp = g.opp; S.level = g.level; S.first = g.human === 0 ? 'me' : 'cpu'; S.seeds = g.seeds; S.empty = g.empty; S.pie = g.pie; renderSettings(); newGame(g); K.share.clear(); }

/* ---------- Controls ---------- */
$('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
$('#bHint').onclick = $('#bHint2').onclick = askHint;
$('#bHintOff').onclick = () => hints.clear();
$('#bSwap').onclick = () => { if (canMove()) play(P); };
$('#bAnalyse').onclick = analyse;
$('#anOut').onclick = e => { const a = e.target.closest('a[data-i]'); if (a) { e.preventDefault(); go(+a.dataset.i - 1); } };
const running = () => hist.last() > 0 && !G.over && G.opp !== 'demo';
K.twoStep($('#bStart'), () => t('newGame'), () => t('newSure'), () => newGame(), running);
K.twoStep($('#bNew'), () => t('again'), () => t('sure'), () => newGame(), running);
$('#levels').onclick = e => { const b = e.target.closest('.lv'); if (!b) return; S.level = +b.dataset.lv; renderSettings(); renderStats(); save(); };
$('#oEmpty').onchange = e => { S.empty = e.target.checked; renderStats(); save(); };
$('#oPie').onchange = e => { S.pie = e.target.checked; renderStats(); save(); };
$('#oCoach').onchange = e => { S.coach = e.target.checked; save(); };
$('#oSound').onchange = e => { S.sound = e.target.checked; save(); if (S.sound) sfx('seed'); };
$('#bPerft').onclick = () => { log('perft · Kalah(6,' + G.seeds + ')' + (G.empty ? ' empty capture' : '') + ' · a sowing that gives another turn counts as a move'); setTimeout(perft, 30); };
$('#bLink').onclick = () => K.copy(shareUrl(), t('linkCopied'));
$('#bStatReset').onclick = () => { S.stats = {}; renderStats(); save(); };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); undo(); } else if (e.key === 'ArrowRight') { e.preventDefault(); redo(); }
  else if (e.key === 'h' || e.key === 'H') askHint();
  else if (/^[1-6]$/.test(e.key) && canMove()) play(+e.key - 1);
});
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (G && layNow !== layout()) { buildBoard(); renderRules(); paint(); } }, 120); });
K.langButtons(lang => { S.lang = lang; applyLang(); save(); });
K.theme.init(() => render());
K.autosave(save);
K.update();
K.share.onLink(p => { const g = fromShare(p); if (g) { openShared(g); K.toast(t('loaded')); } });

/* ---------- Start ---------- */
hints.setLevel(S.hd);
applyLang();
log('SlyMancala engine ready · alpha-beta, iterative deepening, table of positions · own code, no libraries · kit ' + K.version);
log('net: no requests to others · CSP default-src \'none\' · storage: localStorage only');
let msg = '';
const shared = fromShare(K.share.read());
ready = true;
if (shared) { openShared(shared); msg = 'loaded'; }
else if (st.game && Array.isArray(st.game.moves)) { try { newGame(st.game); if (hist.last() > 0) msg = 'resumed'; } catch (e) { newGame(); } }
else newGame();
if (msg) K.toast(t(msg));
window.SlyMancalaDebug = { LEVEL, get pre() { return pre; }, perft, E, S, get G() { return G; }, get hist() { return hist; }, hints, play, shareUrl, newGame, analyse, get busy() { return busy || thinking; } };
})();
