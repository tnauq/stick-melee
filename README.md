# Stick Melee

Low-TTK side-view platform fighter mashup:
- **Stick Arena** stick-figure graphics
- **Super Smash Bros. Melee** controls & Battlefield stage layout
- Self-contained HTML5 canvas game
- Fully playable on mobile with on-screen joystick + buttons

## Play

**Live:** [https://tnauq.github.io/stick-melee/](https://tnauq.github.io/stick-melee/) (enable GitHub Pages first — see below)

Or open `index.html` locally in any browser.

### Classic
**Solo > Classic** is a run of eleven stages on one set of stocks, on five difficulties: single fights, a team fight, a giant, ten outlines, one of metal, and at the end CPU, the floating mechanical head who has been playing all of them. The run is saved between the stages; a continue costs half of the points.

### Adventure
**Solo > Adventure** is a map of twenty-six fights on the pages of a sketchbook, each with a twist of its own and three stars to win. What you win is kept, and it opens new places, fighters, stages and hats. Beat the last page and **Adventure+** opens: the same map, harder, with something hidden on it.

### Unlocks
**Records > Unlocks** shows what there is to play for: hats, stages, fighters, and a few who hide well. **Settings > App and saves** opens everything at once.

### On your phone, like an app
Android: menu of the browser > **Install app**, or **Settings > App and saves > Install the game**. iPhone and iPad: open the game in Safari, **Share > Add to Home Screen**. Started from there it fills the whole screen, and it plays without a network once it has been opened with one. In the browser, the corner of the main menu switches to full screen (Android and computers).

### Tournaments
**Sets of games:** in the set-up of a match between two, and online, "Best of 3" or "Best of 5" lets both strike stages by turns before the first game; after each game the winner bans one and the loser picks the next.

**Tournament** in the main menu: 3 to 32 entrants, people and CPUs in any mix, single or double elimination, best of 1, 3 or 5. Tap an entrant to change the fighter, the level or the name, or to turn a CPU into a person; people take turns at the same screen. Matches between CPUs can be watched or skipped (they are played out behind the bracket, not rolled with dice). The bracket is still there after closing the page.

### Replays
The game remembers your last 10 matches; **Save replay** on the results screen (or **Save** under **Replays**) keeps one for good. Watch them under **Replays** in the main menu, send them to somebody with **Share**, open what you were sent with **Open a file**.
While one plays: Space or A pauses, left / right wind 10 seconds, up / down change the speed, comma and full stop go one frame back and on, I shows everybody's inputs, H the hitboxes, C frees the camera (drag, pinch or mouse wheel; WASD, plus and minus; the C-stick and the triggers), Esc or B leaves.

### The stages
There are 36, each with a scene and music of its own. Twenty-three of them move, and some of them bite (**Rules > Hazards** turns off what can hurt; every hazard shows a sign a second and a half before it comes).

| Stage | What happens there |
|---|---|
| Window Cleaners | Two gondolas on one rope: the heavier side goes down |
| Halfpipe | A bowl with real curves, and a coping to hang on |
| Belt Sushi | Plates go by; one with two people on it does not hold for long |
| Aurora | Ice: the second hard landing in one place breaks it |
| High Tide | The sea comes up over the pier, and one swims |
| Bone Hall | A skeleton's ribs are the platforms; its skull lifts whoever stands on it |
| Transformer | Sparks along one of three lines. A dotted line says which |
| Bamboo | Stalks that bend under your weight |
| Lighthouse | Waves over the deck, from the left or the right |
| Ferris Wheel | Gondolas go round, and in a good wind they swing |
| Dragonback | The ground is alive and banks |
| Lift 13 | A lift: nobody gets out while the doors are shut |
| Night Market | Awnings throw you up, a scooter comes through |
| Toy Box | Blocks fall and stay as ground until the train takes them |
| Launch Pad | A countdown, then fire under both ends of the pad |
| Stage Fright | A trapdoor in the spotlight, sets that go up with you |
| Pinball | Bumpers, and two flippers that fire when the bulbs have run out |
| Hothouse | Two plants snap at whoever lands beside them |
| Checkmate | A rook that crosses the board, and stands in the way until its next move |
| Orrery | Planets for platforms, and a moment when they stand in line |
| Clock Tower | Wheels that carry you, a hand that sweeps the floor, a bell that pushes everybody away |
| Balloon Regatta | Three baskets that rise and sink, and a flock of birds |
| Two Ships | Two decks on one swell, a cannonball between them, and something with arms that takes the plank |

### Stages in 3D
Every stage has its own animated 3D scene, written in plain WebGL2 (no library, no image files), and the camera follows the fight. A fighter who leaves the picture shows up in a bubble at the screen's edge.
Under **Settings > Picture**, **Stage: 3D / Flat** and **Camera: Follow / Fixed** switch both off. The scenery lowers its own resolution, then turns itself off, if frames get slow; browsers without WebGL2 get the flat stage. None of it affects the match.

### Controls (Super Smash Bros. Melee layout)
Tap a button for the **light** version. Hold it for the **heavy** version: on the ground, keep holding to **charge** up to 60 frames (a white or pink orb grows in your hand, and a twinkle means full charge; it auto-fires at full), then release to fire. In the air, the heavy fires as soon as the hold is long enough.

| | Keyboard | Phone |
|---|---|---|
| Move | A/D or ←/→ (double-tap to dash) | Joystick (push past 60% to dash) |
| Jump | W or ↑ (tap = short hop, hold = full hop, again in air = double jump) | Flick the stick up |
| A (normals) | J | A button |
| B (specials) | K or X | B button |
| Shield / dodge (L) | L or Shift | S button |
| Grab (Z) | Z | Shield + A |
| Crouch / fast-fall / drop through platform | S or ↓ | Stick down |
| Restart after a match | R or Enter | Tap the screen |
| Debug pose viewer | P | - |
| Taunt (not in training) | T, or D-pad up on a pad | - |
| Outfit (main menu) | the Outfit buttons, or X / Y on a pad | tap Outfit |

**A button**

| Direction | Ground, tap | Ground, hold (charge) | Air, tap | Air, hold |
|---|---|---|---|---|
| Neutral | Jab | Forward smash | Neutral-air | Heavy neutral-air |
| Forward | Forward tilt | Forward smash | Forward-air | Heavy forward-air |
| Back | Turn, then forward tilt | Turn, then forward smash | Back-air | Heavy back-air |
| Up | Up tilt | Up smash | Up-air | Heavy up-air |
| Down | Down tilt | Down smash | Down-air | Heavy down-air |
| While dashing | Dash attack | Forward smash | | |

**B button** (on the ground and in the air; hold for heavy, which charges on the ground). B moves glow pink, so they're easy to tell apart from A moves.

Every fighter has its own four, see [Fighters](#fighters). Up + B is the way back to the stage for all but Puff, who has five air jumps instead; most fighters are helpless after it until they land or grab the ledge.

Forward tilts and forward smashes can be angled: hold the stick (or C-stick) forward and a little up or down.

**Shield and dodges (L)**
- Hold shield to block. Blocked hits drain shield HP, not your %. The bubble shrinks and fades as it weakens. If it breaks, you're dizzy for 3 seconds.
- Shield + flick left/right = roll (intangible). Shield + flick down = spot dodge. Shield + A = grab. Up out of shield = jump.
- Shield in the air = air dodge. Directional air dodges keep momentum, so air-dodging diagonally into the ground is a **wavedash**. You're helpless afterwards.

**Grabs (Z or shield + A)**
- Grabs beat shields. While holding: A = pummel, direction = forward/back/up/down throw. Down throw is the combo throw.
- When you're grabbed, mash any button or direction to break out sooner.

**Landing, techs, ledge**
- Aerials have landing lag. Press shield within 7 frames before landing to **L-cancel** it (halved, and your character flashes white).
- When you're launched into tumble, press shield within 20 frames before landing to **tech** (hold a direction to tech-roll). Miss it and you're knocked down, then you get up.
- Ledge: you're intangible on your first grab per airtime, and only one player can hang on each ledge. Toward the stage = get up, shield = roll up, A/B = get-up attack, up = ledge jump, away/down = drop.

**Knockback** uses Melee's formula (damage, percent and per-move growth). Forward smash from center KOs at about 90% (75% fully charged), up smash at about 145%. DI with the stick when hit.

**More Melee techniques:** shield drop (shield + down on a floating platform), crouch cancel (crouching takes 2/3 knockback, and weak hits can't lift you), SDI (flick the stick while frozen in a hit to nudge yourself), jab resets (weak hits on a knocked-down player force a getup with no invincibility).

### Fighters
<!-- generated: fighters (node tools/move-list.js), do not edit by hand -->
| Fighter | Weight | Speed | Power | Look |
| --- | --- | --- | --- | --- |
| Stick | 100 | Balanced | 1x | Round head, headband |
| Brick | 125 (hard to launch) | Slow, falls fast | 1.12x | Square head, thick lines, slab fists |
| Zip | 80 (easy to launch) | Fast, floaty | 0.9x | Visor, fin and yellow scarf, thin lines |
| Volt | 75 (easy to launch) | Fast, falls very fast | 0.92x | Jagged hair, mask, lightning seams |
| Blade | 87 | Medium, long reach | 1x | Sword, cape, circlet |
| Puff | 60 (easy to launch) | Slow on the ground, very fast in the air, 5 air jumps | 1x | A tied balloon with a sash, boots and two stubs for arms |
| Ogre | 109 | Slow, falls fast | 1.15x | Horns, tusks and a hide, big boots |
| Slick | 100 | Slides everywhere, floats | 1x | A cap with a long brim, curls, roller skates |
| Lancer | 95 | Medium, falls fast | 1x | Plumed helmet, breastplate, a pole with two blades |
| Golem | 114 (hard to launch) | Slow, long first step, falls fast | 1x | A heap of rock with moss on it, a very small head and a sprout |
| Shade | 90 | Fast, falls fast | 0.94x | A wide straw hat, a wrapped face, a cloak of straw |
| Hook | 104 | Slow, floats down | 1.02x | A round brass helmet with a window, lead boots, a hook on a chain |
| Mimic | 72 (easy to launch) | Slow, floats, 5 air jumps | 0.98x | A treasure chest on two short legs, eyes and teeth under the lid |
| Twins | 88 | Medium, slides, slow in the air | 0.9x | Two paper dolls with half a pair of scissors each |

**Specials**

| Fighter | Neutral B | Side B | Up B | Down B |
| --- | --- | --- | --- | --- |
| Stick | **Palm burst**: a burst from the palm | **Lunge**: a lunging strike that can turn you around | **Rising uppercut**: climbs; the first frame hits hardest | **Shockwave**: ground: a shockwave on both sides; air: a stomp |
| Brick | **Slab burst**: a slow, heavy burst | **Shoulder charge**: a charge behind the shoulder | **Fortress**: a spinning ball: rolls on the ground, climbs in the air | **Ground pound**: a wide shockwave; a dive in the air |
| Zip | **Two-palm push**: a quick push with both palms | **Dash slash**: passes through people, untouchable on the way | **Spinning rise**: climbs and grabs the ledge from far away | **Springboard kick**: a dive kick that bounces off whoever it hits |
| Volt | **Darts**: quick shots; in the air they only damage | **Bolt dash**: a dash straight through | **Charged launch**: aims in 16 directions after a charge | **Shine**: hits on frame 1, reflects shots while held, can be jumped out of |
| Blade | **Shield breaker**: hold to charge; triple damage to shields | **Dancing blade**: press B again for up to 4 cuts, the stick aims them | **Rising slash**: untouchable at the start, climbs fast | **Counter**: turns a hit back on the attacker, 1.2 times as hard |
| Puff | **Rollout**: hold to wind up, let go to roll | **Pound**: a slap that carries you along; eats shields | **Sing**: puts grounded opponents nearby to sleep; no height | **Rest**: one frame, point blank, a knockout; then you sleep for 4 seconds |
| Ogre | **Crushing punch**: takes a whole second; hold back at the start to turn around and hit harder | **Choke rush**: grabs through shields and slams; in the air both go down together | **Dark climb**: a rising grab; whoever it catches is a second jump | **Stomp kick**: slides along the ground; a steep dive in the air |
| Slick | **Spark ball**: a slow ball of sparks that bounces once | **Missile**: hold B to charge, let go to fly; one in eight misfires and goes off twice as hard | **Jump punch**: straight up; right next to somebody its first frame hits like a truck, the rest hardly at all | **Spin**: whirls through people; tap B to rise |
| Lancer | **Charged slam**: hold to charge; let go at full charge and it lands at once, like a falling tree | **Relay**: press B again for up to 4 blows with one end after the other, the stick aims them | **Pole vault**: plants the pole and flies off it, up to 45 degrees to either side | **Parry**: turns a hit back on the attacker, 1.5 times as hard; a shorter moment than Blade's |
| Golem | **Wind-up**: winds up a punch; shield keeps it for later, B lets it go | **Headstone**: hammers whoever stands into the floor, whoever flies straight down | **Whirl**: goes far to the side and hardly up | **Tremor**: slaps the ground as often as B is pressed; everybody standing near hops |
| Shade | **Needles**: hold to collect up to six, let go to throw them; shield or jump keeps them for later | **Chain**: the stick moves the end of the chain; over the edge it holds on to the ledge | **Vanish**: a blast, then he is gone and comes out up to three bodies away, wherever the stick points | **Smoke step**: a step back that nothing can hit; where he stood a puff of smoke goes off |
| Hook | **Hook toss**: hold to wind it up, let go to throw it; shield or jump keeps it for later | **Chain lash**: a whip that ends in a pull towards him | **Spin climb**: round and round and up; grabs the ledge from far away | **Anchor**: goes off after a second or on contact; in the air it lifts him a little, and so does the blast |
| Mimic | **Swallow**: breathes people in; then down swallows them and their neutral B is yours, A or B spits them out | **Skeleton key**: a key as long as he is wide: once and hard on the ground, round and round in the air | **Treasure fall**: up, then down with the lid first; coins run off to both sides where it lands | **Shut**: shuts the lid: hits up to 25 % do not matter; from the air it drops like a safe |
| Twins | **Paper plane**: glides along the floor, from the air in a shallow dive; both of them throw one | **Round dance**: round and round to the side, B again climbs a little; together they get twice as far | **Unfold**: he throws her up, a paper chain unfolds, she pulls him after her; alone it is a hop | **Paste**: a splash of glue: whoever it hits is stuck for a moment |
<!-- generated: end -->

Every move of every fighter, with damage and frames: [MOVES.md](MOVES.md).

### Items
Off by default: **Items** (Settings > Quick match, or the rules of a versus match) sets how often they fall. There are 34 kinds, and the rules of a match say which of them may come. Stand beside one and press A to pick it up, press A again to throw it (with a direction; flick for a hard throw). Food, the heart, the mixtape, the cups and the hot potato work as soon as you walk into them. Whatever stays in your hand (bat, neon tube, fan, frying pan, umbrella, slingshot, marker, camera, magnet, rocket, megaphone, bubble tea) is used with A and thrown with Z (S + A on a phone).

| Item | What it does |
|---|---|
| Capsule | Opens where it lands: one item, now and then a bang |
| Arcade cabinet | Heavy. Break it open (15 % of attacks, or a hard throw) for 1 to 3 items; one in 12 explodes |
| Bat | Its forward smash takes half a second to swing and ends the stock early |
| Neon tube | A sword that gets longer the harder you swing |
| Paper fan | The fastest and weakest swing there is; eats shields, four hits at a time |
| Boombox | Explodes when it hits something. Left alone for 6 seconds it gets up and walks |
| Disco ball | A mine: lands, arms for a second, goes off when anybody comes close |
| Slingshot | 12 pebbles that fly in an arc |
| Skateboard | Slides along the ground and runs people over; land on it to stop it |
| Record | Flies dead level through everyone |
| Rice ball, burger, ramen, heart | Heal 5, 10, 15 and 100 % |
| Mixtape | Bounces around; touch it for 10 seconds of not caring who hits you |
| XXL soda, espresso | Make you 1.5 or 0.6 times your size for 15 seconds; the other cup undoes it |
| Feather | Three extra air jumps while you hold it |
| Capsule-machine ball | Lets out a creature on your side: a fire-spitting plush dragon, a pinball, a freezing cloud or a music box that sends everyone near it to sleep |
| Hot potato | Sticks to you and goes off after 8 seconds. Touch somebody and it is his |
| Marker | Three strokes in the air you can stand on for 7 seconds. Down and A below the stage is a way back |
| Rubber duck | Bounces six times, bigger and harder every time, and bursts at the end |
| Camera | Takes a second. Whoever looks into the flash stands dazed; turn away in time. The picture is on the results screen |
| Magnet | Pulls whoever is in front of you close, then throws him back |
| Bottle rocket | Carries you where you steer. Let go (A or jump) and it flies on alone; hold on too long and it goes off under you |
| Chattering teeth | March along the stage and bite. Kick them and they march for you |
| Umbrella | Stabs with A. Hold up or jump while you fall and you sail; it takes one blow from above |
| Megaphone | Three shouts that push everybody in front of you away and hurt nobody |
| Jack-in-the-box | Waits with a boxing glove on a spring. A blow turns it round |
| Bubble tea | Twelve pearls that stick and slow down; a dodge shakes one off |
| Piñata | Hangs in the air. Break it for three items |
| Traffic cone | A puts it on: it takes the next blow. Thrown, it lands on somebody else's head and does the same for him |
| Trampoline | Unfolds where it lands and sends everybody up who comes down on it, for 8 seconds |
| Frying pan | Slow, heavy, rings like a bell, sends shots back |

### Menus and settings
**FIGHT!** starts the match you see on the right in one tap: your fighter, the CPU's fighter and level and the stage under them (the last one is Random) can be changed right there and are remembered. Everything else is a room of its own: Versus, Solo, Training, Records, Settings, Credits. Arrow keys, pads, mouse and fingers all work. Matches start with a 3-2-1 countdown. Pause with Esc or the II button.

**Records** add up your matches per fighter: wins, knock-outs, damage, L-cancels, techs, your favourite move, who beats whom, the best solo scores.

**Settings** have six pages: controls (every key and pad button, pad layout, touch stick), sound, picture, comfort (flashes, shaking, press once instead of hold), quick match, save file.

**Versus** opens the character screen. Tap a slot, then a fighter; each slot has its outfit, person or CPU, CPU level and team. From there you get to the stages (with Random and your own list for it) and to the rules: stocks, points or stamina, time limit, sudden death, damage and launch factors, handicap, which items fall and how often. **Special** in the rules makes a match Giant, Tiny, Invisible (you are only seen while you are being hit), Super sudden death, Slow motion, Lightning, Fixed camera or Single button (stick, jump and A). Five ready-made sets (Standard, Competitive, Casual, 2-minute, Stamina) and up to five of your own. Arrow keys and pads work on every screen; further pads join with Start.

**After the match** the winner poses (hold A or B at the end for another pose) beside a table with everybody's KOs, falls, damage, longest combo, L-cancels and techs.

**Three or four fighters:** add them on the character screen, or with Fighters (Settings > Quick match); the extra ones start as CPUs. Everybody has a shape over the head and in the damage plates (circle, square, triangle, diamond), so nobody has to tell colours apart. Whoever loses the last stock is out, the last one standing wins, and a thrown body knocks over anyone it flies into.

**Solo:** pick a fighter, then a mode. The best result is kept per fighter.

| Mode | What to do |
|---|---|
| Target Test | Break ten targets as fast as you can, on a course built for each fighter. Falling ends the run |
| Home-Run Contest | Ten seconds behind a barrier to soften up the straw dummy, then one launch. A bat lies ready; the distance counts to where the dummy lands |
| Events | 15 set pieces with a goal of their own (only aerials count, break three shields, keep an ally alive ...). Five at a time; the next five open when those are done |
| Multi-Man | Outlines of the fighters come at you, three at a time, and fly far. Ten, a hundred, 3 or 15 minutes, endless, or Cruel, where they hit hard and hardly move |

CPU levels change aggression, shielding, how often it grabs, how often it techs (Easy ~15%, Hard ~90%), whether it misses recoveries (Easy sometimes does), and whether it DIs (Hard).

### Feel
Synthesized sound effects (no audio files), a Smash-style HUD (big % that turns yellow then red, stock icons, shakes on hit), KO blast rays with white flash, screen shake and brief slow motion. Blood sprays in the launch direction and splats onto the platforms where it lands. It stays there until the match resets, and you can turn it off in the menu.


## Tests
`node tests/sim.js` runs the real game logic headless and checks measured behaviour.

## Enable GitHub Pages
1. Go to repo **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / `/ (root)`
4. Save — the site will be live at https://tnauq.github.io/stick-melee/ within a minute

Enjoy the sticks.