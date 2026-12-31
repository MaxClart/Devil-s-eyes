# Devil's Eye

A 2D action-adventure. Open `index.html` in Chrome, Edge or Firefox. Nothing to install.

| Action | Keys | Gamepad |
| --- | --- | --- |
| Walk | A D or arrows | stick |
| Leap (hold for height) | Space or Z | A |
| Cut, again on the white glint | J or X | X |
| Heavy blow, hold and release on the flash | K or C | Y |
| Dodge, at the last instant for a riposte | Shift or L | B |
| Blood arts (with up or down) | I or F | RB |
| Mend with blood (hold) | H or R | LB |
| Open the Eye | Q or U | LT |
| Speak, read, rest | E | up |
| Map, pause | M, Esc | view, menu |

The game saves at shrines, on pickups and after bosses, in this browser.

## Files

- `js/core.js` maths, input, saving. `js/audio.js` all sound and music, synthesised live.
- `js/art.js`, `js/ink.js` drawing tools. `js/terrain.js`, `js/paint.js` ground, architecture and painted backgrounds.
- `js/creatures.js`, `js/greatones.js` how enemies, bosses and townsfolk look. `js/ornament.js` frames, icons, shrine and map art.
- `js/rooms.js` the map, `js/world.js` collision, doors and pickups, `js/story.js` every word in the game.
- `js/hero.js`, `js/foes.js`, `js/bosses.js` characters and combat. `js/ui.js` menus. `js/main.js` the loop.

## Tests (need Node 22 or newer, and Chrome or Edge)

- `node tests/play.js` plays the opening with real key presses, then saves, reloads, dies and returns.
- `node tests/bosses.js` fights every boss many times and plays both endings.
- `node tests/reach.js` proves every room and pickup can be reached (takes several minutes).
- `node tests/soak.js` mashes buttons in every room, looking for crashes.
