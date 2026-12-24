// Desenha Umbravel em public/assets/umbravel. Uso: node tools/art/umbravel.mjs [prévias] [só este desenho]
import { mkdirSync } from 'node:fs';
import { BALLROOM, UMBRA_FALL, UMBRA_ROAD } from '../../src/content/maps/umbravel.ts';
import { UMBRAVEL_ART } from './umbravel/art.mjs';
import { holdArm, holdBack, holdVesper } from './umbravel/hold.mjs';
import { ballFloor, fallFloor, roadFloor } from './umbravel/rooms.mjs';

const OUT = 'public/assets/umbravel';
const [preview, only] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = {
  ...UMBRAVEL_ART,
  'hold-back': () => holdBack(),
  'hold-arm': () => holdArm(),
  'hold-vesper': () => holdVesper(),
  'floor-road': () => roadFloor(UMBRA_ROAD),
  'floor-ball': () => ballFloor(BALLROOM),
  'floor-fall': () => fallFloor(UMBRA_FALL),
};
for (const [name, draw] of Object.entries(images)) {
  if (only && only !== name) continue;
  const image = draw();
  image.save(`${OUT}/${name}.png`);
  if (preview && preview !== '-')
    image
      .scaled(name.startsWith('floor') ? 1 : 2, '#777777')
      .save(`${preview}/umbravel-${name}.png`);
}
