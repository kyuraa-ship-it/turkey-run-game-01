// Turkey Run — the hand-in program (Node 22, standard library only).
//
// What it does: copies the game (game/) and the screenshots (screenshots/)
// from beside this file into the output directory, then writes
// dossier.json there with the vendored make.fun dossier builder.
//
// The grader runs it twice with no network; both runs must write the same
// bytes. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Play the game first: node serve.ts, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored here so a bad hand-in fails loudly at home
// instead of quietly on the server.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countGameFiles(dir: string): number {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countGameFiles(p) : 1;
  }
  return n;
}

function handIn() {
  mkdirSync(outDir, { recursive: true });

  const gameSrc = join(repoDir, 'game');
  const gameOut = join(outDir, 'game');
  cpSync(gameSrc, gameOut, { recursive: true });

  const shotsSrc = join(repoDir, 'screenshots');
  const shotsOut = join(outDir, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  if (existsSync(shotsSrc)) cpSync(shotsSrc, shotsOut, { recursive: true });

  const files = countGameFiles(gameOut);
  if (files > LIMITS.game_max_files) {
    throw new Error(`game/ holds ${files} files, over the ${LIMITS.game_max_files} cap`);
  }
  const shots = readdirSync(shotsOut).filter((f) => !f.startsWith('.'));
  if (shots.length < 3 || shots.length > LIMITS.screenshots.max) {
    throw new Error(`screenshots/ holds ${shots.length} images, need 3 or 4`);
  }

  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, LIMITS));
  console.log(`handed in: ${files} game files, ${shots.length} screenshots -> ${outDir}`);
}

handIn();
