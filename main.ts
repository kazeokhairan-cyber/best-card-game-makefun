// Emberfall Duel — make.fun hand-in program (Node 22, standard library only).
// The game itself is the static site under game/ (index.html + ES modules +
// one stylesheet, no library, no network request). This program copies game/
// and screenshots/ from beside this file into /output and writes
// /output/dossier.json with buildDossier from the vendored make.fun library,
// byte for byte as the kit requires. Outside the grader container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(entryRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(entryRoot, 'screenshots')))
  cpSync(join(entryRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

// The gate scorer's caps: 160 KiB of dossier text, at most 4 screenshots of
// 256 KiB, and the game tree limits (993 entries, 48 MiB, 1000-byte paths).
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, gateCaps));
  console.log('Emberfall Duel handed in: game/, screenshots/ and dossier.json written.');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
