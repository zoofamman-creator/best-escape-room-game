// paint-room.js - the architecture and furniture of the attic study: wallpaper, panelling, floor, rug, window with
// curtains, the bookcase with its three owls and the crooked red book, the desk with five candles and two hourglasses,
// and the framed star chart with seven stars. Everything is drawn once into a cache canvas (see main.js), so heavy
// textures cost nothing per frame.
import { W } from './config.js';
import { linear, rng, roundPath, shade, softShadow, sparkle, wood } from './paint-kit.js';

const FLOOR_Y = 540;
const RAIL_Y = 430;

function makeTile(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

/** Damask-ish wallpaper: teal base, a lighter diamond lattice and small flower-like marks. */
function paintWall(ctx) {
  const tile = makeTile(64, 96, (t) => {
    t.fillStyle = '#2a5560';
    t.fillRect(0, 0, 64, 96);
    t.strokeStyle = 'rgba(160,215,205,0.18)';
    t.lineWidth = 2;
    t.beginPath();
    t.moveTo(32, 0); t.lineTo(64, 48); t.lineTo(32, 96); t.lineTo(0, 48); t.closePath();
    t.stroke();
    t.fillStyle = 'rgba(200,235,220,0.14)';
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      t.beginPath();
      t.ellipse(32 + Math.cos(a) * 7, 48 + Math.sin(a) * 7, 4, 2.2, a, 0, Math.PI * 2);
      t.fill();
    }
    t.fillStyle = 'rgba(230,200,120,0.24)';
    t.beginPath(); t.arc(32, 48, 2.4, 0, Math.PI * 2); t.fill();
    t.beginPath(); t.arc(0, 0, 2, 0, Math.PI * 2); t.arc(64, 0, 2, 0, Math.PI * 2); t.arc(0, 96, 2, 0, Math.PI * 2); t.arc(64, 96, 2, 0, Math.PI * 2); t.fill();
  });
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, W, RAIL_Y + 4);
  // warm pool of candlelight centre, cool dark corners
  const g = ctx.createRadialGradient(660, 300, 40, 660, 300, 700);
  g.addColorStop(0, 'rgba(255,190,100,0.30)');
  g.addColorStop(0.45, 'rgba(120,150,130,0.04)');
  g.addColorStop(1, 'rgba(8,12,30,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, RAIL_Y + 4);
  // crown moulding and attic beams across the top
  wood(ctx, 0, 52, W, 22, '#5a331c', 11);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 74, W, 8);
  [220, 640, 1060].forEach((bx, i) => {
    ctx.fillStyle = 'rgba(0,0,0,0.20)';
    ctx.beginPath(); ctx.moveTo(bx - 24, 74); ctx.lineTo(bx + 24, 74); ctx.lineTo(bx + 60 - i * 6, 100); ctx.lineTo(bx - 60, 100); ctx.fill();
  });
}

/** Wainscot panelling below the chair rail, a skirting board, and the plank floor in perspective. */
function paintLower(ctx) {
  wood(ctx, 0, RAIL_Y, W, 14, '#6d4023', 21);
  for (let x = 0; x < W; x += 128) {
    wood(ctx, x + 8, RAIL_Y + 22, 112, FLOOR_Y - RAIL_Y - 36, '#5b3520', 100 + x, false);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, RAIL_Y + 26, 104, FLOOR_Y - RAIL_Y - 44);
    ctx.strokeStyle = 'rgba(255,220,160,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 16, RAIL_Y + 30, 96, FLOOR_Y - RAIL_Y - 52);
  }
  wood(ctx, 0, FLOOR_Y - 14, W, 14, '#46281a', 41);
  ctx.fillStyle = linear(ctx, 0, FLOOR_Y, 0, 720, [[0, '#4a2c1a'], [1, '#8a5a34']]);
  ctx.fillRect(0, FLOOR_Y, W, 720 - FLOOR_Y);
  const fr = rng(7);
  for (let i = -8; i <= 24; i += 1) {
    const bx = 640 + (i - 8) * 90;
    ctx.strokeStyle = 'rgba(20,8,2,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(640 + (bx - 640) * 0.55, FLOOR_Y); ctx.lineTo(bx + (bx - 640) * 0.35, 720); ctx.stroke();
  }
  for (let y = FLOOR_Y + 8; y < 720; y += 14) {
    ctx.strokeStyle = fr() < 0.5 ? 'rgba(255,220,160,0.05)' : 'rgba(0,0,0,0.10)';
    ctx.beginPath(); ctx.moveTo(0, y + fr() * 4); ctx.lineTo(W, y + fr() * 4); ctx.stroke();
  }
  ctx.fillStyle = linear(ctx, 0, FLOOR_Y, 0, FLOOR_Y + 34, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]);
  ctx.fillRect(0, FLOOR_Y, W, 34);
}

