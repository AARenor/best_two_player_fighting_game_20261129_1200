// Entry program for Lark & Anvil (Node 22, standard library only).
// Copies the offline game and its genuine browser screenshots into /output and
// writes the exact dossier the house judge reads. No build step, no network.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const images = readdirSync(join(here, 'screenshots')).filter((name) => /\.(png|jpe?g)$/i.test(name));
if (images.length < 3 || images.length > 4) throw new Error('Lark & Anvil needs three or four screenshots');

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(join(here, 'game'), join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(output, 'screenshots'), { recursive: true });

const dossier = buildDossier(output, caps);
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`Lark & Anvil packaged ${dossier.byteLength} dossier bytes into ${output}`);
