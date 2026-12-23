// Desenha a Vila de Aurora em public/assets/village. Uso: node tools/art/village.mjs [prévia]
import { AURORA, BUILDINGS, FOREST, PARTY, PATHS, PROPS } from '../../src/content/maps/aurora.ts';
import { paintAurora } from './village/aurora.mjs';
import { BIG_NATURE } from './village/bigTrees.mjs';
import { COTTAGE_ART } from './village/cottages.mjs';
import { CRITTER_ART, THING_ART } from './village/things.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/village';
const [preview] = process.argv.slice(2);
const things = [...BUILDINGS, ...PROPS, ...PARTY, ...FOREST];
const images = saveArt(OUT, { ...COTTAGE_ART, ...BIG_NATURE, ...THING_ART }, things);
saveArt(OUT, CRITTER_ART, []);

const tree = { rx: 40, ry: 15, holes: true };
const SHADOWS = {
  'tree-round': tree,
  'tree-tall': tree,
  'tree-blossom': tree,
  'tree-pine': { rx: 28, ry: 11 },
  bush: { rx: 24, ry: 8 },
  'bush-berry': { rx: 24, ry: 8 },
  'house-maelis': { rx: 104, ry: 26, dx: 0.16 },
  'house-forge': { rx: 96, ry: 25, dx: 0.16 },
  'house-dojo': { rx: 106, ry: 25, dx: 0.16 },
  'house-orange': { rx: 82, ry: 24, dx: 0.16 },
  'house-teal': { rx: 84, ry: 24, dx: 0.16 },
  fountain: { rx: 62, ry: 24, dx: 0.1 },
  stall: { rx: 68, ry: 14, dx: 0.12 },
  well: { rx: 30, ry: 12 },
  lamp: { rx: 11, ry: 5 },
  barrel: { rx: 13, ry: 6 },
  crate: { rx: 16, ry: 7 },
  anvil: { rx: 17, ry: 7 },
  dummy: { rx: 15, ry: 6 },
  bench: { rx: 30, ry: 8, dx: 0.1 },
  'flower-pot': { rx: 11, ry: 5 },
  'hay-cart': { rx: 48, ry: 11, dx: 0.12 },
  woodpile: { rx: 32, ry: 8, dx: 0.12 },
  beehive: { rx: 14, ry: 6 },
  signpost: { rx: 13, ry: 5 },
  rock: { rx: 22, ry: 8, dx: 0.2 },
  laundry: { rx: 62, ry: 7, dx: 0.06 },
  fence: { rx: 26, ry: 6, dx: 0.1 },
  'feast-table': { rx: 48, ry: 9, dx: 0.1 },
  stage: { rx: 50, ry: 10, dx: 0.1 },
};
const ground = paintAurora({ plan: AURORA, paths: PATHS, things, shadows: SHADOWS });
ground.save(`${OUT}/ground.png`);
if (preview) composeMap(ground, things, images).save(preview);
