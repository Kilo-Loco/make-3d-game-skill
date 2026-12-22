# Beyond cars

The engine does not care what moves. For each genre: the camera, what `control` and `physics` do, what stands in for a crash, and the trap to avoid.

| Genre | Rig | Movement | The "crash" | Rounds end when |
|---|---|---|---|---|
| Arena brawler | `follow` or `above` | `moveBody`, dash | Hits that launch bodies | One left standing |
| Platformer | `follow` (turn 1.5) or `side` | `moveBody`, solids as platforms | Landings, stomps, breaking blocks | Goal reached or time out |
| First-person shooter | `eyes`, `MOUSELOOK` | `moveBody`; shots with `cast3` plus line distance to targets | Muzzle, tracer (`zap` jag 0), target breaking | Wave cleared or dead |
| Twin-stick shooter | `above` | `moveBody`, aim from `input.lookX/Y` or nearest target | Swarm deaths. Instance the enemies | Survive the clock |
| Flying | `follow`, long and loose | Own integrator: pitch and bank turn the velocity | Near misses, clipping, crashes | Gates or targets done |
| Racing | `follow`, field of view with speed | Arcade: forward force, sideways grip | Scrapes, bumps, landings | Laps done |
| Ball sports, golf, bowling | `follow` the ball, `above` to aim | `moveBody` with bounce on the ball | Contact, the ball dropping in, pins | Holes or frames done |
| Tower defence, tactics | `above`, slow drift | Units on paths, a cursor on the ground | Shots landing, waves breaking | Base falls or waves end |
| Physics puzzle | `above` or `side` | Few bodies, exact rules | Everything collapsing | Solved |
| Exploration, cosy | `follow`, calm | `moveBody`, gentle | Discoveries: light, music, bloom | A set is complete |
| Rhythm, runner | `follow`, fixed yaw | Lanes; timing from the tune | On-beat hits | Song ends |

## Traps

- **Platformer**: a camera that swings while the player lines up a jump. Keep turn low, and draw a small dark disc on whatever is directly below the hero, so the landing spot is clear.
- **First person**: the player sees no hero, so the weapon or hands carry the design. Give them as many parts as a hero, with sway and recoil. The title screen still needs a body for the director to film; hide it with `G.visible = !(game.mode === 'play' && !cam.director)`, not with `playing()`, which is false when the AI plays. Build the view model as a group added to `camera`, and call `scene.add(camera)`. On portrait screens move it farther away; scaling it does nothing. Add a crosshair, and an arrow at the screen edge for threats behind the player. Dragging on the right half looks around on touch screens.
- **Indoors**: the ceiling and the window wall must have `castShadow = false`, or no sunlight gets in. Put the giant thing outside a very large window, light the room with bright `lamps` cards and `glow`, and keep columns out of the AI's straight lines or steer around them.
- **Above**: the background giant is out of frame during play. Put the spectacle in the ground and keep the giant for the title and director.
- **Flying**: speed is invisible without things to pass. Fill the air: clouds, balloons, arches, birds, `addMotes`.
- **Swarms**: over about 30 enemies, use `InstancedMesh` and `shards` on death; keep `shatter` for the big ones.
- **Cosy and puzzle**: skip fire, scorch and heavy shake. `impact(..., false)`, pastel `puffs.smoke`, `sfx.pickup`, bloom and small slow-motion beats give the same richness. The juice stays; the violence goes.
- **Large worlds**: `followSun`, haze to hide the far edge, and build props in chunks so they can be culled.
- **No health or no opponents**: hide the parts of the HUD you do not use. `cast()` can return interesting objects, such as the ball and the hole.

## Difficulty

Use `game.round`. Change behaviour before numbers: more opponents at once, better leading of targets, a second attack, the twist arriving sooner. The first round should be won by most people on their first try.

## Computer players

The original's `think()` (line 1216) is the model: choose a target by score, with a penalty for targets others already chose; steer to where it will be; back off after hitting; avoid hazards; add a slow wobble so it looks alive; scale all of it by one `skill` number. The AI for the player's own character can be the same function.
