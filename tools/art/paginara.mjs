// Desenha Páginara em public/assets/paginara. Uso: node tools/art/paginara.mjs [prévias]
import { mkdirSync } from 'node:fs';
import { ERASER_ARENA, LIBRARY, RASCUNHO } from '../../src/content/maps/paginara.ts';
import { PAGINARA_ART } from './paginara/art.mjs';
import { arenaFloor, draftFloor, libraryFloor } from './paginara/rooms.mjs';

const OUT = 'public/assets/paginara';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = {
  ...Object.fromEntries(Object.entries(PAGINARA_ART).map(([name, draw]) => [name, draw()])),
  'floor-library': libraryFloor(LIBRARY),
  'floor-draft': draftFloor(RASCUNHO),
  'floor-arena': arenaFloor(ERASER_ARENA),
};
for (const [name, image] of Object.entries(images)) {
  image.save(`${OUT}/${name}.png`);
  if (preview) image.scaled(2, '#777777').save(`${preview}/paginara-${name}.png`);
}
