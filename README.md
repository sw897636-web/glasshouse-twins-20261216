# The Glasshouse Twins

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sw897636-web/glasshouse-twins-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sw897636-web/glasshouse-twins-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game entered in the
[make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
"Make the best spot the difference game".

Two cosy glasshouses, almost twins. One scene renderer draws both panels;
the twin flips a handful of named details — a teapot's colour, a missing
butterfly, a clock telling a new time. Tap a change on either picture to
ring it on both.

- Four sets of rising difficulty (7, 8, 9, then 10 differences) across
  morning, rainy noon, dusk lanterns and moonlight.
- Big "left to find" counter, par-time bar, combo scoring, wrong-tap
  +3s penalty with a shake, limited hints that pulse a golden ring and
  cool down, star-rated win card naming everything you spotted.
- Mouse, touch and keyboard (arrows + Enter to aim, H hint, R restart,
  1–4 change set). Sounds are synthesised with WebAudio; no assets, no
  network requests.

Play it: open `game/index.html` in a browser, or serve `game/` with any
static server.

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
`dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.

MIT licensed.
