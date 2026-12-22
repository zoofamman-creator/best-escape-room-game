// puzzle.js - the whole escape-room rule set, with no DOM and no canvas, so the solve test can drive it in Node.
// One room, three locks: (1) the wall safe's 3-turn dial, (2) the chest's 4-digit keypad, (3) the exit door's brass key.

export const SAFE_CODE = [4, 20, 45]; // the stopped clock reads 4:20 with its seconds sub-dial on 45
export const DOOR_CODE = '5372'; // 5 candles, 3 owls, 7 stars, 2 hourglasses - the ledger says in that order
export const DIAL_MAX = 60;

export const ITEMS = {
  gear: { name: 'Brass gear', look: 'A small brass gear with eleven teeth. It was under the rug.', tint: '#d9a441' },
  spindle: { name: 'Steel spindle', look: 'A slim steel spindle from the hollow book. A gear would slide onto it.', tint: '#b8c4d0' },
  winder: { name: 'Winding crank', look: 'The gear fits the spindle: a winding crank with a square tip.', tint: '#e8b64c' },
  ledger: { name: 'Ledger page', look: 'DOOR CODE: count the CANDLES, the OWLS, the STARS, then the HOURGLASSES. Four digits, in that order.', tint: '#efe2bb' },
  bow: { name: 'Key bow', look: 'The round head of a key. The shaft is missing.', tint: '#e0a63a' },
  blade: { name: 'Key blade', look: 'The toothed shaft of a key. The head is missing.', tint: '#cfd6dc' },
  key: { name: 'Brass key', look: 'Bow and blade join into one heavy brass key.', tint: '#ffd05a' },
};

/** Item recipes: order does not matter. */
export const COMBOS = [
  { a: 'gear', b: 'spindle', out: 'winder', msg: 'You slide the gear onto the spindle: a WINDING CRANK.' },
  { a: 'bow', b: 'blade', out: 'key', msg: 'The halves click together: a BRASS KEY.' },
];

export const HOTSPOTS = ['window', 'rug', 'shelf', 'book', 'owls', 'clock', 'painting', 'safe', 'candles', 'hourglass', 'chart', 'chest', 'door'];

export function newGame() {
  return {
    screen: 'title', // title | play | win
    t: 0,
    flags: { rug: false, book: false, painting: false, safe: false, chest: false, door: false, clockSeen: false, countsSeen: {} },
    inv: [],
    sel: -1,
    hintsUsed: 0,
    hintTier: {},
    wrong: 0,
    log: 'Moonlight, candle smoke, and a locked door. Look around.',
    won: false,
  };
}

export function has(g, id) { return g.inv.includes(id); }

function give(g, id) {
  if (!g.inv.includes(id)) g.inv.push(id);
}
function take(g, id) {
  const at = g.inv.indexOf(id);
  if (at >= 0) g.inv.splice(at, 1);
  g.sel = -1;
}
function say(g, msg, sfx, extra) {
  g.log = msg;
  return { msg, sfx: sfx || 'click', ...(extra || {}) };
}
function fail(g, msg) {
  g.wrong += 1;
  return say(g, msg, 'nope');
}

/** Which step of the escape the player is on (0-6); hints and the objective banner follow it. */
export function stage(g) {
  const f = g.flags;
  if (f.door) return 7;
  if (has(g, 'key')) return 6;
  if (f.safe && f.chest) return 5;
  if (f.safe) return 4;
  if (f.painting) return 3;
  if (has(g, 'winder')) return 2;
  return has(g, 'gear') && has(g, 'spindle') ? 1 : 0;
}

export const OBJECTIVES = [
  'FIND: something loose in the room',
  'COMBINE: gear + spindle (select one, click the other)',
  'USE: the crank on the painting socket',
  'LOCK 1 OF 3: SAFE DIAL (3 numbers)',
  'LOCK 2 OF 3: 4-DIGIT KEYPAD ON THE CHEST',
  'COMBINE: key bow + key blade',
  'LOCK 3 OF 3: BRASS KEY ON THE DOOR',
  'ESCAPED',
];

const HINTS = [
  ['Two things in the room are not nailed down.', 'Try the rug corner and the red book that sits crooked on the shelf.', 'Click the rug for a gear, the crooked red book for a spindle.'],
  ['You hold two parts of one tool.', 'Select the gear in the bar (or press 1), then click the spindle.', 'Gear + spindle = winding crank.'],
  ['The big painting has a square brass socket in its frame.', 'Select the crank and click the painting.', 'Use the winding crank on the lighthouse painting; it swings up.'],
  ['Something stopped. Look at the clock on the wall.', 'The clock stopped at 4:20 and the little seconds dial points at 45.', 'Dial 4, then 20, then 45, pressing LOCK IN after each.'],
  ['The ledger tells you what to count.', 'Candles on the desk, owls on the shelf, stars on the chart, hourglasses on the desk.', 'Code 5372: 5 candles, 3 owls, 7 stars, 2 hourglasses.'],
  ['The safe gave you half of something and the chest the other.', 'Key bow + key blade.', 'Select the bow, then click the blade in the bar.'],
  ['One door leaves the attic.', 'Select the brass key, then click the door.', 'Brass key on the door at the right.'],
];

