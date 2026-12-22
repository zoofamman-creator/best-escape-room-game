// paint-kit.js - small drawing helpers shared by the room painters: seeded random, rounded rects, colour shading,
// wood with grain, soft elliptical shadows. No ctx.filter anywhere: soft things are gradients or low-res sheets.

/** A tiny seeded random generator so every render of the room is identical. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function roundPath(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  return g;
}

/** A soft dark pool under or behind something: concentric low-alpha ellipses, no blur filter. */
export function softShadow(ctx, cx, cy, rx, ry, alpha) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A wooden board: base colour, vertical light, grain streaks, a bright top edge and a dark bottom edge. */
export function wood(ctx, x, y, w, h, base, seed, grainAcross = true) {
  ctx.fillStyle = linear(ctx, x, y, x, y + h, [[0, shade(base, 0.18)], [0.5, base], [1, shade(base, -0.28)]]);
  ctx.fillRect(x, y, w, h);
  const r = rng(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const lines = Math.max(6, Math.round((grainAcross ? h : w) / 5));
  for (let i = 0; i < lines; i += 1) {
    ctx.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.13)' : 'rgba(255,230,180,0.07)';
    ctx.lineWidth = 1 + r() * 1.2;
    ctx.beginPath();
    if (grainAcross) {
      const gy = y + r() * h;
      ctx.moveTo(x, gy);
      ctx.bezierCurveTo(x + w * 0.3, gy + (r() - 0.5) * 5, x + w * 0.7, gy + (r() - 0.5) * 5, x + w, gy + (r() - 0.5) * 3);
    } else {
      const gx = x + r() * w;
      ctx.moveTo(gx, y);
      ctx.bezierCurveTo(gx + (r() - 0.5) * 5, y + h * 0.3, gx + (r() - 0.5) * 5, y + h * 0.7, gx + (r() - 0.5) * 3, y + h);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,235,190,0.28)';
  ctx.fillRect(x, y, w, 1.5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x, y + h - 1.5, w, 1.5);
}

/** A five-or-eight-point sparkle, used for stars on the chart and glints on metal. */
export function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.32;
    const a = (Math.PI / 4) * i - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

/** Plain dark ink text for paper (no outline). */
export function ink(ctx, text, x, y, size, color = '#3a2414', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Text with a dark outline so labels stay readable on any painted background. */
export function label(ctx, text, x, y, size, color = '#fff', align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, size / 5);
  ctx.strokeStyle = 'rgba(8,6,12,0.92)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
