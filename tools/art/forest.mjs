// Desenha a Floresta Sussurrante em public/assets/forest. Uso: node tools/art/forest.mjs [prévia]
import { mkdirSync } from 'node:fs';
import {
  WHISPER_PATHS,
  WHISPER_PROPS,
  WHISPER_TREES,
  WHISPERS,
} from '../../src/content/maps/whispers.ts';
import { FOREST_PROP_ART } from './forest/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';
import { drawGround } from './world/ground.mjs';
import { FOREST_TREES } from './world/nature.mjs';
import { FOREST_GRASS } from './world/palette.mjs';

const OUT = 'public/assets/forest';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const things = [...WHISPER_PROPS, ...WHISPER_TREES];
const images = saveArt(OUT, { ...FOREST_TREES, ...FOREST_PROP_ART }, things);
const ground = drawGround({
  plan: WHISPERS,
  paths: WHISPER_PATHS,
  things,
  grass: FOREST_GRASS,
  petals: ['#d8c9ff', '#a6f4ee', '#ffffff', '#ffd166'],
});
ground.save(`${OUT}/ground.png`);
if (preview) composeMap(ground, things, images).scaled(2).save(preview);
