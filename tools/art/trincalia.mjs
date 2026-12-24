// Desenha Trincália em public/assets/trincalia. Uso: node tools/art/trincalia.mjs [prévias] [só este desenho]
import { mkdirSync } from 'node:fs';
import { NO_MANS_LAND, TRENCH } from '../../src/content/maps/trincalia.ts';
import { TRINCALIA_ART } from './trincalia/art.mjs';
import { fieldFloor, trenchFloor } from './trincalia/rooms.mjs';

const OUT = 'public/assets/trincalia';
const [preview, only] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = {
  ...TRINCALIA_ART,
  'floor-trench': () => trenchFloor(TRENCH),
  'floor-field': () => fieldFloor(NO_MANS_LAND),
};
for (const [name, draw] of Object.entries(images)) {
  if (only && only !== name) continue;
  const image = draw();
  image.save(`${OUT}/${name}.png`);
  if (preview && preview !== '-')
    image
      .scaled(name.startsWith('floor') ? 1 : 2, '#777777')
      .save(`${preview}/trincalia-${name}.png`);
}
