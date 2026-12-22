// Desenha o Oásis de Sal em public/assets/oasis. Uso: node tools/art/oasis.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import { OASIS, OASIS_PROPS } from '../../src/content/maps/oasis.ts';
import { paintOasis, paintReflections, paintWater } from './oasis/ground.mjs';
import { OASIS_ART } from './oasis/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/oasis';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, OASIS_ART, OASIS_PROPS);
const ground = paintOasis(OASIS);
paintReflections(ground, OASIS.mirror, OASIS_PROPS, images);
ground.save(`${OUT}/ground.png`);
paintWater(OASIS).save(`${OUT}/water.png`);
if (preview) composeMap(ground, OASIS_PROPS, images).save(`${preview}/oasis.png`);
