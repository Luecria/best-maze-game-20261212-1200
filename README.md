# best-maze-game-20261212-1200
[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/Luecria/best-maze-game-20261212-1200/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/Luecria/best-maze-game-20261212-1200/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

**Lantern of the Sunken Garden is an original maze adventure about carrying a little light into forgotten places. Explore three procedurally generated gardens, gather three sun shards in each, avoid patrolling ember wisps, and awaken the sun gates. Mossy stone, flooded paths, drifting fireflies, a glowing lantern, and synthesized sound bring every garden to life—all drawn in canvas, with no external assets or dependencies.**

## Run it

Run `node serve.ts`, then open http://localhost:8080. Requires Node 22.18+; no installation or build step. The game uses only local static files under `game/`.

## Controls

| Input | Action |
| --- | --- |
| WASD / Arrow keys | Move the lantern keeper |
| Click a reachable corridor | Find a path and walk there automatically |
| Shift | Hurry; uses stamina, which refills while resting or walking |
| Enter | Start, continue, resume, or play again |
| P / Escape | Pause or resume |
| M | Toggle synthesized sound |
| R | Restart the current garden |
| Click buttons | Start, select a garden, pause, mute, or continue |

## Features

- Three seeded, guaranteed-solvable mazes: the Dawn Garden (21×13), Flooded Cloister (27×17), and Ember Grotto (33×21).
- Smooth movement with wall collision, BFS click navigation, stamina, and permanent exploration lighting.
- Three dead-end sun shards per garden, a locked sun gate, and corridor-patrolling ember wisps. Contact returns you to the entrance and adds a visible 12-second penalty; collected shards remain yours.
- Explored minimap with keeper, shard, and gate markers; timer, steps, shard count, garden number, and local best journey time.
- Title and garden selection, pause overlay, garden results, star ratings, and a final victory screen with total time, steps, and wisp hits.
- Procedural moss, vines, stone tiles, water, ember channels, torchlight, shadows, particles, and three distinct palettes in a fixed 1280×720 composition that scales to your window.
- WebAudio footsteps, chimes, gate unlock, wisp hit, win arpeggio, and ambient pad. Audio begins on a user gesture.
- Deterministic screenshot scenes using `?shot=start|play|garden2|end&seed=7`; `window.__shotReady` signals the first completed render.
- Pure maze generation and pathfinding, with simulation tests. Run `node --test tests/`.

## Screenshots

- `1-start.jpg` — title and garden selection (`?shot=start&seed=7`)
- `2-play.jpg` — Dawn Garden, two shards collected (`?shot=play&seed=7`)
- `3-garden2.jpg` — Flooded Cloister in progress (`?shot=garden2&seed=7`)
- `4-end.jpg` — the gardens restored, final journey results (`?shot=end&seed=7`)

---
<sub>Entered on [make.fun](https://make.fun/?ref=t2m0zqpw&utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
