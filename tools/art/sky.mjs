// Desenha Altoraio, Beira e o Tempestade em public/assets/sky. Uso: node tools/art/sky.mjs [prévias]
import { mkdirSync } from 'node:fs';
import {
  ALTORAIO,
  BEIRA,
  BEIRA_HOUSES,
  SKY_PATHS,
  SKY_PROPS,
  SKY_ROOMS,
} from '../../src/content/maps/altoraio.ts';
import { DRAGON_ART } from './sky/dragon.mjs';
import { paintIslands, paintRush } from './sky/ground.mjs';
import { SKY_ART } from './sky/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/sky';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, { ...SKY_ART, ...DRAGON_ART }, SKY_PROPS);
paintRush(256, false).save(`${OUT}/rush-far.png`);
paintRush(256, true).save(`${OUT}/rush-near.png`);
const city = paintIslands({ ...ALTORAIO, rooms: SKY_ROOMS, paths: SKY_PATHS });
city.save(`${OUT}/city.png`);
const beira = paintIslands({ ...BEIRA, rooms: [BEIRA.room], paths: [], seed: 21 });
beira.save(`${OUT}/beira.png`);
if (preview) {
  composeMap(city, SKY_PROPS, images).save(`${preview}/sky-city.png`);
  composeMap(
    beira,
    BEIRA_HOUSES.map((spot) => ({ kind: 'beira-house', ...spot })),
    images,
  ).save(`${preview}/sky-beira.png`);
}
