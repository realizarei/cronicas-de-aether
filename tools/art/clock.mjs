// Desenha Horavã, a Meia-Noite e o alto da torre em public/assets/clock. Uso: node tools/art/clock.mjs [prévias]
import { mkdirSync } from 'node:fs';
import {
  ATTIC,
  CLOCK_PATHS,
  CLOCK_PROPS,
  CLOCK_ROOMS,
  DIAL,
  HORAVA,
  MASK_HALL,
} from '../../src/content/maps/horava.ts';
import { paintAttic, paintClockwork, paintDial } from './clock/ground.mjs';
import { CLOCK_ART } from './clock/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/clock';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, CLOCK_ART, CLOCK_PROPS);
const [plaza] = CLOCK_ROOMS;
const city = paintClockwork({ ...HORAVA, rooms: CLOCK_ROOMS, paths: CLOCK_PATHS, dials: [plaza] });
city.save(`${OUT}/city.png`);
paintDial(DIAL).save(`${OUT}/dial.png`);
paintDial(MASK_HALL).save(`${OUT}/hall.png`);
paintAttic(ATTIC).save(`${OUT}/attic.png`);
if (preview) composeMap(city, CLOCK_PROPS, images).save(`${preview}/clock-city.png`);
