// Desenha a Vila de Cantiga em public/assets/cantiga. Uso: node tools/art/cantiga.mjs [prévia]
import { mkdirSync } from 'node:fs';
import {
  BELLS,
  CANTIGA,
  CANTIGA_FERRIES,
  CANTIGA_ISLANDS,
  CANTIGA_PATHS,
  CANTIGA_PROPS,
} from '../../src/content/maps/cantiga.ts';
import { drawLake } from './cantiga/ground.mjs';
import { CANTIGA_ART } from './cantiga/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/cantiga';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, CANTIGA_ART, CANTIGA_PROPS);
const ground = drawLake({ plan: CANTIGA, islands: CANTIGA_ISLANDS, paths: CANTIGA_PATHS });
ground.save(`${OUT}/ground.png`);
if (preview)
  composeMap(
    ground,
    [
      ...CANTIGA_PROPS,
      { kind: 'lotus', x: CANTIGA.lotus.x, y: CANTIGA.lotus.y + 6 },
      ...BELLS.map((spot, i) => ({ kind: `bell-${i}`, ...spot })),
      ...CANTIGA_FERRIES.map(({ ends: [end] }) => ({ kind: 'ferry', x: end.x, y: end.y + 22 })),
    ],
    images,
  ).save(preview);
