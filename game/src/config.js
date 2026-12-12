export const WIDTH = 1280;
export const HEIGHT = 720;
export const BEST_KEY = 'sunken-garden.best-time.v1';
export const PENALTY = 12;
export const THEMES = [
  { name: 'The Dawn Garden', tag: 'I · WHERE THE LIGHT TOOK ROOT', size: [21, 13], floor: '#263e36', floor2: '#2d483c', wall: '#526653', cap: '#809477', moss: '#a2b776', water: '#345f53', glow: '#ffe0a0', accent: '#d9c18b', sky: '#10251f' },
  { name: 'The Flooded Cloister', tag: 'II · BENEATH THE STILL WATER', size: [27, 17], floor: '#203c48', floor2: '#284753', wall: '#506b75', cap: '#79969a', moss: '#75b4ac', water: '#3f8998', glow: '#a5f4e9', accent: '#a5d7d2', sky: '#10252e' },
  { name: 'The Ember Grotto', tag: 'III · A SUN WAITING TO WAKE', size: [33, 21], floor: '#403039', floor2: '#49353b', wall: '#6d555b', cap: '#997772', moss: '#c08c6c', water: '#914e40', glow: '#ffc18a', accent: '#e5b18d', sky: '#281c29' },
];
export const MAP = { x: 38, y: 144, w: 938, h: 516 };
export function mapLayout(maze) {
  const tile = Math.min(MAP.w / maze.width, MAP.h / maze.height);
  return { tile, x: MAP.x + (MAP.w - maze.width * tile) / 2, y: MAP.y + (MAP.h - maze.height * tile) / 2 };
}
export function formatTime(seconds) {
  const s = Math.floor(seconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
export function rating(time, hits = 0, garden = 0) { return time < 180 + garden * 100 && hits < 2 ? 3 : time < 360 + garden * 150 && hits < 5 ? 2 : 1; }
