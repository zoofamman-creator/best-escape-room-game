// paint-ui.js - everything drawn on top of the room: the top HUD (objective banner, lock lamps, timer), the message line,
// the inventory bar with item icons, hover tags, the three lock panels (dial, keypad, clock close-up), the item note,
// the title screen and the win screen with stats. All text is 17px or larger at the 1280-wide canvas.
import { H, HUD, W } from './config.js';
import { CLOCK_TIME, drawClockFace, drawDial } from './paint-props.js';
import { label, linear, roundPath, softShadow, sparkle } from './paint-kit.js';
import { ITEMS, OBJECTIVES, cluesSeen, fmtTime, stage, stars } from './puzzle.js';

const TAU = Math.PI * 2;
const GOLD = '#ffd877';

export const slotRect = (i) => ({ x: 16 + i * (HUD.slot + HUD.slotGap), y: HUD.invY + 8, w: HUD.slot, h: HUD.slot });
export const BTN = {
  hint: { x: 1052, y: 650, w: 100, h: 58 },
  mute: { x: 1160, y: 650, w: 100, h: 58 },
};
export const DIAL = { cx: 640, cy: 330, r: 132, left: { x: 436, y: 500, w: 76, h: 54 }, lock: { x: 552, y: 500, w: 176, h: 54 }, right: { x: 768, y: 500, w: 76, h: 54 } };
export const PANEL = { x: 250, y: 76, w: 780, h: 548 };
export const CLOSE = { x: PANEL.x + PANEL.w - 46, y: PANEL.y + 12, w: 34, h: 34 };
export const KEYS = (() => {
  const names = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  return names.map((n, i) => ({ n, x: 330 + (i % 3) * 108, y: 250 + Math.floor(i / 3) * 74, w: 96, h: 62 }));
})();

const inside = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
export { inside };

function button(ctx, r, text, size, hot, color = '#c9983a') {
  roundPath(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = linear(ctx, 0, r.y, 0, r.y + r.h, [[0, hot ? '#6a4a2a' : '#4a3020'], [1, hot ? '#3a2412' : '#24160c']]);
  ctx.fill();
  ctx.strokeStyle = hot ? '#fff0a8' : color;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, text, r.x + r.w / 2, r.y + r.h / 2 + size * 0.34, size, hot ? '#fff6c8' : '#f3e6c0', 'center');
}

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  words.forEach((w) => {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  });
  if (cur) lines.push(cur);
  return lines;
}

function lockGlyph(ctx, x, y, open, text) {
  ctx.fillStyle = open ? '#1d4a2a' : '#3a1a1a';
  roundPath(ctx, x, y, 46, 40, 8);
  ctx.fill();
  ctx.strokeStyle = open ? '#7de08a' : '#c9983a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = open ? '#7de08a' : '#e8c15a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 23, y + 15, 7, Math.PI, 0);
  ctx.lineTo(x + 30, open ? y + 11 : y + 20);
  ctx.stroke();
  ctx.fillStyle = open ? '#7de08a' : '#e8c15a';
  ctx.fillRect(x + 14, y + 20, 18, 13);
  label(ctx, text, x + 23, y + 32, 17, '#10101a', 'center', '800');
}

export function drawHud(ctx, g) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, HUD.topH, [[0, 'rgba(10,6,16,0.92)'], [1, 'rgba(10,6,16,0.55)']]);
  ctx.fillRect(0, 0, W, HUD.topH);
  label(ctx, "THE WATCHMAKER'S ATTIC", 20, 40, 22, GOLD);
  const st = stage(g);
  const text = OBJECTIVES[st];
  ctx.font = '800 21px "Trebuchet MS", sans-serif';
  const tw = Math.min(640, ctx.measureText(text).width + 44);
  roundPath(ctx, 640 - tw / 2 + 70, 10, tw, 42, 21);
  ctx.fillStyle = 'rgba(255,216,119,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,119,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, text, 640 + 70, 39, 21, '#fff6d0', 'center', '800');
  const f = g.flags;
  lockGlyph(ctx, 1000, 10, f.safe, '1');
  lockGlyph(ctx, 1052, 10, f.chest, '2');
  lockGlyph(ctx, 1104, 10, f.door, '3');
  label(ctx, fmtTime(g.t), 1262, 41, 26, '#fff', 'right', '800');
}

