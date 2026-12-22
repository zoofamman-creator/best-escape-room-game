// main.js - wires the rules (puzzle.js), the painters and the input together: one canvas, one loop, a cache of the
// painted room that is rebuilt only when puzzle progress changes, the lock panels, and the debug hooks the test tools
// use (window.oneFrame, window.__escape).
import { H, SPOTS, W, spotAt, visibleSpots } from './config.js';
import * as P from './puzzle.js';
import { sfx, startBed, toggleMute } from './audio.js';
import { bindInput } from './input.js';
import { paintRoom } from './paint-room.js';
import { paintProps } from './paint-props.js';
import { paintLight } from './paint-light.js';
import { label, roundPath } from './paint-kit.js';
import * as UI from './paint-ui.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const g = P.newGame();
const ui = {
  panel: null, // null | 'dial' | 'keypad' | 'clock' | 'note'
  note: null,
  dial: { value: 0, f: 0, seq: [] },
  keypad: { code: '', flash: 0 },
  mouse: { x: 0, y: 0 },
  hoverId: null,
  focusId: null,
  keyboardFocus: false,
  slotHover: -1,
  hot: null,
  muted: false,
  drag: null,
};
let clock = 0;
let cache = null;
let cacheKey = '';

/** The painted room, rebuilt only when a flag that changes the picture flips. */
function roomCache() {
  const f = g.flags;
  const key = [f.rug, f.book, f.painting, f.safe, f.chest, f.door].join();
  if (key === cacheKey) return cache;
  if (!cache) {
    cache = document.createElement('canvas');
    cache.width = W;
    cache.height = H;
  }
  const c = cache.getContext('2d');
  paintRoom(c, f);
  paintProps(c, f);
  cacheKey = key;
  return cache;
}

/** The log line for screen readers, and a short title hint so the tab shows progress. */
function announce(msg) {
  statusEl.textContent = msg;
  document.title = `The Watchmaker's Attic - ${P.OBJECTIVES[P.stage(g)]}`;
}

function closePanel() {
  ui.panel = null;
  ui.dial.seq = [];
  ui.keypad.code = '';
}

/** Plays the sound for a result from puzzle.js and opens whatever panel it asks for. */
function handle(res) {
  if (!res) return;
  sfx(res.sfx || 'click');
  announce(res.msg);
  if (res.open) ui.panel = res.open;
  if (res.pick === 'ledger') { ui.panel = 'note'; ui.note = 'ledger'; }
  if (res.win) g.screen = 'win';
}

function activate(id) {
  if (g.sel >= 0 && g.inv[g.sel]) {
    const item = g.inv[g.sel];
    const res = P.useItemOn(g, item, id);
    if (res.sfx === 'nope') g.log = `The ${P.ITEMS[item].name.toLowerCase()} does nothing on the ${SPOTS.find((s) => s.id === id).name.toLowerCase()}.`;
    handle(res);
    return;
  }
  handle(P.examine(g, id));
}

function clickSlot(i) {
  if (!g.inv[i]) return;
  if (g.sel === -1) {
    g.sel = i;
    g.log = `${P.ITEMS[g.inv[i]].name}: ${P.ITEMS[g.inv[i]].look} (click something to use it, or another item to combine)`;
    sfx('click');
  } else if (g.sel === i) {
    g.sel = -1;
    g.log = 'Item put away.';
    sfx('click');
  } else {
    const a = g.inv[g.sel];
    const b = g.inv[i];
    const res = P.combine(g, a, b);
    if (res.sfx === 'nope') g.sel = i;
    handle(res);
  }
}

function turnDial(delta) {
  const d = ui.dial;
  d.f = (((d.f + delta) % P.DIAL_MAX) + P.DIAL_MAX) % P.DIAL_MAX;
  const v = Math.round(d.f) % P.DIAL_MAX;
  if (v !== d.value) sfx('tick');
  d.value = v;
}

function lockIn() {
  const d = ui.dial;
  if (d.seq.length >= 3) return;
  d.seq.push(d.value);
  sfx('digit', d.value);
  if (d.seq.length === 3) {
    const res = P.tryDial(g, d.seq);
    handle(res);
    if (res.ok) closePanel();
    else d.seq = [];
  }
}

function keypadPress(n) {
  const k = ui.keypad;
  if (n === 'C') { k.code = ''; sfx('click'); return; }
  if (n === 'OK') {
    if (k.code.length < 4) { g.log = 'The keypad wants four digits.'; sfx('nope'); return; }
    const res = P.tryKeypad(g, k.code);
    handle(res);
    if (res.ok) closePanel(); else { k.flash = 0.6; k.code = ''; }
    return;
  }
  if (k.code.length < 4) { k.code += n; sfx('digit', Number(n)); }
}

