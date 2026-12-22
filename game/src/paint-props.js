// paint-props.js - the puzzle props: the stopped wall clock (the plain-sight clue), the lighthouse painting that
// swings up off the wall safe, the safe with its dial, the iron chest with its keypad, and the exit door.
import { label, linear, rng, roundPath, shade, softShadow, sparkle, wood } from './paint-kit.js';

export const CLOCK = { cx: 670, cy: 182, r: 86 }; // the room clock; the zoom panel draws the same face larger
export const CLOCK_TIME = { hour: 4, minute: 20, second: 45 };

const TAU = Math.PI * 2;

function hand(ctx, angle, len, width, color) {
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-width, 8);
  ctx.lineTo(-width * 0.5, -len * 0.7);
  ctx.lineTo(0, -len);
  ctx.lineTo(width * 0.5, -len * 0.7);
  ctx.lineTo(width, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The clock face at unit size 100 (radius), drawn at (cx, cy) with scale k. Hands read 4:20, seconds dial on 45. */
export function drawClockFace(ctx, cx, cy, k) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(k / 100, k / 100);
  softShadow(ctx, 6, 14, 112, 112, 0.5);
  // brass rim, then bone-white face
  ctx.fillStyle = linear(ctx, -100, -100, 100, 100, [[0, '#fff0a8'], [0.4, '#c9983a'], [1, '#6e4a14']]);
  ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a300c';
  ctx.beginPath(); ctx.arc(0, 0, 91, 0, TAU); ctx.fill();
  const fg = ctx.createRadialGradient(-20, -26, 10, 0, 0, 90);
  fg.addColorStop(0, '#fffdf0');
  fg.addColorStop(1, '#e3d3a4');
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.arc(0, 0, 88, 0, TAU); ctx.fill();
  // minute ticks and hour numerals
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * TAU;
    const long = i % 5 === 0;
    ctx.strokeStyle = long ? '#2a1a10' : '#7a6a4a';
    ctx.lineWidth = long ? 3 : 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * 84, -Math.cos(a) * 84);
    ctx.lineTo(Math.sin(a) * (long ? 74 : 79), -Math.cos(a) * (long ? 74 : 79));
    ctx.stroke();
  }
  ctx.fillStyle = '#2a1a10';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n += 1) {
    const a = (n / 12) * TAU;
    ctx.fillText(String(n), Math.sin(a) * 60, -Math.cos(a) * 60 + 1);
  }
  // seconds sub-dial below centre, pointing at 45 (left)
  ctx.save();
  ctx.translate(0, 31);
  ctx.fillStyle = '#f7efd2';
  ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    ctx.beginPath(); ctx.moveTo(Math.sin(a) * 15, -Math.cos(a) * 15); ctx.lineTo(Math.sin(a) * 18, -Math.cos(a) * 18); ctx.stroke();
  }
  ctx.fillStyle = '#6e1f2f';
  ctx.font = '700 9px Georgia, serif';
  ctx.fillText('15', 11, 1); ctx.fillText('30', 0, 11); ctx.fillText('45', -11, 1); ctx.fillText('60', 0, -10);
  ctx.save();
  ctx.rotate((CLOCK_TIME.second / 60) * TAU);
  ctx.strokeStyle = '#c0182c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(0, -17); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#c0182c';
  ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill();
  ctx.restore();
  // hour and minute hands, 4:20
  const hourAngle = ((CLOCK_TIME.hour % 12) + CLOCK_TIME.minute / 60) * (TAU / 12);
  const minuteAngle = (CLOCK_TIME.minute / 60) * TAU;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 4; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3;
  hand(ctx, hourAngle, 44, 6, '#1b1208');
  hand(ctx, minuteAngle, 68, 4.4, '#1b1208');
  ctx.restore();
  ctx.fillStyle = '#c9983a';
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff0a8';
  ctx.beginPath(); ctx.arc(-1.5, -1.5, 2, 0, TAU); ctx.fill();
  // glass shine
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.moveTo(-70, -40); ctx.quadraticCurveTo(-20, -84, 50, -62); ctx.quadraticCurveTo(0, -50, -70, -40); ctx.fill();
  ctx.restore();
}

