import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, startGarden, updateWorld, setDestination, collectAtPlayer, hitWisp, canStand } from '../game/src/world.js';
import { PENALTY } from '../game/src/config.js';
import { stageShot } from '../game/src/shots.js';
function playing(garden = 0) { const w = createWorld(7, garden); startGarden(w, garden); w.wisps = []; return w; }
function place(w, p) { w.player.x = p.x + .5; w.player.y = p.y + .5; }

test('timer advances in play, freezes on pause, and restarts cleanly', () => {
  const w = playing(); updateWorld(w, 1); assert.equal(w.time, 1); assert.equal(w.steps, 0);
  w.screen = 'paused'; updateWorld(w, 5); assert.equal(w.time, 1);
  startGarden(w); assert.equal(w.time, 0); assert.equal(w.steps, 0); assert.equal(w.open, false);
});
test('BFS autopilot walks the maze without clipping walls and counts cell steps', () => {
  const w = playing(); setDestination(w, w.shards[0]); const routeLength = w.path.length;
  for (let i = 0; i < 20000 && w.path.length; i++) {
    updateWorld(w, 1 / 60); assert.ok(canStand(w, w.player.x, w.player.y));
  }
  assert.equal(w.path.length, 0); assert.equal(w.steps, routeLength - 1); assert.equal(w.shards[0].collected, true);
  assert.ok(w.explored.reduce((a, b) => a + b, 0) > 50);
  const explored = w.explored.slice(); updateWorld(w, 1 / 60); explored.forEach((v, i) => { if (v) assert.equal(w.explored[i], 1); });
});
test('manual movement collides with boundary walls; manual input cancels a click path', () => {
  const w = playing(); setDestination(w, w.maze.exit);
  for (let i = 0; i < 120; i++) updateWorld(w, 1 / 60, { x: -1 });
  assert.equal(w.path.length, 0); assert.ok(w.player.x >= 1.2); assert.equal(w.steps, 0);
});
test('shards collect once; exactly three unlock the gate; exiting records garden totals', () => {
  const w = playing(); place(w, w.maze.exit); collectAtPlayer(w); assert.equal(w.screen, 'playing');
  w.shards.forEach((s, i) => {
    place(w, s); collectAtPlayer(w); collectAtPlayer(w);
    assert.equal(w.events.filter(e => e === 'shard').length, i + 1);
    assert.equal(w.open, i === 2);
  });
  assert.equal(w.events.filter(e => e === 'unlock').length, 1);
  w.time = 99; w.steps = 123; place(w, w.maze.exit); collectAtPlayer(w);
  assert.equal(w.screen, 'complete'); assert.deepEqual(w.totals, { time: 99, steps: 123, hits: 0 });
  collectAtPlayer(w); assert.equal(w.totals.time, 99);
});
test('garden three completion becomes victory and retains earlier garden totals', () => {
  const w = playing(2); w.totals = { time: 200, steps: 250, hits: 1 }; w.time = 120; w.steps = 160;
  w.shards.forEach(s => s.collected = true); place(w, w.maze.exit); collectAtPlayer(w);
  assert.equal(w.screen, 'victory'); assert.deepEqual(w.totals, { time: 320, steps: 410, hits: 1 });
});
test('wisp contact adds the visible time penalty, preserves shards, and resets position', () => {
  const w = playing(); w.invulnerable = 0; w.time = 30; w.shards[0].collected = true;
  setDestination(w, w.maze.exit); assert.equal(hitWisp(w), true);
  assert.equal(w.time, 30 + PENALTY); assert.equal(w.hits, 1); assert.match(w.notice, /\+12s/);
  assert.deepEqual([w.player.x, w.player.y], [1.5, 1.5]); assert.equal(w.path.length, 0); assert.equal(w.shards[0].collected, true);
  assert.equal(hitWisp(w), false); assert.equal(w.hits, 1);
});
test('a moving wisp contact triggers the same penalty through the update loop', () => {
  const w = playing(); w.invulnerable = 0;
  w.wisps = [{ x: 1.5, y: 1.5, route: [{ x: 1, y: 1 }, { x: 1, y: 2 }], index: 1, direction: 1, speed: .85 }];
  updateWorld(w, 1 / 60); assert.equal(w.hits, 1); assert.ok(w.time > PENALTY);
});
test('hurry drains stamina while idle restores it', () => {
  const w = playing(); updateWorld(w, .1, { x: 1, hurry: true }); assert.ok(w.stamina < 1);
  const low = w.stamina; updateWorld(w, .1); assert.ok(w.stamina > low);
});
test('screenshot scenes are seeded and contain the requested readable states', () => {
  for (const name of ['start', 'play', 'garden2', 'end']) {
    const a = createWorld(7), b = createWorld(7); stageShot(name, a); stageShot(name, b); assert.deepEqual(a, b);
    if (name === 'play' || name === 'garden2') {
      assert.equal(a.shards.filter(s => s.collected).length, 2); assert.equal(a.open, false);
      assert.ok(a.explored.reduce((a, b) => a + b, 0) / a.explored.length > .35);
      assert.ok(canStand(a, a.player.x, a.player.y));
    }
    if (name === 'garden2') assert.equal(a.garden, 1);
    if (name === 'end') assert.equal(a.screen, 'victory');
  }
});
