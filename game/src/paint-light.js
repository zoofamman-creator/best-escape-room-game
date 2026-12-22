// paint-light.js - the live lighting laid over the cached room each frame: five flickering flames, the warm candle
// glow and the cool moon shaft (both drawn on a small low-resolution sheet and stretched, never with ctx.filter),
// drifting dust in the moonlight, and a vignette.
import { H, W } from './config.js';
import { CANDLE_FLAMES } from './paint-room.js';
import { rng } from './paint-kit.js';

const SHEET_W = 160;
const SHEET_H = 90;
let sheet = null;
let sheetCtx = null;
let vignette = null;
const motes = (() => {
  const r = rng(404);
  return Array.from({ length: 46 }, () => ({ x: 80 + r() * 460, y: 140 + r() * 420, s: 0.4 + r() * 0.9, p: r() * 6.28, a: 0.2 + r() * 0.4 }));
})();

function ensureSheet() {
  if (sheet) return;
  sheet = document.createElement('canvas');
  sheet.width = SHEET_W;
  sheet.height = SHEET_H;
  sheetCtx = sheet.getContext('2d');
  vignette = document.createElement('canvas');
  vignette.width = W / 4;
  vignette.height = H / 4;
  const v = vignette.getContext('2d');
  const g = v.createRadialGradient(vignette.width / 2, vignette.height * 0.5, vignette.height * 0.35, vignette.width / 2, vignette.height * 0.5, vignette.width * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(4,2,12,0.6)');
  v.fillStyle = g;
  v.fillRect(0, 0, vignette.width, vignette.height);
}

function flame(ctx, x, y, t, i) {
  const f = 1 + Math.sin(t * 9 + i * 2.1) * 0.08 + Math.sin(t * 23 + i) * 0.05;
  const sway = Math.sin(t * 5 + i * 1.7) * 1.6;
  const g = ctx.createRadialGradient(x, y + 4, 1, x, y, 15);
  g.addColorStop(0, 'rgba(255,250,210,1)');
  g.addColorStop(0.35, 'rgba(255,190,70,0.95)');
  g.addColorStop(1, 'rgba(255,110,20,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - 17 * f);
  ctx.quadraticCurveTo(x + 8 + sway, y - 3, x, y + 7);
  ctx.quadraticCurveTo(x - 8 + sway, y - 3, x, y - 17 * f);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.ellipse(x, y + 1, 2.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
}

export function paintLight(ctx, t, f) {
  ensureSheet();
  const s = sheetCtx;
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, SHEET_W, SHEET_H);
  s.globalCompositeOperation = 'lighter';
  const k = SHEET_W / W;
  // moon shaft from the window down to the floor
  const mg = s.createLinearGradient(110 * k, 130 * k, 460 * k, 560 * k);
  mg.addColorStop(0, 'rgba(120,160,255,0.42)');
  mg.addColorStop(1, 'rgba(120,160,255,0.0)');
  s.fillStyle = mg;
  s.beginPath(); s.moveTo(96 * k, 130 * k); s.lineTo(236 * k, 130 * k); s.lineTo(620 * k, 640 * k); s.lineTo(360 * k, 640 * k); s.fill();
  // candle glow, warm, wobbling a little
  CANDLE_FLAMES.forEach(([x, y], i) => {
    const wob = 1 + Math.sin(t * 7 + i * 1.9) * 0.06;
    const g = s.createRadialGradient(x * k, y * k, 0, x * k, y * k, 150 * k * wob);
    g.addColorStop(0, 'rgba(255,170,70,0.40)');
    g.addColorStop(1, 'rgba(255,120,30,0)');
    s.fillStyle = g;
    s.fillRect(0, 0, SHEET_W, SHEET_H);
  });
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = 0.85;
  ctx.drawImage(sheet, 0, 0, W, H);
  ctx.restore();
  CANDLE_FLAMES.forEach(([x, y], i) => flame(ctx, x, y, t, i));
  // dust in the shaft
  ctx.save();
  motes.forEach((m) => {
    const x = m.x + Math.sin(t * 0.3 * m.s + m.p) * 14 + (m.y - 140) * 0.45;
    const y = 140 + ((m.y - 140 + t * 6 * m.s) % 420);
    ctx.fillStyle = `rgba(200,220,255,${m.a * (0.6 + 0.4 * Math.sin(t + m.p))})`;
    ctx.fillRect(x, y, 1.8 * m.s + 0.6, 1.8 * m.s + 0.6);
  });
  ctx.restore();
  ctx.drawImage(vignette, 0, 0, W, H);
  void f;
}
