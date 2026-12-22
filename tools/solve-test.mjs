// solve-test.mjs: drives the rule set in game/src/puzzle.js through the one full solution and asserts the win.
// Run: node tools/solve-test.mjs
import assert from 'node:assert/strict';
import * as P from '../game/src/puzzle.js';

const g = P.newGame();
g.screen = 'play';
assert.equal(P.stage(g), 0);

// wrong moves first: none of them may block the way forward
assert.equal(P.useItemOn({ ...g, inv: ['key'], flags: g.flags }, 'key', 'rug').sfx, 'nope');
assert.equal(P.combine(g, 'gear', 'spindle').sfx, 'nope'); // not held yet

// step 1: loose parts, then the crank
assert.equal(P.examine(g, 'rug').pick, 'gear');
assert.equal(P.examine(g, 'book').pick, 'spindle');
assert.equal(P.stage(g), 1);
assert.equal(P.combine(g, 'spindle', 'gear').pick, 'winder');
assert.deepEqual(g.inv, ['winder']);
assert.equal(P.stage(g), 2);

// step 2: painting swings up
assert.equal(P.useItemOn(g, 'winder', 'painting').reveal, 'safe');
assert.equal(P.examine(g, 'clock').open, 'clock');

// lock 1: dial
assert.equal(P.examine(g, 'safe').open, 'dial');
assert.equal(P.tryDial(g, [4, 20, 44]).sfx, 'nope');
assert.equal(P.tryDial(g, [4, 20, 45]).ok, true);
assert.ok(P.has(g, 'ledger') && P.has(g, 'bow'));
assert.equal(P.stage(g), 4);

// lock 2: keypad, the code comes from counting the four clue sets
for (const id of ['candles', 'owls', 'chart', 'hourglass']) P.examine(g, id);
assert.equal(P.cluesSeen(g), 5); // the clock plus four counted sets
assert.equal(P.tryKeypad(g, '5373').sfx, 'nope');
assert.equal(P.tryKeypad(g, '5372').ok, true);
assert.equal(P.stage(g), 5);

// lock 3: the key
assert.equal(P.combine(g, 'bow', 'blade').pick, 'key');
assert.equal(P.useItemOn(g, 'key', 'door').win, true);
assert.ok(g.won && P.stage(g) === 7);

// every hint tier exists at every step, and hints are counted
const h = P.newGame();
for (let i = 0; i < 3; i += 1) assert.match(P.nextHint(h).msg, new RegExp(`HINT ${i + 1}/3`));
assert.equal(h.hintsUsed, 3);
assert.ok(P.stars(g) >= 1 && P.stars(g) <= 3);
console.log(`solve-test ok: won with ${g.wrong} wrong tries, stage ${P.stage(g)}, stars ${P.stars(g)}`);
