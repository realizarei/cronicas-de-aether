// Desenha a mina debaixo de Âmbarra em public/assets/mine. Uso: node tools/art/mine.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import {
  FORGE,
  FORGE_AISLE,
  FORGE_PROPS,
  FORGE_VENTS,
  LEVER,
  MINE,
  MINE_PROPS,
  MINE_ROOMS,
  MINE_TUNNELS,
  MINE_VENTS,
  STOPS,
  TRACKS,
} from '../../src/content/maps/mine.ts';
import { smoothTrack } from '../../src/core/movement/track.ts';
import { drawButton, drawGrinder } from './mine/grinder.mjs';
import { drawMine, drawVeins, paintTrack } from './mine/ground.mjs';
import { MACHINES } from './mine/machines.mjs';
import { MINE_ART } from './mine/props.mjs';
import { saveTunnel } from './mine/tunnel.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/mine';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const RADIUS = { lamp: 96, 'crystal-big': 84, 'crystal-small': 46, heart: 190, lift: 60 };
const lightsOf = (props) =>
  props.flatMap(({ kind, x, y }) => (RADIUS[kind] ? [{ x, y, radius: RADIUS[kind] }] : []));

const images = saveArt(OUT, MINE_ART, [...MINE_PROPS, ...FORGE_PROPS]);
const machines = saveArt(OUT, MACHINES, []);

const plan = { ...MINE, rooms: MINE_ROOMS, tunnels: MINE_TUNNELS, lights: lightsOf(MINE_PROPS) };
const ground = drawMine(plan);
const isOverPit = (x, y) =>
  y > MINE.pit.top + 14 &&
  y < MINE.pit.bottom - 20 &&
  MINE_ROOMS.every((room) => Math.hypot((x - room.x) / room.rx, (y - room.y) / room.ry) > 1);
paintTrack(ground, smoothTrack(TRACKS.fundo), isOverPit);
paintTrack(ground, smoothTrack(TRACKS.ilha), isOverPit);
ground.save(`${OUT}/ground.png`);
drawVeins(plan).save(`${OUT}/veins.png`);

const deep = {
  ...FORGE,
  rooms: [FORGE.arena],
  tunnels: [FORGE_AISLE],
  lights: lightsOf(FORGE_PROPS),
};
const chamber = drawMine(deep);
chamber.save(`${OUT}/chamber.png`);
drawVeins(deep).save(`${OUT}/chamber-veins.png`);

drawGrinder().save(`${OUT}/grinder.png`);
drawButton(false).save(`${OUT}/button.png`);
drawButton(true).save(`${OUT}/button-on.png`);
saveTunnel(OUT);

if (preview) {
  const vents = (list) => list.map(({ x, y }) => ({ kind: 'vent', x, y: y + 9 }));
  composeMap(
    ground,
    [
      ...vents(MINE_VENTS),
      ...MINE_PROPS,
      { kind: 'lever', ...LEVER },
      { kind: 'cart-back', ...STOPS.mirante.cart },
      { kind: 'cart-front', ...STOPS.mirante.cart },
    ],
    images,
  ).save(`${preview}/mine.png`);
  composeMap(chamber, [...vents(FORGE_VENTS), ...FORGE_PROPS], images).save(
    `${preview}/chamber.png`,
  );
  machines.forja.save(`${preview}/forja.png`);
  machines.marreta.scaled(2, '#5f3d4f').save(`${preview}/marreta.png`);
  machines.lampiao.scaled(2, '#5f3d4f').save(`${preview}/lampiao.png`);
}