function down(x, y, button) {
  startBed();
  if (g.screen === 'title') { g.screen = 'play'; sfx('creak'); return; }
  if (g.screen === 'win') return;
  if (button === 2 && g.sel >= 0) { ui.panel = 'note'; ui.note = g.inv[g.sel]; return; }
  if (ui.panel) {
    if (UI.inside(UI.CLOSE, x, y) || (ui.panel === 'clock' || ui.panel === 'note') && !UI.inside(UI.PANEL, x, y)) { closePanel(); sfx('click'); return; }
    if (ui.panel === 'dial') {
      const D = UI.DIAL;
      if (UI.inside(D.left, x, y)) turnDial(-1);
      else if (UI.inside(D.right, x, y)) turnDial(1);
      else if (UI.inside(D.lock, x, y)) lockIn();
      else if (Math.hypot(x - D.cx, y - D.cy) < D.r + 14) ui.drag = { a: Math.atan2(y - D.cy, x - D.cx) };
    } else if (ui.panel === 'keypad') {
      const b = UI.KEYS.find((q) => UI.inside(q, x, y));
      if (b) keypadPress(b.n);
    } else if (ui.panel === 'clock' || ui.panel === 'note') closePanel();
    return;
  }
  if (UI.inside(UI.BTN.hint, x, y)) { handle(P.nextHint(g)); return; }
  if (UI.inside(UI.BTN.mute, x, y)) { ui.muted = toggleMute(); return; }
  for (let i = 0; i < 7; i += 1) if (UI.inside(UI.slotRect(i), x, y)) { clickSlot(i); return; }
  const spot = spotAt(x, y, g.flags);
  if (spot) activate(spot.id);
  else if (g.sel >= 0) { g.sel = -1; g.log = 'Item put away.'; }
}

function move(x, y) {
  ui.mouse = { x, y };
  ui.keyboardFocus = false;
  if (ui.drag) {
    const D = UI.DIAL;
    const a = Math.atan2(y - D.cy, x - D.cx);
    let da = a - ui.drag.a;
    if (da > Math.PI) da -= Math.PI * 2;
    if (da < -Math.PI) da += Math.PI * 2;
    ui.drag.a = a;
    turnDial((-da / (Math.PI * 2)) * P.DIAL_MAX);
  }
  ui.slotHover = -1;
  for (let i = 0; i < 7; i += 1) if (UI.inside(UI.slotRect(i), x, y)) ui.slotHover = i;
  ui.hot = null;
  if (UI.inside(UI.BTN.hint, x, y)) ui.hot = 'hint';
  if (UI.inside(UI.BTN.mute, x, y)) ui.hot = 'mute';
  if (ui.panel === 'dial') {
    const D = UI.DIAL;
    if (UI.inside(D.left, x, y)) ui.hot = 'left';
    if (UI.inside(D.right, x, y)) ui.hot = 'right';
    if (UI.inside(D.lock, x, y)) ui.hot = 'lock';
  }
  if (ui.panel === 'keypad') { const b = UI.KEYS.find((q) => UI.inside(q, x, y)); if (b) ui.hot = `key${b.n}`; }
  const s = ui.panel ? null : spotAt(x, y, g.flags);
  ui.hoverId = s ? s.id : null;
  canvas.style.cursor = s || ui.hot || ui.slotHover >= 0 ? 'pointer' : 'default';
}

function cycleFocus(dir) {
  const list = visibleSpots(g.flags);
  const at = list.findIndex((s) => s.id === ui.focusId);
  ui.focusId = list[(at + dir + list.length) % list.length].id;
  ui.keyboardFocus = true;
  sfx('tick');
  const s = SPOTS.find((q) => q.id === ui.focusId);
  announce(s.name);
}

