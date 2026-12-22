# Escape room: concept candidates and critique

## Candidates (10)
1. **The Watchmaker's Attic** - a clockmaker's study under a moonlit roof. A stopped wall clock hides a dial combination, ledger counts give a keypad code, a brass key is built from two halves.
2. **Lighthouse Keeper's Cabin** - storm window, lens, logbook of tide times, rope locker. Tide table gives the dial.
3. **Cartographer's Map Room** - chart table, globe, compass rose dial; the keypad code is latitudes.
4. **Apothecary Back Room** - jars with Latin labels, scales that need weights, poison cabinet keypad.
5. **Radio Operator's Bunker** - morse key, frequency dial, code from morse blinks.
6. **Taxidermist's Study** - owls and moths, glass domes; creepy, but dark palette reads near-black.
7. **Puppet Theatre Backstage** - strings, painted flats, trapdoor lever; lots of art to draw.
8. **Greenhouse Botanist Lab** - plant labels, humidity dial, seed-packet code; bright and readable.
9. **Music Box Maker's Parlour** - pin cylinders, melody notes as the code.
10. **Beekeeper's Honey Cellar** - hive frames, jar labels, smoker tool; cosy but props are samey.

## Tough critique
- 2 (lighthouse): reads as a generic nautical set; the judge sees 1280x720 thumbnails and a ship wheel does not say "puzzle". Dial from tides is abstract.
- 3, 9: puzzle is mostly reading notes; the screenshot cannot show the *clue in plain sight* clearly.
- 4, 6, 10: lots of similar small props (jars, moths, frames) that blur to noise when shrunk.
- 5: bunker is grey, the judge prefers colour and warmth; morse blinks cannot be shown in a still.
- 7: art budget too high for the time we have.
- 8: bright but the lock mechanics feel pasted on.
- 1 wins: a big round clock is a perfect plain-sight clue (it reads at thumbnail size and the hands ARE the code); warm candle against cool moon gives colour contrast; props (owls, hourglasses, candles, star chart) are countable, so the keypad code is derived from found notes, not guessed; the key made of two halves is a real inventory combine.

## Chosen design: THE WATCHMAKER'S ATTIC
Chain (zero dead ends, everything reachable from the start):
1. Rug corner -> **brass gear**. Hollow book -> **spindle**. Combine -> **winder crank**.
2. Use winder on the painting's brass socket: the picture swings up, showing the **wall safe**.
3. LOCK 1: safe, 3-turn dial (0-59). Clue in plain sight: the clock stopped at 4:20 with its seconds sub-dial at 45 -> 4, 20, 45. Safe holds **ledger page** + **key bow**.
4. Ledger: "door code: candles, owls, stars, hourglasses". Count: 5 candles, 3 owls, 7 stars, 2 hourglasses -> 5372.
5. LOCK 2: 4-digit keypad on the chest under the window. Chest holds **key blade**.
6. Combine key bow + key blade -> **brass key**. LOCK 3: the exit door, use the key.
Extras: hover highlight, 3-tier hints, timer + stars, procedural WebAudio, inventory select/use/combine, keyboard (Tab/arrows focus, E, 1-9), win screen with stats.

## Code layout (named by job)
- game/src/config.js: palette, hotspot rects, texts
- game/src/puzzle.js: pure logic (state, locks, items, hints, stars), no DOM -> tested in Node
- game/src/paint-room.js, paint-props.js, paint-ui.js: art
- game/src/audio.js, input.js, main.js, shots.js
- tools/solve-test.mjs, tools/take-screenshots.sh, tools/play-test.mjs, tools/contact-sheet.py
