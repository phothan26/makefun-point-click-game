[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/phothan26/makefun-point-click-game/rank.svg)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/phothan26/makefun-point-click-game/reward.svg)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)

# The Lightkeeper's Last Night

An original point and click adventure for the make.fun
[best point and click game](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
competition. Dusk on the gallery of Cape Senja Light. Mara, the old
lightkeeper, stands beside the great brass lamp — gone dark on her final
night before retirement. Relight it before dawn.

## How to play

Open `game/index.html` in a desktop browser. Everything runs offline;
there are no network requests and no external assets — all art is drawn
in code on a canvas.

- **Click** things to look at them, talk to them, and take them. Hovering
  a hotspot shows a soft glow, a label, and a pointer cursor.
- **Mara** talks, and she remembers what you have done — her lines change
  as you make progress. The **logbook** on the lectern holds the hint.
- **Take the oil can** from the crate and the **matches** from the drawer.
  They land in your satchel at the bottom of the screen.
- **Click an item in your satchel** to pick it up, then **click the lamp**
  to use it there: oil first, then a match. The wrong item gets a gentle
  "That won't work here".
- **Esc** closes overlays; keys **1–2** select satchel items.
- Light the lamp and dawn breaks over the bay — the win screen shows
  your time and click count, with a button to play again.

## Layout

- `game/index.html` — the page; loads the modules below.
- `game/src/main.js` — game state, the click rules, the loop.
- `game/src/scene.js` — the painted world: sky, sea, cliff, tower,
  gallery, and every hotspot's shape and label.
- `game/src/render.js` — one frame: scene, hover glow, ripples,
  dialogue bar, overlays.
- `game/src/dialogue.js` — every line anyone says, keyed to progress.
- `game/src/inventory.js` — the satchel strip and its drawn icons.
- `game/src/input.js` — mouse and keyboard.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`.
- `screenshots/` — three real renders of the game's own code.

## License

MIT — see [LICENSE](LICENSE).