/** The message line lives in the inventory bar, right of the slots, so the room stays fully visible. */
export function drawLog(ctx, g) {
  ctx.font = '700 18px "Trebuchet MS", sans-serif';
  const lines = wrap(ctx, g.log, 470).slice(0, 3);
  roundPath(ctx, 540, HUD.invY + 6, 500, 68, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fill();
  lines.forEach((ln, i) => label(ctx, ln, 552, HUD.invY + 28 + i * 22, 18, '#f6ecd0', 'left', '700'));
}

export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s / 64, s / 64);
  const gold = linear(ctx, -26, -26, 26, 26, [[0, '#fff0a8'], [0.5, '#d9a441'], [1, '#7a5418']]);
  const steel = linear(ctx, -26, -26, 26, 26, [[0, '#f0f4f8'], [0.5, '#a8b4c0'], [1, '#56606c']]);
  const gear = (x, y, r) => {
    ctx.fillStyle = gold;
    ctx.beginPath();
    for (let i = 0; i < 22; i += 1) {
      const a = (i / 22) * TAU;
      const rr = i % 2 ? r : r * 1.22;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a1a08';
    ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, TAU); ctx.fill();
  };
  if (id === 'gear') gear(0, 0, 17);
  if (id === 'spindle') {
    ctx.fillStyle = steel; ctx.fillRect(-4, -26, 8, 52);
    ctx.fillRect(-11, -26, 22, 5); ctx.fillRect(-11, 21, 22, 5);
  }
  if (id === 'winder') {
    ctx.fillStyle = steel; ctx.fillRect(-3, -4, 8, 34);
    gear(2, -6, 12);
    ctx.fillStyle = gold; ctx.fillRect(-20, 22, 26, 6); ctx.beginPath(); ctx.arc(-20, 25, 6, 0, TAU); ctx.fill();
  }
  if (id === 'ledger') {
    ctx.fillStyle = '#efe2bb'; ctx.save(); ctx.rotate(-0.08); ctx.fillRect(-20, -26, 40, 52);
    ctx.fillStyle = '#6a4a2a';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(-14, -18 + i * 8, 28 - (i % 2) * 8, 2.4);
    ctx.fillStyle = '#b02a2a'; ctx.fillRect(8, 14, 8, 8);
    ctx.restore();
  }
  if (id === 'bow' || id === 'key') {
    ctx.strokeStyle = gold; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(id === 'key' ? -14 : 0, id === 'key' ? -14 : -2, 13, 0, TAU); ctx.stroke();
  }
  if (id === 'blade') {
    ctx.fillStyle = steel; ctx.fillRect(-4, -24, 9, 50);
    ctx.fillRect(5, 6, 12, 6); ctx.fillRect(5, 16, 9, 6);
  }
  if (id === 'key') {
    ctx.save(); ctx.translate(2, 2); ctx.rotate(0.78);
    ctx.fillStyle = gold; ctx.fillRect(-4, -4, 9, 42);
    ctx.fillRect(5, 22, 12, 6); ctx.fillRect(5, 32, 9, 6);
    ctx.restore();
  }
  ctx.restore();
}

