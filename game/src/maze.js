import { createRandom, shuffle } from './random.js';
export const DIRECTIONS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const cellKey = (x, y, width) => y * width + x;
export function isFloor(maze, x, y) {
  return x >= 0 && y >= 0 && x < maze.width && y < maze.height && maze.cells[y * maze.width + x] === 1;
}
export function neighbors(maze, cell) {
  return DIRECTIONS.map(([x, y]) => ({ x: cell.x + x, y: cell.y + y })).filter(p => isFloor(maze, p.x, p.y));
}
// Includes both endpoints; an empty array means the destination cannot be reached.
export function findPath(maze, start, end) {
  start = { x: Math.floor(start.x), y: Math.floor(start.y) };
  end = { x: Math.floor(end.x), y: Math.floor(end.y) };
  if (!isFloor(maze, start.x, start.y) || !isFloor(maze, end.x, end.y)) return [];
  const key = p => cellKey(p.x, p.y, maze.width);
  const previous = new Map([[key(start), null]]), queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    if (key(current) === key(end)) {
      const path = [];
      for (let p = current; p; p = previous.get(key(p))) path.push(p);
      return path.reverse();
    }
    for (const next of neighbors(maze, current)) {
      if (!previous.has(key(next))) { previous.set(key(next), current); queue.push(next); }
    }
  }
  return [];
}
export function generateMaze(width, height, seed = 7) {
  if (width < 9 || height < 9 || width % 2 !== 1 || height % 2 !== 1) throw new Error('Maze dimensions must be odd and at least 9.');
  const random = createRandom(seed);
  let maze, ends;
  // Reject the rare snake with too few leaves: every shard has its own dead end.
  do {
    maze = { width, height, cells: new Uint8Array(width * height), entrance: { x: 1, y: 1 } };
    const stack = [{ x: 1, y: 1 }];
    maze.cells[width + 1] = 1;
    while (stack.length) {
      const p = stack[stack.length - 1];
      const options = shuffle(DIRECTIONS.slice(), random).filter(([dx, dy]) => {
        const x = p.x + dx * 2, y = p.y + dy * 2;
        return x > 0 && x < width - 1 && y > 0 && y < height - 1 && !maze.cells[y * width + x];
      });
      if (!options.length) { stack.pop(); continue; }
      const [dx, dy] = options[0], next = { x: p.x + dx * 2, y: p.y + dy * 2 };
      maze.cells[(p.y + dy) * width + p.x + dx] = 1;
      maze.cells[next.y * width + next.x] = 1;
      stack.push(next);
    }
    ends = [];
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      if (isFloor(maze, x, y) && neighbors(maze, { x, y }).length === 1 && (x !== 1 || y !== 1)) ends.push({ x, y });
    }
  } while (ends.length < 4);
  ends.sort((a, b) => findPath(maze, maze.entrance, b).length - findPath(maze, maze.entrance, a).length);
  maze.exit = ends.shift();
  maze.shards = [];
  // Choose spread-out dead ends, with some distance from the entrance.
  while (maze.shards.length < 3) {
    const anchors = [maze.entrance, ...maze.shards];
    ends.sort((a, b) => Math.min(...anchors.map(p => findPath(maze, p, b).length)) - Math.min(...anchors.map(p => findPath(maze, p, a).length)));
    maze.shards.push(ends.shift());
  }
  return maze;
}
