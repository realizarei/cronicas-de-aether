// Desenha a Floresta Sussurrante em public/assets/forest. Uso: node tools/art/forest.mjs [prévia]
import { mkdirSync } from 'node:fs';
import {
  CLEARINGS,
  WHISPER_PATHS,
  WHISPER_PROPS,
  WHISPER_TREES,
  WHISPERS,
} from '../../src/content/maps/whispers.ts';
import { DEEP_PROPS, DEEP_SHADOWS, DEEP_TREES } from './forest/deep.mjs';
import { paintFloor } from './forest/floor.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/forest';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const things = [...WHISPER_PROPS, ...WHISPER_TREES];
const images = saveArt(OUT, { ...DEEP_TREES, ...DEEP_PROPS }, things);
const ground = paintFloor({
  plan: WHISPERS,
  paths: WHISPER_PATHS,
  areas: CLEARINGS,
  things,
  shadows: DEEP_SHADOWS,
});
ground.save(`${OUT}/ground.png`);
if (preview) composeMap(ground, things, images).save(preview);
