// Desenha Vitrália em public/assets/vitralia. Uso: node tools/art/vitralia.mjs [prévias]
import { mkdirSync } from 'node:fs';
import { CITY, MUSEUM, RELIQUARY } from '../../src/content/maps/vitralia.ts';
import { VITRALIA_ART } from './vitralia/art.mjs';
import { cityFloor, museumFloor, reliquaryFloor } from './vitralia/rooms.mjs';

const OUT = 'public/assets/vitralia';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = {
  ...Object.fromEntries(Object.entries(VITRALIA_ART).map(([name, draw]) => [name, draw()])),
  'floor-city': cityFloor(CITY),
  'floor-museum': museumFloor(MUSEUM),
  'floor-relic': reliquaryFloor(RELIQUARY),
};
for (const [name, image] of Object.entries(images)) {
  image.save(`${OUT}/${name}.png`);
  if (preview) image.scaled(2, '#777777').save(`${preview}/vitralia-${name}.png`);
}
