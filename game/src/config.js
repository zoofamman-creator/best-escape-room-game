// config.js - the one place that knows where things are: canvas size, palette, and the clickable hotspot rectangles.
export const W = 1280;
export const H = 720;

export const PAL = {
  wall: '#24474f',
  wallLight: '#3b6a70',
  wood: '#7a4a2a',
  woodDark: '#4a2a18',
  brass: '#d9a441',
  brassLight: '#ffe08a',
  cream: '#f3e6c0',
  ink: '#1a1220',
  moon: '#cfe0ff',
  candle: '#ffcf70',
  burgundy: '#6e1f2f',
  ok: '#7de08a',
  bad: '#ff7a6a',
};

/** The HUD bands: the top bar and the inventory bar sit over the painted room. */
export const HUD = { topH: 62, invY: 640, slot: 64, slotGap: 10 };

/** Clickable things, in the order Tab cycles them. `safe` only exists once the painting has swung up. */
export const SPOTS = [
  { id: 'window', x: 64, y: 108, w: 200, h: 258, name: 'Window' },
  { id: 'chest', x: 76, y: 468, w: 210, h: 112, name: 'Iron chest (keypad)' },
  { id: 'owls', x: 326, y: 116, w: 178, h: 78, name: 'Three owls' },
  { id: 'book', x: 432, y: 306, w: 40, h: 96, name: 'Crooked red book' },
  { id: 'shelf', x: 304, y: 84, w: 222, h: 470, name: 'Bookcase' },
  { id: 'clock', x: 638, y: 84, w: 180, h: 168, name: 'Wall clock' },
  { id: 'painting', x: 628, y: 260, w: 200, h: 118, name: 'Lighthouse painting' },
  { id: 'safe', x: 644, y: 264, w: 168, h: 108, name: 'Wall safe (dial)' },
  { id: 'candles', x: 536, y: 372, w: 124, h: 100, name: 'Candelabra' },
  { id: 'hourglass', x: 684, y: 392, w: 132, h: 80, name: 'Hourglasses' },
  { id: 'chart', x: 884, y: 124, w: 144, h: 184, name: 'Star chart' },
  { id: 'door', x: 1056, y: 88, w: 180, h: 460, name: 'Exit door (keyhole)' },
  { id: 'rug', x: 440, y: 552, w: 470, h: 86, name: 'Rug' },
];

export function spotAt(x, y, flags) {
  // later entries sit on top of earlier ones (book over shelf), so scan from the small things first
  const order = ['book', 'owls', 'safe', 'candles', 'hourglass', 'clock', 'painting', 'chart', 'door', 'chest', 'window', 'rug', 'shelf'];
  for (const id of order) {
    if (id === 'safe' && !flags.painting) continue;
    if (id === 'painting' && flags.painting) continue;
    const s = SPOTS.find((q) => q.id === id);
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

export function visibleSpots(flags) {
  return SPOTS.filter((s) => !(s.id === 'safe' && !flags.painting) && !(s.id === 'painting' && flags.painting));
}
