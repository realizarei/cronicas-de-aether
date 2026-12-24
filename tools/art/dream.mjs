// Desenha o reino dos sonhos em public/assets/dream. Uso: node tools/art/dream.mjs [prévias]
import { mkdirSync } from 'node:fs';
import { NIGHTMARE_ROOM } from '../../src/content/maps/dream.ts';
import { DREAM_ART } from './dream/art.mjs';
import { nightmareFloor, yard } from './dream/room.mjs';

const OUT = 'public/assets/dream';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

for (const [name, draw] of Object.entries(DREAM_ART)) {
  const image = draw();
  image.save(`${OUT}/${name}.png`);
  if (preview) image.scaled(3, '#777777').save(`${preview}/dream-${name}.png`);
}
const floor = nightmareFloor(NIGHTMARE_ROOM);
floor.save(`${OUT}/floor.png`);
const outside = yard(NIGHTMARE_ROOM);
outside.save(`${OUT}/yard.png`);
if (preview) {
  floor.save(`${preview}/dream-floor.png`);
  outside.save(`${preview}/dream-yard.png`);
}
