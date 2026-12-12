import { startGarden, reveal } from './world.js';
import { findPath } from './maze.js';
// Screenshot scenes are literal simulation states, not animation timing tricks.
export function stageShot(name, w) {
  w.best = 0; // Captures never depend on an earlier localStorage record.
  if (name === 'start') { w.screen = 'title'; return; }
  startGarden(w, name === 'garden2' ? 1 : name === 'end' ? 2 : 0);
  const routes = [findPath(w.maze, w.maze.entrance, w.maze.shards[2]), findPath(w.maze, w.maze.shards[2], w.maze.shards[1])];
  for (const path of routes) for (const p of path) {
    w.player = { x: p.x + .5, y: p.y + .5, facing: 1 }; reveal(w);
  }
  const onward = findPath(w.maze, w.maze.shards[1], w.maze.shards[0]);
  const progress = Math.floor(onward.length * .25);
  for (const p of onward.slice(0, progress + 1)) {
    w.player = { x: p.x + .5, y: p.y + .5, facing: 1 }; reveal(w);
  }
  w.shards[1].collected = true; w.shards[2].collected = true;
  w.time = name === 'garden2' ? 107 : 83; w.steps = name === 'garden2' ? 218 : 146; w.stamina = .72; w.invulnerable = 0;
  if (name === 'end') {
    w.shards.forEach(s => s.collected = true); w.open = true; w.explored.fill(1);
    w.totals = { time: 527, steps: 872, hits: 2 }; w.best = 527; w.screen = 'victory';
  }
}
