# Saucer Derby, taken apart

## Stack, and why

| Choice | Why | Keep? |
|---|---|---|
| One `index.html`, no build | Opens anywhere, publishes as a single page, nothing to rot | Yes. The starter keeps three.js and fonts beside it in `lib/`, and `pack.sh` folds them in |
| three.js 0.187.0, pinned. The original loads it from a CDN | Mature renderer; pinned because the shaders patch its internal chunks, which change between versions | Yes. The skill bundles that version, so games work offline. Upgrade only on purpose, then look at everything again |
| Only the core module, no add-ons | Its own post-processing is smaller and tuned to this look | Yes |
| No models, textures or audio files | Loads in seconds, no licences, everything can react and break | Yes by default. Add a file only if the user brings one |
| Hand-written physics at a fixed 120 Hz | A few bodies with exaggerated rules. A physics library makes it realistic, which is not the same as fun | Usually. A library earns its place for stacks, ropes or ragdolls |
| HTML and CSS for menus and HUD | Sharp text, accessible, cheap to restyle | Yes |
| Synthesised Web Audio | Pitch and tone follow the action | Yes |
| Settings in `localStorage`, no server | Nothing to host | Yes, until a game needs multiplayer |

## Decisions that make it look and feel expensive

1. **HDR from end to end.** The scene renders to half-float. Bloom is six wide levels mixed in at 7%, so it looks like a lens. ACES-style grade, tinted blacks, vignette and grain come last.
2. **The floor is the hero.** Worn paint, a planar reflection blurred by roughness, coloured light from each ship, and a live map that keeps scorch, heat and scratches.
3. **Smoke at half resolution**, sorted, lit by the sun, faded against scene depth. Large soft fire without the cost.
4. **Reflections come from the scene.** The environment map is baked from the real sky plus cards where the lamps are.
5. **The world reacts.** One `excite` number drives crowd jumping, camera flashes, chaser lights and crowd noise.
6. **Damage is physical.** Vertices move, paint tears to glowing metal, parts fall off, and wrecks split along the dented shape.
7. **The title screen is the game**, playing itself, filmed by a director that looks for the next crash.
8. **It defends its frame rate.** A governor trades resolution for smoothness, and tells a slow machine from a capped browser.
9. **No first-time hitches.** Every shader compiles behind the loading line.
10. **Manners.** Reduced motion, pausing when hidden, touch, controller in menus, private browsing, a message when WebGL 2 is missing.

The starter has 1 to 5 and 7 to 10 built in. For 6 it has `shatter`, which works on anything; true denting is below.

## Technique index

Lines in `saucer-derby.html`. This copy loads the bundled three.js and fonts, so it plays offline; its small text uses Barlow where the original uses Saira. Lines are long, so read narrow ranges.

| Lines | Technique | Reuse it for |
|---|---|---|
| 262-283 | Nebula baked to a cube map | Any space sky |
| 300-350 | Gas giant with storms, atmosphere, ring shadows | Planets, moons |
| 358-390 | Lumpy rocks with triplanar detail, instanced | Boulders, asteroids, ice |
| 435-456 | Floor paint with lettering round a ring | Courts, roads, logos |
| 513-522 | Scrolling advert texture | Signs, tickers |
| 545-548 | Chaser bulbs | Fairgrounds, runways |
| 569-590 | Reacting instanced crowd | Any audience, flowers, city windows |
| 591-598 | Camera flashes in the stands | Glints, fireflies |
| 600-607 | Jumbotron showing the live game (`post.feed` in the starter) | Screens, mirrors, portals |
| 609-623 | Floodlight masts and light cones | Lighthouses, stages, searchlights |
| 625-635 | Tesla pylon orb | Energy, magic, reactors |
| 637-647 | Force field that lights up where it is hit | Shields, bubbles, borders |
| 671-693 | Paint jobs drawn on canvas | Liveries, team kits |
| 695-715 | Paint that tears to glowing metal | Armour, vehicles |
| 741-742 | Glass that is clear in the middle and bright at the edge | Domes, bottles, visors |
| 743-744 | Swirling engine glow | Portals, thrusters |
| 746-758 | Small character with a loose head | Any creature |
| 761-808 | Hull with bolt-on parts that can be knocked off | Robots, armour, buildings |
| 812-826 | Dent a mesh at a point | Anything soft or metal |
| 831-857 | Split a dented lathe into wedges | Domes, barrels, eggs |
| 860-871 | A cow from tinted primitives in one mesh | Animals, props |
| 959-963 | Tractor beam | Beams, spotlights, abductions |
| 975-985, 1205-1214 | Black hole: disc, pull, collapse | Arena-wide twists |
| 1411 | Black hole bending the picture (in the final pass) | Portals, heat, warps |
| 997-1067 | Rigid disc on six spring jets | Hovercraft, boats, tables |
| 1069-1077 | Disc against disc, with spin and friction | Pucks, coins, bumper cars |
| 1118-1132 | Turning a collision into damage and effects | Any contact combat |
| 1216-1230 | Opponent AI | Any opponent |
| 1301-1326 | Music sequencer with a theremin | Tunes that need more than `SONG` |
| 1361-1366 | Chase camera | Fast vehicles |
| 1372-1381 | Director shots | More `SHOTS` |
