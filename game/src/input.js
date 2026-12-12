import { WIDTH, HEIGHT } from './config.js';
export function createInput(canvas, action, point, gesture, hit) {
  const held = new Set();
  const actions = { Enter: 'confirm', Escape: 'pause', KeyP: 'pause', KeyM: 'mute', KeyR: 'restart' };
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'Escape'].includes(e.code)) e.preventDefault();
    gesture(); held.add(e.code);
    if (!e.repeat && actions[e.code]) action(actions[e.code]);
  });
  window.addEventListener('keyup', e => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  function coordinates(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * WIDTH / r.width, y: (e.clientY - r.top) * HEIGHT / r.height };
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault(); gesture(); const p = coordinates(e), button = hit(p.x, p.y);
    if (button) action(button); else point(p);
  });
  canvas.addEventListener('pointermove', e => {
    const p = coordinates(e); canvas.style.cursor = hit(p.x, p.y) ? 'pointer' : 'crosshair';
  });
  return { direction() {
    return {
      x: Number(held.has('KeyD') || held.has('ArrowRight')) - Number(held.has('KeyA') || held.has('ArrowLeft')),
      y: Number(held.has('KeyS') || held.has('ArrowDown')) - Number(held.has('KeyW') || held.has('ArrowUp')),
      hurry: held.has('ShiftLeft') || held.has('ShiftRight'),
    };
  } };
}
