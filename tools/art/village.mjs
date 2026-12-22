// Desenha a Vila de Aurora em public/assets/village. Uso: node tools/art/village.mjs [prévia]
import { AURORA, BUILDINGS, FOREST, PATHS, PROPS } from '../../src/content/maps/aurora.ts';
import { BUILDING_ART } from './village/buildings.mjs';
import { PROP_ART } from './village/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';
import { drawGround } from './world/ground.mjs';
import { NATURE_ART } from './world/nature.mjs';
import { GRASS } from './world/palette.mjs';

const OUT = 'public/assets/village';
const [preview] = process.argv.slice(2);
const things = [...BUILDINGS, ...PROPS, ...FOREST];
const images = saveArt(OUT, { ...BUILDING_ART, ...NATURE_ART, ...PROP_ART }, things);

const isHouse = ({ kind }) => kind.startsWith('house');
const ground = drawGround({
  plan: AURORA,
  paths: PATHS,
  things: things.filter((thing) => !isHouse(thing)),
  houses: BUILDINGS.filter(isHouse),
  grass: GRASS,
  petals: ['#ffffff', '#ff9fc4', '#ffd166', '#b9a4ff', '#ff8f6b'],
});
ground.save(`${OUT}/ground.png`);
if (preview) composeMap(ground, things, images).scaled(2).save(preview);
