// shots.js - the screenshot scenes behind ?shot=room|dial|keypad|win (and ?shot=title). Each one builds its state by
// calling the real rules in puzzle.js in the order a player would, so the picture is a true moment of the game.
import * as P from './puzzle.js';

function playTo(g, step) {
  g.screen = 'play';
  g.t = step.time || 0;
  P.examine(g, 'rug');
  P.examine(g, 'book');
  P.combine(g, 'gear', 'spindle');
  P.useItemOn(g, 'winder', 'painting');
  P.examine(g, 'clock');
  if (step.upTo === 'painting') return;
  ['candles', 'owls', 'chart', 'hourglass'].forEach((id) => P.examine(g, id));
  P.tryDial(g, [4, 20, 45]);
  if (step.upTo === 'safe') return;
  P.tryKeypad(g, '5372');
}

/** Sets up game state `g` and UI state `ui` for the named shot; returns false for an unknown name. */
export function applyShot(name, g, ui) {
  if (name === 'title') { g.screen = 'title'; return true; }
  if (name === 'room') {
    playTo(g, { time: 301, upTo: 'chest' });
    g.hintsUsed = 1;
    g.sel = g.inv.indexOf('bow');
    g.log = 'Both locks are open: you hold the KEY BOW and the KEY BLADE. Click one, then the other, to join them.';
    ui.focusId = 'door';
    ui.keyboardFocus = true;
    return true;
  }
  if (name === 'dial') {
    playTo(g, { time: 154, upTo: 'painting' });
    g.log = 'The safe dial: the stopped clock says 4:20 with its seconds dial on 45.';
    ui.panel = 'dial';
    ui.dial.seq = [4, 20];
    ui.dial.value = 45;
    ui.dial.f = 45;
    return true;
  }
  if (name === 'keypad') {
    playTo(g, { time: 232, upTo: 'safe' });
    g.log = 'The ledger says: count the candles, the owls, the stars, the hourglasses.';
    ui.panel = 'keypad';
    ui.keypad.code = '537';
    return true;
  }
  if (name === 'win') {
    playTo(g, { time: 347, upTo: 'chest' });
    g.hintsUsed = 1;
    P.combine(g, 'bow', 'blade');
    P.useItemOn(g, 'key', 'door');
    g.screen = 'win';
    return true;
  }
  return false;
}
