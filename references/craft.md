# Craft

How Saucer Derby gets its look and feel, written so it carries over to other games. Numbers are starting points that worked.

## World

**Three depths and a giant.** Near: something the camera passes. Middle: the play space, edged by landmarks. Far: one object far too big, half out of frame, lit by the same sun. In Saucer Derby it is a ringed planet; elsewhere it could be a storm, a sleeping titan, a dam, a cathedral, a wave. It gives scale, and tells the player which way they are facing.

**An edge with a reason.** Banked rim, cliff, hedge, water, crowd. The player should never meet an invisible wall in open ground.

**Spectators or life.** Hundreds of tiny instanced figures that bob, jump and glow with `U.excite` make a world feel inhabited for one draw call. Original lines 569 to 598. They can be birds, mushrooms, windows or robots.

**Signs and names.** Painted lettering, adverts and numbers make a place feel real. Draw them with canvas in the display typeface.

**Build from recipes, not primitives.** A bare sphere or box reads as a placeholder. Use lathes with 8 to 12 profile points, bevelled extrusions, tubes on curves and squashed spheres, merged. Then add the small second layer: rivets, rims, bolts, straps, lights. A hero wants at least six distinct parts and one that wobbles: antenna, scarf, ears.

## Light and colour

- One warm key light, low (15 to 40 degrees up), with a cool or complementary fill. The hemisphere light stays weak, near .55.
- **Sun in the background** (sunsets): everything facing the camera is in shade. Raise the hemisphere light to about 1 and add a weak directional light from behind the camera with no shadow, then lower `exposure` and raise `contrast` until the sky has colour again. Or put the sun to one side and paint the glow in `bakeSky`.
- Choose the horizon colour first. `LOOK.haze` equals it, which ties ground, distance and sky together. Density about .002 for open air, 0 in space, .01 and up for fog.
- Blacks have a colour: `shadowTint` is a few thousandths of the palette's cool colour.
- About 60% quiet surroundings, 30% second colour, 10% saturated. The saturated part belongs to the hero and to things that matter in play.
- Only light sources go above 1. Lamps 5 to 16, engine glows 3 to 7, the sun 70. If everything blooms, nothing does.
- Albedo stays between about .03 and .8. Pure black and white look like missing textures.
- Put 3 to 6 bright cards in `lamps`, where the visible lamps are. That is what makes paint and metal look expensive.

## Surfaces

Nothing is evenly rough. Mix two scales of noise into roughness and colour, and wear paint away with a third. Vehicle and toy paint: `MeshPhysicalMaterial`, roughness .3, clearcoat 1, clearcoatRoughness .04. Chrome: metalness 1, roughness .07, envMapIntensity 2.

`surface` recipes for `buildGround`. Each sets `al`, `fRough`, `fMetal`:

```glsl
// grass (mirror: false, bump 1.6)
float m=n1.r*.6+n2.g*.4;al=mix(uLo,uHi,m)*(.7+.6*n3.a);al=mix(al,uInkA,fPaint.r*.9);al=mix(al,uInkB,fPaint.g*.9);fRough=.9;fMetal=0.;
// sand or snow (mirror: false). Snow: lift uLo and uHi, fRough .6
float w=sin(vW.x*1.6+n2.r*9.+n1.g*14.)*.5+.5;al=mix(uLo,uHi,w*.35+n1.b*.65);al*=.92+.16*n3.a;fRough=.95-.1*w;fMetal=0.;
// ice (mirror: true, bump .3)
float cr=smoothstep(.06,.0,abs(n2.r-.5))*.6;al=mix(uLo,uHi,n1.r)+cr*.15;fRough=.06+.25*n1.g+cr*.4;fMetal=0.;
// water (mirror: true, flow .3 to .8). uLo deep colour, uHi shallow or sky-lit colour
al=mix(uLo,uHi,n1.r*.6);fRough=.06+.10*n2.r;fMetal=0.;
// wet street (mirror: true)
float pud=smoothstep(.52,.62,n1.r*.7+n2.b*.3);al=mix(uLo,uHi,n3.a)*(1.-pud*.5);fRough=mix(.85,.05,pud);fMetal=0.;al=mix(al,uInkA,fPaint.r*(1.-n3.a*.6));
```

