# SlyMancala

**Mancala in its best known form, Kalah, against the computer: sow, count and capture, in the browser.**
A single HTML file: no account, no cookies, no analytics, and nothing is sent to anyone. Can be installed as an app and works offline. Dutch and English.

Not live yet. Planned address: **https://slysolutions.nl/mancala/** (repository `SlySolutions/mancala` when it goes to GitHub).

*Nederlands: zie [README.nl.md](README.nl.md). Design decisions (Dutch): [docs/BESLISSINGEN.md](docs/BESLISSINGEN.md).*

## The game

Kalah, called kalaha in the Netherlands. Two rows of six pits and a store for each player; four seeds in every pit (three to six can be chosen).

1. Pick a pit on your side, take all its seeds and sow them against the clock, one per pit. Your own store counts, the opponent's store is skipped.
2. Last seed in your own store: you move again.
3. Last seed in an empty pit on your side with seeds opposite: you capture them, together with your last seed.
4. When one row is empty the game ends; what is left in the other row goes to the store of whoever sits on that side.
5. Most seeds wins. A draw is possible.

Two variants people play at home, as switches under "New game", both off by default: capture also when the pit opposite is empty, and the swap rule (after the first turn the second player may switch sides instead of sowing, which takes away the big advantage of moving first).

## What it does

- Six levels: Sower, Counter, Raider, Planner, Master and Oracle. The three lowest make human mistakes on purpose (a random amount added to the value of every move, and now and then a blind move); the highest search as deep as the time allows.
- You start or the computer starts; two players on one device; or watch the computer play itself.
- The sowing shown seed by seed, in four speeds or off (off by default when the device asks for reduced motion). The number of seeds is always on every pit and store.
- The board lies on a wide screen and stands on a phone (two columns of six, your store at the bottom); either can be fixed in the options. Below 520 pixels the eight columns of a lying board make the pits too small to count.
- Hint in three steps behind a slider: the chances ("there is a move that gives you an extra turn", "the opponent threatens to capture 5 seeds"), the idea ("this move captures 4 seeds", "this move takes 6 seeds out of danger") and the pit, with what to expect with good play. A hint counts once per position.
- Coach on a blunder: when your move costs three seeds or more, or gives the win away, a card on the board says so before the computer answers, names the better pit and why, and offers to take it back.
- Analysis after the game: how many of your moves were the best or nearly, and your biggest miss with the better pit (tap it to jump to that position).
- Back and forward through the game, a share link to the position, score per level, sound, keys (1 to 6 sow from that pit).
- The rules on the page itself, following the variants and the board direction.
- Themes: auto, light, dark and nerd, in the slysolutions.nl style.

### Nerd mode

Square seeds on a terminal-green board, 8-bit sounds, `search.tree` with the value the computer gave every move (a bar from the middle, the chosen one in orange, the depth, nodes and time), and `engine.log` with every move and a `perft 1-7` button that counts the move sequences of the current rules again in the page.

## The engine

Everything is in `src/engine.js`, own work without dependencies, one function that can run in a Worker.

- **Board** as 14 cells in the order the seeds travel: South's pits 0 to 5, South's store 6, North's pits 7 to 12, North's store 13. A move is a pit number; with the swap rule the swap is move 6.
- **Search**: alpha-beta with iterative deepening, a table of positions (two 32-bit hashes, depth and bound), moves that give another turn first, then captures by size, and a narrow window for the moves after the first (PVS). A move that gives another turn does not cost depth, so a chain of extra turns is always searched to its end.
- **Value**: the difference between the stores, plus small terms for seeds on your side and pits that give another turn; once a store holds more than half of all seeds the game is decided and the value says so.
- **Levels 5 and 6** search the first move fully and the others only far enough to know they are not better, which roughly doubles the depth in the same time. In 2 seconds the Oracle searches about 12 turns deep from the start.

## Privacy by design

