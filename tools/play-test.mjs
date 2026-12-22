// play-test.mjs: plays the whole game in headless Chromium with real mouse and key events (Chrome DevTools Protocol),
// asserts every step changed the game as expected, and fails on any console error. Run: node tools/play-test.mjs
import { spawn } from 'node:child_process';
import { readdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const home = process.env.HOME;
const toolsDir = join(home, '.hermes/tools');
const chrome = join(toolsDir, readdirSync(toolsDir).find((d) => d.startsWith('chromium-')), 'chrome-linux64/chrome');
const PORT = 8359;
const DEBUG = 9359;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const procs = [];
const errors = [];

procs.push(spawn('node', ['serve.ts', '--port', String(PORT)], { stdio: 'ignore' }));
procs.push(spawn(chrome, ['--headless=new', '--no-sandbox', '--hide-scrollbars', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'pt-'))}`, '--window-size=1280,720', `http://localhost:${PORT}/index.html`], { stdio: 'ignore' }));
const stop = () => procs.forEach((p) => p.kill());
process.on('exit', stop);

let ws;
for (let i = 0; i < 40 && !ws; i += 1) {
  await sleep(250);
  try {
    const list = await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json();
    const page = list.find((t) => t.type === 'page' && t.url.includes(`localhost:${PORT}`));
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
  } catch { /* chrome not up yet */ }
}
assert.ok(ws, 'could not reach Chromium');
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const waiting = new Map();
ws.addEventListener('message', (m) => {
  const d = JSON.parse(m.data);
  if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); }
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value || a.description).join(' '));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !/favicon/.test(d.params.entry.url || '')) errors.push(d.params.entry.text);
});
const send = (method, params = {}) => new Promise((r) => { id += 1; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
await send('Runtime.enable');
await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.reload');
await sleep(1200);

const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.result.value;
const click = async (x, y, button = 'left') => {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button, clickCount: 1 });
  await sleep(120);
};
const press = async (key, mods = 0) => {
  const code = key.length === 1 ? { text: key } : {};
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, modifiers: mods, ...code });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, modifiers: mods });
  await sleep(60);
};
const state = () => ev('JSON.stringify({inv: __escape.g.inv, flags: __escape.g.flags, screen: __escape.g.screen, panel: __escape.ui.panel, hints: __escape.g.hintsUsed, wrong: __escape.g.wrong, sel: __escape.g.sel})').then(JSON.parse);
const slotOf = async (item) => (await state()).inv.indexOf(item);
const slotXY = (i) => [16 + i * 74 + 32, 648 + 32];
let step = 0;
const ok = (name, cond, detail = '') => { step += 1; console.log(`${cond ? 'ok  ' : 'FAIL'} ${step}. ${name}${detail ? ` (${detail})` : ''}`); assert.ok(cond, name); };

await click(640, 360);
ok('title screen starts the game', (await state()).screen === 'play');
await press('h');
ok('hint key gives a hint and counts it', (await state()).hints === 1);
await click(700, 600);
ok('clicking the rug finds the gear', (await state()).inv.includes('gear'));
await click(452, 350);
ok('clicking the red book finds the spindle', (await state()).inv.includes('spindle'));
await press('1');
await click(...slotXY(1));
ok('gear + spindle combine into the crank', (await state()).inv.join() === 'winder');
await click(...slotXY(0));
await click(640, 400); // wrong target: nothing to use it on but empty wall
await click(...slotXY(0)); // select again if the wall click put it away
let s = await state();
if (s.sel < 0) await click(...slotXY(0));
await click(730, 320);
ok('crank on the painting reveals the safe', (await state()).flags.painting === true);
await click(728, 168);
ok('clicking the clock opens the close-up', (await state()).panel === 'clock');
await press('Escape');
await click(726, 320);
ok('clicking the safe opens the dial', (await state()).panel === 'dial');
for (let i = 0; i < 4; i += 1) await press('ArrowRight');
await press('Enter');
for (let i = 0; i < 4; i += 1) await press('ArrowRight', 8);
await press('Enter');
for (let i = 0; i < 4; i += 1) await press('ArrowRight', 8);
await press('Enter'); // wrong third number: 40
s = await state();
ok('a wrong dial combination fails and resets', !s.flags.safe && s.wrong >= 1, `wrong=${s.wrong}`);
// the dial keeps its position after a failed try: turn back to 4 (36 steps left in fives and ones), then 20, then 45
const setDial = async (n) => { while ((await ev('__escape.ui.dial.value')) !== n) await press('ArrowRight', (await ev(`(${n} - __escape.ui.dial.value + 60) % 60`)) >= 5 ? 8 : 0); };
for (const n of [4, 20, 45]) { await setDial(n); await press('Enter'); }
s = await state();
ok('4, 20, 45 opens the safe', s.flags.safe && s.inv.includes('ledger') && s.inv.includes('bow'), s.inv.join());
await click(640, 650);
await press('Escape');
for (const [x, y] of [[600, 420], [416, 160], [956, 210], [750, 440]]) await click(x, y);
ok('all four counted sets looked at', (await ev('Object.keys(__escape.g.flags.countsSeen).length')) === 4);
await click(180, 530);
ok('clicking the chest opens the keypad', (await state()).panel === 'keypad');
for (const d of '1234') await press(d);
await press('Enter');
ok('a wrong keypad code is refused', !(await state()).flags.chest);
for (const d of '5372') await press(d);
await press('Enter');
ok('5372 opens the chest', (await state()).flags.chest && (await state()).inv.includes('blade'));
await click(...slotXY(await slotOf('bow')));
await click(...slotXY(await slotOf('blade')));
ok('bow + blade combine into the key', (await state()).inv.includes('key'));
// combining auto-selects the new key, so it is ready to use on the door
ok('the new key is already selected', (await state()).sel === (await slotOf('key')));
await press('Tab');
await click(1140, 300);
await sleep(300);
s = await state();
ok('the key on the door wins the game', s.flags.door && s.screen === 'win');
await ev('window.oneFrame(0.016)');
await press('r');
ok('R restarts from the win screen', (await state()).screen === 'play' && (await state()).inv.length === 0);
// keyboard-only path: Tab to the rug and press E
for (let i = 0; i < 20 && (await ev('__escape.ui.focusId')) !== 'rug'; i += 1) await press('Tab');
await press('e');
ok('Tab + E works without the mouse', (await state()).inv.includes('gear'));

console.log(errors.length ? `console errors:\n${errors.join('\n')}` : 'no console errors');
stop();
assert.equal(errors.length, 0, 'console errors');
console.log('play-test ok');
process.exit(0);
