// Desenha Ossália em public/assets/ossalia. Uso: node tools/art/ossalia.mjs [prévias] [só este desenho]
import { mkdirSync } from 'node:fs';
import { CARNIVAL, REAPER_RING } from '../../src/content/maps/ossalia.ts';
import { OSSALIA_ART } from './ossalia/art.mjs';
import { carnivalFloor, ringFloor } from './ossalia/rooms.mjs';

const OUT = 'public/assets/ossalia';
const [preview, only] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = {
  ...OSSALIA_ART,
  'floor-carnival': () => carnivalFloor(CARNIVAL),
  'floor-ring': () => ringFloor(REAPER_RING),
};
for (const [name, draw] of Object.entries(images)) {
  if (only && only !== name) continue;
  const image = draw();
  image.save(`${OUT}/${name}.png`);
  if (preview && preview !== '-')
    image
      .scaled(name.startsWith('floor') ? 1 : 2, '#777777')
      .save(`${preview}/ossalia-${name}.png`);
}