Nothing is sent to anyone. Fonts, pictures and sounds are inside the one HTML file, and the page's own code cannot make a connection: the Content Security Policy is `default-src 'none'` without `connect-src`. The engine runs in a Worker made from the page's own code (a blob), so there is no second script to fetch.

What the browser does fetch, and only from the page's own folder: the page, and for installing and offline use `manifest.webmanifest`, `sw.js` and three icons. Those requests carry no game, no settings and no identifier.

- Settings, the running game and the score are kept in the local storage of the browser (`slymancala_v1`). The theme (`bb_theme`) is shared with the other Sly apps.
- A share link carries the game after the `#` (moves, opponent, level, seeds and variants); a browser never sends that part to a server. A damaged link is refused or played up to its first impossible move.

## Tested

- `python3 test/run.py`: the rules against a second program (`test/rules.py`), written apart and on another plan (two rows seen from the player to move, a ring of positions). Both count the move sequences from the start position, an extra turn counting as a move, and the games that end on the way: equal for Kalah(6,4) to 7 moves (114,430) and, with `--deep`, to 9 (2,763,489), and for empty capture, three, five and six seeds, four pits and three pits. Both solve small boards to the end (one to three pits with one to six seeds, four pits with one to three seeds, both capture rules), with the same result for every first move. Against the published solution of Kalah(6,4) (Wikipedia, "Kalah", the table by Mark Rawlings) the engine at depth 11 puts the six first moves in the same order (3, 6, 4, 5, 2, 1), and after pit 3 the second sowings too (6, 5, 4, 2, 1).
- `python3 src/kit/check.py`: opens the built page in Chrome without a window. No errors, every request goes to the page's own folder, all themes at 375 pixels wide, both languages, offline, the button for a new version, and the game's own check (`src/check.js`): an extra turn, a hint in steps counted once, the computer answering from a Worker, take back and forward, the share link, the swap rule, four random games for two, perft in the page, the coach and taking back from it, a whole game against the computer with the analysis afterwards, and the computer playing itself.
- `python3 test/games.py`: 60 games played to the end through the page with random moves, all seed counts and both variants (with swaps); after every sowing the board in the page equals the board of the second program, no seed is lost, and every game comes back from its share link. Then every level against the one below it from random openings, each opening played with both sides: each level wins clearly (Oracle against Master is the closest, about 14 to 9 of 24).

Not tested: the game on a real phone (tested in a phone-sized window), and the exact solved value of the full game: the engine does not reach the end of the game from the start in a few seconds; that takes an endgame database of billions of positions.

## Build

```
python3 src/make_icon.py --sheet
python3 src/make_og.py
python3 src/build.py
python3 src/kit/check.py --shots docs/shots
python3 test/run.py
python3 test/games.py
python3 test/shots.py
```

SlyMancala is built with the Sly kit, of which `src/kit/` holds a copy (version in `src/kit/VERSION`; do not change the copy, renew it from the kit). `build.py` reads `src/game.json` and writes `site/mancala/`: `index.html` (about 200 KB) with fonts, styles and scripts inside and the CSP hashes worked out, plus `sw.js`, `manifest.webmanifest` and `.htaccess`. `make_icon.py` writes the icons (`--sheet` also writes `docs/icon-sheet.png` with the three designs side by side), `make_og.py` the share image; both need Pillow. `test/shots.py` makes `docs/design.png`. The checks and tests need Chrome or Chromium.

Deploy: upload the files in `site/mancala/` to `public_html/mancala/`, one file at a time and `index.html` last; after a change to the page only `index.html`.

The game's own files: `src/engine.js` (rules and search), `src/app.js` (the page), `src/body.html`, `src/game.css`, `src/game.json`, `src/check.js`, and `test/` (second program and tests).

## License

CC BY-NC-SA 4.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE). The name "SlyMancala" and the Sly Solutions logo are not covered by that license. The Manrope and Space Mono fonts keep their own license (SIL Open Font License 1.1). Kalah itself is a classic game, free for anyone to play and build.

A Sly Solutions project · https://slysolutions.nl
