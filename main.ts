// The Watchmaker's Attic: the hand-in program (Node 22, standard library only). It copies the playable game (game/)
// and the screenshots taken from it (screenshots/) into the output folder, then writes dossier.json with the vendored
// make.fun library: the summary the judge reads. Nothing here depends on the clock or on randomness.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Play it with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The contest's own caps (RULES.txt, "The gate"): buildDossier refuses anything over them.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Every plain file under `dir`, as forward-slash paths relative to `dir`, in sorted order. */
function listFiles(dir: string): string[] {
  const found: string[] = [];
  const visit = (current: string): void => {
    const entries = readdirSync(current, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile()) found.push(relative(dir, full).split(sep).join('/'));
    }
  };
  visit(dir);
  return found;
}

/** The screenshot names in cover-first order: the dossier takes them by name, so the first is the cover the judge sees large. */
function screenshotOrder(shotsDir: string): string[] {
  return listFiles(shotsDir).filter((f) => /\.(jpe?g|png)$/i.test(f));
}

/** What is being handed in, one line per fact, printed for the person running the program (never written to the output). */
function handInReport(gameDir: string, shotsDir: string): string[] {
  const files = listFiles(gameDir);
  const scripts = files.filter((f) => f.endsWith('.js') && !f.startsWith('vendor/') && !f.endsWith('.min.js'));
  const bytes = scripts.reduce((sum, f) => sum + statSync(join(gameDir, f)).size, 0);
  const shots = screenshotOrder(shotsDir).map((f, i) => `${i === 0 ? 'cover ' : ''}${f} (${statSync(join(shotsDir, f)).size} bytes)`);
  return [
    `game: ${files.length} files, ${scripts.length} own scripts, ${bytes} bytes of own source`,
    `vendored libraries: ${files.filter((f) => f.startsWith('vendor/') || f.endsWith('.min.js')).join(', ') || 'none'}`,
    `screenshots: ${shots.join(', ') || 'none'}`,
  ];
}

if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing');
  process.exit(1);
}
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));
  for (const line of handInReport(join(out, 'game'), join(out, 'screenshots'))) console.log(line);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
