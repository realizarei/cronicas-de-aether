// Desenha as cavernas, os inimigos e o teatro das raízes em public/assets/roots. Uso: node tools/art/roots.mjs [pasta de prévia]
import { mkdirSync } from 'node:fs';
import {
  ROOT_COCOONS,
  ROOT_GATES,
  ROOT_PROPS,
  ROOT_ROOMS,
  ROOT_TUNNELS,
  ROOTS,
} from '../../src/content/maps/roots.ts';
import {
  AUDIENCE,
  THEATER,
  THEATER_AISLE,
  THEATER_PROPS,
  THEATER_ROOMS,
} from '../../src/content/maps/theater.ts';
import { CREATURES } from './roots/creatures.mjs';
import { drawCave } from './roots/ground.mjs';
import { CYAN, PINK, SAP } from './roots/palette.mjs';
import { ROOTS_ART } from './roots/props.mjs';
import { PUPPETEER_ART } from './roots/puppeteer.mjs';
import { STAGE_ART } from './roots/stage.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/roots';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const LIGHTS = {
  'fungus-tall': { radius: 92, ramp: CYAN },
  'fungus-wide': { radius: 100, ramp: PINK },
  'fungus-small': { radius: 44, ramp: CYAN },
  bulb: { radius: 62, ramp: [SAP[0], SAP[1], SAP[2], SAP[3], '#9a5648'] },
};
const lightsOf = (props) =>
  props.flatMap(({ kind, x, y }) => (LIGHTS[kind] ? [{ x, y, ...LIGHTS[kind] }] : []));

const bulbs = ROOT_GATES.flatMap((gate) => gate.bulbs);
const things = [
  ...ROOT_PROPS,
  ...bulbs.map(({ x, y }) => ({ kind: 'bulb', x, y })),
  ...ROOT_COCOONS.map(({ x, y }) => ({ kind: 'cocoon', x, y })),
  ...ROOT_GATES.map(({ x, y }) => ({ kind: 'gate', x, y })),
];

const images = saveArt(OUT, ROOTS_ART, [...things, ...AUDIENCE, ...THEATER_PROPS]);
saveArt(OUT, { ...CREATURES, ...PUPPETEER_ART, ...STAGE_ART }, []);
const cave = drawCave({
  ...ROOTS,
  rooms: ROOT_ROOMS,
  tunnels: ROOT_TUNNELS,
  veins: bulbs.map(({ vein }) => vein),
  lights: lightsOf(things),
});
cave.save(`${OUT}/ground.png`);
const theater = drawCave({
  ...THEATER,
  rooms: THEATER_ROOMS,
  tunnels: [THEATER_AISLE],
  lights: lightsOf(THEATER_PROPS),
  stage: THEATER.stage,
});
theater.save(`${OUT}/theater.png`);

if (preview) {
  composeMap(cave, things, images).save(`${preview}/roots.png`);
  composeMap(theater, [...AUDIENCE, ...THEATER_PROPS], images).save(`${preview}/theater.png`);
}
