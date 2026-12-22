// input.js - turns raw browser events into the few calls the game understands. Mouse coordinates are mapped from the
// letterboxed canvas back to the 1280x720 game space; keys are passed through whole.
import { H, W } from './config.js';

export function toGame(canvas, e) {
  const b = canvas.getBoundingClientRect();
  const k = Math.min(b.width / W, b.height / H);
  const ox = b.left + (b.width - W * k) / 2;
  const oy = b.top + (b.height - H * k) / 2;
  return { x: (e.clientX - ox) / k, y: (e.clientY - oy) / k };
}

/** `h` has move(x, y), down(x, y, button), up(), wheel(dy) and key(event); returns nothing, binds for good. */
export function bindInput(canvas, h) {
  canvas.addEventListener('mousemove', (e) => { const p = toGame(canvas, e); h.move(p.x, p.y); });
  canvas.addEventListener('mousedown', (e) => { const p = toGame(canvas, e); h.down(p.x, p.y, e.button); });
  window.addEventListener('mouseup', () => h.up());
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); h.wheel(Math.sign(e.deltaY)); }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    h.key(e);
  });
}