export function drawInventory(ctx, g, ui) {
  ctx.fillStyle = linear(ctx, 0, HUD.invY, 0, H, [[0, 'rgba(34,22,14,0.97)'], [1, 'rgba(14,8,6,0.98)']]);
  ctx.fillRect(0, HUD.invY, W, H - HUD.invY);
  ctx.fillStyle = '#c9983a';
  ctx.fillRect(0, HUD.invY, W, 2);
  for (let i = 0; i < 7; i += 1) {
    const r = slotRect(i);
    const item = g.inv[i];
    const sel = g.sel === i;
    roundPath(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = sel ? 'rgba(255,216,119,0.30)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = sel ? '#fff0a8' : ui.slotHover === i ? '#c9983a' : 'rgba(201,152,58,0.45)';
    ctx.lineWidth = sel ? 3 : 2;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + r.h / 2, 56);
      label(ctx, String(i + 1), r.x + 11, r.y + 20, 17, '#ffe9a0');
    }
  }
  button(ctx, BTN.hint, 'HINT (H)', 19, ui.hot === 'hint');
  button(ctx, BTN.mute, ui.muted ? 'SOUND OFF' : 'MUTE (M)', 17, ui.hot === 'mute');
}

/** The gold outline and name tag on whatever the mouse or the keyboard focus is on. */
export function drawHover(ctx, spot, t, flags) {
  if (!spot) return;
  const pulse = 0.65 + 0.35 * Math.sin(t * 5);
  ctx.save();
  ctx.strokeStyle = `rgba(255,224,130,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.lineDashOffset = -t * 20;
  if (spot.id === 'clock') { ctx.beginPath(); ctx.arc(670, 182, 96, 0, TAU); ctx.stroke(); } else roundPath(ctx, spot.x, spot.y, spot.w, spot.h, 10), ctx.stroke();
  ctx.restore();
  const name = spot.id === 'painting' && flags.painting ? 'Painting (open)' : spot.name;
  ctx.font = '800 19px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(name).width + 24;
  const tx = Math.max(10, Math.min(W - tw - 10, spot.x + spot.w / 2 - tw / 2));
  const ty = Math.max(70, spot.y - 38);
  roundPath(ctx, tx, ty, tw, 32, 16);
  ctx.fillStyle = 'rgba(14,10,22,0.9)';
  ctx.fill();
  ctx.strokeStyle = '#ffd877';
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, name, tx + tw / 2, ty + 23, 19, '#fff3c4', 'center', '800');
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(6,4,12,0.68)';
  ctx.fillRect(0, 0, W, H);
}

function panelFrame(ctx, r, title, sub) {
  dim(ctx);
  softShadow(ctx, r.x + r.w / 2, r.y + r.h + 10, r.w * 0.55, 30, 0.6);
  roundPath(ctx, r.x, r.y, r.w, r.h, 20);
  ctx.fillStyle = linear(ctx, 0, r.y, 0, r.y + r.h, [[0, '#2c2036'], [1, '#150f1e']]);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,170,0.3)';
  ctx.lineWidth = 1.5;
  roundPath(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 14);
  ctx.stroke();
  label(ctx, title, r.x + 28, r.y + 46, 30, GOLD);
  if (sub) label(ctx, sub, r.x + 28, r.y + 78, 19, '#d8cfe8', 'left', '600');
  ctx.fillStyle = '#6e1f2f';
  ctx.beginPath(); ctx.arc(CLOSE.x + 17, CLOSE.y + 17, 17, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ffd877'; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, 'x', CLOSE.x + 17, CLOSE.y + 25, 22, '#fff', 'center');
}

export function drawDialPanel(ctx, g, ui) {
  const d = ui.dial;
  panelFrame(ctx, PANEL, 'LOCK 1 OF 3: SAFE DIAL', 'Turn to each number, then LOCK IN. Three numbers, in order.');
  // clue reference: the stopped clock
  drawClockFace(ctx, 372, 300, 74);
  label(ctx, 'CLUE: THE STOPPED CLOCK', 372, 408, 18, '#ffe9a0', 'center');
  label(ctx, `reads ${CLOCK_TIME.hour}:${CLOCK_TIME.minute} + seconds dial`, 372, 432, 17, '#d8cfe8', 'center', '600');
  drawDial(ctx, DIAL.cx, DIAL.cy, DIAL.r, d.value, false);
  label(ctx, String(d.value), DIAL.cx, DIAL.cy + 12, 38, '#2a1a08', 'center', '800');
  [DIAL.left, DIAL.right].forEach((r, i) => button(ctx, r, i ? '>' : '<', 30, ui.hot === (i ? 'right' : 'left')));
  button(ctx, DIAL.lock, 'LOCK IN (Enter)', 19, ui.hot === 'lock');
  for (let i = 0; i < 3; i += 1) {
    const r = { x: 870, y: 170 + i * 76, w: 130, h: 58 };
    roundPath(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = d.seq[i] !== undefined ? 'rgba(125,224,138,0.2)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = d.seq[i] !== undefined ? '#7de08a' : '#8a7a9a';
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, `${['1st', '2nd', '3rd'][i]}: ${d.seq[i] !== undefined ? d.seq[i] : '--'}`, r.x + r.w / 2, r.y + 38, 24, '#fff', 'center');
  }
  label(ctx, '< > or A D turn, Shift = 5, drag the dial', 640, 590, 17, '#b8aed0', 'center', '600');
}

export function drawKeypadPanel(ctx, g, ui) {
  const k = ui.keypad;
  panelFrame(ctx, PANEL, 'LOCK 2 OF 3: 4-DIGIT KEYPAD', 'The iron chest under the window. Type or click the code.');
  for (let i = 0; i < 4; i += 1) {
    const r = { x: 330 + i * 80, y: 150, w: 68, h: 80 };
    roundPath(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = '#0c1a12';
    ctx.fill();
    ctx.strokeStyle = k.flash > 0 ? '#ff7a6a' : '#7de08a';
    ctx.lineWidth = 3;
    ctx.stroke();
    label(ctx, k.code[i] || '_', r.x + r.w / 2, r.y + 58, 52, k.flash > 0 ? '#ff7a6a' : '#7de08a', 'center', '800');
  }
  KEYS.forEach((b) => button(ctx, b, b.n, 28, ui.hot === `key${b.n}`));
  // the ledger reminder, if found
  const r = { x: 690, y: 150, w: 300, h: 384 };
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.rotate(0.03);
  ctx.fillStyle = '#efe2bb';
  ctx.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(-r.w / 2, r.h / 2 - 10, r.w, 10);
  ctx.restore();
  if (g.inv.includes('ledger')) {
    label(ctx, 'LEDGER PAGE', r.x + 24, r.y + 46, 24, '#6e1f2f');
    ['Door code is four digits.', 'Count, in this order:', '1. the CANDLES', '2. the OWLS', '3. the STARS', '4. the HOURGLASSES', '', 'Count what is in the room.'].forEach((ln, i) => label(ctx, ln, r.x + 24, r.y + 92 + i * 34, 20, '#3a2414', 'left', '700'));
  } else {
    label(ctx, 'No notes yet.', r.x + 24, r.y + 60, 22, '#3a2414');
  }
}

export function drawClockPanel(ctx) {
  const r = { x: 330, y: 70, w: 620, h: 560 };
  panelFrame(ctx, { ...r, x: PANEL.x + 80, w: 620 }, 'CLUE: THE STOPPED CLOCK', 'Its hands froze when the watchmaker left.');
  drawClockFace(ctx, 640, 350, 175);
  label(ctx, `HOUR ${CLOCK_TIME.hour}  ·  MINUTE ${CLOCK_TIME.minute}  ·  SECONDS DIAL ${CLOCK_TIME.second}`, 640, 584, 23, '#ffe9a0', 'center', '800');
}

export function drawNotePanel(ctx, id) {
  const r = { x: 380, y: 140, w: 520, h: 360 };
  panelFrame(ctx, { ...r, x: 380 }, ITEMS[id].name.toUpperCase(), '');
  drawItemIcon(ctx, id, 470, 300, 130);
  ctx.font = '600 22px "Trebuchet MS", sans-serif';
  wrap(ctx, ITEMS[id].look, 290).forEach((ln, i) => label(ctx, ln, 560, 250 + i * 30, 22, '#f3e6c0', 'left', '600'));
}

/** Screens that float over the room: title and win. */
export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(8,5,16,0.55)';
  ctx.fillRect(0, 0, W, H);
  const y = 190 + Math.sin(t * 1.6) * 4;
  softShadow(ctx, 640, 250, 560, 120, 0.55);
  label(ctx, "THE WATCHMAKER'S", 640, y, 76, GOLD, 'center', '900');
  label(ctx, 'ATTIC', 640, y + 84, 92, '#fff3c4', 'center', '900');
  label(ctx, 'an escape room: 1 room, 3 locks, 9 clues, 7 items', 640, y + 140, 28, '#e8dcc0', 'center', '700');
  const lines = ['Find loose parts. Read the stopped clock. Crack the safe dial.', 'Count the room for the keypad code. Build the key. Open the door.'];
  lines.forEach((ln, i) => label(ctx, ln, 640, y + 196 + i * 34, 23, '#cfe0ff', 'center', '600'));
  const pulse = 0.7 + 0.3 * Math.sin(t * 4);
  roundPath(ctx, 440, 520, 400, 64, 32);
  ctx.fillStyle = `rgba(217,164,65,${pulse * 0.35})`;
  ctx.fill();
  ctx.strokeStyle = '#ffd877';
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, 'CLICK OR PRESS ENTER', 640, 561, 28, '#fff6d0', 'center', '800');
  label(ctx, 'Mouse: click, drag dial  ·  E / Enter interact  ·  Tab / arrows move focus  ·  1-7 items  ·  H hint', 640, 628, 19, '#d8cfe8', 'center', '600');
}

function star(ctx, cx, cy, r, on) {
  ctx.fillStyle = on ? '#ffd24a' : '#3a3046';
  ctx.strokeStyle = on ? '#fff0a8' : '#6a5a7a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function drawWin(ctx, g, t) {
  dim(ctx);
  const r = { x: 300, y: 70, w: 680, h: 580 };
  roundPath(ctx, r.x, r.y, r.w, r.h, 24);
  ctx.fillStyle = linear(ctx, 0, r.y, 0, r.y + r.h, [[0, '#2f2340'], [1, '#150f20']]);
  ctx.fill();
  ctx.strokeStyle = '#ffd877';
  ctx.lineWidth = 5;
  ctx.stroke();
  label(ctx, 'YOU ESCAPED!', 640, 152, 68, GOLD, 'center', '900');
  label(ctx, 'ALL 3 LOCKS OPENED: SAFE DIAL, KEYPAD, BRASS KEY', 640, 196, 22, '#7de08a', 'center', '800');
  const s = stars(g);
  for (let i = 0; i < 3; i += 1) star(ctx, 520 + i * 120, 270 + (i === 1 ? -10 : 0), 46, i < s);
  const rows = [
    ['TIME', fmtTime(g.t)],
    ['HINTS USED', String(g.hintsUsed)],
    ['WRONG TRIES', String(g.wrong)],
    ['CLUES FOUND', `${cluesSeen(g)} of 5 counted`],
    ['LOCKS OPENED', '3 of 3'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 362 + i * 48;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)';
    ctx.fillRect(360, y - 31, 560, 44);
    label(ctx, k, 384, y, 25, '#d8cfe8', 'left', '700');
    label(ctx, v, 896, y, 28, '#fff', 'right', '800');
  });
  const msg = s === 3 ? 'MASTER WATCHMAKER: fast and nearly hint-free' : s === 2 ? 'SKILLED ESCAPEE: a steady solve' : 'ESCAPED! Try again with fewer hints';
  label(ctx, msg, 640, 598, 22, '#ffe9a0', 'center', '800');
  label(ctx, 'PRESS R TO PLAY AGAIN', 640, 636, 22, '#cfe0ff', 'center', '800');
  sparkle(ctx, 360 + ((t * 40) % 560), 120 + Math.sin(t * 3) * 6, 10, 'rgba(255,240,170,0.9)');
}
