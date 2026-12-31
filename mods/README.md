# Making and sharing packs

A pack is **one file** (`something.eyepack.json`). It can hold ordeals, creatures, great ones, places, difficulty rules, music, pictures and colours for Auren.

**To play one:** title screen, *Ordeals*, *Shared*, *Add a pack from a file* (or drop the file on the window). From the same page you can save a copy to send to somebody, let a pack rest, or take it out.

**To make one:** open `mods/maker.html` in a browser. Draw places, choose creatures and moves, order the waves, and press *Save pack*. Nothing in the game's own files has to be changed. `the-late-guest.eyepack.json` is an example that holds one of nearly everything; open it in the workshop and take it apart.

**What a pack can never do:** touch a journey's save, give deeds or relics, run code, or load anything from the internet. Every number is held inside limits. Parts that make no sense are left out, and the game tells you which.

## The file

```json
{ "format": 1, "id": "my-pack", "name": "My Pack", "author": "me", "version": "1.0", "text": "What it is.",
  "art": {}, "music": {}, "creatures": {}, "bosses": {}, "arenas": {}, "trials": {}, "skins": {}, "ordeals": [] }
```

`id` and every key: small letters, numbers, `-` and `_`, at most 32 long. A pack with the same `id` replaces the older one. Largest file: 40 MB.

### ordeals
| | |
|---|---|
| `id`, `name`, `text` | what is shown |
| `hp` 1 to 15, `weapon` 0 to 3 | her lives and the scythe's edge |
| `mend` | lives returned between stages |
| `nohit`, `noheal` | `true`: one wound ends it, no mending |
| `kit` 0 to 3 | fixed relics: Dancer, Reaper, Penitent, Martyr. Leave out to let the player choose |
| `trial` | `story`, `nightmare`, `devil`, or a key of `trials`. Leave out to let the player choose |
| `stages` | up to 20, played in order |

A stage is one of:
- `{ "boss": "osmund" }`: a great one of the game (osmund, maelis, thalassa, vulcar, unborn, ysolde, angel)
- `{ "arena": "ballroom", "waves": [["usher", "usher"], ["guest"]] }`: up to 30 waves of up to 10
- `{ "arena": "garden", "goal": true, "place": [["usher", 21, 17]] }`: a course. She must reach the `G`; creatures wait where they are placed (column, row)

Any stage may have a `name` and `music`. After a creature's name, `*` makes it warded, `!` frenzied, `~` weeping.
`arena` is a key of `arenas`, or a zone: crypt, black, keep, larder, town, weald, cathedral, foundry, depths, castle, lycoris.

### arenas
`{ "name": "", "zone": "castle", "rows": ["####", "#..#"] }`: 24 to 160 wide, 14 to 60 high. The zone decides how it looks and sounds.
`#` stone, `-` ledge, `^` thorns, `~` water, `@` where she begins, `G` the goal, `.` air. The edges are always closed.
She leaps about 4 rows high and 7 columns far, higher with the second leap.

### creatures and bosses
| | |
|---|---|
| `base` | the creature whose body it uses (list in the workshop) |
| `name`, `hp`, `speed`, `size` 0.5 to 2.5 | |
| `hue` -180 to 180, `sat`, `light` | other colours |
| `art`, `tall` | your own picture instead, facing right, and its height |
| `contact: false` | touching it does not hurt |
| `guard: true` | blocks light cuts from the front |
| `moves`, `rest` | creatures: what it does in order, and the pause between. No moves: it fights as its base does |

A boss also has `title`, `music`, `summon` (a creature) and up to 5 `phases`: `{ "at": 0.5, "moves": [], "rest": 0.7, "speed": 180, "say": "" }`. `at` is the part of its life at which the phase begins.

Moves on foot: lunge, snap, over, quake, rising, charge, evade, roots. In the air: dive. For both: ring, spear, rain, volley, blink, summon.

### trials
`{ "name": "", "base": "nightmare", "rules": { "crowd": 3, "rest": 0.6 } }`. Rules: wind, rest, bwind, brest, crowd, gap, follow, evade, heal, elite, perfect, inv, hazard, mend, stun. The workshop explains each and shows its limits.

### music
A sound file as a data address (`data:audio/mpeg;base64,...`; the workshop does this for you), or notes the game plays itself:
`{ "kind": "battle", "bpm": 132, "root": 46, "chords": [[0,3,7]], "line": [[0,7,6]] }`. `kind` may be `calm`. `line` holds [sixteenth 0 to 127, steps above the root, length].

### skins
`{ "name": "Moonlit", "hue": -130, "sat": 0.8, "light": 1.05 }`: colours for Auren. These may be worn in journeys too, because they change nothing else.

### Be kind
Only share pictures and music you made or are allowed to share.

## For whoever works on the game
`js/modspec.js` is the one list of what is allowed (shared with the workshop), `js/mods.js` puts packs into the game. New moves go in `Mods.MOVES` and `ModSpec.MOVES`. Test: `node tests/mods.js`.
