// Desenha Brasaforte, o Carvão e o Rei Escória em public/assets/brasa. Uso: node tools/art/brasa.mjs [prévias]
import { mkdirSync } from 'node:fs';
import {
  BRASA_PATHS,
  BRASA_PROPS,
  BRASA_ROOMS,
  BRASAFORTE,
  CRATER,
} from '../../src/content/maps/brasaforte.ts';
import { BEAST_ART } from './brasa/beasts.mjs';
import { paintCity, paintLava, paintSlab } from './brasa/ground.mjs';
import { BRASA_ART } from './brasa/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/brasa';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, BRASA_ART, BRASA_PROPS);
const beasts = saveArt(OUT, BEAST_ART, []);
paintLava().save(`${OUT}/lava.png`);
paintSlab(CRATER.slab, false).save(`${OUT}/slab.png`);
paintSlab(CRATER.slab, true).save(`${OUT}/slab-hot.png`);
const city = paintCity({ ...BRASAFORTE, rooms: BRASA_ROOMS, paths: BRASA_PATHS });
city.save(`${OUT}/city.png`);
if (preview) {
  composeMap(city, BRASA_PROPS, images).save(`${preview}/brasaforte.png`);
  for (const name of ['hound', 'slag', 'cinder']) beasts[name].save(`${preview}/${name}.png`);
}