## Movement

- Acceleration reaches top speed in under .3 s. Turning is faster than accelerating.
- Jumps: gravity about 30, late-jump allowance .12 s, and let the jump press count if it came up to .12 s before landing.
- Nothing starts or stops dead. Bodies lean into acceleration, squash on landing and stretch on launch (a spring, stiffness 190, damping 13).
- Something loose lags behind: heads, antennas, scarves. Small cost, large gain.
- The hero moves on the frame the button is pressed. Wind-ups belong to enemies, who need to be readable.

## Impact

Every meaningful hit, in one frame: **sparks or dust, pieces, a light, a mark on the ground, shake, sound, a reaction from the thing that was hit.** `impact()` does all but the last. Scale everything from one number, the strength from 0 to 1, so light taps stay light. If every hit is maximal, the player stops noticing.

Save the top layer for the few best moments per round: slow motion (.2 to .4 speed for .3 to 1.5 s), shock ring, `shout`, `catchBang`. Slow motion also muffles the sound by itself.

Damage shows on the thing before the number: smoke, missing parts, limping, flicker. Destroyed things break into their own pieces, and the pieces stay in play.

Give the player a small thumb on the scale. In the original they take 40% less damage at first and deal 22% more, and each wreck repairs them. They never see it; it feels like skill.

## Camera

- Follow rigs sit low and near, aim ahead of the hero, and turn more slowly than the hero does.
- Field of view 58 to 62, plus 10 to 17 at full speed. That is most of the sense of speed.
- Trauma shake: squared, so small hits barely register. Already in `shake`.
- The director wants low angles and long lenses: `floor` and `duel` shots sell scale.

## Sound

- Layer a hit: noise crack (.1 s), low sine thump falling from 130 to 34 Hz, inharmonic ringing for metal or a woody knock for wood.
- Anything continuous gets a `loop` whose pitch follows speed.
- The tune: pick a scale that suits the place and a rhythm that suits the verb. Leave rests. Write an original melody, never a known one. Saucer Derby is surf rock in E Phrygian dominant, with a theremin.
- Vary pitch by a few percent on anything heard more than twice.

## Words and type

- Title in a characterful display face, with an extruded or cut-out treatment that suits the theme. Body text in a condensed or plain sans. No default system look.
- The start button, loading lines, countdown, shouts and results all have the game's voice: "Waxing saucer 3 of 8", "Start wrecking", "Sold for parts". Short, dry, specific.
- On-screen labels stay plain: the player should never have to decode a joke to learn a control.
- Avoid trademarks, real brands and characters that belong to others.

### Bundled typefaces

One file each in `assets/fonts`, named like `black-ops-one.css`. Basic Latin letters only.

| Mood | Display faces |
|---|---|
| Arcade, toys, cartoon | Bungee, Bungee Shade, Bangers, Rubik Mono One, Gluten, Fredoka |
| Retro, diner, funfair | Shrikhand, Caprasimo |
| Art deco, elegant | Poiret One, Cinzel |
| Western, circus | Sancreek, Holtwood One SC |
| Medieval, fantasy | Grenze Gotisch, Cinzel |
| Horror, slime, broken machines | Rubik Wet Paint, Rubik Glitch |
| Military, industrial, sport | Black Ops One, Bebas Neue, Oswald |
| Science fiction | Unbounded, Chakra Petch, Exo 2 |
| Pixel | Jersey 10, Silkscreen |

For body text: Barlow Semi Condensed, Chakra Petch, Nunito, Fredoka, Oswald, Exo 2, Rubik. Use a different display face from the user's earlier games when you know them. All are under the SIL Open Font License: keep `OFL.txt` with them, and leave the comments in `fonts.css`.
