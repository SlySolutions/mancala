/* SlyMancala engine: Kalah (kalaha), the best known game of the mancala family. A Sly Solutions project (https://slysolutions.nl).
   Own work, no dependencies. One function that uses nothing outside itself, so it can also run in a Worker.

   The board: n pits per side (6 as a rule) and a store for each player. Cells are counted the way the seeds travel,
   against the clock: 0 .. n-1 the pits of South from left to right, n the store of South, n+1 .. 2n the pits of North
   (seen from South: from right to left), 2n+1 the store of North. Side 0 is South and moves first, side 1 is North.
   A move is the number of a pit of the side to move, 0 .. n-1, counted in the direction of sowing; the move n is the
   swap of the pie rule (the second player takes over the first player's position instead of sowing).

   Rules (switches in setup): seeds per pit, 'empty' (a last seed in an empty pit of your own is also taken when the
   pit opposite is empty) and 'pie' (the swap). A last seed in your own store gives another turn. As soon as one row
   is empty the game ends and the seeds left in the other row go to the player on whose side they lie. */
function SlyMancalaEngine() {
'use strict';
let n = 6, N = 14, seeds = 4, total = 48, empty = false, pie = false;
let b = new Int8Array(14), side = 0, over = false, pieOk = false, swapped = false, firstTurn = true;
const WIN = 5000, INF = 1e6;

function setup(o) {
  o = o || {};
  n = o.pits >= 1 && o.pits <= 6 ? o.pits | 0 : 6; seeds = o.seeds >= 1 && o.seeds <= 6 ? o.seeds | 0 : 4;
  empty = !!o.empty; pie = !!o.pie; N = 2 * n + 2; total = 2 * n * seeds;
  reset();
}
function reset() {
  b = new Int8Array(N);
  for (let i = 0; i < n; i++) { b[i] = seeds; b[n + 1 + i] = seeds; }
  side = 0; over = false; pieOk = false; swapped = false; firstTurn = true;
}
function rowSum(s) { let x = 0; const o = s * (n + 1); for (let i = 0; i < n; i++) x += b[o + i]; return x; }

/* One move on the board. Gives 0 when the turn passes, 1 when the same side moves again; steps (when asked for)
   receives what happens, one seed at a time, for the page to show. */
function make(m, steps) {
  if (m === n) {                                       // the swap: the board stays, the players change seats
    swapped = true; pieOk = false;
    if (steps) steps.push({ t: 'swap' });
    return 0;
  }
  const own = side * (n + 1), store = own + n, skip = side ? n : N - 1;
  let i = own + m, k = b[i];
  b[i] = 0;
  if (steps) steps.push({ t: 'take', i, n: k });
  while (k > 0) {
    i++; if (i === N) i = 0; if (i === skip) { i++; if (i === N) i = 0; }
    b[i]++; k--;
    if (steps) steps.push({ t: 'drop', i, left: k });
  }
  let again = 0;
  if (i === store) again = 1;
  else if (i >= own && i < store && b[i] === 1) {
    const opp = 2 * n - i;
    if (b[opp] > 0 || empty) {
      const got = b[opp] + 1;
      b[store] += got; b[opp] = 0; b[i] = 0;
      if (steps) steps.push({ t: 'cap', i, opp, to: store, n: got });
    }
  }
  const opening = firstTurn && side === 0;              // South's first turn, which may be several sowings long
  pieOk = false;
  const s0 = rowSum(0), s1 = rowSum(1);
  if (s0 === 0 || s1 === 0) {
    if (s0 + s1 > 0) {
      const w = s0 ? 0 : 1, o = w * (n + 1), from = [];
      for (let j = 0; j < n; j++) if (b[o + j]) { from.push(o + j); b[o + j] = 0; }
      b[o + n] += s0 + s1;
      if (steps) steps.push({ t: 'sweep', from, to: o + n, n: s0 + s1 });
    }
    over = true; firstTurn = false;
    return 0;
  }
  if (!again) { side = 1 - side; pieOk = pie && opening; firstTurn = false; }
  return again;
}

function legal() {
  const out = []; if (over) return out;
  const o = side * (n + 1);
  for (let i = 0; i < n; i++) if (b[o + i]) out.push(i);
  if (pieOk) out.push(n);
  return out;
}
/* Play a list of moves from the start; stops at the first move that is not allowed and says how many were played */
function set(moves) {
  reset();
  let c = 0;
  for (const m of moves || []) { if (legal().indexOf(m) < 0) break; play(m); c++; }
  return c;
}
function play(m, steps) { return make(m, steps); }
function state() {
  return { b: Array.from(b), side, over, pieOk, swapped, n, seeds, total, empty, pie, firstTurn };
}
function load(s) {
  n = s.n; N = 2 * n + 2; seeds = s.seeds; total = s.total; empty = s.empty; pie = s.pie;
  b = Int8Array.from(s.b); side = s.side; over = s.over; pieOk = s.pieOk; swapped = s.swapped; firstTurn = !!s.firstTurn;
}
/* What a move does, without playing it: the steps, whether it gives another turn, what it takes */
function look(m) {
  const s = state(), steps = [];
  const again = play(m, steps);
  const r = { steps, again: !!again, cap: 0, sweep: 0, over, after: Array.from(b) };
  for (const x of steps) { if (x.t === 'cap') r.cap = x.n; if (x.t === 'sweep') r.sweep = x.n; }
  load(s);
  return r;
}

/* ---------- Search: alpha-beta with a table of positions, deepening step by step ----------
   A value is seen from the side to move, in hundredths of a seed: 100 for every seed of difference between the
   stores, plus WIN once more than half of all seeds is in a store (nothing can change the winner after that). */
let nodes = 0, deadline = 0, stopped = false;
const TTB = 20, TTN = 1 << TTB, TTM = TTN - 1;
let tKey = null, tVal = null, tDep = null, tFlag = null, tMove = null;
const stack = [];
function ttInit() {
  if (!tKey) { tKey = new Int32Array(TTN); tVal = new Int32Array(TTN); tDep = new Int8Array(TTN); tFlag = new Int8Array(TTN); tMove = new Int8Array(TTN); }
  else { tKey.fill(0); tDep.fill(0); tFlag.fill(0); }
}
function final() {                                     // the game is over: the difference between the stores
  const d = b[side * (n + 1) + n] - b[(1 - side) * (n + 1) + n];
  return 100 * d + (d > 0 ? WIN : d < 0 ? -WIN : 0);
}
function evaluate() {
  const o = side * (n + 1), p = (1 - side) * (n + 1), me = b[o + n], you = b[p + n];
  let v = 100 * (me - you), mine = 0, yours = 0, xm = 0, xy = 0;
  for (let i = 0; i < n; i++) {
    const a = b[o + i], c = b[p + i];
    mine += a; yours += c;
    if (a === n - i) xm++;                              // exactly enough to end in the store: another turn
    if (c === n - i) xy++;
  }
  v += 22 * (mine - yours) + 30 * xm - 18 * xy;
  if (2 * me > total) v += WIN; else if (2 * you > total) v -= WIN;
  return v;
}
function restore(sv, me) { b.set(sv.b.subarray(0, N)); side = me; over = false; pieOk = sv.pieOk; swapped = sv.swapped; firstTurn = sv.firstTurn; }
function search(depth, alpha, beta, ply) {
  if (over) return final();
  if (depth <= 0) return evaluate();
  if ((++nodes & 4095) === 0 && deadline && Date.now() > deadline) { stopped = true; }
  if (stopped) return 0;
  /* table: two hashes of the position, one for the slot and one to recognise it */
  let h1 = side + 1, h2 = side + 7;
  for (let i = 0; i < N; i++) { h1 = (Math.imul(h1, 0x01000193) ^ (b[i] + 1)) | 0; h2 = (Math.imul(h2 ^ (b[i] + 3), 0x9E3779B1) + i) | 0; }
  const slot = (h1 ^ (h1 >>> 15)) & TTM, canTT = !pieOk;
  let ttm = -1;
  const a0 = alpha;
  if (canTT && tFlag[slot] && tKey[slot] === h2) {
    ttm = tMove[slot];
    if (tDep[slot] >= depth) {
      const v = tVal[slot], f = tFlag[slot];
      if (f === 1) return v;
      if (f === 2 && v >= beta) return v;
      if (f === 3 && v <= alpha) return v;
    }
  }
  let sv = stack[ply];
  if (!sv) sv = stack[ply] = { b: new Int8Array(14), pieOk: false, swapped: false, firstTurn: false };
  sv.b.set(b); sv.pieOk = pieOk; sv.swapped = swapped; sv.firstTurn = firstTurn;
  const me = side, o = side * (n + 1);
  let best = -INF, bm = -1;
  /* order: the move the table remembers, then the moves that give another turn (nearest the store first), then the
     captures (largest first), then the rest */
  const ord = [], key = [];
  if (ttm >= 0 && ttm < n && b[o + ttm]) { ord.push(ttm); key.push(1e6); }
  const ring = 2 * n + 1;
  for (let i = n - 1; i >= 0; i--) {
    const k = b[o + i]; if (!k || i === ttm) continue;
    let w = 0;
    if (k === n - i) w = 1000 + i;
    else if (k < ring) {                               // no full round: the last seed lands at r, counted from pit 0
      const r = (i + k) % ring;
      if (r < n && b[o + r] === 0) {                   // an empty pit of our own; after a turn round the pit opposite got a seed too
        const got = b[2 * n - (o + r)] + (r < i ? 1 : 0);
        if (got > 0 || empty) w = 100 + got;
      }
    }
    let j = ord.length; ord.push(i); key.push(w);
    while (j > 0 && key[j - 1] < w && key[j - 1] < 1e6) { ord[j] = ord[j - 1]; key[j] = key[j - 1]; j--; }
    ord[j] = i; key[j] = w;
  }
  if (pieOk) ord.push(n);
  for (let q = 0; q < ord.length; q++) {
    const m = ord[q];
    const again = make(m);
    let v;
    if (over) v = side === me ? final() : -final();
    else if (again) {
      if (q > 0) { v = search(depth, alpha, alpha + 1, ply + 1); if (v > alpha && v < beta && !stopped) { restore(sv, me); make(m); v = search(depth, alpha, beta, ply + 1); } }
      else v = search(depth, alpha, beta, ply + 1);
    } else {
      if (q > 0) { v = -search(depth - 1, -alpha - 1, -alpha, ply + 1); if (v > alpha && v < beta && !stopped) { restore(sv, me); make(m); v = -search(depth - 1, -beta, -alpha, ply + 1); } }
      else v = -search(depth - 1, -beta, -alpha, ply + 1);
    }
    restore(sv, me);
    if (stopped) return 0;
    if (v > best) { best = v; bm = m; if (v > alpha) { alpha = v; if (v >= beta) break; } }
  }
  if (canTT && (tDep[slot] <= depth || tKey[slot] !== h2 || !tFlag[slot])) {
    tKey[slot] = h2; tVal[slot] = best; tDep[slot] = depth > 120 ? 120 : depth; tMove[slot] = bm;
    tFlag[slot] = best <= a0 ? 3 : best >= beta ? 2 : 1;
  }
  return best;
}
/* The value of every move in the position, searched to the same depth, best first. With onlyBest the moves after
   the first are only searched far enough to know they are not better (their value is then an upper bound): much
   faster, for a level that plays the best move. order: the moves of the last round, best first. */
function rootScores(depth, onlyBest, order) {
  const sv = state(), out = [];
  let alpha = -INF;
  const list = order ? order.filter(m => legal().indexOf(m) >= 0) : legal();
  for (const m of list) {
    const me = side, again = make(m);
    let v;
    const lo = onlyBest ? alpha : -INF;
    if (over) v = side === me ? final() : -final();
    else if (again) v = search(depth, lo, INF, 1);
    else v = -search(depth - 1, -INF, -lo, 1);
    load(sv);
    if (stopped) return null;
    out.push({ move: m, score: v });
    if (v > alpha) alpha = v;
  }
  out.sort((x, y) => y.score - x.score);
  return out;
}
/* think({ depth, time, noise, rand }): deepen until the depth or the time (ms) is reached.
   noise: a random amount (in hundredths of a seed) added to every move before choosing; rand: the chance of a move
   picked blindly; best: only the best move matters (its value is exact, the others are bounds). Gives { move, score, depth, nodes, lines (every move with its value, best first), exact }. */
function think(o) {
  o = o || {};
  const moves = legal(); if (!moves.length) return null;
  ttInit(); nodes = 0; stopped = false;
  const t0 = Date.now(), maxD = o.depth || 99;
  deadline = o.time ? t0 + o.time : 0;
  let lines = null, reached = 0, exact = false;
  for (let d = 1; d <= maxD; d++) {
    const r = rootScores(d, !!o.best, lines && lines.map(l => l.move));
    if (!r) break;
    lines = r; reached = d;
    if (o.info) o.info({ depth: d, score: r[0].score, move: r[0].move, nodes });
    /* nothing left to find when the last round met no position that had to be estimated */
    if (d >= 2 * total) { exact = true; break; }
    if (deadline && Date.now() - t0 > o.time * 0.55) break;
  }
  deadline = 0;
  if (!lines) lines = moves.map(m => ({ move: m, score: 0 }));
  let pick = lines[0];
  if (o.rand && Math.random() < o.rand) pick = lines[Math.random() * lines.length | 0];
  else if (o.noise) {
    let bv = -INF;
    for (const l of lines) { const v = Math.max(-1500, Math.min(1500, l.score)) + (Math.random() * 2 - 1) * o.noise; if (v > bv) { bv = v; pick = l; } }
  }
  return { move: pick.move, score: pick.score, best: lines[0].score, depth: reached, nodes, ms: Date.now() - t0, lines, exact };
}
/* The largest catch the player behind a row could make in one sowing if it were that player's turn on the given
   board: { n, pit (the pit to sow from), at (the cell that would be emptied on the other side) }. For hints. */
function threat(arr, row) {
  const s = state(); let best = { n: 0, pit: -1, at: -1 };
  for (let m = 0; m < n; m++) {
    b = Int8Array.from(arr); side = row; over = false; pieOk = false;
    if (!b[row * (n + 1) + m]) continue;
    const steps = []; make(m, steps);
    for (const x of steps) if (x.t === 'cap' && x.n > best.n) best = { n: x.n, pit: m, at: x.opp };
  }
  load(s);
  return best;
}
/* Solve the position to the end (small boards, or few seeds left): the value with best play from both sides, in seeds */
function solve() {
  ttInit(); nodes = 0; stopped = false; deadline = 0;
  const r = rootScores(120, false, null);
  const v = r[0].score, d = Math.round((v - (v > 0 ? WIN : v < 0 ? -WIN : 0)) / 100);
  return { margin: d, lines: r.map(x => ({ move: x.move, margin: Math.round((x.score - (x.score > 0 ? WIN : x.score < 0 ? -WIN : 0)) / 100) })), nodes };
}
/* Count the positions after d sowings (a move that gives another turn counts as one sowing, like any other), and the
   games that ended on the way: the check of the rules against a second, independent program. */
function perft(d) {
  let ended = 0;
  function go(k) {
    if (over) { ended++; return 0; }
    if (k === 0) return 1;
    const sv = state(); let c = 0;
    for (const m of legal()) { play(m); c += go(k - 1); load(sv); }
    return c;
  }
  const c = go(d);
  return { leaves: c, ended };
}
setup({});
return { setup, set, play, legal, look, threat, state, load, think, solve, perft, WIN,
  side: () => side, over: () => over, at: i => b[i], pits: () => n,
  /* which player sits behind a row: 0 the player who began, 1 the other (they change after a swap) */
  owner: s => swapped ? 1 - s : s };
}