/** The red-and-gold rug; its right-hand corner is lifted once the gear has been found. */
function paintRug(ctx, lifted) {
  const p = { tl: 500, tr: 840, bl: 430, br: 910 };
  const quad = (inset, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(p.tl + inset * 1.2, 556 + inset * 0.6);
    ctx.lineTo(p.tr - inset * 1.2, 556 + inset * 0.6);
    ctx.lineTo(p.br - inset * 1.7, 636 - inset);
    ctx.lineTo(p.bl + inset * 1.7, 636 - inset);
    ctx.closePath();
    ctx.fill();
  };
  softShadow(ctx, 670, 630, 300, 30, 0.45);
  quad(0, '#3a1018');
  quad(4, '#8c2a34');
  quad(14, '#e0b25c');
  quad(18, '#6e1c2a');
  quad(30, '#2f4a6e');
  ctx.save();
  ctx.translate(670, 598);
  ctx.scale(1, 0.27);
  ctx.fillStyle = '#e0b25c';
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8c2a34';
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c878';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 36, Math.sin(a) * 36, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e0b25c';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath(); ctx.arc(530 + i * 36 + (i % 2) * 2, 568, 3, 0, Math.PI * 2); ctx.arc(480 + i * 52, 626, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#e8d6a0';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 40; i += 1) {
    const fx = 440 + i * 11.7;
    ctx.beginPath(); ctx.moveTo(fx, 636); ctx.lineTo(fx - 2, 644); ctx.stroke();
  }
  if (lifted) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.moveTo(848, 600); ctx.lineTo(902, 602); ctx.lineTo(906, 636); ctx.lineTo(856, 636); ctx.fill();
    ctx.fillStyle = '#5a1a26';
    ctx.beginPath(); ctx.moveTo(856, 636); ctx.lineTo(906, 636); ctx.lineTo(880, 610); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e0b25c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(856, 636); ctx.lineTo(880, 610); ctx.lineTo(906, 636); ctx.stroke();
  } else {
    sparkle(ctx, 878, 622, 10, 'rgba(255,230,140,0.95)');
  }
}

