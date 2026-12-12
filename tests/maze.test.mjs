import test from 'node:test';
import assert from 'node:assert/strict';
import { generateMaze, findPath, isFloor, neighbors } from '../game/src/maze.js';
import { createRandom } from '../game/src/random.js';
import { THEMES } from '../game/src/config.js';

test('seeded random and maze generation are reproducible', () => {
  const a = createRandom(7), b = createRandom(7);
  assert.deepEqual(Array.from({ length: 50 }, a), Array.from({ length: 50 }, b));
  assert.deepEqual(generateMaze(21, 13, 7), generateMaze(21, 13, 7));
  assert.notDeepEqual(generateMaze(21, 13, 7).cells, generateMaze(21, 13, 8).cells);
});
for (const seed of [0, 1, 7, 42, 2026, 4294967295]) for (const theme of THEMES) {
  test(`${theme.name}, seed ${seed}: every corridor, shard and exit is reachable`, () => {
    const maze = generateMaze(...theme.size, seed), queue = [maze.entrance], seen = new Set([`${maze.entrance.x},${maze.entrance.y}`]);
    for (let i = 0; i < queue.length; i++) for (const n of neighbors(maze, queue[i])) {
      const key = `${n.x},${n.y}`; if (!seen.has(key)) { seen.add(key); queue.push(n); }
    }
    assert.equal(seen.size, maze.cells.reduce((sum, c) => sum + c, 0));
    assert.equal(maze.shards.length, 3);
    assert.equal(new Set([maze.entrance, maze.exit, ...maze.shards].map(p => `${p.x},${p.y}`)).size, 5);
    for (const target of [maze.exit, ...maze.shards]) {
      const path = findPath(maze, maze.entrance, target);
      assert.deepEqual(path[0], maze.entrance); assert.deepEqual(path.at(-1), target);
      assert.equal(neighbors(maze, target).length, 1, 'all objectives occupy dead ends');
      for (let i = 1; i < path.length; i++) {
        assert.ok(isFloor(maze, path[i].x, path[i].y));
        assert.equal(Math.abs(path[i].x - path[i - 1].x) + Math.abs(path[i].y - path[i - 1].y), 1);
      }
    }
    assert.deepEqual(findPath(maze, maze.entrance, { x: 0, y: 0 }), []);
    assert.deepEqual(findPath(maze, maze.entrance, { x: -1, y: 1 }), []);
    assert.deepEqual(findPath(maze, maze.entrance, maze.entrance), [maze.entrance]);
  });
}
test('invalid maze sizes are rejected', () => { assert.throws(() => generateMaze(20, 13)); assert.throws(() => generateMaze(7, 7)); });
