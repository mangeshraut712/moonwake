# Moonwake — The Last Christmas

**[Play Hearth](https://mangeshraut712.github.io/moonwake/hearth/)** · [Download the standalone HTML](https://raw.githubusercontent.com/mangeshraut712/moonwake/main/hearth/index.html) · [Watch gameplay](https://x.com/mrcommando712/status/2133841808098840955) · [Astra Games](https://astra-games.ycombinator.com/g/moonwake-the-last-christmas-f3)

Eight dark streets. One minute until midnight. Fly Santa’s sleigh along the river, drop a gift when the target turns gold and watch the village wake up. Holly is waiting at the last house.

[![Santa and his reindeer flying over the village in Hearth](docs/flight.jpg)](https://mangeshraut712.github.io/moonwake/hearth/)

## Play offline

Save the standalone file as `Moonwake.html` or open `hearth/index.html` from a checkout in Chrome with WebGL 2 enabled. Models, textures and sound are embedded. No server or account is required.

| Action | Controls |
| --- | --- |
| Steer | A/D, left/right arrows or drag horizontally |
| Climb or skim | W/S, up/down arrows or drag vertically |
| Deliver or ring a bell | Space or tap when gold |
| Rewind up to three seconds | R or the rewind button |
| Side view / villager view after delivery | Hold C / V |
| Pause or resume | P or Escape. Activating Pause flight moves keyboard focus to Resume flight. |

Stay level through a bell hoop. A perfect throw earns a rewind once per house, with room for three. Try for 2,705 points with all seven bells before skim bonuses. Daily sets the bell positions and best score by the UTC date when you start a flight. Resuming keeps that date, even after midnight. Storm adds fog and crosswinds. Scores and ghost routes stay in browser storage and can differ between addresses.

For the two-flight playtest, animation checks and performance targets, see [GAME.md](GAME.md).

## Build from source

Use Node.js 22 or newer with npm. Run these commands from the repository root.

```sh
npm ci
npm run build
```

Open the resulting `Moonwake.html` directly or run `npm run preview` with Python 3 and open the local URL printed in the terminal.

| Location | Contents |
| --- | --- |
| [src](src/) | Flight, scoring, rendering and reversible character animation |
| [public](public/) | HTML template, runtime GLBs, textures and audio |
| [art](art/) | Seven editable Blender scenes and character tools |
| [scripts](scripts/) | Standalone packaging, release checks and local preview |
| [tests](tests/) | Offline Chrome scenarios, rig checks and frame timing |

## Verify and release

Run `npm test` with Google Chrome installed. It rebuilds the game, compares all three published files, then checks keyboard and emulated touch controls, rewind, scoring, modes, camera, unlocks and the finale. Screenshots go to the ignored `preview/` folder. Run `node tests/full.cjs` separately to measure a real-time flight.

After intentional source changes, run `npm run sync` to regenerate the three tracked copies, then `npm test`. Review the diff before pushing. GitHub Pages serves `hearth/index.html` for Astra. The root and `the-last-christmas/` keep earlier links playable offline. Never edit the bundled files by hand.

## Character workshop

Open the scenes in Blender material preview. With Python and `bpy==5.3.1`, run `python art/validate_people.py` to check the four villager rigs against their GLBs. The optional `python art/humans.py` overwrites the four character scenes and exports. Back up hand edits first. Blender’s 120-frame loops are references. In the game, gestures follow the reversible flight clock.

The standalone build includes the [Three.js license](public/THREE-LICENSE.txt) and credits [Poly Haven’s CC0 materials](https://polyhaven.com/license).

[Repository guide](REPOSITORY_GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md)
