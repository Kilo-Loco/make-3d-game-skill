# make-3d-game

A [Claude Code](https://claude.com/claude-code) skill that turns a game idea into a 3D browser game, using the engine and the craft rules behind [Saucer Derby](https://github.com/Kilo-Loco/saucer-derby).

[![Saucer Derby](references/saucer-derby.jpg)](https://github.com/Kilo-Loco/saucer-derby)

## Install

```bash
git clone https://github.com/Kilo-Loco/make-3d-game-skill.git ~/.claude/skills/make-3d-game
```

That is all of it: three.js and the fonts are included, and the games run offline.

Then describe a game to Claude Code, or type `/make-3d-game`.

## What is inside

- `SKILL.md`: the workflow and the quality bar. Start here.
- `assets/starter/`: a small running game on the full engine. New games start as a copy of it.
- `assets/fonts/`: 26 typefaces, ready to use.
- `references/`: engine guide, craft guide, advice by genre, and Saucer Derby taken apart, with its source.
- `scripts/`: optional shortcuts. `pack.sh` folds a game into one file. `check.mjs` tests a game in Chrome and saves screenshots; it needs Node 22 or later, and opening `index.html?check` in any browser runs the same test without it.

Games open with a double-click: an `index.html` with a small `lib` folder beside it, and no build step.

## Included work by others

- [three.js](https://threejs.org) 0.187.0, MIT license, in `assets/starter/lib/three.js`
- Fonts under the SIL Open Font License, credited in `assets/fonts/OFL.txt`
