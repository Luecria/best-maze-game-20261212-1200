import { THEMES, PENALTY } from './config.js';
import { generateMaze, findPath, isFloor } from './maze.js';
import { createRandom } from './random.js';
export function createWorld(seed = 7, garden = 0) {
  const world = { seed, garden, selected: garden, screen: 'title', best: 0, muted: false, totals: { time: 0, steps: 0, hits: 0 }, events: [] };
  startGarden(world, garden);
  world.screen = 'title';
  return world;
}
export function startGarden(w, garden = w.garden) {
  w.garden = garden;
  const [width, height] = THEMES[garden].size;
  w.maze = generateMaze(width, height, w.seed + garden * 104729);
  w.player = { x: 1.5, y: 1.5, facing: 1 };
  w.explored = new Uint8Array(width * height);
  w.shards = w.maze.shards.map(p => ({ ...p, collected: false }));
  w.time = 0; w.steps = 0; w.hits = 0; w.stamina = 1; w.invulnerable = 2; w.notice = ''; w.noticeTime = 0;
  w.path = []; w.lastCell = width + 1; w.events = []; w.open = false;
  const random = createRandom(w.seed + garden + 410);
  const floors = [];
  for (let y = 1; y < height; y++) for (let x = 1; x < width; x++) if (isFloor(w.maze, x, y) && x + y > 7) floors.push({ x, y });
  w.wisps = Array.from({ length: 2 + garden }, (_, i) => {
    const a = floors[Math.floor(random() * floors.length)], b = floors[Math.floor(random() * floors.length)];
    let route = findPath(w.maze, a, b);
    if (route.length < 2) route = findPath(w.maze, a, w.maze.entrance);
    return { x: a.x + .5, y: a.y + .5, route, index: 1, direction: 1, speed: .85 + i * .12 };
  });
  w.screen = 'playing';
  reveal(w);
}
export function reveal(w) {
  const px = Math.floor(w.player.x), py = Math.floor(w.player.y);
  for (let y = py - 2; y <= py + 2; y++) for (let x = px - 2; x <= px + 2; x++) {
    if (x >= 0 && y >= 0 && x < w.maze.width && y < w.maze.height && Math.hypot(x - px, y - py) < 2.3) w.explored[y * w.maze.width + x] = 1;
  }
}
export function setDestination(w, point) {
  w.path = findPath(w.maze, w.player, point);
  // Center in the current corridor before turning, even after manual movement.
}
export function canStand(w, x, y) {
  const r = .20;
  return [[-r, -r], [r, -r], [-r, r], [r, r]].every(([dx, dy]) => isFloor(w.maze, Math.floor(x + dx), Math.floor(y + dy)));
}
export function movePlayer(w, dx, dy) {
  if (canStand(w, w.player.x + dx, w.player.y)) w.player.x += dx;
  if (canStand(w, w.player.x, w.player.y + dy)) w.player.y += dy;
  if (dx) w.player.facing = Math.sign(dx);
  const key = Math.floor(w.player.y) * w.maze.width + Math.floor(w.player.x);
  if (key !== w.lastCell) { w.steps++; w.lastCell = key; w.events.push('step'); }
  reveal(w);
}
export function hitWisp(w) {
  if (w.invulnerable > 0) return false;
  w.hits++; w.time += PENALTY; w.invulnerable = 3;
  w.player.x = 1.5; w.player.y = 1.5; w.lastCell = w.maze.width + 1; w.path = [];
  w.notice = `EMBER WISP · +${PENALTY}s · Returned to the entrance`; w.noticeTime = 4;
  w.events.push('hit'); reveal(w); return true;
}
export function collectAtPlayer(w) {
  for (const shard of w.shards) {
    if (!shard.collected && Math.hypot(w.player.x - shard.x - .5, w.player.y - shard.y - .5) < .48) {
      shard.collected = true; w.events.push('shard');
      w.notice = 'SUN SHARD FOUND · The lantern grows warmer'; w.noticeTime = 3;
    }
  }
  if (!w.open && w.shards.every(s => s.collected)) {
    w.open = true; w.events.push('unlock'); w.notice = 'THE SUN GATE IS OPEN · Follow its golden light'; w.noticeTime = 5;
  }
  if (w.open && Math.hypot(w.player.x - w.maze.exit.x - .5, w.player.y - w.maze.exit.y - .5) < .45 && w.screen === 'playing') {
    w.totals.time += w.time; w.totals.steps += w.steps; w.totals.hits += w.hits;
    w.screen = w.garden === 2 ? 'victory' : 'complete'; w.events.push('win');
  }
}
export function updateWorld(w, dt, input = {}) {
  if (w.screen !== 'playing') return;
  w.time += dt; w.invulnerable = Math.max(0, w.invulnerable - dt); w.noticeTime = Math.max(0, w.noticeTime - dt);
  let dx = input.x || 0, dy = input.y || 0;
  if (dx || dy) w.path = [];
  else if (w.path.length) {
    const target = w.path[0], tx = target.x + .5 - w.player.x, ty = target.y + .5 - w.player.y;
    if (Math.hypot(tx, ty) < .025) { w.player.x = target.x + .5; w.player.y = target.y + .5; w.path.shift(); }
    else { dx = tx; dy = ty; }
  }
  const distance = Math.hypot(dx, dy);
  const hurrying = input.hurry && distance > 0 && w.stamina > .02;
  const speed = hurrying ? 4.5 : 2.65;
  w.stamina = Math.max(0, Math.min(1, w.stamina + dt * (hurrying ? -.28 : .19)));
  if (distance) {
    const amount = Math.min(speed * dt, w.path.length ? distance : Infinity);
    movePlayer(w, dx / distance * amount, dy / distance * amount);
  }
  for (const spirit of w.wisps) {
    if (spirit.route.length < 2) continue;
    const target = spirit.route[spirit.index], dx = target.x + .5 - spirit.x, dy = target.y + .5 - spirit.y, d = Math.hypot(dx, dy);
    const amount = Math.min(d, spirit.speed * dt);
    if (d > 0) { spirit.x += dx / d * amount; spirit.y += dy / d * amount; }
    if (d < .025) {
      if (spirit.index === spirit.route.length - 1) spirit.direction = -1;
      if (spirit.index === 0) spirit.direction = 1;
      spirit.index += spirit.direction;
    }
    if (Math.hypot(spirit.x - w.player.x, spirit.y - w.player.y) < .48) hitWisp(w);
  }
  collectAtPlayer(w);
}
