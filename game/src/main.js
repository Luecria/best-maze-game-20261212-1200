import { BEST_KEY, mapLayout } from './config.js';
import { createWorld, startGarden, updateWorld, setDestination } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';
const params = new URLSearchParams(window.location.search);
const seed = /^-?\d+$/.test(params.get('seed') || '') ? Number(params.get('seed')) : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game'), status = document.getElementById('status');
const world = createWorld(seed), renderer = createRenderer(canvas), sound = createSound();
try { const best = Number(localStorage.getItem(BEST_KEY)); world.best = Number.isFinite(best) && best > 0 ? best : 0; } catch { /* Storage is optional. */ }
let animationTime = 0;
function announce() {
  status.textContent = `${world.screen}. Garden ${world.garden + 1}. ${world.shards.filter(s => s.collected).length} of 3 shards. ${world.noticeTime > 0 ? world.notice : ''}`;
}
function action(id) {
  if (id === 'mute') { world.muted = sound.toggle(); return; }
  if (id.startsWith('select') && world.screen === 'title') {
    const n = Number(id.slice(6)); if (n >= 0 && n <= 2) { world.selected = n; startGarden(world, n); world.screen = 'title'; } return;
  }
  if (id === 'confirm') id = ({ title: 'start', paused: 'resume', complete: 'next', victory: 'again' })[world.screen];
  if (id === 'start' || id === 'again') {
    world.totals = { time: 0, steps: 0, hits: 0 }; startGarden(world, id === 'again' ? 0 : world.selected);
  } else if (id === 'next' && world.screen === 'complete') startGarden(world, world.garden + 1);
  else if (id === 'restart' && ['playing', 'paused', 'complete'].includes(world.screen)) {
    // A completed garden is already in totals; undo that record before replaying it.
    if (world.screen === 'complete') { world.totals.time -= world.time; world.totals.steps -= world.steps; world.totals.hits -= world.hits; }
    startGarden(world);
  } else if (id === 'pause') {
    if (world.screen === 'playing') world.screen = 'paused'; else if (world.screen === 'paused') world.screen = 'playing';
  } else if (id === 'resume' && world.screen === 'paused') world.screen = 'playing';
  else if (id === 'home') world.screen = 'title';
  announce();
}
const input = createInput(canvas, action, point => {
  if (world.screen !== 'playing') return;
  const l = mapLayout(world.maze);
  setDestination(world, { x: Math.floor((point.x - l.x) / l.tile), y: Math.floor((point.y - l.y) / l.tile) });
}, () => sound.begin(), (x, y) => renderer.hit(x, y));
function render() { renderer.draw(world, animationTime); window.__shotReady = true; }
if (params.has('shot')) {
  stageShot(params.get('shot'), world); animationTime = 6; render(); announce();
} else {
  let previous = performance.now(), accumulator = 0;
  function frame(now) {
    const dt = Math.min(.15, Math.max(0, (now - previous) / 1000)); previous = now; animationTime += dt;
    if (world.screen === 'playing') {
      accumulator += dt;
      while (accumulator >= 1 / 60 && world.screen === 'playing') {
        updateWorld(world, 1 / 60, input.direction()); accumulator -= 1 / 60;
      }
      if (world.events.length) {
        world.events.forEach(event => sound.play(event));
        if (world.events.some(e => e !== 'step')) announce();
        if (world.screen === 'victory' && (!world.best || world.totals.time < world.best)) {
          world.best = world.totals.time;
          try { localStorage.setItem(BEST_KEY, String(world.best)); } catch { /* Private browsing may deny storage. */ }
        }
        world.events.length = 0;
      }
    } else accumulator = 0;
    render(); requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && world.screen === 'playing') { world.screen = 'paused'; announce(); } });
  announce(); requestAnimationFrame(frame);
}