/** Next hint for the current step; asking again goes deeper (3 tiers) and each ask counts against the star rating. */
export function nextHint(g) {
  const s = Math.min(stage(g), 6);
  const tier = Math.min(g.hintTier[s] || 0, 2);
  g.hintTier[s] = tier + 1;
  g.hintsUsed += 1;
  return say(g, `HINT ${tier + 1}/3: ${HINTS[s][tier]}`, 'hint');
}

/** Left click on something in the room with nothing selected. */
export function examine(g, id) {
  const f = g.flags;
  switch (id) {
    case 'window': return say(g, 'A round moon over the rooftops. Nothing to open here.', 'click');
    case 'rug':
      if (!f.rug) { f.rug = true; give(g, 'gear'); return say(g, 'You lift the rug corner: a BRASS GEAR!', 'pickup', { pick: 'gear' }); }
      return say(g, 'Worn wool. Nothing else under it.', 'click');
    case 'book':
      if (!f.book) { f.book = true; give(g, 'spindle'); return say(g, 'The crooked red book is hollow: a STEEL SPINDLE!', 'pickup', { pick: 'spindle' }); }
      return say(g, 'A hollow book, now empty.', 'click');
    case 'shelf': return say(g, 'Brass tools, a lamp, and books. One red book sits crooked.', 'click');
    case 'owls': f.countsSeen.owls = true; return say(g, 'Three small carved owls stand on the top shelf.', 'click', { count: 'owls' });
    case 'candles': f.countsSeen.candles = true; return say(g, 'A candelabra on the desk: five lit candles.', 'click', { count: 'candles' });
    case 'hourglass': f.countsSeen.hourglass = true; return say(g, 'Two hourglasses stand on the desk, sand running.', 'click', { count: 'hourglass' });
    case 'chart': f.countsSeen.stars = true; return say(g, 'A star chart in a frame: seven stars joined by lines.', 'click', { count: 'stars' });
    case 'clock':
      f.clockSeen = true;
      return say(g, 'The clock is stopped: 4:20, and its seconds dial points at 45.', 'click', { open: 'clock' });
    case 'painting':
      if (f.painting) return say(g, 'The painting hangs open on its hinge. The safe waits behind it.', 'click');
      return say(g, 'A lighthouse painting. In its frame: a small square socket for a crank.', 'click');
    case 'safe':
      if (f.safe) return say(g, 'The safe is open and empty.', 'click');
      return say(g, 'A steel safe with a rotary dial. Turn it: three numbers.', 'click', { open: 'dial' });
    case 'chest':
      if (f.chest) return say(g, 'The chest is open and empty.', 'click');
      return say(g, 'An iron-banded chest with a four-digit keypad.', 'click', { open: 'keypad' });
    case 'door':
      if (f.door) return say(g, 'The door stands open.', 'click');
      return say(g, 'The exit. A brass keyhole, no handle. It needs a key.', 'click');
    default: return say(g, 'Nothing there.', 'click');
  }
}

/** The selected item used on a hotspot. */
export function useItemOn(g, item, id) {
  const f = g.flags;
  if (item === 'winder' && id === 'painting' && !f.painting) {
    f.painting = true;
    g.sel = -1;
    return say(g, 'Crank turned: gears clatter and the painting swings up. A SAFE!', 'success', { reveal: 'safe' });
  }
  if (item === 'key' && id === 'door') {
    f.door = true;
    g.won = true;
    take(g, 'key');
    return say(g, 'The key turns. The door opens on the night air. YOU ESCAPED!', 'win', { win: true });
  }
  return fail(g, `The ${ITEMS[item].name.toLowerCase()} does nothing on that.`);
}

/** Two inventory items put together. */
export function combine(g, a, b) {
  if (!has(g, a) || !has(g, b)) return fail(g, 'You are not holding both of those.');
  for (const c of COMBOS) {
    if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) {
      take(g, c.a);
      take(g, c.b);
      give(g, c.out);
      g.sel = g.inv.indexOf(c.out);
      return say(g, c.msg, 'combine', { pick: c.out });
    }
  }
  return fail(g, 'Those two do not fit together.');
}

/** The player locked in the three dial numbers. */
export function tryDial(g, seq) {
  if (seq.length === SAFE_CODE.length && seq.every((n, i) => n === SAFE_CODE[i])) {
    g.flags.safe = true;
    give(g, 'ledger');
    give(g, 'bow');
    return say(g, 'CLUNK. The safe opens: a LEDGER PAGE and a KEY BOW.', 'success', { pick: 'ledger', ok: true });
  }
  return fail(g, 'The dial rattles. Wrong combination.');
}

/** The player pressed OK on the keypad with `code`. */
export function tryKeypad(g, code) {
  if (code === DOOR_CODE) {
    g.flags.chest = true;
    give(g, 'blade');
    return say(g, 'Beep-beep-beep. The chest unlocks: a KEY BLADE!', 'success', { pick: 'blade', ok: true });
  }
  return fail(g, 'Buzz. That code is wrong.');
}

/** 3 stars: quick and nearly hint-free; 2: steady; 1: you escaped, that is what counts. */
export function stars(g) {
  if (g.t <= 420 && g.hintsUsed <= 1) return 3;
  if (g.t <= 720 && g.hintsUsed <= 4) return 2;
  return 1;
}

export function fmtTime(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The count of clues the player has looked at (of 5): clock + four counted sets. */
export function cluesSeen(g) {
  const c = g.flags.countsSeen;
  return (g.flags.clockSeen ? 1 : 0) + ['owls', 'candles', 'hourglass', 'stars'].filter((k) => c[k]).length;
}
