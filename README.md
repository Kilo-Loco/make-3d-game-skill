# make-3d-game

A [Claude Code](https://claude.com/claude-code) skill that turns a game idea into a 3D browser game, using the engine and the craft rules behind [Saucer Derby](https://github.com/Kilo-Loco/saucer-derby).

[![Saucer Derby](references/saucer-derby.jpg)](https://github.com/Kilo-Loco/saucer-derby)

## Install

```bash
git clone https://github.com/Kilo-Loco/make-3d-game-skill.git ~/.claude/skills/make-3d-game
```

Then describe a game to Claude Code, or type `/make-3d-game`.

## What is inside

- `SKILL.md`: the workflow and the quality bar. Start here.
- `assets/starter/index.html`: a small running game on the full engine. New games start as a copy of it.
- `references/`: engine guide, craft guide, advice by genre, and Saucer Derby taken apart, with its source.
- `scripts/check.mjs`: plays a game in Chrome, reports what broke and saves screenshots. Needs Node 22 or later and Chrome.

Games are one HTML file each, built with [three.js](https://threejs.org), with no build step.
