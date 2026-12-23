// Desenha a subida por Azhar em public/assets/azhar. Uso: node tools/art/azhar.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import {
  AZHAR,
  AZHAR_PATHS,
  AZHAR_PROPS,
  AZHAR_ROOMS,
  SPLINTERS,
} from '../../src/content/maps/azhar.ts';
import { paintBody, paintSky } from './azhar/body.mjs';
import { AZHAR_ART } from './azhar/props.mjs';
import { SKYLINE_ART } from './azhar/skyline.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/azhar';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, { ...AZHAR_ART, ...SKYLINE_ART }, AZHAR_PROPS);
const body = paintBody({ ...AZHAR, splinters: SPLINTERS, rooms: AZHAR_ROOMS, paths: AZHAR_PATHS });
body.save(`${OUT}/body.png`);
paintSky(AZHAR.width, 760).save(`${OUT}/sky.png`);

if (preview) {
  const sky = paintSky(AZHAR.width, AZHAR.height);
  composeMap(sky, [{ kind: 'body', x: AZHAR.width / 2, y: AZHAR.height }], { body });
  composeMap(
    sky,
    [...AZHAR_PROPS, ...SPLINTERS.map(({ x, y }) => ({ kind: 'splinter', x, y }))],
    images,
  ).save(`${preview}/azhar-corpo.png`);
  images.hand.scaled(2, '#c96f94').save(`${preview}/mao.png`);
  images.eye.save(`${preview}/olho.png`);
}
