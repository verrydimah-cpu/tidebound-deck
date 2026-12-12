// Tidebound — dossier builder. Copies game/ and screenshots/ to the output
// directory, then writes dossier.json via the vendored make.fun game library.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const root = new URL('.', import.meta.url).pathname;

mkdirSync(outDir, { recursive: true });

for (const dir of ['game', 'screenshots']) {
  const src = join(root, dir);
  if (!existsSync(src)) {
    throw new Error(`missing ${dir}/ directory next to main.ts`);
  }
  cpSync(src, join(outDir, dir), { recursive: true });
  console.log(`copied ${dir}/ -> ${join(outDir, dir)}`);
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier.json written to ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
console.log('Tidebound dossier build succeeded.');
