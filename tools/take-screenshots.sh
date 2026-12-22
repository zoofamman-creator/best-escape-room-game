#!/bin/sh
# Takes the screenshots listed in shots.json from the real game with headless Chromium (1280x720 each) and saves them
# as JPEGs (<= 240000 bytes) in screenshots/. Starts `node serve.ts` itself on the port given, then stops it.
# usage: tools/take-screenshots.sh [port]
PORT="${1:-8123}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
CHROME=$(ls -d "$HOME"/.hermes/tools/chromium-*/chrome-linux64/chrome | head -1)
TMP="${TMPDIR:-/tmp}"
cd "$HERE" || exit 1
node serve.ts --port "$PORT" >/dev/null 2>&1 &
SRV=$!
sleep 1
for NAME in room dial keypad win title; do
  "$CHROME" --headless=new --no-sandbox --hide-scrollbars --window-size=1280,720 --force-device-scale-factor=1 \
    --virtual-time-budget=3000 --enable-logging=stderr --v=0 \
    --screenshot="$TMP/escape-$NAME.png" "http://localhost:$PORT/index.html?shot=$NAME" 2>&1 \
    | grep -i -E "console|uncaught|error" | grep -v -i -E "dbus|gpu|vaapi|gcm|registration|angle|egl" | head -8
done
kill $SRV
python3 - "$TMP" "$HERE/screenshots" <<'PY'
import sys
from PIL import Image
tmp, out = sys.argv[1], sys.argv[2]
for index, name in enumerate(["room", "dial", "keypad", "win"], start=1):
    im = Image.open(f"{tmp}/escape-{name}.png").convert("RGB")
    if im.size != (1280, 720):
        im = im.resize((1280, 720))
    path = f"{out}/{index}-{name}.jpg"
    for q in (88, 84, 80, 76, 72, 68):
        im.save(path, quality=q, optimize=True)
        import os
        if os.path.getsize(path) <= 240000:
            break
    print(path, os.path.getsize(path), "q", q)
Image.open(f"{tmp}/escape-title.png").convert("RGB").save(f"{tmp}/escape-title.jpg", quality=80)
PY
