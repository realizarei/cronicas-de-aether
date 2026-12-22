// Desenha a Mesa Sem Fim e Gula em public/assets/banquet. Uso: node tools/art/banquet.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import { BANQUET, BANQUET_PROPS, GUESTS } from '../../src/content/maps/banquet.ts';
import { FOOD_ART } from './banquet/food.mjs';
import { GULA_ART, GULA_FRAME } from './banquet/gula.mjs';
import { paintHall } from './banquet/hall.mjs';
import { Canvas } from './png.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/banquet';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, FOOD_ART, [...BANQUET_PROPS, ...GUESTS]);
const { gula } = saveArt(OUT, GULA_ART, []);
const hall = paintHall(BANQUET);
hall.save(`${OUT}/hall.png`);

/** Um quadro da folha de Gula. */
function still(frame) {
  const { width, height } = GULA_FRAME;
  const image = new Canvas(width, height);
  for (let y = 0; y < height; y++) {
    const from = (y * gula.width + frame * width) * 4;
    gula.data.copy(image.data, y * width * 4, from, from + width * 4);
  }
  return image;
}

if (preview) {
  const { x, y } = BANQUET.host;
  composeMap(
    hall,
    [
      { kind: 'host', x, y },
      ...BANQUET_PROPS,
      ...BANQUET.treats.map((at) => ({ kind: 'treat', ...at })),
      ...GUESTS,
    ],
    { ...images, host: still(0) },
  ).save(`${preview}/banquet.png`);
  gula.save(`${preview}/gula.png`);
}
