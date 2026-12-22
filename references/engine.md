# Engine reference

The game and engine live in one module in `index.html`, so all names below are in scope. `lib/three.js` sets the global `THREE` (core only, no add-ons) and `lib/fonts.css` holds the fonts. Units are metres, seconds and radians. Y is up. Yaw 0 faces +Z: forward is `(sin(yaw), 0, cos(yaw))`.

Contents: [Config](#config) · [Hooks](#hooks) · [World](#world) · [Movement](#movement) · [Effects](#effects) · [Camera](#camera) · [Input](#input) · [HUD](#hud-and-flow) · [Sound](#sound) · [Materials](#materials) · [Performance](#performance) · [Mistakes](#mistakes-that-cost-time)

## Config

| Name | What it sets |
|---|---|
| `SLUG` | Prefix for saved settings. Change it, or games on one address share them |
| `SUN` | Direction to the key light. Low and sideways gives long shadows |
| `LOOK` | Exposure, colour grade, bloom, haze, sun shafts, light colours, `mirror`, `shadowBox` |
| `WORLD.size` | Metres covered by the paint and burn maps, centred on the origin |
| `WORLD.camMax`, `camMin` | Director camera stays inside this radius and above this height. Set `camMin` when there is water |
| `H(x,z)` / `H_GLSL` | Ground height, in JS and again in GLSL. The GLSL one only fades smoke near the floor, so with several platforms `return -50.;` is fine |
| `ACTIONS` | Drives keys, touch buttons, controller, cooldown rings and key hints. `pad` numbers: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT. Optional `mouse: 0` for left click with `MOUSELOOK` |
| `MOVE`, `MOUSELOOK` | Wording for movement; pointer lock and right-stick look |
| `SONG` | Tune as data: root (MIDI), chords per bar, eight steps a bar |
| `LOAD`, `READY`, `FONTS` | Loading steps with their lines, start button text, fonts to wait for |
| `GO`, `roundBrief()` | Countdown words. `roundBrief` is where the player learns the goal |

`Q` is the quality level (2, 1, 0). Scale counts with it: `Q === 2 ? 60 : Q ? 40 : 20`. `CALM` is reduced motion, `TOUCH` is a touch device.

## Hooks

The engine calls these. All must exist.

```
buildWorld() buildCast()      through LOAD, once
resetRound()                  every round, title included. Put everything back
control(dt)                   input or AI. dt is 0 during the countdown
physics(dt)                   fixed 1/120 s. Movement and collisions only here
dress(dt)                     copy state to meshes; trails, glows, ambient effects
rig(dt)                       player camera, normally one RIGS call
hudFrame()                    every frame while playing
pushers()                     [{pos, vel, r}] that shove debris
cast()                        [{pos, vel}] the director films, most interesting first
```

`game.mode` is `title`, `watch`, `play` or `over`. `playing()` is true only when a person has the controls, so branch on it for input versus AI. `game.time` is game time and slows with slow motion.

Call `endRound(won, title, stats, againLabel?)` once when it is decided. It works in every mode; title and watch restart by themselves.

## World

- `bakeSky(glsl)`: set `c` from direction `p`. `fbm`, `n3` and `sun` are available. Runs once, so spend freely.
- `addSun(color, halo, power, size)`, `addStars(n, brightness, minY)`, `addMotes(color, n, radius, top)`. Add your own far objects to `sky`, which follows the camera, so they never get closer.
- `buildGround({radius | w,d, lo, hi, inkA, inkB, metal, bump, flow, paint, surface})`. The mesh is shaped by `H`. `flow` above 0 ripples like water (.3 calm, .8 choppy).
- **Marks, glows and shock rings show only on this ground**, not on props or platforms. If the play surface is raised, make `H` include it. If the ground is water with platforms above, let `H` be the water, use `solid*` for the platforms, and draw marks on platforms with your own small decal meshes or a canvas texture.
- `surface` is GLSL that sets `al`, `fRough`, `fMetal` from `vW` and noise `n1 n2 n3`; the default is worn plates. Recipes in craft.md.
- `paint((g, k) => ...)`: canvas mask, origin at the centre, `k` pixels per metre. Red is the first ink, green the second, blue is grooves.
- `bakeEnv(lamps)`: reflections and ambient light come from the sky plus the cards that `lamps(card)` places. Metal looks dead without a few bright cards.
- `glow(slot 0-7, pos, color, power)`: coloured pool of light on the ground under a thing. Set power 0 when it dies.
- `burn.stamp(x, z, size, scorch, heat, scratch, rot, squash)`: permanent marks. Heat glows orange, so pass 0 when nothing is burning. Skid: small, `squash` .25, along the motion.
- `add(geo, mat, shadow)`, `merge([...])`, `at(geo, x,y,z, rx,ry,rz, scale)`, `tint(geo, hex)`, `lathe(points)`, `glowMat(color, k)`.
- `post.feed` is the live picture as a texture, for screens inside the world.
- Worlds wider than `shadowBox`: call `followSun(hero.pos)` in `dress`.

## Movement

- `solidBox(x,y,z, hx,hy,hz, yaw)`, `solidCyl(x,z,r,y0,y1)` add colliders and return them. Change `x`, `y`, `z` to move one (it does not carry riders). Box sizes are half-extents, and `yaw` turns the same way as `mesh.rotation.y`.
- `moveBody(b, dt, gravity, bounce)` moves a sphere-shaped `{pos, vel, r}` against ground and solids. `bounce` applies to both, above 3 m/s. There is no rolling friction: multiply `vel` by `exp(-dt * k)` while `b.ground`. Then read `b.ground`, `b.air` (seconds since the ground, so `b.air < .12` allows a late jump) and `b.hit` (impact speed).
- `cast3(from, dir, far)` is a ray against solids and ground; returns a distance. Use it for shots and sight lines. Test moving things yourself with a point-to-line distance.
- Vehicles with real tumbling need a rigid body: take `Ship`, `stepShip` and `collide` from the original.

## Effects

| Call | Use |
|---|---|
| `impact(p, k, dir, colors, hot)` | A complete hit, `k` 0 to 1. `hot=false` for soft or magical things: dust instead of fire, no scorch |
| `explode(p, size, color)` | The big one |
| `shatter(obj, n, speed, vel, heat)` | Breaks a group's real meshes into flying pieces and hides it. Set `visible = true` again in `resetRound`. Skips shader materials and arrays of materials |
| `sparks.burst(p, n, dir, speed, spread, size, [r,g,b])` | Streaks that bounce |
| `sparks.add(x,y,z, vx,vy,vz, size, seconds, r,g,b, gravity)` | One streak, for streams and suction |
| `puffs.fire(...)`, `puffs.smoke(p, vel, s0, s1, t, alpha, r,g,b, rise)` | Smoke is also dust, snow, spray, pollen |
| `shards(p, n, dir, speed, colors, heat)` | Small tumbling scraps |
| `addDebris({mesh, pos, vel, r})` | Any mesh as a loose object |
| `trail([r,g,b], width)` then `.at(pos, strength)` each frame | Motion ribbons |
| `zap(a, b, life, width, color, jag)` | Lightning; `jag` 0 is a laser |
| `shock(p, power)`, `flash(p, color, power)`, `scatter(p, radius, k)` | Lens ripple, light, push debris |
| `shake(p, k)`, `slowmo(scale, seconds)`, `cheer(k)` | Feel. `U.excite` rises with `cheer`, so shaders can react |

`post.u.hurt`, `.blur` and `.flash` (each `.value`, 0 to 1) are red edges, speed blur and white-out. Ease them back down in `dress`.

## Camera

`RIGS.follow(pos, yaw, dt, opts)`, `RIGS.above`, `RIGS.side`, `RIGS.eyes`. Widen `fov` with speed. For your own rig set `cp` and `cl`, call `unblock(from, cp)`, then `settle(dt, stiffness, fov)`. `cam.yaw` turns input into world direction, as in the starter's `control`.

`SHOTS` are the director's. Add one that shows off your background, and replace any that do not suit the place: `SHOTS.floor = {T: 5, go(c, [a, b], t) { cp.set(...); cl.copy(a.pos); return fov; }}`. `SHOTS.orbit` frames the title poster, so override that one first. `catchBang(p)` on big moments makes it cut there. `cam.lock = 'duel'` holds one shot while you look at it.

## Input

`input.x`, `input.y` (forward is positive), `input.held(id)`, `input.hit(id)` (true for one frame), `input.lookX/lookY`. Read them only in `control`: `physics` may run zero or several times a frame.

## HUD and flow

`hud.goal(big, small)`, `hud.meter(value, max, label, warn = .3)` (use `warn` 0 for strokes, ammo or anything that is not health), `hud.action(id, readiness 0-1, active)` (the button prints the action's `id`, the title screen its `does`), `hud.tag(key, pos, name, fraction | null, color)`, `shout(big, small, priority)` (only during `play`). Leave the health meter out by hiding `#me` if the game has no health.

## Sound

`sfx.hit`, `boom`, `thud`, `whoosh`, `hop`, `pickup`, `zap`, `nope`, `beep`. `sfx.loop(id, wave | 'noise', freq, volume, cutoff)` every frame for engines, wind, rolling. Your own:

```js
const honk = sfx.safe(p => { const g = sfx.place(p); sfx.tone(g, 'sawtooth', 220, 180, .01, .3, .4); sfx.nz(g, 'bandpass', 900, 500, 2, .01, .1, .3); });
```

A sound that throws is skipped, with a console warning that starts `sound:`.

## Materials

Extend three's materials with `onBeforeCompile` rather than writing lighting by hand, so shadows, environment and flashes still work. The ground and the original's `hullMaterial` show the pattern. Shader materials must output linear HDR; values above 1 bloom.

## Performance

The engine lowers resolution by itself when frames run late, so a blurry picture means the game is too heavy. The mirror pass draws the scene twice.

- Merge static props that share a material. Instance anything repeated more than about ten times.
- `mesh.layers.set(L_NOREFLECT)` for small, distant or transparent things.
- `LOOK.mirror = false` when the ground is not shiny.
- Never create point lights during play: it recompiles every material. Use `flash` and `glow`.
- No `new` in per-frame loops over many things. Use the scratch vectors `t1` to `t7`.

## Mistakes that cost time

- **Scratch vectors are shared.** `impact`, `explode`, `moveBody` and the camera overwrite them. Pass `p.clone()` if you need the value afterwards.
- **`H` and `H_GLSL` disagree**: smoke vanishes or cuts off in a line.
- **`H` returns -1e3 exactly at the mesh edge**: the rim tears. Start the void half a metre outside.
- **Reflections only work at y = 0.** Keep shiny ground flat and at zero.
- **State left over between rounds.** Anything changed in play must be reset in `resetRound`, including `visible`, scale, materials and solids.
- **A new effect hitches the first time.** Show it once during `LOAD` so its shader compiles.
- **`random()` against a fixed number** in per-frame code changes with frame rate. Use `random() < dt * perSecond`.
- **Props placed exactly on the ground** show a line of light underneath. Sink them 0.1 m.
- **Template strings hold GLSL.** Numbers need a decimal point: `2.`, not `2`.