function key(e) {
  startBed();
  const k = e.key;
  if (g.screen === 'title') { if (k === 'Enter' || k === ' ' || k === 'e') { g.screen = 'play'; sfx('creak'); } return; }
  if (g.screen === 'win') { if (k === 'r' || k === 'R' || k === 'Enter') restart(); return; }
  if (k === 'm' || k === 'M') { ui.muted = toggleMute(); return; }
  if (ui.panel === 'dial') {
    if (k === 'Escape') closePanel();
    else if (k === 'ArrowLeft' || k === 'a' || k === 'A') turnDial(e.shiftKey ? -5 : -1);
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') turnDial(e.shiftKey ? 5 : 1);
    else if (k === 'ArrowUp' || k === 'w' || k === 'W') turnDial(5);
    else if (k === 'ArrowDown' || k === 's' || k === 'S') turnDial(-5);
    else if (k === 'Enter' || k === ' ') lockIn();
    else if (k === 'Backspace') ui.dial.seq = [];
    return;
  }
  if (ui.panel === 'keypad') {
    if (k === 'Escape') closePanel();
    else if (/^[0-9]$/.test(k)) keypadPress(k);
    else if (k === 'Enter') keypadPress('OK');
    else if (k === 'Backspace') ui.keypad.code = ui.keypad.code.slice(0, -1);
    return;
  }
  if (ui.panel) { closePanel(); return; }
  if (k === 'Escape') { g.sel = -1; return; }
  if (k === 'Tab') cycleFocus(e.shiftKey ? -1 : 1);
  else if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'd' || k === 's') cycleFocus(1);
  else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'a' || k === 'w') cycleFocus(-1);
  else if ((k === 'e' || k === 'E' || k === 'Enter' || k === ' ') && ui.focusId) activate(ui.focusId);
  else if (/^[1-7]$/.test(k)) clickSlot(Number(k) - 1);
  else if (k === 'h' || k === 'H') handle(P.nextHint(g));
  else if ((k === 'i' || k === 'I') && g.sel >= 0) { ui.panel = 'note'; ui.note = g.inv[g.sel]; }
  else if (k === 'r' || k === 'R') restart();
}

function restart() {
  Object.assign(g, P.newGame());
  g.screen = 'play';
  closePanel();
  ui.focusId = null;
  cacheKey = '';
}

/** Small gold tags on things the player has already counted or read, so the clues stay visible on the wall. */
function drawBadges() {
  const f = g.flags;
  const tag = (text, x, y) => {
    ctx.font = '800 17px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(text).width + 18;
    roundPath(ctx, x - w / 2, y - 15, w, 26, 13);
    ctx.fillStyle = 'rgba(12,8,20,0.88)';
    ctx.fill();
    ctx.strokeStyle = '#7de08a';
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, text, x, y + 4, 17, '#d9ffe0', 'center', '800');
  };
  if (f.clockSeen) tag('CLUE: 4:20, secs 45', 728, 80);
  if (f.countsSeen.candles) tag('5 CANDLES', 598, 338);
  if (f.countsSeen.owls) tag('3 OWLS', 416, 106);
  if (f.countsSeen.hourglass) tag('2 HOURGLASSES', 760, 388);
  if (f.countsSeen.stars) tag('7 STARS', 956, 112);
}

function draw() {
  ctx.drawImage(roomCache(), 0, 0);
  paintLight(ctx, clock, g.flags);
  if (g.screen === 'title') { UI.drawTitle(ctx, clock); return; }
  drawBadges();
  const focusId = ui.keyboardFocus ? ui.focusId : ui.hoverId;
  UI.drawHover(ctx, ui.panel ? null : SPOTS.find((s) => s.id === focusId && !(s.id === 'safe' && !g.flags.painting)), clock, g.flags);
  if (ui.panel === 'dial') UI.drawDialPanel(ctx, g, ui);
  else if (ui.panel === 'keypad') UI.drawKeypadPanel(ctx, g, ui);
  else if (ui.panel === 'clock') UI.drawClockPanel(ctx);
  else if (ui.panel === 'note') UI.drawNotePanel(ctx, ui.note);
  UI.drawHud(ctx, g);
  UI.drawInventory(ctx, g, ui);
  UI.drawLog(ctx, g);
  if (g.screen === 'win') UI.drawWin(ctx, g, clock);
}

/** Advances the game by dt seconds and draws one frame. Exposed so tools can step it without a real-time loop. */
function oneFrame(dt) {
  clock += dt;
  if (g.screen === 'play') g.t += dt;
  if (ui.keypad.flash > 0) ui.keypad.flash -= dt;
  draw();
}

bindInput(canvas, { move, down, up: () => { ui.drag = null; }, wheel: (dy) => { if (ui.panel === 'dial') turnDial(-dy * 2); }, key });

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot, g, ui);

let last = performance.now();
function loop(now) {
  oneFrame(Math.min(0.1, (now - last) / 1000));
  last = now;
  requestAnimationFrame(loop);
}
if (shot) { oneFrame(0.016); oneFrame(0.016); } else requestAnimationFrame(loop);

window.oneFrame = oneFrame;
window.__escape = { g, ui, P, down, key, move, restart, ready: true };
document.title = "The Watchmaker's Attic - an escape room: 1 room, 3 locks, 9 clues, 7 items";