function paintWindow(ctx) {
  const x = 78;
  const y = 112;
  const w = 172;
  const h = 244;
  ctx.fillStyle = '#2a170c';
  roundPath(ctx, x - 14, y - 14, w + 28, h + 28, 14);
  ctx.fill();
  ctx.save();
  roundPath(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [[0, '#14246a'], [0.6, '#3b64ae'], [1, '#7a9ad0']]);
  ctx.fillRect(x, y, w, h);
  const r = rng(5);
  for (let i = 0; i < 26; i += 1) {
    ctx.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`;
    ctx.fillRect(x + r() * w, y + r() * (h * 0.5), 1.6, 1.6);
  }
  const mg = ctx.createRadialGradient(x + 118, y + 66, 6, x + 118, y + 66, 70);
  mg.addColorStop(0, 'rgba(220,235,255,0.9)');
  mg.addColorStop(0.35, 'rgba(160,190,255,0.25)');
  mg.addColorStop(1, 'rgba(160,190,255,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f4f8ff';
  ctx.beginPath(); ctx.arc(x + 118, y + 66, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(140,160,200,0.35)';
  ctx.beginPath(); ctx.arc(x + 110, y + 60, 6, 0, Math.PI * 2); ctx.arc(x + 126, y + 74, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e1630';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 190); ctx.lineTo(x + 36, y + 160); ctx.lineTo(x + 70, y + 190); ctx.lineTo(x + 96, y + 176); ctx.lineTo(x + 96, y + 150);
  ctx.lineTo(x + 112, y + 150); ctx.lineTo(x + 112, y + 180); ctx.lineTo(x + 150, y + 200); ctx.lineTo(x + w, y + 186); ctx.lineTo(x + w, y + h); ctx.fill();
  ctx.fillStyle = 'rgba(255,200,110,0.9)';
  ctx.fillRect(x + 28, y + 190, 7, 9);
  ctx.fillRect(x + 128, y + 216, 7, 9);
  ctx.restore();
  ctx.fillStyle = '#3a2112';
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h * 0.45, w, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.beginPath(); ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + 70, y + 8); ctx.lineTo(x + 14, y + 110); ctx.lineTo(x + 8, y + 110); ctx.fill();
  wood(ctx, x - 22, y + h + 8, w + 44, 14, '#6a3e22', 51);
  [[x - 34, 1], [x + w - 6, -1]].forEach(([cx, dir]) => {
    const cw = 42;
    ctx.fillStyle = linear(ctx, cx, 0, cx + cw, 0, [[0, '#4a1020'], [0.3, '#8a2a3c'], [0.5, '#5a1428'], [0.8, '#8a2a3c'], [1, '#3e0c1a']]);
    ctx.beginPath();
    ctx.moveTo(cx, y - 24); ctx.lineTo(cx + cw, y - 24); ctx.lineTo(cx + cw - dir * 6, y + h + 26); ctx.lineTo(cx - dir * 6, y + h + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let i = 1; i < 6; i += 1) { ctx.beginPath(); ctx.moveTo(cx + (cw / 6) * i, y - 20); ctx.lineTo(cx + (cw / 6) * i - dir * 5, y + h + 24); ctx.stroke(); }
  });
  wood(ctx, x - 52, y - 34, w + 104, 10, '#b8892f', 61);
  ctx.fillStyle = '#e8c060';
  ctx.beginPath(); ctx.arc(x - 52, y - 29, 8, 0, Math.PI * 2); ctx.arc(x + w + 52, y - 29, 8, 0, Math.PI * 2); ctx.fill();
}

/** The bookcase. Three owls stand on the top shelf; the crooked red book is on the third. */
function paintBookcase(ctx, bookTaken) {
  const x = 308;
  const y = 84;
  const w = 218;
  const h = FLOOR_Y - y;
  softShadow(ctx, x + w / 2, FLOOR_Y + 6, 140, 16, 0.5);
  wood(ctx, x, y, w, h, '#6a3c20', 71, false);
  ctx.fillStyle = linear(ctx, x, y, x + w, y, [[0, '#30190d'], [0.5, '#4a2a18'], [1, '#2a160a']]);
  ctx.fillRect(x + 12, y + 14, w - 24, h - 26);
  const shelfYs = [y + 106, y + 212, y + 318, y + 424];
  const r = rng(99);
  const hues = ['#7a2230', '#2c4a6a', '#3a5a3a', '#8a6a2a', '#5a3a6a', '#a0522d', '#2e5e5a', '#6a2a2a'];
  shelfYs.forEach((sy, row) => {
    if (row === 0) return; // the top compartment holds the owls
    if (row === 2) {
      ctx.fillStyle = '#c9a24a';
      ctx.fillRect(x + 30, sy - 30, 4, 30);
      ctx.fillRect(x + 42, sy - 40, 4, 40);
      ctx.fillStyle = '#9aa7b4';
      ctx.fillRect(x + 52, sy - 36, 3, 36);
      ctx.fillStyle = '#e6c46a';
      ctx.beginPath(); ctx.moveTo(x + 150, sy); ctx.lineTo(x + 190, sy); ctx.lineTo(x + 182, sy - 22); ctx.lineTo(x + 158, sy - 22); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,140,0.5)';
      ctx.fillRect(x + 160, sy - 20, 20, 18);
    }
    let bx = x + (row === 2 ? 76 : 16);
    const stop = x + w - 18;
    while (bx < stop - 10) {
      const bw = 12 + r() * 14;
      const bh = 52 + r() * 34;
      if (row === 2 && bx > x + 92 && bx < x + 150) { bx += bw + 2; continue; }
      const c = hues[Math.floor(r() * hues.length)];
      ctx.fillStyle = linear(ctx, bx, 0, bx + bw, 0, [[0, shade(c, 0.2)], [0.5, c], [1, shade(c, -0.35)]]);
      ctx.fillRect(bx, sy - bh, bw, bh);
      ctx.fillStyle = 'rgba(232,200,120,0.7)';
      ctx.fillRect(bx, sy - bh + 8, bw, 2);
      ctx.fillRect(bx, sy - 12, bw, 2);
      bx += bw + 1.5;
    }
  });
  shelfYs.forEach((sy) => wood(ctx, x + 8, sy, w - 16, 10, '#7c4a28', 300 + sy));
  if (!bookTaken) {
    ctx.save();
    ctx.translate(452, shelfYs[2]);
    ctx.rotate(-0.17);
    ctx.fillStyle = linear(ctx, -13, 0, 13, 0, [[0, '#d8403a'], [0.5, '#a8242a'], [1, '#701018']]);
    ctx.fillRect(-13, -92, 26, 92);
    ctx.fillStyle = '#ffd877';
    ctx.fillRect(-13, -78, 26, 3);
    ctx.fillRect(-13, -22, 26, 3);
    ctx.fillRect(-4, -62, 8, 28);
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(440, shelfYs[2] - 10, 26, 10);
  }
  for (let i = 0; i < 3; i += 1) paintOwl(ctx, 372 + i * 54, shelfYs[0] + 2, i);
  wood(ctx, x, y, 12, h, '#76451f', 81, false);
  wood(ctx, x + w - 12, y, 12, h, '#76451f', 82, false);
  wood(ctx, x - 6, y - 8, w + 12, 14, '#8a5428', 83);
}

function paintOwl(ctx, cx, baseY, n) {
  const body = ['#c9a36a', '#b9926a', '#d6b57a'][n];
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(cx, baseY, 19, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = linear(ctx, cx - 17, 0, cx + 17, 0, [[0, shade(body, 0.2)], [0.5, body], [1, shade(body, -0.35)]]);
  ctx.beginPath(); ctx.ellipse(cx, baseY - 24, 16, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(80,50,20,0.35)';
  for (let k = 0; k < 3; k += 1) { ctx.beginPath(); ctx.arc(cx - 6 + k * 6, baseY - 14, 4, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(cx - 15, baseY - 42); ctx.lineTo(cx - 12, baseY - 54); ctx.lineTo(cx - 4, baseY - 46); ctx.moveTo(cx + 15, baseY - 42); ctx.lineTo(cx + 12, baseY - 54); ctx.lineTo(cx + 4, baseY - 46); ctx.fill();
  ctx.fillStyle = '#f2ead0';
  ctx.beginPath(); ctx.arc(cx - 6, baseY - 36, 6, 0, Math.PI * 2); ctx.arc(cx + 6, baseY - 36, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb52c';
  ctx.beginPath(); ctx.arc(cx - 6, baseY - 36, 3.4, 0, Math.PI * 2); ctx.arc(cx + 6, baseY - 36, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a0e08';
  ctx.beginPath(); ctx.arc(cx - 6, baseY - 36, 1.7, 0, Math.PI * 2); ctx.arc(cx + 6, baseY - 36, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a18';
  ctx.beginPath(); ctx.moveTo(cx - 2.5, baseY - 32); ctx.lineTo(cx + 2.5, baseY - 32); ctx.lineTo(cx, baseY - 26); ctx.fill();
}

/** The writing desk with the five-candle candelabra and the two hourglasses. */
function paintDesk(ctx) {
  const x = 500;
  const w = 372;
  softShadow(ctx, x + w / 2, FLOOR_Y + 22, 220, 20, 0.55);
  wood(ctx, x + 14, 490, 20, 70, '#4a2a16', 91, false);
  wood(ctx, x + w - 34, 490, 20, 70, '#4a2a16', 92, false);
  wood(ctx, x + 20, 490, w - 40, 52, '#5e3520', 93);
  for (let i = 0; i < 2; i += 1) {
    const dx = x + 40 + i * 160;
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx, 498, 140, 36);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(dx + 70, 516, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,0.6)';
    ctx.beginPath(); ctx.arc(dx + 69, 515, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  wood(ctx, x, 468, w, 24, '#7a4828', 94);
  ctx.fillStyle = 'rgba(255,230,170,0.18)';
  ctx.fillRect(x + 6, 470, w - 12, 3);
  ctx.fillStyle = '#2d4a38';
  ctx.beginPath(); ctx.moveTo(x + 150, 462); ctx.lineTo(x + 330, 462); ctx.lineTo(x + 344, 472); ctx.lineTo(x + 136, 472); ctx.fill();
  ctx.fillStyle = '#efe3c0';
  ctx.beginPath(); ctx.moveTo(x + 200, 464); ctx.lineTo(x + 262, 462); ctx.lineTo(x + 270, 470); ctx.lineTo(x + 192, 471); ctx.fill();
  ctx.fillStyle = '#18222e';
  ctx.beginPath(); ctx.ellipse(x + 340, 462, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + 329, 450, 22, 12);
  ctx.strokeStyle = '#f3ecd8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 342, 450); ctx.quadraticCurveTo(x + 356, 420, x + 350, 396); ctx.stroke();
  paintCandelabra(ctx, 598, 468);
  paintHourglass(ctx, 722, 468);
  paintHourglass(ctx, 776, 468);
}

/** Five candles, counted: a centre one and two on each side, on a brass stand. Flames come from the light layer. */
function paintCandelabra(ctx, cx, baseY) {
  softShadow(ctx, cx, baseY, 50, 6, 0.5);
  ctx.fillStyle = linear(ctx, cx - 26, 0, cx + 26, 0, [[0, '#8a6322'], [0.45, '#ffe08a'], [1, '#7a5418']]);
  ctx.beginPath(); ctx.ellipse(cx, baseY - 4, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 5, baseY - 52, 10, 50);
  ctx.beginPath(); ctx.ellipse(cx, baseY - 30, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9983a'; ctx.lineWidth = 4;
  [[-1, 22], [1, 22], [-1, 46], [1, 46]].forEach(([dir, d]) => {
    ctx.beginPath(); ctx.moveTo(cx, baseY - 36); ctx.quadraticCurveTo(cx + dir * d, baseY - 30, cx + dir * d, baseY - 62); ctx.stroke();
  });
  [[0, 92], [-22, 80], [22, 80], [-46, 80], [46, 80]].forEach(([dx, th]) => {
    const tx = cx + dx;
    const topY = baseY - th;
    ctx.fillStyle = '#b8932f';
    ctx.fillRect(tx - 6, topY + 10, 12, 4);
    ctx.fillStyle = linear(ctx, tx - 5, 0, tx + 5, 0, [[0, '#f0e2b4'], [0.5, '#fff6d8'], [1, '#c7b078']]);
    ctx.fillRect(tx - 4.5, topY - 6, 9, 18);
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(tx - 0.8, topY - 10, 1.6, 5);
  });
}

function paintHourglass(ctx, cx, baseY) {
  softShadow(ctx, cx, baseY, 22, 4, 0.5);
  ctx.fillStyle = '#6a3e22';
  ctx.fillRect(cx - 16, baseY - 6, 32, 6);
  ctx.fillRect(cx - 16, baseY - 66, 32, 6);
  ctx.fillStyle = '#8a5428';
  ctx.fillRect(cx - 15, baseY - 7, 30, 2);
  ctx.fillStyle = 'rgba(200,230,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 60); ctx.lineTo(cx + 12, baseY - 60); ctx.quadraticCurveTo(cx + 2, baseY - 36, cx + 12, baseY - 12); ctx.lineTo(cx - 12, baseY - 12); ctx.quadraticCurveTo(cx - 2, baseY - 36, cx - 12, baseY - 60);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230,245,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#e8c070';
  ctx.beginPath(); ctx.moveTo(cx - 9, baseY - 56); ctx.lineTo(cx + 9, baseY - 56); ctx.lineTo(cx + 1, baseY - 38); ctx.lineTo(cx - 1, baseY - 38); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 10, baseY - 13); ctx.lineTo(cx + 10, baseY - 13); ctx.lineTo(cx + 3, baseY - 26); ctx.lineTo(cx - 3, baseY - 26); ctx.fill();
  ctx.fillRect(cx - 0.6, baseY - 38, 1.2, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(cx - 9, baseY - 56, 2, 40);
}

/** The star chart: a framed navy sheet with exactly seven gold stars joined by thin lines. */
function paintChart(ctx) {
  const x = 888;
  const y = 126;
  const w = 136;
  const h = 178;
  wood(ctx, x - 10, y - 10, w + 20, h + 20, '#7a4a22', 111);
  ctx.fillStyle = linear(ctx, x, y, x, y + h, [[0, '#14224a'], [1, '#2a3f78']]);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(232,200,120,0.5)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = 'rgba(255,230,160,0.85)';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE GREAT LADLE', x + w / 2, y + h - 14);
  const pts = [[24, 40], [50, 52], [76, 64], [100, 82], [108, 118], [70, 112], [64, 82]];
  ctx.strokeStyle = 'rgba(200,220,255,0.55)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px, y + py + 8) : ctx.moveTo(x + px, y + py + 8)));
  ctx.stroke();
  pts.forEach(([px, py]) => sparkle(ctx, x + px, y + py + 8, 9, '#ffe27a'));
  ctx.fillStyle = '#c9983a';
  ctx.fillRect(x + 28, y + h + 12, 80, 9);
}

/** The whole static room, in painter's order. `f` is the flag set from puzzle.js. */
export function paintRoom(ctx, f) {
  ctx.clearRect(0, 0, W, 720);
  paintWall(ctx);
  paintWindow(ctx);
  paintBookcase(ctx, f.book);
  paintChart(ctx);
  paintLower(ctx);
  paintRug(ctx, f.rug);
  paintDesk(ctx);
}

/** Where the five candle flames burn (the light layer draws them). */
export const CANDLE_FLAMES = [[598, 366], [576, 378], [620, 378], [552, 378], [644, 378]];