function paintLighthousePicture(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [[0, '#f0a560'], [0.45, '#e8806a'], [0.62, '#5a3a78'], [1, '#14284e']]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffd88a';
  ctx.beginPath(); ctx.arc(x + w * 0.74, y + h * 0.42, 15, 0, TAU); ctx.fill();
  // sea
  ctx.fillStyle = linear(ctx, 0, y + h * 0.6, 0, y + h, [[0, '#2a3f78'], [1, '#0e1a3a']]);
  ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
  ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 8; i += 1) { ctx.beginPath(); ctx.moveTo(x + 10 + i * 22, y + h * 0.68 + (i % 3) * 9); ctx.lineTo(x + 28 + i * 22, y + h * 0.68 + (i % 3) * 9); ctx.stroke(); }
  // rock and tower
  ctx.fillStyle = '#1a1220';
  ctx.beginPath(); ctx.moveTo(x + 30, y + h); ctx.lineTo(x + 52, y + h * 0.7); ctx.lineTo(x + 120, y + h * 0.7); ctx.lineTo(x + 150, y + h); ctx.fill();
  const tx = x + 86;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i % 2 ? '#c8283a' : '#f4ecd8';
    const top = y + h * 0.7 - (i + 1) * 13;
    ctx.beginPath(); ctx.moveTo(tx - 16 + i * 1.5, top + 13); ctx.lineTo(tx + 16 - i * 1.5, top + 13); ctx.lineTo(tx + 14.5 - i * 1.5, top); ctx.lineTo(tx - 14.5 + i * 1.5, top); ctx.fill();
  }
  const lampY = y + h * 0.7 - 5 * 13 - 14;
  ctx.fillStyle = '#ffe9a0';
  ctx.fillRect(tx - 9, lampY, 18, 14);
  ctx.fillStyle = '#1a1220';
  ctx.beginPath(); ctx.moveTo(tx - 12, lampY); ctx.lineTo(tx, lampY - 12); ctx.lineTo(tx + 12, lampY); ctx.fill();
  // beam
  ctx.fillStyle = 'rgba(255,240,170,0.32)';
  ctx.beginPath(); ctx.moveTo(tx + 8, lampY + 6); ctx.lineTo(x + w, lampY - 16); ctx.lineTo(x + w, lampY + 34); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** The painting on its hinge (closed) or swung up out of the way (open), over the wall safe it hides. */
export function paintPainting(ctx, f) {
  const x = 572;
  const y = 284;
  const w = 196;
  const h = 146;
  if (f.painting) {
    // painting flipped up: a thin slanted strip near the top of the recess
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x + 8, y + 22, w - 16, 10);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x - 6, y - 4); ctx.lineTo(x + w + 6, y - 4); ctx.lineTo(x + w - 2, y + 24); ctx.lineTo(x + 2, y + 24); ctx.closePath();
    ctx.fillStyle = '#c9983a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.lineTo(x + w - 4, y); ctx.lineTo(x + w - 8, y + 18); ctx.lineTo(x + 8, y + 18); ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#e8806a'; ctx.fillRect(x, y, w, 20);
    ctx.restore();
    return;
  }
  softShadow(ctx, x + w / 2, y + h + 6, 110, 10, 0.4);
  wood(ctx, x - 12, y - 12, w + 24, h + 24, '#c9983a', 201);
  ctx.strokeStyle = '#fff0a8'; ctx.lineWidth = 2;
  ctx.strokeRect(x - 8, y - 8, w + 16, h + 16);
  ctx.strokeStyle = '#6e4a14'; ctx.lineWidth = 3;
  ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
  paintLighthousePicture(ctx, x, y, w, h);
  // the square brass socket on the right edge of the frame
  ctx.fillStyle = '#3a2208';
  ctx.fillRect(x + w + 1, y + h / 2 - 12, 11, 24);
  ctx.fillStyle = '#e8c15a';
  ctx.fillRect(x + w + 3, y + h / 2 - 8, 7, 16);
  ctx.fillStyle = '#1b1208';
  ctx.fillRect(x + w + 4.5, y + h / 2 - 3.5, 4, 7);
  sparkle(ctx, x + w + 6, y + h / 2 - 12, 6, 'rgba(255,240,170,0.95)');
}

