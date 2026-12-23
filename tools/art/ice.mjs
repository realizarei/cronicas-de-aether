// Desenha Cristalys, a prisão e o lago-espelho em public/assets/ice. Uso: node tools/art/ice.mjs [prévias]
import { mkdirSync } from 'node:fs';
import {
  CRISTALYS,
  DOOR_PATH,
  ICE_PATHS,
  ICE_PROPS,
  ICE_ROOMS,
  MIRROR,
  PRISON,
  PRISON_PATHS,
} from '../../src/content/maps/cristalys.ts';
import { paintMirror, paintPrison, paintSnow } from './ice/ground.mjs';
import { fishWall, ICE_ART } from './ice/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/ice';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, ICE_ART, ICE_PROPS);
const city = paintSnow({ ...CRISTALYS, rooms: ICE_ROOMS, paths: ICE_PATHS });
city.save(`${OUT}/city.png`);
const prison = paintPrison({
  ...PRISON,
  rooms: [PRISON.floor, PRISON.cell],
  paths: [...PRISON_PATHS, DOOR_PATH],
});
// Os peixinhos ficam riscados na parede do fundo da cela.
fishWall().drawTo(prison, PRISON.cell.x - 150, PRISON.cell.y - PRISON.cell.ry - 62);
prison.save(`${OUT}/prison.png`);
paintMirror(MIRROR).save(`${OUT}/mirror.png`);
if (preview) {
  composeMap(
    city,
    [...ICE_PROPS, { kind: 'gate', ...CRISTALYS.gate }, { kind: 'hatch', ...CRISTALYS.hatch }],
    images,
  ).save(`${preview}/ice-city.png`);
  prison.save(`${preview}/ice-prison.png`);
}
