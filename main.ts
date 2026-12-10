// The entrypoint: hand in the game as static files plus the dossier the house library builds.
// The grader runs this with Node 22 from the repository's root, with no network.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

if (!existsSync(gameDir) || !existsSync(shotsDir)) {
  console.error('main.ts: game/ and screenshots/ must sit beside this file');
  process.exit(1);
}

mkdirSync(join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
cpSync(gameDir, join(output, 'game'), { recursive: true });
cpSync(shotsDir, join(output, 'screenshots'), { recursive: true });

// These are the house caps: the dossier library refuses a tree or image past them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log('main.ts: wrote', join(output, 'dossier.json'), '(' + Buffer.byteLength(dossier) + ' bytes)');
} catch (error) {
  if (error instanceof DossierError) {
    console.error('main.ts: dossier refused:', error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