/** The steel wall safe behind the painting: shown only once the painting has swung up. */
export function paintSafe(ctx, f) {
  if (!f.painting) return;
  const x = 590;
  const y = 298;
  const w = 160;
  const h = 120;
  ctx.fillStyle = '#0c0a10';
  ctx.fillRect(x - 10, y - 8, w + 20, h + 16);
  if (f.safe) {
    ctx.fillStyle = '#171420';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    ctx.fillStyle = linear(ctx, x - 22, 0, x + 18, 0, [[0, '#8f9aa8'], [1, '#3a4452']]);
    ctx.beginPath(); ctx.moveTo(x - 22, y - 4); ctx.lineTo(x + 18, y + 8); ctx.lineTo(x + 18, y + h - 8); ctx.lineTo(x - 22, y + h + 4); ctx.fill();
    label(ctx, 'SAFE OPEN', x + w / 2, y + h / 2 + 6, 19, '#7de08a', 'center');
    return;
  }
  ctx.fillStyle = linear(ctx, x, y, x + w, y + h, [[0, '#a9b4c0'], [0.5, '#6b7886'], [1, '#3a4452']]);
  roundPath(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  roundPath(ctx, x + 5, y + 5, w - 10, h - 10, 6);
  ctx.stroke();
  const rv = [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]];
  rv.forEach(([rx, ry]) => { ctx.fillStyle = '#d6dde5'; ctx.beginPath(); ctx.arc(rx, ry, 3.4, 0, TAU); ctx.fill(); });
  // dial
  drawDial(ctx, x + w / 2 - 14, y + h / 2, 38, 0, true);
  ctx.fillStyle = '#c9983a';
  ctx.fillRect(x + w - 40, y + h / 2 - 5, 28, 10);
  ctx.fillStyle = '#e8e0c8';
  ctx.fillRect(x + 22, y + h - 28, 44, 12);
  ctx.fillStyle = '#4a3a20';
  ctx.font = '700 8px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('QUILL & SONS', x + 44, y + h - 19);
}

