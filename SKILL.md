---
name: make-3d-game
description: Build a new, polished 3D browser game from an idea, on the same engine and to the same quality bar as Saucer Derby (three.js, no build step, everything procedural, runs offline with a double-click). Use whenever the user wants to make, prototype or generate a 3D game or playable 3D scene of any genre, including platformer, shooter, arena brawler, flying, racing, sports, puzzle, exploration or tower defence, or says things like "make me a game where...", "I have a game idea", "turn this into a 3D game", "another one like Saucer Derby", even if they never mention three.js or this skill. Also use to upgrade the look or feel of a game that was built with it.
---

# Make a 3D game

The user has many game ideas and wants every one to land at the quality of Saucer Derby, whatever the genre. That game's quality came from two things. One is an engine: HDR rendering, effects, synthesised sound, input and round flow. The other is a set of craft habits applied to every detail. This skill carries both.

**The engine is shipped, so do not rewrite it.** `assets/starter/` is a complete, running game. Copy it, keep the engine, replace the game. Retyping it from memory is slow and loses tuning that took many passes.

**Everything is in this folder.** three.js, the fonts and the engine are bundled, so making and playing a game needs a browser and nothing else. Keep it that way: no CDN links, web fonts, packages or downloaded assets in the games either. `?check` fails a game that loads anything from the internet.

**Consistent quality does not mean the same look.** Every game needs its own world, palette, typeface, hero, tune and jokes. If a screenshot could be mistaken for the starter or for Saucer Derby, the job is not finished.

## Files

| Read | When |
|---|---|
| `references/engine.md` | Before writing any code. The API, the hooks, and the mistakes that cost time |
| `references/craft.md` | Before designing. World, light, colour, materials, impact, camera, sound, words |
| `references/genres.md` | Once you know the genre. What replaces the cars |
| `references/saucer-derby.md` | For why the stack is what it is, and an index of advanced techniques in the original (dents, crowds, jumbotrons, planets, force fields, black hole) |
| `references/saucer-derby.jpg` | Look at it before judging your own screenshots. That is the bar |

`references/saucer-derby.html` is the original game, changed only to load the bundled library and fonts. Its lines are very long: use the index, then read only the lines you need.

## Workflow

### 1. Pin down the idea

Write a short brief and show it to the user in a few lines. Fill gaps with your own choices; ask only if the idea cannot be read two sensible ways without building two different games.

- **Verb**: the one thing the player does constantly, and why it feels good.
- **Two or three actions** that bend the verb, at least one on a cooldown or a resource. More than three does not fit two thumbs.
- **Round**: 1 to 3 minutes, a clear end, harder next time.
- **Twist**: something that changes the arena mid-round. Saucer Derby's is a black hole.
- **World**: a specific place with one enormous thing in the background.
- **Hero**: recognisable as a silhouette.
- **Running joke or tone**: it shows up in names, signs, loading lines and result screens.
- **Look**: a sun direction, a horizon colour, three palette colours and a display typeface, all different from the starter.

### 2. Copy the starter

```bash
cp -R <this-skill>/assets/starter <game-folder>
cat <this-skill>/assets/fonts/{<display>,<body>}.css > <game-folder>/lib/fonts.css
```

Choose the typefaces from the list in `craft.md`, then set `--disp`, `--body` and `FONTS` to match.

Work in a new folder or repo for each game. Blocks marked `═══ GAME` are yours to change. Blocks marked `─── ENGINE` are to be used as they are; extend one only when the game truly needs it.

Do not read the whole starter. `engine.md` covers the engine, so read only the GAME blocks: `grep -n "═══" index.html | cut -c1-120` finds them. The largest runs from "GAME: everything below" to "ENGINE: boot". Engine lines are long, so pipe anything you read there through `cut -c1-400`, and never open the files in `lib/`.

### 3. Build in this order, looking at each stage

1. **Config**: `SLUG`, `SUN`, `LOOK`, `WORLD`, `H` and `H_GLSL`, `ACTIONS`, `SONG`, CSS tokens, fonts, title.
2. **World**: sky, giant background thing, ground, landmarks, crowd or life, motes. Take a screenshot with nothing happening. It should already be a picture someone would stop on. Fix the light before adding anything.
3. **Movement**: hero, verb, camera. This is most of whether the game is fun. Tune it until it is good with no enemies and no score.
4. **AI player**: `control()` must be able to play the hero whenever `playing()` is false. The title screen is the real game playing itself, and the checker uses the same AI, so this is not optional.
5. **Rules**: opponents or goals, win and lose, the twist, rising difficulty.
6. **Impact**: every hit gets all its layers (see craft.md).
7. **Sound, words, touches**: tune, sound effects, names, shouts, results.

### 4. Check it, then look at it

Open `<game-folder>/index.html?check` in any browser you can drive, wait a few seconds, and read the text of `#check` (or run `await GAME.check()` on the open page). The game plays three rounds at high speed with its own AI, then goes through start, keys, pause, losing and restarting as a person would. It fails on errors, NaN positions, rounds that never end and anything loaded from the internet.

Then take screenshots of: the title, the countdown, two moments of play, the results, watch mode, and a phone size (390 by 844). `GAME.setAuto(true); GAME.begin(1)` starts a round with the AI playing, and calling `GAME.step(1/60)` in a loop skips ahead.

If Node 22 or later and Chrome are installed, one command does all of that in about ten seconds, with the internet blocked, and adds the frame rate. It is a shortcut, not a requirement:

```bash
node <this-skill>/scripts/check.mjs <game-folder>/index.html --out <scratch-folder>
```

**Open the screenshots.** A pass only means nothing broke. Compare them with `references/saucer-derby.jpg`, name the weakest thing in each, and fix it. Expect at least three rounds of this; the first version is never at the bar.

Read `won` and `title` for each round as well: a round the AI loses still passes. If it always loses, watch it play, because it is usually stuck on something.

The automatic screenshots show whatever the AI happened to be doing, and may miss the twist. Trigger the twist yourself and look at it (`--do` in the script does this).

The check cannot tell whether the controls feel right or whether a person can win. Drive the player's own keys in a browser for that. `idleRoundEnds` is how long a round lasts when nobody touches anything; "never" is fine only if the game has no pressure by design.

### 5. Hand over

Say how to run it (double-click `index.html`; keep `lib/` beside it), the controls, and anything you did not test. To share or publish it as a single file, run `sh <this-skill>/scripts/pack.sh <game-folder>`, which writes `game.html`. Offer nothing as tested that was not.

## The bar

Judge against this before showing the user. Each line is something Saucer Derby does.

- [ ] A still frame from the title screen works as a poster: near, middle and far, one light direction, one giant thing in the distance
- [ ] The game plays itself behind the title, filmed by the director camera
- [ ] The hero reads at a glance, front and back, and is made of at least six distinct parts
- [ ] Something always moves: motes, lights, crowd, cloth, idle animation
- [ ] The ground is not one flat colour, and it keeps marks of what happened
- [ ] Big hits have sparks or dust, pieces, light, shake, sound and a mark; the biggest also have slow motion
- [ ] Things break along their own shape and leave pieces you can run into
- [ ] The camera never ends up inside geometry
- [ ] A new player understands the goal from the countdown line and the on-screen keys
- [ ] Rounds end, results name a few numbers worth beating, and "again" is one press
- [ ] It opens with a double-click and the internet off
- [ ] Keyboard, touch and controller all work, from the one `ACTIONS` table
- [ ] 60 frames a second at Full on a laptop, under about 600 draw calls
- [ ] Every word on screen belongs to this game: none of the starter's text, fonts, palette or tune is left
