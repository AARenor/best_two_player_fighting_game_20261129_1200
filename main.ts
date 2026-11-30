// Rift Rivals entry program (Node 22, standard library only).
// Packages the offline canvas game and genuine browser screenshots into /output,
// then writes the exact dossier the house judge reads.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const shotFiles = readdirSync(join(here, 'screenshots')).filter((name) => /\.(png|jpe?g)$/i.test(name));
if (shotFiles.length < 3 || shotFiles.length > 4) throw new Error('Rift Rivals requires three or four screenshots');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`Rift Rivals packaged ${dossier.byteLength} dossier bytes into ${out}`);