/** A rotary dial of radius r at (cx, cy) showing the number `value` (0-59) at the top; `small` skips the numerals. */
export function drawDial(ctx, cx, cy, r, value, small) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.arc(3, 4, r + 3, 0, TAU); ctx.fill();
  ctx.fillStyle = linear(ctx, -r, -r, r, r, [[0, '#fff0a8'], [0.5, '#c9983a'], [1, '#6e4a14']]);
  ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1c1822';
  ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, TAU); ctx.fill();
  ctx.save();
  ctx.rotate(-(value / 60) * TAU);
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * TAU;
    const long = i % 5 === 0;
    ctx.strokeStyle = long ? '#f3e6c0' : 'rgba(243,230,192,0.5)';
    ctx.lineWidth = long ? (small ? 1.6 : 3) : 1;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * (r - 4), -Math.cos(a) * (r - 4));
    ctx.lineTo(Math.sin(a) * (r - (long ? 12 : 8) * (small ? 0.55 : 1)), -Math.cos(a) * (r - (long ? 12 : 8) * (small ? 0.55 : 1)));
    ctx.stroke();
    if (!small && long) {
      ctx.fillStyle = '#f3e6c0';
      ctx.font = `700 ${Math.round(r * 0.14)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i), Math.sin(a) * (r - r * 0.3), -Math.cos(a) * (r - r * 0.3));
    }
  }
  ctx.restore();
  ctx.fillStyle = linear(ctx, -r * 0.5, -r * 0.5, r * 0.5, r * 0.5, [[0, '#dfe5ec'], [1, '#6b7886']]);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, TAU); ctx.fill();
  ctx.fillStyle = '#c0182c';
  ctx.beginPath(); ctx.moveTo(-r * 0.09, -r - 6); ctx.lineTo(r * 0.09, -r - 6); ctx.lineTo(0, -r + 6); ctx.fill();
  ctx.restore();
}

/** The iron-banded chest under the window with its 4-digit keypad plate. */
export function paintChest(ctx, f) {
  const x = 92;
  const y = 492;
  const w = 186;
  const h = 84;
  softShadow(ctx, x + w / 2, y + h + 8, 130, 14, 0.55);
  wood(ctx, x, y, w, h, '#6a3c20', 211);
  // lid
  if (f.chest) {
    ctx.fillStyle = '#2a160c';
    ctx.fillRect(x + 4, y - 18, w - 8, 22);
    ctx.fillStyle = 'rgba(255,220,120,0.28)';
    ctx.fillRect(x + 12, y - 12, w - 24, 12);
    ctx.save();
    ctx.translate(x, y - 14);
    wood(ctx, 8, -34, w - 16, 26, '#7a4828', 212);
    ctx.restore();
  } else {
    roundPath(ctx, x - 4, y - 30, w + 8, 36, 14);
    ctx.fillStyle = linear(ctx, 0, y - 30, 0, y + 6, [[0, '#8a5430'], [1, '#5a3218']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // iron bands and rivets
  [x + 14, x + w - 34].forEach((bx) => {
    ctx.fillStyle = linear(ctx, bx, 0, bx + 20, 0, [[0, '#5a6470'], [0.5, '#8a96a2'], [1, '#3a424c']]);
    ctx.fillRect(bx, y - (f.chest ? 0 : 26), 20, h + (f.chest ? 0 : 26));
    ctx.fillStyle = '#c8d0d8';
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(bx + 10, y + 8 + i * 17, 2.2, 0, TAU); ctx.fill(); }
  });
  // keypad plate
  const kx = x + 62;
  const ky = y + 8;
  ctx.fillStyle = '#16121c';
  roundPath(ctx, kx, ky, 62, 70, 5);
  ctx.fill();
  ctx.strokeStyle = '#c9983a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = f.chest ? '#7de08a' : '#ff6a5a';
  ctx.fillRect(kx + 8, ky + 6, 46, 9);
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = '#d8dde4';
    ctx.fillRect(kx + 9 + (i % 3) * 16, ky + 20 + Math.floor(i / 3) * 15, 12, 10);
  }
  if (f.chest) label(ctx, 'OPEN', x + w / 2, y - 22, 18, '#7de08a', 'center');
}

/** The exit door: arched stone frame, plank door with iron straps, brass keyhole; opens onto a starry stair. */
export function paintDoor(ctx, f) {
  const x = 1066;
  const y = 98;
  const w = 164;
  const h = 450;
  ctx.fillStyle = '#2a2430';
  roundPath(ctx, x - 22, y - 22, w + 44, h + 24, 16);
  ctx.fill();
  const r = rng(77);
  for (let i = 0; i < 10; i += 1) {
    ctx.fillStyle = `rgba(${150 + r() * 50},${150 + r() * 40},${160 + r() * 40},0.35)`;
    ctx.fillRect(x - 22 + (i % 2) * 10, y - 22 + i * 44, 20, 38);
    ctx.fillRect(x + w + 4 - (i % 2) * 10, y - 22 + i * 44, 20, 38);
  }
  if (f.door) {
    ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [[0, '#0a1440'], [1, '#3a5aa0']]);
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 14; i += 1) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x + r() * w, y + r() * 200, 2, 2); }
    ctx.fillStyle = '#d8e4ff';
    for (let s = 0; s < 6; s += 1) ctx.fillRect(x + s * 8, y + h - 20 - s * 22, w - s * 16, 6);
    ctx.fillStyle = linear(ctx, x, 0, x + 40, 0, [[0, '#3a1f10'], [1, '#6a3c20']]);
    ctx.beginPath(); ctx.moveTo(x + w - 38, y + 6); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - 38, y + h - 10); ctx.fill();
    label(ctx, 'OPEN', x + w / 2 - 16, y + h / 2, 26, '#7de08a', 'center');
    return;
  }
  wood(ctx, x, y, w, h, '#74421f', 301, false);
  for (let i = 1; i < 5; i += 1) {
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y); ctx.lineTo(x + (w / 5) * i, y + h); ctx.stroke();
  }
  [y + 60, y + 230, y + 390].forEach((by) => {
    ctx.fillStyle = linear(ctx, 0, by, 0, by + 24, [[0, '#6a7480'], [1, '#2a323c']]);
    ctx.fillRect(x, by, w, 24);
    ctx.fillStyle = '#c0c8d0';
    for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.arc(x + 14 + i * 27, by + 12, 2.6, 0, TAU); ctx.fill(); }
  });
  // arched top shadow, brass keyhole plate and an EXIT plaque
  ctx.fillStyle = '#c9983a';
  roundPath(ctx, x + w / 2 - 70, y + 14, 140, 28, 6);
  ctx.fill();
  label(ctx, 'EXIT', x + w / 2, y + 36, 19, '#2a1608', 'center');
  ctx.fillStyle = linear(ctx, 0, y + 250, 0, y + 330, [[0, '#fff0a8'], [1, '#8a6322']]);
  roundPath(ctx, x + 22, y + 262, 44, 72, 14);
  ctx.fill();
  ctx.fillStyle = '#120a05';
  ctx.beginPath(); ctx.arc(x + 44, y + 288, 7, 0, TAU); ctx.fill();
  ctx.fillRect(x + 41, y + 288, 6, 28);
  sparkle(ctx, x + 58, y + 268, 7, 'rgba(255,250,200,0.95)');
}

/** Everything that depends on puzzle progress, drawn over the static room. */
export function paintProps(ctx, f) {
  paintSafe(ctx, f);
  paintPainting(ctx, f);
  paintChest(ctx, f);
  paintDoor(ctx, f);
  drawClockFace(ctx, CLOCK.cx, CLOCK.cy, CLOCK.r);
  // a little brass chain and weights under the clock, purely decoration, and a sconce shadow
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(CLOCK.cx + 8, CLOCK.cy + 10, CLOCK.r + 4, 0, TAU); ctx.stroke();
}
