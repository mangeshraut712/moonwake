# Moonwake — Hearth playtest brief

Use this brief to decide whether a change makes the flight better. For setup, controls and offline play, see the [README](README.md).

## What the player should feel

1. **Fantasy.** Bring a dark Christmas village back to life, one street at a time, before midnight.
2. **Decision.** After a delivery, hold the line for a bell or climb over the river. After a miss, spend a rewind or keep flying.
3. **Signal.** Gold means the throw is available. The parcel should fly to the house, then the street should light up on impact. A player with sound off should still know where the gift landed.
4. **Recovery.** Start with one rewind. R returns up to three seconds of flight. A perfect throw can earn a charge once per house, up to three stored. Repeating the same throw must never farm charges.
5. **Proof.** Fly the same approach twice. Leave the first house dark on one pass and deliver on the other. The difference should be visible from the normal flight camera.

## The first street test

Open the standalone build in Chrome. Use Classic mode, the default chase camera and a fresh browser profile. Mute sound. Record from the start until just after the first bell. Keep the viewport and steering the same between takes.

| Take | Player input | What to check |
| --- | --- | --- |
| A · Hold the gift | Press Space immediately, steer left to the first diamond and let the gold window pass. | “Wait for gold” appears. The early input never launches a delayed gift. The house stays dark and deliveries remain at zero. |
| B · Deliver | Restart from the same opening. Repeat A, then press Space again when centered on gold. | Exactly one gift leaves the sleigh. A perfect first throw earns 150 points. The light follows the landing. Hold V to see the reaction, then release to return to flight. |

Repeat with drag and tap in portrait. If a player misses, ask **“When did you think you could throw?”** Compare the frame they chose with the first eligible frame. If the cue was obscured, try moving the cue before changing the scoring window.

For a recovery check, rewind across the landing. Compare the parcel, light, score and villager pose at the same flight time. Throw again and check the charge count. The world runs backward while the record of earned charges persists.

## Work on one visible problem at a time

- Save the current revision and a baseline clip. Record the mode, viewport, input device, camera and time of the first confusing moment.
- Trace the symptom in [flight and scoring](src/game.js), [villager animation](src/neighbors.js) or the [HUD](public/index.html). Try one small local change. Use existing assets or a temporary shape first.
- For character work, test one gesture on Holly at flight distance and in close-up before changing the cast. Check the silhouette, foot contact, eye line and loop during rewind. Preserve the editable [Blender scenes](art/).
- Compare the two takes with identical controls. Show the failed case too. Keep paid generation at $0 unless the owner approves a specific cost. Keep publication separate from playtesting.

## Evidence to bring back

Run these commands from the repository root after installing dependencies with `npm ci`.

```sh
npm run build
node tests/verify.cjs
node tests/route.cjs
```

The scripts exercise early input, a perfect throw, bell timing, restart and a zero-input loss. Inspect the two visual takes separately. A point total alone cannot tell you whether a player saw the landing.

| Change | Additional check |
| --- | --- |
| Rewind or scoring | `node tests/exercise.cjs` and `node tests/flight-test.cjs` |
| Villagers or camera | `node tests/cast-test.mjs` and `node tests/camera.cjs` |
| Complete route | `node tests/trial.cjs` checks eight deliveries, seven bells, 2,705 points and restart with a ghost. |
| Performance | `node tests/full.cjs` measures a real-time flight. Aim for 60 FPS, about 16.7 ms per frame. Report hardware, browser, resolution and slow frames. |

Label fixed-step captures and touch emulation clearly. For an intentional release, follow the [release checks](README.md#verify-and-release). Keep the three published HTML files in sync and verify the standalone game works offline.

## Reference

Adapted for Moonwake from [PJ Accetturo’s article](https://x.com/pjaccetturo/status/2133321658165539088) and [GAME.md, edition 1](https://gist.githubusercontent.com/theatlas-hub/3b0c9acff4ae13ce65025151faa184ae/raw/d08f16f9e1491d1a69f64d19a771b845e0cf7c0e/GAME.md).
